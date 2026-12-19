import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
    {
        roomId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Room name is required'],
            trim: true,
            default: 'Study Room',
        },
        host: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
        whiteboardObjects: {
            type: Array,
            default: [],
        },
        chatMessages: {
            type: Array,
            default: [],
        },
        codeData: {
            type: String,
            default: '// Start coding here...',
        },
        codeBuffers: {
            cpp: {
                type: String,
                default: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Kyōsō!" << endl;\n    return 0;\n}\n',
            },
            python: {
                type: String,
                default: 'def main():\n    print("Hello, Kyōsō!")\n\n\nif __name__ == "__main__":\n    main()\n',
            },
        },
        activeLanguage: {
            type: String,
            enum: ['cpp', 'python'],
            default: 'cpp',
        },
    },
    {
        timestamps: true,
    }
);

const Room = mongoose.model('Room', roomSchema);

export default Room;
