# Aurelia 2027 Desktop App

Separate Electron desktop app wrapper for Aurelia 2027.

## Run in Desktop Window

```bash
cd app
npm install
npm start
```

When launched, `main.js` automatically connects to the `backend` (`http://127.0.0.1:4000`) and `frontend` (`http://127.0.0.1:3000`) — starting them automatically if they are not already running — and opens Aurelia 2027 in its own desktop window.

## Build Windows Installer (.exe)

```bash
cd app
npm run build
```

The installer will be generated in `app/dist/`.
