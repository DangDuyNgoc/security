#!/bin/bash

# Directory where encrypted files are stored
ENCRYPTED_DIR="./storage/encrypted"

# Check if directory exists
if [ ! -d "$ENCRYPTED_DIR" ]; then
  echo "Error: Directory $ENCRYPTED_DIR does not exist."
  echo "Please encrypt a file first via the Web UI."
  exit 1
fi

# Find the most recently modified file in the directory
LATEST_FILE=$(ls -t "$ENCRYPTED_DIR"/*.enc 2>/dev/null | head -n1)

if [ -z "$LATEST_FILE" ]; then
  echo "No .enc files found in $ENCRYPTED_DIR"
  echo "Please encrypt a file first via the Web UI."
  exit 1
fi

echo "Found latest encrypted file: $LATEST_FILE"
echo "Corrupting file..."

# Append a dummy byte to the file to break its integrity (hash mismatch)
echo " " >> "$LATEST_FILE"

echo "✅ File corrupted successfully!"
echo "Now try to DECRYPT this file in the Web UI."
echo "You should see an Integrity Check error."
