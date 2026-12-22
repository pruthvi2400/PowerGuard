# Development Setup & Execution Guide

## Prerequisites
- Node.js >= 20.x
- npm >= 10.x

## Scripts
- `npm run dev`: Starts the Vite development server on port 3000 (`0.0.0.0:3000`).
- `npm run build`: Compiles TypeScript and packages production bundles into `dist/`.
- `npm run lint`: Verifies type integrity via `tsc --noEmit`.
- `npm start`: Runs the full-stack Express server (`node server.ts`).

## Environment Variables
- `PORT`: Server listening port (default: 3000).
- `GEMINI_API_KEY`: API key for Google GenAI operations (server-side only).
- `APP_URL`: Canonical URL of the deployment.
