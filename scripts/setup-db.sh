#!/usr/bin/env bash
set -e

if [ ! -f .env ]; then
  echo "⚠️  Error: .env file not found. Please create one based on .env.example before running this script."
  exit 1
fi

echo "🚀 Starting database setup..."

echo "🔄 Running Prisma migrations..."
npx prisma migrate dev --name init

echo "🌱 Seeding database..."
npx prisma db seed

echo "✅ Database migration and seeding completed successfully."