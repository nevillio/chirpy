#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CREDS="$SCRIPT_DIR/../test-credentials/saul-better-call.json"
BASE="${BASE_URL:-http://localhost:8080}"
TOKEN_FILE="${TOKEN_FILE:-$SCRIPT_DIR/../.test-token}"

# Ignore "email already in use" on repeat runs; login will still fail loudly if the server is down
http --ignore-stdin POST "$BASE/api/users" @"$CREDS" >/dev/null 2>&1 || true

response="$(http --ignore-stdin POST "$BASE/api/login" @"$CREDS")"
jq -r '.token' <<< "$response" > "$TOKEN_FILE"
chmod 600 "$TOKEN_FILE"

# Print the refresh token if that's what you want to pass on stdout
jq -r '.refreshToken' <<< "$response"
