#!/bin/sh
set -e

echo "🚀 Starting application..."

# Run Prisma migrations
echo "📦 Running database migrations..."
npx prisma@5.22.0 migrate deploy

# Start the application
echo "✅ Starting Node.js application..."
exec node dist/app.js
