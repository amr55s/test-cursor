#!/bin/bash

echo "🚀 Setting up MyClass development environment..."

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install pnpm first:"
    echo "npm install -g pnpm"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env with your actual configuration values"
else
    echo "✅ .env file already exists"
fi

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "⚠️  PostgreSQL is not running. Starting with Docker Compose..."
    docker-compose up -d postgres
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
fi

# Set up database
echo "🗄️  Setting up database..."
pnpm db:push

# Seed database with test data
echo "🌱 Seeding database with test data..."
pnpm db:seed

echo "✅ Setup complete!"
echo ""
echo "🎉 You can now start the development server:"
echo "pnpm dev"
echo ""
echo "📚 Test accounts:"
echo "- Instructor: instructor@example.com"
echo "- Student 1: student1@example.com"
echo "- Student 2: student2@example.com"
echo ""
echo "🔧 Optional services:"
echo "- File Drop Service: cd packages/file-drop-service && pnpm dev"
echo "- Storage (MinIO): docker-compose up -d minio"
echo ""
echo "🌐 Access the application at: http://localhost:3000"