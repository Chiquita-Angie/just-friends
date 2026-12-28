#!/bin/zsh
cd "$(dirname "$0")"
node scripts/update-dan-deploy.mjs
echo ""
read -k 1 "?Tekan tombol apa saja untuk menutup jendela ini..."
