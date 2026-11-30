#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=========================================================="
echo "  Starting KANAKKU — Voice AI Consumer Protection"
echo "  Speak up. Know the cost. Don't get overcharged."
echo "=========================================================="

cleanup() {
  echo ""
  echo "Shutting down KANAKKU servers..."
  kill $(jobs -p) 2>/dev/null || true
  exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 1. Start Backend API
echo "1. Starting FastAPI Backend on http://localhost:8000..."
cd "$DIR/backend"
PYTHONPATH=. "$DIR/backend/.venv/bin/uvicorn" app.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Wait briefly for backend to initialize
sleep 2

# 2. Start Frontend UI
echo "2. Starting Vite Frontend on http://localhost:5173..."
cd "$DIR/frontend"
npm run dev -- --host 0.0.0.0 &
FRONTEND_PID=$!

echo ""
echo "=========================================================="
echo "  KANAKKU is running!"
echo "  Frontend: http://localhost:5173"
echo "  API Docs: http://localhost:8000/docs"
echo "=========================================================="
echo "Press Ctrl+C to stop both servers."

wait
