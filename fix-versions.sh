#!/bin/bash

# Fix Expo package versions for optimal compatibility

echo "🔧 Fixing package versions for Expo compatibility..."

cd "$(dirname "$0")"

# Install the correct versions recommended by Expo
npm install --save \
  react@19.1.0 \
  react-dom@19.1.0

npm install --save-dev \
  @types/react@~19.1.10 \
  @types/react-dom@~19.1.7 \
  typescript@~5.9.2

echo ""
echo "✅ Packages updated! Restart the dev server:"
echo "   npx expo start"
