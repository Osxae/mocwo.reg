# Church Registration System

A registration system that stores user data in a local Excel file (`data.xlsx`) with a Node.js/Express backend.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Local Excel datastore (no Google credentials required)

This project now uses a local Excel file named `data.xlsx` as the datastore. The server will create `data.xlsx` with the required header row automatically on first run.

### 3. Configure Environment Variables

Create a `.env` file (optional) to override the port:

```bash
cp .env.example .env
```

Edit `.env` and set `PORT` if you want a custom port (default is `3000`):

```
PORT=3000
```

### 5. Start the Server

```bash
npm start
```

You should see:
```
✓ Created data.xlsx with header row
✓ Server running on http://localhost:3000
  Register: http://localhost:3000/register.html
  Admin:    http://localhost:3000/admin.html
```

### 6. Open in Browser

- **Registration Page**: http://localhost:3000/register.html
- **Admin Page**: http://localhost:3000/admin.html

### Admin access

The admin dashboard and the `/api/users` endpoint are protected with HTTP Basic Auth. Set credentials via environment variables in `.env`:

```
ADMIN_USER=admin
ADMIN_PASS=password
```

Default values are `admin` / `password` if not set — change these for production.

## Features

- **Register Page**: Submit form data (Name, Level, Residence, Email, Message)
- **Admin Page**: View all registrations in a table with auto-refresh every 30 seconds
-- **Local Excel datastore**: All data is saved to `data.xlsx` in the project root

## Development

For hot-reloading during development:

```bash
npm run dev
```

This requires `nodemon` (already in devDependencies).

## File Structure

```
.
├── server.js           # Express server using local Excel (`data.xlsx`) as datastore
├── register.html       # Registration form page
├── admin.html          # Admin dashboard page
├── style.css          # Shared stylesheet (optional)
├── package.json       # Dependencies
├── .env.example       # Environment template
├── data.xlsx          # Local Excel datastore (created automatically)
└── README.md          # This file

## Testing & Reset

- Run the automated test suite (posts 3 test registrations and verifies):

```bash
npm run test:automated
```

- Reset the data store (backs up existing `data.xlsx` to `backups/` and creates a fresh `data.xlsx` with header):

```bash
npm run reset-data
```

The server uses `data.xlsx` in the project root as the datastore. Use `npm run reset-data` to clear test data while keeping a timestamped backup.
```

## Troubleshooting

- **Server won't start / EADDRINUSE**: Another process is using the port. Stop other Node servers or change `PORT` in `.env`.
- **Cannot access Admin page**: Ensure you're supplying the correct Basic Auth credentials; the browser will prompt for username/password.
- **CORS error**: The server enables CORS; ensure your requests originate from `http://localhost:3000` or call the API directly from server-side code.

## License

ISC
