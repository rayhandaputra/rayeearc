# Desktop Launcher Port Fallback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the RayeeArc desktop shortcut prefer port 3009 and automatically use the next free port up to 3029.

**Architecture:** Change only `scripts/launch-desktop.sh`. Add a small Bash probe that checks TCP connectivity to `127.0.0.1`, choose the first free port, then let the existing build/serve/wait/Chrome flow run unchanged. Tests use a copied launcher with fake Chrome, so no desktop window opens.

**Tech Stack:** Bash, `/dev/tcp`, GNU `seq`, `curl`, `python3`, React Router serve.

## Global Constraints

- Workspace is not a git repository; do not run `git commit`.
- Modify only `scripts/launch-desktop.sh`.
- Preferred port is `3009`.
- Upper bound is `3029`.
- Environment variable `PORT`, when set, is the search start port.
- Chrome opens `http://localhost:<chosen-port>/`; it does not open `/rayeearc`.
- Do not change `.desktop`, `package.json`, `vite.config.ts`, or application routes.

---

### Task 1: Add free-port selection to launcher

**Files:**
- Modify: `scripts/launch-desktop.sh:4-6`
- Test: `/tmp/rayeearc-launcher-test.sh` (ephemeral harness, created by the steps below)

**Interfaces:**
- Consumes: existing `APP_DIR`, `PROFILE_DIR`, `LOG_FILE`, `PATH` export, `react-router-serve`, `curl`, and `/usr/bin/google-chrome` from `scripts/launch-desktop.sh`.
- Produces: `START_PORT`, `MAX_PORT`, `PORT`, `URL`, and `port_in_use()` for the remainder of the launcher.

- [ ] **Step 1: Write the failing test harness**

Create `/tmp/rayeearc-launcher-test.sh` with this exact content:

```bash
#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/home/rayhan/Workspaces/Project/rayeetech/rayeearc"
TMP="/tmp/rayeearc-launcher-test"

rm -rf "${TMP}"
mkdir -p "${TMP}"

cat > "${TMP}/fake-chrome" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
for arg in "$@"; do
  case "${arg}" in
    --app=*) printf '%s\n' "${arg#--app=}" ;;
  esac
done
EOF
chmod +x "${TMP}/fake-chrome"

sed \
  -e "s#/usr/bin/google-chrome#${TMP}/fake-chrome#" \
  -e "s#LOG_FILE=\"\${HOME}/.local/share/rayeearc-server.log\"#LOG_FILE=\"${TMP}/server.log\"#" \
  "${APP_DIR}/scripts/launch-desktop.sh" > "${TMP}/launcher.sh"
chmod +x "${TMP}/launcher.sh"

bash -n "${APP_DIR}/scripts/launch-desktop.sh"
bash -n "${TMP}/launcher.sh"

# Case 1: 3009 free. The launcher must choose 3009.
bash "${TMP}/launcher.sh" > "${TMP}/free.out" 2>&1
grep -qx 'http://localhost:3009/' "${TMP}/free.out"

# Case 2: 3009 occupied. The launcher must choose 3010.
python3 -m http.server 3009 --bind 127.0.0.1 >/dev/null 2>&1 &
occupied_pid=$!
sleep 0.3
bash "${TMP}/launcher.sh" > "${TMP}/occupied.out" 2>&1
kill "${occupied_pid}" 2>/dev/null || true
grep -qx 'http://localhost:3010/' "${TMP}/occupied.out"

# Case 3: search range exhausted. Start at 3028 and occupy 3028-3029.
python3 -m http.server 3028 --bind 127.0.0.1 >/dev/null 2>&1 &
first_pid=$!
python3 -m http.server 3029 --bind 127.0.0.1 >/dev/null 2>&1 &
second_pid=$!
sleep 0.3
set +e
PORT=3028 bash "${TMP}/launcher.sh" > "${TMP}/exhausted.out" 2>&1
status=$?
set -e
kill "${first_pid}" 2>/dev/null || true
kill "${second_pid}" 2>/dev/null || true
[ "${status}" -ne 0 ]
grep -q '3029' "${TMP}/exhausted.out"

printf 'port fallback tests passed\n'
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```bash
bash /tmp/rayeearc-launcher-test.sh
```

Expected: FAIL. `grep -qx 'http://localhost:3009/'` does not match because the current launcher opens `http://localhost:3000/`.

- [ ] **Step 3: Replace the fixed port setup with free-port selection**

In `scripts/launch-desktop.sh`, replace exactly:

```bash
PORT="${PORT:-3000}"
URL="http://localhost:${PORT}/"
```

with:

```bash
START_PORT="${PORT:-3009}"
MAX_PORT=3029
PORT=""
URL=""

port_in_use() {
  (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null
}

for candidate in $(seq "${START_PORT}" "${MAX_PORT}"); do
  if ! port_in_use "${candidate}"; then
    PORT="${candidate}"
    break
  fi
done

if [ -z "${PORT}" ]; then
  echo "No free port in range ${START_PORT}-${MAX_PORT}" >&2
  exit 1
fi

URL="http://localhost:${PORT}/"
```

Keep every other line unchanged, including the existing `PORT="${PORT}" ./node_modules/.bin/react-router-serve ...` line.

- [ ] **Step 4: Run the test to verify it passes**

Run:

```bash
bash /tmp/rayeearc-launcher-test.sh
```

Expected output:

```text
port fallback tests passed
```

- [ ] **Step 5: Verify the real launcher parses**

Run:

```bash
bash -n scripts/launch-desktop.sh
```

Expected: no output and exit status 0.

- [ ] **Step 6: Clean up the ephemeral test harness**

Run:

```bash
rm -rf /tmp/rayeearc-launcher-test /tmp/rayeearc-launcher-test.sh
```

Expected: no output and exit status 0.

## Self-review

- Spec coverage: preferred port 3009, upward scan to 3029, TCP probe, error on exhaustion, root URL, unchanged serve flow, and no desktop Chrome during tests are all covered by Task 1.
- Placeholder scan: no `TBD`, `TODO`, vague handling, or missing code blocks.
- Type consistency: `PORT` and `URL` are the only values consumed by the serve and Chrome commands; `START_PORT`, `MAX_PORT`, and `port_in_use()` are defined before use.
- Git note: commit steps are intentionally absent because the workspace is not a git repository.
