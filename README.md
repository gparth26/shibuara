# Shibaura Machine Dashboard — frontend prototype

A React + TypeScript dashboard prototype for monitoring and editing approved machine parameters.

## Run locally (Windows PowerShell)

1. Install Node.js LTS if it is not already installed: https://nodejs.org/
2. Extract this project and open the `shibaura-dashboard` folder in VS Code.
3. In the VS Code terminal, run:

```powershell
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Current scope

- Three sample Shibaura machines
- Machine selection and sample operating metrics
- Parameter list with search
- Edit dialog with numeric range validation and a confirmation step
- Responsive layout

## Important: demo only

The dashboard currently uses `src/data/mockData.ts`. Editing a value only updates React state in the current browser session. It does **not** connect to Firebase, an OPC UA server, or a physical machine.

Before enabling real writes, implement:
- Firebase Authentication and role-based authorization
- A backend/edge command queue (the browser must not connect directly to OPC UA)
- An allowlist of writable OPC UA node IDs and engineering-approved ranges
- Machine-state/interlock validation, command expiry, audit logging and read-back verification

Do not put Firebase service-account credentials or OPC UA credentials in frontend code.

## Next integration step

Connect this UI to your existing Firebase project. The implementation depends on whether that project uses **Cloud Firestore** or **Realtime Database**.
