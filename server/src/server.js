import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error(
      '[StudySphere Server] Missing JWT_SECRET in server/.env. Refusing to start.'
    );
    process.exit(1);
  }

  try {
    await connectDB(process.env.MONGO_URI);
  } catch (err) {
    console.error(
      `[StudySphere Server] Failed to connect to MongoDB: ${err.message}`
    );
    console.error(
      '[StudySphere Server] Server will not start without an active database connection. Please verify MONGO_URI, database username/password, database name, and MongoDB Atlas Network Access IP allowlist.'
    );
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(
      `[StudySphere Server] Running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`
    );
  });

  const shutdown = async () => {
    console.log('[StudySphere Server] Shutting down gracefully...');
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
