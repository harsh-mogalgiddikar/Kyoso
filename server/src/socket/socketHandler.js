import Room from '../models/Room.js';

const VALID_LANGUAGES = new Set(['cpp', 'python']);
const normalizeLanguage = (lang) => (VALID_LANGUAGES.has(lang) ? lang : 'cpp');
const VALID_VIEWS = new Set(['whiteboard', 'code']);
const normalizeView = (view) => (VALID_VIEWS.has(view) ? view : 'whiteboard');

// Track each socket's active surface per room: roomId -> Map<socketId, { userId, name, activeView }>
const roomPresence = new Map();

const getRoomPresenceList = (roomId) => {
    const members = roomPresence.get(roomId);
    if (!members) return [];
    return Array.from(members.entries()).map(([socketId, info]) => ({
        socketId,
        userId: info.userId,
        name: info.name,
        activeView: info.activeView,
    }));
};

const removeSocketPresence = (roomId, socketId) => {
    const members = roomPresence.get(roomId);
    if (!members) return;
    members.delete(socketId);
    if (members.size === 0) {
        roomPresence.delete(roomId);
    }
};

export default (io) => {
    io.on('connection', (socket) => {
        console.log(`✅ User connected: ${socket.id}`);

        // Join Room
        socket.on('join-room', async ({ roomId, user, activeView }) => {
            socket.join(roomId);
            const initialView = normalizeView(activeView);
            socket.data.roomId = roomId;
            socket.data.userId = user?._id || null;
            socket.data.userName = user?.name || 'User';

            if (!roomPresence.has(roomId)) {
                roomPresence.set(roomId, new Map());
            }
            roomPresence.get(roomId).set(socket.id, {
                userId: socket.data.userId,
                name: socket.data.userName,
                activeView: initialView,
            });

            console.log(`👤 ${user?.name || socket.id} joined room ${roomId} (${initialView})`);

            // Notify others in room with joining user's initial view
            socket.to(roomId).emit('user-joined', {
                ...user,
                socketId: socket.id,
                activeView: initialView,
            });

            // Send current participants' active view presence to the joining client
            socket.emit('room-presence', getRoomPresenceList(roomId));

            // Send both per-language code buffers to the joining client (with legacy codeData fallback)
            try {
                const room = await Room.findOne({ roomId }).select('codeBuffers codeData').lean();
                if (room) {
                    const legacyCodeData =
                        typeof room.codeData === 'string' && room.codeData !== '// Start coding here...'
                            ? room.codeData
                            : '';
                    const payload = { codeData: room.codeData };
                    if (typeof room.codeBuffers?.cpp === 'string') {
                        payload.cpp = room.codeBuffers.cpp;
                    } else if (legacyCodeData) {
                        payload.cpp = legacyCodeData;
                    }
                    if (typeof room.codeBuffers?.python === 'string') {
                        payload.python = room.codeBuffers.python;
                    }
                    socket.emit('code-buffers', payload);
                }
            } catch (error) {
                console.error('Error loading code buffers:', error);
            }
        });

        // Leave Room - Manual
        socket.on('leave-room', ({ roomId, user }) => {
            socket.leave(roomId);
            removeSocketPresence(roomId, socket.id);
            console.log(`👋 ${user?.name || socket.id} left room ${roomId}`);
            socket.to(roomId).emit('user-left', { ...user, socketId: socket.id });
        });

        // Handle Disconnect (Tab Close)
        socket.on('disconnecting', () => {
            const rooms = [...socket.rooms];
            rooms.forEach(roomId => {
                removeSocketPresence(roomId, socket.id);
                socket.to(roomId).emit('user-left', { socketId: socket.id, _id: socket.data.userId });
            });
        });

        // Handle Drawing
        socket.on('draw-data', async ({ roomId, data }) => {
            // console.log(`🎨 Draw Data from ${socket.id} in ${roomId}`);
            // Broadcast drawing to everyone else in the room
            socket.to(roomId).emit('draw-data', data);

            try {
                if (data.action === 'clear') {
                    await Room.updateOne({ roomId }, { $set: { whiteboardObjects: [] } });
                    return;
                }
                const room = await Room.findOne({ roomId });
                if (room) {
                    const objIndex = room.whiteboardObjects.findIndex(obj => obj.id === data.id);
                    if (objIndex > -1) {
                        // Update existing object
                        await Room.updateOne(
                            { roomId },
                            { $set: { [`whiteboardObjects.${objIndex}`]: data } }
                        );
                    } else {
                        // Add new object
                        await Room.updateOne(
                            { roomId },
                            { $push: { whiteboardObjects: data } }
                        );
                    }
                }
            } catch (error) {
                console.error('Error saving drawing data:', error);
            }
        });

        // Handle Object Deletion
        socket.on('delete-object', async ({ roomId, objectId }) => {
            socket.to(roomId).emit('delete-object', objectId);
            try {
                await Room.updateOne(
                    { roomId },
                    { $pull: { whiteboardObjects: { id: objectId } } }
                );
            } catch (error) {
                console.error('Error deleting object:', error);
            }
        });

        // Handle Clear Canvas
        socket.on('clear-canvas', async ({ roomId }) => {
            console.log(`🧹 Clear Canvas in ${roomId}`);
            socket.to(roomId).emit('clear-canvas');
            try {
                await Room.updateOne({ roomId }, { $set: { whiteboardObjects: [] } });
            } catch (error) {
                console.error('Error clearing canvas:', error);
            }
        });

        // Handle Theme Toggle
        socket.on('toggle-theme', ({ roomId, darkMode }) => {
            // console.log(`🌓 Theme Toggle in ${roomId}: ${darkMode}`);
            socket.to(roomId).emit('toggle-theme', darkMode);
        });

        // Handle Chat Message
        socket.on('chat-message', async ({ roomId, message }) => {
            socket.to(roomId).emit('chat-message', message);
            try {
                await Room.updateOne({ roomId }, { $push: { chatMessages: message } });
            } catch (error) {
                console.error('Error saving chat message:', error);
            }
        });

        // Sync whiteboard zoom/pan across users
        socket.on('viewport-change', ({ roomId, viewport }) => {
            socket.to(roomId).emit('viewport-change', viewport);
        });

        // Sync per-language code editor content across users
        socket.on('code-change', async ({ roomId, language, code, userName }) => {
            const lang = normalizeLanguage(language);
            socket.to(roomId).emit('code-change', { language: lang, code, userName });
            try {
                const update = { [`codeBuffers.${lang}`]: code };
                if (lang === 'cpp') {
                    // Keep legacy field updated for backward compatibility
                    update.codeData = code;
                }
                await Room.updateOne({ roomId }, { $set: update });
            } catch (error) {
                console.error('Error saving code:', error);
            }
        });

        // Sync cursor positions per language across users
        socket.on('cursor-change', ({ roomId, language, userName, line, col }) => {
            const lang = normalizeLanguage(language);
            socket.to(roomId).emit('cursor-change', { language: lang, userName, line, col });
        });

        // Sync code execution output per language across users
        socket.on('code-output', ({ roomId, language, output, running }) => {
            const lang = normalizeLanguage(language);
            socket.to(roomId).emit('code-output', { language: lang, output, running });
        });

        // Broadcast participant's active view for presence indicators (does NOT force others to switch)
        socket.on('presence-view-change', ({ roomId, view }) => {
            const targetRoomId = roomId || socket.data.roomId;
            if (!targetRoomId) return;
            const activeView = normalizeView(view);

            if (!roomPresence.has(targetRoomId)) {
                roomPresence.set(targetRoomId, new Map());
            }
            roomPresence.get(targetRoomId).set(socket.id, {
                userId: socket.data.userId,
                name: socket.data.userName,
                activeView,
            });

            socket.to(targetRoomId).emit('presence-view-change', {
                socketId: socket.id,
                userId: socket.data.userId,
                name: socket.data.userName,
                activeView,
            });
        });

        // --- WebRTC Signaling ---

        // A peer wants to signal another peer (handshake)
        socket.on("sending-signal", payload => {
            // payload: { userToSignal, callerId, signal }
            io.to(payload.userToSignal).emit('user-joined-signal', {
                signal: payload.signal,
                callerId: payload.callerId,
                user: payload.user // pass caller info
            });
        });

        // A peer answers the signal
        socket.on("returning-signal", payload => {
            // payload: { signal, callerId }
            io.to(payload.callerId).emit('receiving-returned-signal', {
                signal: payload.signal,
                id: socket.id
            });
        });

        // Live Drawing / Cursor Events
        socket.on('interaction-start', ({ roomId, data }) => {
            // data: { x, y, color, width, userId }
            // console.log(`🖊️ Start from ${socket.id}`);
            socket.to(roomId).emit('interaction-start', { ...data, socketId: socket.id });
        });

        socket.on('interaction-update', ({ roomId, data }) => {
            // data: { x, y }
            // console.log(`🖊️ Update from ${socket.id}`);
            socket.to(roomId).emit('interaction-update', { ...data, socketId: socket.id });
        });

        socket.on('interaction-end', ({ roomId }) => {
            // console.log(`🖊️ End from ${socket.id}`);
            socket.to(roomId).emit('interaction-end', { socketId: socket.id });
        });

        // Sync object selections for multiplayer highlighting
        socket.on('selection-change', ({ roomId, objectIds, color, name }) => {
            socket.to(roomId).emit('selection-change', { socketId: socket.id, objectIds, color, name });
        });

        // Sync live cursors (high-frequency)
        socket.on('cursor-move', ({ roomId, data }) => {
            // data: { x, y, user, color }
            socket.to(roomId).volatile.emit('cursor-move', { ...data, socketId: socket.id });
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            console.log(`❌ User disconnected: ${socket.id}`);
        });
    });
};
