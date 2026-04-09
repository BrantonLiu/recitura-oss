#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="${1:-/tmp/recitura-open-source}"

mkdir -p "$TARGET_DIR"

rsync -a --delete \
  --exclude '.git/' \
  --exclude 'node_modules/' \
  --exclude 'backend/node_modules/' \
  --exclude 'packages/**/node_modules/' \
  --exclude 'dist/' \
  --exclude 'backend/dist/' \
  --exclude '.angular/' \
  --exclude 'coverage/' \
  --exclude '.env' \
  --exclude '.env.local' \
  --exclude 'backend/.env' \
  --exclude 'backend/data/' \
  --exclude 'docs/.DS_Store' \
  --exclude 'docs/neumorphic-theme-studio/.env.local' \
  "$ROOT_DIR/" "$TARGET_DIR/"

printf 'Clean export prepared at %s\n' "$TARGET_DIR"
