#!/bin/bash

# Link Creator Mobile - Setup Script

echo "🚀 Setting up Link Creator Mobile App..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please configure your Google OAuth credentials in .env file"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Configure Google OAuth credentials in .env file"
echo "2. Run 'npm start' to start the development server"
echo "3. Scan the QR code with Expo Go app on your mobile device"
echo ""
echo "For more information, check README.md"
