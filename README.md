# Secure Connect and Communication Platform (Lab 4)

A backend server application built with **Node.js**, **Express.js**, **JWT**, **bcrypt**, **dotenv**, and **Socket.IO** implementing stateless authentication, role-based access control (RBAC), a protected Notes CRUD API, event-driven logging via Node.js `EventEmitter`, and real-time room-based chat.

## Tech Stack

- **Node.js** & **Express.js** — Server runtime, routing, and middleware
- **bcrypt** — Password hashing and verification
- **jsonwebtoken** — Stateless JWT authentication (`Bearer` header or `token` cookie)
- **dotenv** — Environment variable management
- **socket.io** — Real-time bidirectional chat
- **Node.js `events` (`EventEmitter`)** — Event-driven activity logging
- **JSON file store** (`data/`) — Lightweight local persistence

## Project Structure

```text
.
├── events/
│   └── appEvents.js        # Custom EventEmitter listeners
├── middleware/
│   └── auth.js             # authenticateToken & authorizeRole (RBAC)
├── routes/
│   ├── auth.js             # Signup, login, profile, admin routes
│   └── notes.js            # Protected Notes CRUD routes
├── socket/
│   └── chat.js             # Socket.IO room chat handlers
├── tests/
│   └── verify.js           # End-to-end API verification script
├── utils/
│   └── store.js            # JSON collection read/write & ID generator
├── .env.example            # Sample environment variables
├── package.json
└── server.js               # Express + HTTP + Socket.IO entry point
```

## Setup & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and adjust values as needed:
   ```env
   PORT=5001
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=1h
   ```
   > **Note (macOS):** Port `5000` is often occupied by macOS AirPlay Receiver (`ControlCenter`). Use `5001` in `.env`, or disable **AirPlay Receiver** in **System Settings → General → AirDrop & Handoff** to use `5000`.

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Run verification tests:**
   ```bash
   npm test
   ```

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register a user (`username`, `email`, `password`, optional `role`) |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`), returns JWT and sets `token` cookie |
| `GET` | `/api/auth/profile` | Authenticated | Returns the decoded user payload |
| `GET` | `/api/auth/admin` | `admin` role | RBAC-protected admin route |

### Notes (`/api/notes`)

All `/api/notes` routes require a valid JWT via `Authorization: Bearer <token>` or `Cookie: token=<token>`. Requests without a token return `403` (`{"message": "No token provided"}`).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/notes` | List notes owned by the user (admins see all notes) |
| `POST` | `/api/notes` | Create a note (`title`, `content`) |
| `PUT` | `/api/notes/:id` | Update a note (owner or admin only) |
| `DELETE` | `/api/notes/:id` | Delete a note (owner or admin only) |

## Real-Time Chat (Socket.IO)

- **`join_room`** `(room = 'general')` — Joins a chat room.
- **`send_message`** `({ room = 'general', username = 'Anonymous', message })` — Broadcasts `receive_message` to the room and emits `chat:message`.
- **`receive_message`** — Payload `{ room, username, message, timestamp }` emitted to room members.

## EventEmitter Events

Handled in `events/appEvents.js`:
- `user:registered`
- `user:loggedIn`
- `note:created`
- `note:updated`
- `note:deleted`
- `chat:message`
