#!/usr/bin/env bash
# OpenClaw Trading Dashboard — start both backend and frontend dev servers.
# Usage: cd ~/.openclaw/dashboard && bash start.sh

set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PYTHON="$HOME/.pyenv/versions/3.14.3/bin/python3"

cleanup() {
    echo "Shutting down..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# Start backend
echo "Starting backend on :3001..."
cd "$DIR/backend"
$PYTHON server.py &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend on :5173..."
cd "$DIR/frontend"
npx vite --host 0.0.0.0 &
FRONTEND_PID=$!

echo ""
echo "Dashboard: http://localhost:5173"
echo "API docs:  http://127.0.0.1:3001/docs"
echo ""
echo "Press Ctrl+C to stop."
wait
