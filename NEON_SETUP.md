# 🚀 Neon Database Setup for SandboxDB

This guide shows you how to set up Neon (serverless PostgreSQL) for your SandboxDB project.

## 1. Create a Neon Account & Project

1. **Sign up for Neon**: Go to [https://neon.tech](https://neon.tech)
2. **Create a new project**:
   - Project name: `sandboxdb`
   - Database name: `sandboxdb` (or leave default)
   - Region: Choose closest to your users

## 2. Get Your Database Connection String

1. **Go to your Neon dashboard**
2. **Navigate to "Connection Details"**
3. **Copy the connection string** - it looks like:
   ```
   postgresql://username:password@ep-xyz.us-east-2.aws.neon.tech/sandboxdb?sslmode=require
   ```

## 3. Configure Environment Variables

1. **Copy the example environment file**:
   ```bash
   cp apps/server/.env.example apps/server/.env
   ```

2. **Update the DATABASE_URL** in `apps/server/.env`:
   ```env
   DATABASE_URL=postgresql://your-username:your-password@ep-xyz.us-east-2.aws.neon.tech/sandboxdb?sslmode=require
   ```

3. **Set a strong JWT secret**:
   ```env
   JWT_SECRET=your-super-secure-random-string-here
   ```

## 4. Run Database Migrations

```bash
cd apps/server
npm run db:migrate
```

## 5. Start Your Application

```bash
# Start the server
npm run dev

# In another terminal, start the CLI
cd ../..
npm run cli
```

## 🎉 You're Ready!

Your SandboxDB is now running with Neon serverless PostgreSQL!

### Benefits of Using Neon:
- ✅ **Serverless**: Scales to zero, pay only for what you use
- ✅ **Instant**: Database ready in seconds
- ✅ **Branching**: Create database branches like Git
- ✅ **Fast**: Built for modern applications
- ✅ **Secure**: TLS encryption and connection pooling
- ✅ **Developer-friendly**: Great dashboard and monitoring

### Next Steps:
1. **Test the CLI**: `npm run cli register` to create your first user
2. **Add sources**: `npm run cli source add` to connect your databases
3. **Explore**: Use the web dashboard at `http://localhost:3000`

### Neon Features You Can Use Later:
- **Database Branching**: Create staging/dev branches
- **Read Replicas**: Scale read operations
- **Point-in-Time Recovery**: Restore to any moment
- **Autoscaling**: Handles traffic spikes automatically

Need help? Check the [Neon docs](https://neon.tech/docs) or [SandboxDB docs](./CLAUDE.md).