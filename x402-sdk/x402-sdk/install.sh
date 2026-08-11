#!/usr/bin/env bash

# Automatic Dependency Installer for x402-sdk
echo "============================================================"
echo "⚡ Installing x402-sdk dependencies into your project..."
echo "============================================================"

npm install \
  @txnlab/use-wallet-react@^4.0.0 \
  @perawallet/connect@^1.4.1 \
  @blockshake/defly-connect@^1.2.1 \
  lute-connect@^1.7.0 \
  @x402-avm/avm@^2.6.1 \
  @x402-avm/fetch@^2.6.1 \
  @x402-avm/core@^2.6.1 \
  algosdk@^3.0.0 \
  notistack@^3.0.1

echo ""
echo "============================================================"
echo "✅ All x402-sdk dependencies installed successfully!"
echo "Read INSTALL.md for usage instructions."
echo "============================================================"
