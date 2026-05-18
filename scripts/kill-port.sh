#!/usr/bin/env sh
PORT="${1:-4000}"
PIDS=$(lsof -ti ":$PORT" 2>/dev/null)
if [ -n "$PIDS" ]; then
  echo "Liberando puerto $PORT"
  kill -9 $PIDS 2>/dev/null
  sleep 1
fi
