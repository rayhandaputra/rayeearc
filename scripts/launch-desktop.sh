#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/home/rayhan/Workspaces/Project/rayeetech/rayeearc"
BACKEND_DIR="/home/rayhan/Workspaces/Project/rayeetech/rayeearc-api-gateway"

FE_START_PORT="${PORT:-3009}"
FE_MAX_PORT=3029
API_START_PORT="${API_PORT:-3109}"
API_MAX_PORT=3129

PROFILE_DIR="${HOME}/.local/share/rayeearc-app"
FE_LOG_FILE="${HOME}/.local/share/rayeearc-server.log"
API_LOG_FILE="${HOME}/.local/share/rayeearc-api.log"

export PATH="/home/rayhan/.nvm/versions/node/v22.22.2/bin:/home/rayhan/.bun/bin:${PATH}"

port_in_use() {
  (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null
}

find_free_port() {
  local start_port="$1"
  local max_port="$2"
  for candidate in $(seq "${start_port}" "${max_port}"); do
    if ! port_in_use "${candidate}"; then
      echo "${candidate}"
      return 0
    fi
  done
  return 1
}

FE_PORT="$(find_free_port "${FE_START_PORT}" "${FE_MAX_PORT}")" || {
  echo "No free frontend port in range ${FE_START_PORT}-${FE_MAX_PORT}" >&2
  exit 1
}

API_PORT="$(find_free_port "${API_START_PORT}" "${API_MAX_PORT}")" || {
  echo "No free API port in range ${API_START_PORT}-${API_MAX_PORT}" >&2
  exit 1
}

FE_URL="http://localhost:${FE_PORT}/"
API_URL="http://localhost:${API_PORT}"

SERVER_PID=""
API_PID=""

cleanup() {
  for pid in "${SERVER_PID}" "${API_PID}"; do
    if [ -n "${pid}" ] && kill -0 "${pid}" 2>/dev/null; then
      kill "${pid}" 2>/dev/null || true
      wait "${pid}" 2>/dev/null || true
    fi
  done
}
trap cleanup EXIT INT TERM

wait_for_http() {
  local url="$1"
  local pid="$2"
  for _ in $(seq 1 50); do
    if curl -sf "${url}" >/dev/null 2>&1; then
      return 0
    fi
    if ! kill -0 "${pid}" 2>/dev/null; then
      return 1
    fi
    sleep 0.2
  done
  return 1
}

# 1. Start Backend API (Bun + Hono)
cd "${BACKEND_DIR}"
if [ ! -d "node_modules" ]; then
  bun install > "${API_LOG_FILE}" 2>&1
fi
PORT="${API_PORT}" bun run server.ts > "${API_LOG_FILE}" 2>&1 &
API_PID=$!
wait_for_http "${API_URL}/health" "${API_PID}"

# 2. Start Frontend SSR Server (React Router)
cd "${APP_DIR}"
if [ ! -f "build/server/index.js" ]; then
  pnpm run build > "${FE_LOG_FILE}" 2>&1
fi
PORT="${FE_PORT}" API_PORT="${API_PORT}" API_URL="${API_URL}" \
  ./node_modules/.bin/react-router-serve ./build/server/index.js > "${FE_LOG_FILE}" 2>&1 &
SERVER_PID=$!
wait_for_http "${FE_URL}" "${SERVER_PID}"

# 3. Jalankan Chrome standalone window dengan profile terisolasi agar proses menunggu sampai window ditutup
/usr/bin/google-chrome \
  --user-data-dir="${PROFILE_DIR}" \
  --app="${FE_URL}" \
  --no-first-run \
  --no-default-browser-check
