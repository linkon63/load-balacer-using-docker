# Prisma Setup and Migration Guide

This guide covers how to set up Prisma with SQLite and manage database migrations step by step.

## Table of Contents

1. [Initial Setup](#initial-setup)
2. [Creating Migrations](#creating-migrations)
3. [Managing Migrations](#managing-migrations)
4. [Common Migration Scenarios](#common-migration-scenarios)
5. [Best Practices](#best-practices)
6. [Troubleshooting](#troubleshooting)

---

## Initial Setup

### Step 1: Install Prisma

```bash
# Using npm
npm install prisma --save-dev
npm install @prisma/client

# Using pnpm
pnpm add -D prisma
pnpm add @prisma/client

# Using yarn
yarn add -D prisma
yarn add @prisma/client
```

### Step 2: Initialize Prisma

```bash
npx prisma init
```

This creates:
- `prisma/` directory
- `prisma/schema.prisma` - Your database schema
- `.env` file - Environment variables

### Step 3: Configure Database Provider

Edit `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"  // or "postgresql", "mysql", etc.
  url      = env("DATABASE_URL")
}
```

### Step 4: Set Database URL in .env

```env
# For SQLite (file-based)
DATABASE_URL="file:./dev.db"

# For PostgreSQL
# DATABASE_URL="postgresql://user:password@localhost:5432/mydb"

# For MySQL
# DATABASE_URL="mysql://user:password@localhost:3306/mydb"
```

### Step 5: Define Your Schema

Add your models to `prisma/schema.prisma`:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  products  Product[]
}

model Product {
  id        Int      @id @default(autoincrement())
  name      String
  price     Float
  userId    Int
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Step 6: Generate Prisma Client

```bash
npx prisma generate
```

This generates the Prisma Client in `node_modules/@prisma/client` based on your schema.

### Step 7: Create Initial Migration

```bash
npx prisma migrate dev --name init
```

This:
- Creates a new migration in `prisma/migrations/`
- Applies the migration to your database
- Regenerates the Prisma Client

---

## Creating Migrations

### Adding a New Model

1. **Modify the schema** in `prisma/schema.prisma`:

```prisma
model Category {
  id        Int      @id @default(autoincrement())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

2. **Create and apply migration**:

```bash
npx prisma migrate dev --name add_category_model
```

3. **Verify migration**:

```bash
npx prisma migrate status
```

### Adding a Field to Existing Model

1. **Modify the schema**:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  age       Int?     // New optional field
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

2. **Create migration**:

```bash
npx prisma migrate dev --name add_age_to_user
```

### Changing a Field Type

1. **Modify the schema**:

```prisma
model Product {
  id        Int      @id @default(autoincrement())
  name      String
  price     Decimal  // Changed from Float to Decimal
  userId    Int
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

2. **Create migration**:

```bash
npx prisma migrate dev --name change_price_to_decimal
```

### Adding Relations

1. **Modify the schema**:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  profile   Profile? // New one-to-one relation
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Profile {
  id        Int      @id @default(autoincrement())
  bio       String
  userId    Int      @unique
  user      User     @relation(fields: [userId], references: [id])
}
```

2. **Create migration**:

```bash
npx prisma migrate dev --name add_profile_relation
```

---

## Managing Migrations

### View Migration History

```bash
# List all migrations
npx prisma migrate status

# View migration files
ls prisma/migrations/
```

### Resolve Migration Conflicts

If you encounter migration conflicts:

```bash
# Resolve the conflict manually in the migration file
# Then mark it as resolved
npx prisma migrate resolve --applied "migration_name"
```

### Reset Database (Development Only)

⚠️ **Warning**: This deletes all data in your database!

```bash
npx prisma migrate reset
```

### Rollback a Migration

Prisma doesn't support automatic rollbacks, but you can:

1. **Manual rollback** by creating a new migration that reverses the changes:

```bash
npx prisma migrate dev --name revert_previous_changes
```

2. **Edit the migration SQL** in `prisma/migrations/` directly (advanced)

### Deploy Migrations to Production

```bash
# Apply pending migrations
npx prisma migrate deploy
```

This is safe for production as it doesn't generate the client or modify the schema.

---

## Common Migration Scenarios

### Scenario 1: Renaming a Field

**Approach 1: Two-step migration (Recommended)**

```bash
# Step 1: Add new field
npx prisma migrate dev --name add_new_field_name

# Step 2: Copy data and remove old field (manually or in app)
# Then create migration to remove old field
npx prisma migrate dev --name remove_old_field_name
```

**Approach 2: Use Prisma's rename feature**

```prisma
model User {
  id       Int    @id @default(autoincrement())
  fullName String // Renamed from 'name'
}
```

### Scenario 2: Adding a Required Field with Default

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  status    String   @default("active") // New required field with default
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

```bash
npx prisma migrate dev --name add_status_with_default
```

### Scenario 3: Changing Unique Constraints

```prisma
model User {
  id       Int    @id @default(autoincrement())
  email    String @unique
  username String @unique // New unique field
  name     String
}
```

```bash
npx prisma migrate dev --name add_unique_username
```

---

## Best Practices

### 1. Use Descriptive Migration Names

```bash
# Good
npx prisma migrate dev --name add_user_profile_relation
npx prisma migrate dev --name change_price_field_to_decimal

# Avoid
npx prisma migrate dev --name update
npx prisma migrate dev --name fix
```

### 2. Review Migration Files

Always check the generated SQL in `prisma/migrations/` before committing:

```bash
cat prisma/migrations/<timestamp>_migration_name/migration.sql
```

### 3. Test Migrations in Development

Always test migrations in a development environment before applying to production.

### 4. Keep Migrations in Version Control

Commit the entire `prisma/` directory to version control:

```bash
git add prisma/
git commit -m "Add user profile relation"
```

### 5. Use Environment-Specific Databases

```env
# .env (development)
DATABASE_URL="file:./dev.db"

# .env.production (production)
DATABASE_URL="postgresql://user:password@prod-server:5432/prod-db"
```

### 6. Generate Client After Schema Changes

Always regenerate the Prisma Client after schema changes:

```bash
npx prisma generate
```

### 7. Use Prisma Studio for Development

```bash
npx prisma studio
```

This opens a GUI to view and edit your database data.

---

## Troubleshooting

### Issue: Migration Fails with "Foreign Key Constraint"

**Solution**: Ensure related tables exist before adding foreign keys. Create migrations in the correct order.

### Issue: "P3006: Migration failed to apply"

**Solution**: 
```bash
# Check migration status
npx prisma migrate status

# Reset database (development only)
npx prisma migrate reset
```

### Issue: Client Out of Sync

**Solution**: Regenerate the client:
```bash
npx prisma generate
```

### Issue: SQLite Database Locked

**Solution**: Ensure no other process is using the database. Close Prisma Studio or other connections.

### Issue: Migration Name Too Long

**Solution**: Use shorter, descriptive names:
```bash
npx prisma migrate dev --name add_user_role
```

---

## Useful Commands Reference

```bash
# Initialize Prisma
npx prisma init

# Generate Prisma Client
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name <migration_name>

# Apply migrations in production
npx prisma migrate deploy

# Reset database (development)
npx prisma migrate reset

# View migration status
npx prisma migrate status

# Open Prisma Studio
npx prisma studio

# Format schema
npx prisma format

# Validate schema
npx prisma validate
```

---

## Project-Specific Setup for This Project

### Current Configuration

- **Database**: SQLite
- **Location**: `prisma/dev.db`
- **Schema File**: `prisma/schema.prisma`
- **Migrations Directory**: `prisma/migrations/`

### Adding New Models

1. Edit `prisma/schema.prisma`
2. Run: `npx prisma migrate dev --name describe_your_changes`
3. Run: `npx prisma generate`

### Development Workflow

```bash
# 1. Make schema changes
# Edit prisma/schema.prisma

# 2. Create migration
npx prisma migrate dev --name descriptive_name

# 3. Regenerate client
npx prisma generate

# 4. Test your application
npm run dev
```

### Production Deployment

```bash
# Build application
npm run build

# Apply migrations
npx prisma migrate deploy

# Start application
npm start
```

---

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma Migrations Guide](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
