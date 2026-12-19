# Kyōsō

Real-time collaborative C++/Python code editor, shared whiteboard, and WebRTC voice/chat workspace built on the MERN stack.

---

## 1. Project Name & Description

**Kyōsō** lets multiple developers, students, or interviewers share a single browser room URL to write and run C++ or Python code, sketch architecture diagrams on a synced Fabric.js whiteboard, talk over peer-to-peer WebRTC voice, and chat — with room state persisted in MongoDB.

---

## 2. Features & Functionality

- **Dual-language Monaco code editor (`main.cpp` & `main.py`):**
  - Independent, synced per-language buffers and remote cursor decorations.
  - Remote execution via **Wandbox API** (`gcc-head` / `cpython-3.x`) with `stdin`, automatic compiler fallback, and `AbortController` cancel support.
- **Independent Code & Whiteboard views with background sync:**
  - Switching between **Code** and **Whiteboard** is independent per user (no forced room-wide view switches).
  - Both surfaces stay mounted so `code-change`, `draw-data`, `delete-object`, and `clear-canvas` listeners continue syncing in the background.
  - Live per-room `roomPresence` tracking shows a compact active-view badge (`Code` / `Whiteboard`) on each participant avatar.
  - Unread activity dots on the inactive view toggle plus throttled, auto-dismissing toast notifications flag background updates without spamming.
- **JWT-protected inline Groq code explanations (`POST /api/ai/explain`):**
  - **Explain** button next to **Run** sends the highlighted Monaco selection (or the active tab's full buffer) plus the latest compiler error / stderr when present.
  - Uses native Node `fetch` with an `AbortController` timeout (no `groq-sdk` dependency).
  - Renders explanations in a collapsible inline panel beside Console Output without overwriting either code buffer.
  - Aborts in-flight requests on **Cancel**, tab switch, or unmount.
  - Returns clean JSON errors: `503` if `GROQ_API_KEY` is missing, `429` on rate limits, `504` on timeout, and `400` on invalid input.
- **Collaborative Whiteboard (Fabric.js):**
  - Shared drawing, shapes, object updates/deletions, viewport sync, and room-wide clear.
- **WebRTC Voice & Persistent Socket.IO Chat:**
  - Peer-to-peer voice with mute toggle and mic loopback test.
  - Room chat persisted to MongoDB across reloads.
- **Authentication & Room Persistence:**
  - JWT email/password auth and optional Google OAuth 2.0.
  - Room metadata, per-language `codeBuffers`, `whiteboardObjects`, and `chatMessages` stored in MongoDB.

---

## 3. Technologies Used

### MERN Core
- **MongoDB** — Mongoose models & room/user persistence (`server/src/config/db.js`, `server/src/models/Room.js`, `server/src/models/User.js`)
- **Express 5** — REST API, JWT middleware & route handlers (`server/src/index.js`, `server/src/routes/`, `server/src/middleware/authMiddleware.js`)
- **React + Vite** — SPA UI, routing, auth context & build tooling (`client/src/App.jsx`, `client/src/pages/`, `client/src/components/`, `client/vite.config.js`)
- **Node.js (v22.19.0)** — ESM runtime with native `fetch` & `AbortController` (`server/src/index.js`, `server/src/routes/aiRoutes.js`)

### Additional Stack & Integrations
- **Socket.IO** — Real-time sync for code, cursors, whiteboard, chat, WebRTC signaling & `roomPresence` (`server/src/socket/socketHandler.js`, `client/src/services/socket.js`)
- **WebRTC** — Peer-to-peer room voice chat via `simple-peer` (`client/src/hooks/useVoiceChat.js`, `client/src/pages/Room.jsx`)
- **Monaco Editor** — Dual-tab `main.cpp` / `main.py` code editor (`client/src/components/CodeEditor.jsx`)
- **Fabric.js** — Interactive collaborative whiteboard canvas (`client/src/components/Whiteboard.jsx`)
- **Tailwind CSS** — Layout and utility styling alongside flat matte design tokens (`client/src/index.css`)
- **Axios** — JWT-authenticated REST API client (`client/src/services/api.js`)
- **Wandbox API** — Remote C++ and Python compilation/execution (`client/src/components/CodeEditor.jsx`)
- **Groq API** — Server-side inline code & stderr explanations (`server/src/routes/aiRoutes.js`)

---

## 4. Application Architecture

```text
+-----------------------------------+        REST (Axios + JWT)         +----------------------------------+
|             client/               | --------------------------------> |             server/              |
|  React + Vite + Tailwind CSS      |                                   |  Node.js v22.19.0 + Express 5    |
|  - Home, Login, Signup, Dashboard | <-------------------------------> |  - authRoutes / roomRoutes       |
|  - Room: CodeEditor (Monaco)      |        Socket.IO (WS)             |  - aiRoutes (POST /api/ai/explain|
|          Whiteboard (Fabric.js)   |  code-change, draw-data,          |  - socketHandler (roomPresence)  |
|          Chat + WebRTC Voice      |  presence-view-change, chat, ...  |                                  |
+-----------------+-----------------+                                   +----------+-----------+-----------+
                  |                                                                |           |
                  | HTTPS POST (Wandbox)                                  Mongoose |           | Native fetch
                  v                                                                v           v (Bearer key)
         +-----------------+                                              +------------+  +------------+
         |   Wandbox API   |                                              |  MongoDB   |  |  Groq API  |
         | (gcc / cpython) |                                              | (Rooms,    |  | (Explain)  |
         +-----------------+                                              |  Users)    |  +------------+
                                                                          +------------+
```

### Folder Breakdown
- `client/src/pages/` — `Home.jsx`, `Login.jsx`, `Signup.jsx`, `Dashboard.jsx`, `Room.jsx`
- `client/src/components/` — `CodeEditor.jsx`, `Whiteboard.jsx`, `Chat.jsx`, `Logo.jsx`, `CommandPalette.jsx`, `Toast.jsx`
- `client/src/components/landing/` — `Hero.jsx`, `Features.jsx`, `HowItWorks.jsx`, `WhyVoxa.jsx`, `CTA.jsx`, `Footer.jsx`
- `client/src/services/` — `api.js` (Axios + JWT interceptor), `socket.js` (Socket.IO client)
- `server/src/routes/` — `authRoutes.js`, `roomRoutes.js`, `aiRoutes.js`
- `server/src/controllers/` — `authController.js`, `roomController.js`
- `server/src/middleware/` — `authMiddleware.js` (`protect`)
- `server/src/models/` — `Room.js`, `User.js`
- `server/src/socket/` — `socketHandler.js` (room sync, WebRTC signaling, `roomPresence`)

---

## 5. Setup & Installation Instructions

### Prerequisites
- Node.js `v22.19.0` (or Node 18+ with native `fetch` and `AbortController`)
- MongoDB (local instance or MongoDB Atlas URI)
- Optional: a free Groq API key for inline **Explain Code** (endpoint returns a clean `503` if unset)

### Install Dependencies

```powershell
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### Configure Environment Variables

Copy the example templates and fill in your local values (never commit real `.env` files):

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

- **`server/.env`** (see [server/.env.example](server/.env.example)):
  - `PORT` — API server port (default `5001`)
  - `MONGO_URI` — MongoDB connection string
  - `JWT_SECRET` — secret used to sign/verify JWTs
  - `CLIENT_URL` — frontend origin for CORS (default `http://localhost:5173`)
  - `SERVER_URL` — backend base URL (default `http://localhost:5001`)
  - `NODE_ENV` — `development` or `production`
  - `GROQ_API_KEY` — Groq API key (used **only** inside `server/src/routes/aiRoutes.js`)
  - `GROQ_MODEL` — defaults to `openai/gpt-oss-120b`
  - Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `LANTERN_PROJECT_KEY`, `LANTERN_COLLECTOR_URL`
- **`client/.env`** (see [client/.env.example](client/.env.example)):
  - `VITE_SERVER_URL` — backend base URL (default `http://localhost:5001`)

---

## 6. Instructions to Run the Application

Open two terminals from the repository root.

### Terminal 1 — Backend (port `5001`)

```powershell
# PowerShell
cd server
npm run dev
```

```bash
# bash / macOS / Linux
cd server && npm run dev
```

### Terminal 2 — Frontend (port `5173`)

```powershell
# PowerShell
cd client
npm run dev
```

```bash
# bash / macOS / Linux
cd client && npm run dev
```

Then open `http://localhost:5173`.

### Verification Commands

```powershell
# Syntax check server files
node --check server/src/index.js
node --check server/src/routes/aiRoutes.js
node --check server/src/socket/socketHandler.js

# Build frontend
npm --prefix client run build
```

---

## 7. Screenshots / Demonstration

### Landing Page
Flat matte developer-tool landing page with left-aligned copy, a single **Create a room** CTA, a static split preview of the Code Editor + Whiteboard workspace, and concrete feature cards.

![Landing page](docs/screenshots/landing.png)

### Sign In (Dark Autofill Styling)
JWT email/password login and Google OAuth entry point styled with flat `#161920` surfaces, `#262A34` borders, solid `#10B981` accent, and `:-webkit-autofill` overrides so saved browser credentials stay dark.

![Sign in page](docs/screenshots/login.png)

### Dashboard
Authenticated workspace hub to create a new room, join an existing session with a 6-character code, or reopen recent rooms stored in MongoDB.

![Dashboard](docs/screenshots/dashboard.png)

### Room — Collaborative Whiteboard & Chat
Shared Fabric.js canvas with drawing tools, minimal **Canvas is Empty** hint (`P` Draw, `H` Pan, `Ctrl+Scroll` Zoom), zoom controls, light/dark toggle, and the persistent Socket.IO **Chat** sidebar.

![Collaborative whiteboard and chat](docs/screenshots/room-whiteboard.png)

### Two-Browser Independent Views (Live Wandbox Compilation)
Side-by-side session in the same room (`NQHUXB`): the left user stays on **Code** while running `main.cpp` via Wandbox (`Compiling & running...` with abortable **Stop** button), and the right user works on the **Whiteboard**. Header avatar badges show each participant's active surface (`Code` / `Whiteboard`).

![Independent views during live Wandbox run](docs/screenshots/room-independent-views-running.png)

### Two-Browser Independent Views (Output & Light Theme Whiteboard)
After execution finishes, the left user receives `Hello, Kyōsō!` in `CONSOLE OUTPUT (MAIN.CPP)` while the right user independently toggles the whiteboard to light mode and draws shapes — with zero forced view switches.

![Independent views with output and light theme whiteboard](docs/screenshots/room-independent-views-output.png)

### Room — Inline Groq AI Explanation
Fullscreen Code Editor showing `main.cpp` output alongside the collapsible **AI Explanation (`MAIN.CPP`)** panel returned by `POST /api/ai/explain` (Groq), breaking down the code in structured bullet points without modifying the editor buffer.

![Code editor with inline Groq AI Explanation panel](docs/screenshots/room-code-explain.png)

---

## 8. AI Development Experience (Code0)

The **Frigga Code0** VS Code extension (`frigga.code0`) was used alongside standard developer tools to index the Kyōsō repository graph and reason across client/server boundaries without losing sight of socket event contracts, route middleware, or unused legacy files. Having the indexed workspace context made it faster to trace data flow between `client/src/pages/Room.jsx`, `server/src/socket/socketHandler.js`, `client/src/services/api.js`, and `server/src/routes/aiRoutes.js` before editing code, and every change was verified independently with `node --check`, `npm --prefix client run build`, and live browser checks.

---

## 9. Specific Code0 Development Tasks

### 1. Tracing `roomPresence` and `presence-view-change` across `socketHandler.js` and `Room.jsx`
- **Task:** Keep Code and Whiteboard view switching independent per user while displaying each participant's active view badge and background activity dots.
- **How Code0 Helped:** Located every `'view-change'` listener and emitter across `server/src/socket/socketHandler.js` and `client/src/pages/Room.jsx` so the forced room-wide view switch could be cleanly replaced with `roomPresence` + `presence-view-change`.
- **Independent Verification:** Searched `server/src` and `client/src` to confirm zero remaining `'view-change'` references, ran `node --check server/src/socket/socketHandler.js`, and ran `npm --prefix client run build`.
- **Final Outcome:** Users switch freely between Code and Whiteboard while background listeners stay active, avatar badges show each teammate's active surface, and unread dots / throttled toasts flag updates on the inactive view.

### 2. Inspecting the `fabric.EraserBrush` warning in `Whiteboard.jsx`
- **Task:** Investigate the Vite build warning indicating `EraserBrush` is not exported from `node_modules/fabric/dist/index.min.mjs`.
- **How Code0 Helped:** Pinpointed the import/instantiation site at `client/src/components/Whiteboard.jsx` and surfaced how the whiteboard tool state and `ToolBtn` styling connect to it.
- **Independent Verification:** Confirmed the exact build warning output from `npm --prefix client run build` (`[IMPORT_IS_UNDEFINED] ... Whiteboard.jsx:92:36`).
- **Final Outcome:** Documented as a known Fabric v7 compatibility warning to replace with a custom path-erase or composite destination-out stroke handler without disrupting existing draw/sync behavior.

### 3. Auditing `aiRoutes.js` error handling (`503`, `429`, `504`, `400`)
- **Task:** Verify that `POST /api/ai/explain` handles missing keys, invalid inputs, rate limits, and timeouts safely without leaking secrets to the client.
- **How Code0 Helped:** Reviewed the JWT `protect` middleware integration, payload validation (`language` restricted to `'cpp'` / `'python'`), native `fetch` timeout `AbortController`, and status code mapping.
- **Independent Verification:** Ran `node --check server/src/routes/aiRoutes.js`, searched `server/src` and `client/src` to verify `GROQ_API_KEY` appears only inside `server/src/routes/aiRoutes.js`, and verified the client build.
- **Final Outcome:** Clean, predictable JSON error responses for `503` (missing/placeholder key), `400` (invalid language/empty input), `429` (Groq rate limit), and `504` (request timeout).

### 4. Auditing UI styling and unused files (`LiveBoardDemo.jsx`)
- **Task:** Strip generic template styling (purple gradients, blur orbs, glowing shadows, eyebrow pills) and move the app to a flat matte `#0F1115` / `#161920` / `#262A34` / `#10B981` aesthetic.
- **How Code0 Helped:** Mapped styling tokens and leftover violet hex references across `Home.jsx`, `landing/*`, `Dashboard.jsx`, `Room.jsx`, `Whiteboard.jsx`, `CodeEditor.jsx`, `Chat.jsx`, `Login.jsx`, and `Signup.jsx`, and flagged `LiveBoardDemo.jsx` as no longer imported.
- **Independent Verification:** Ran string audits for removed violet hexes/gradient classes and confirmed `npm --prefix client run build` succeeded with zero new errors.
- **Final Outcome:** Unified matte developer-tool aesthetic across landing, auth, dashboard, and room views with dark `:-webkit-autofill` overrides and `Space Grotesk` + `JetBrains Mono` typography.

---

## Testing & Known Limitations

### Verified Workflows
- Independent Code and Whiteboard views across multiple browser windows (switching one user does not force the other).
- Background sync for `code-change` and whiteboard events while the other view is hidden, with unread dots and throttled toast notifications.
- `main.cpp` and `main.py` execution via Wandbox with `stdin` and abortable runs.
- Inline Groq **Explain** request flow (selection vs full file, latest stderr forwarding, **Cancel** abort, tab-switch abort, and `503` handling when `GROQ_API_KEY` is unset).
- `node --check` on modified server files and `npm --prefix client run build` passing cleanly.
- Verified `GROQ_API_KEY` is referenced only inside `server/` and never bundled into `client/`.

### Known Limitations
- **Single file per language:** The editor provides `main.cpp` and `main.py` tabs rather than a full multi-file explorer.
- **In-memory presence:** `roomPresence` is stored in a server-side `Map` (sufficient for single-instance deployment; multi-instance horizontal scaling would require a Redis adapter/store).
- **Pre-existing build warnings:** `Whiteboard.jsx` logs an `EraserBrush` undefined-import warning under Fabric v7, and the production Vite bundle emits a chunk-size warning (>500 kB) due to bundled Monaco/Three/Fabric dependencies.
- **Unused legacy file:** `client/src/components/landing/LiveBoardDemo.jsx` is no longer imported by the redesigned landing page.
