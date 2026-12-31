import mongoose from 'mongoose';

let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    const { host, name } = mongoose.connection;
    console.log(
      `[StudySphere DB] Connected to MongoDB (host: ${host}, db: ${name})`
    );
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[StudySphere DB] Reconnected to MongoDB');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[StudySphere DB] MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[StudySphere DB] Connection error: ${err.message}`);
  });
}

export async function connectDB(uri = process.env.MONGO_URI) {
  const trimmedUri = typeof uri === 'string' ? uri.trim() : '';
  if (!trimmedUri) {
    throw new Error(
      'MONGO_URI is empty or missing. Add your MongoDB Atlas connection string to server/.env.'
    );
  }

  if (
    !trimmedUri.startsWith('mongodb://') &&
    !trimmedUri.startsWith('mongodb+srv://')
  ) {
    throw new Error(
      'MONGO_URI must start with "mongodb://" or "mongodb+srv://".'
    );
  }

  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);
  attachConnectionListeners();

  const conn = await mongoose.connect(trimmedUri, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  return conn;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
