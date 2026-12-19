import dotenv from 'dotenv';
import { createApp } from './src/app.js';
import { connectDB, disconnectDB } from './src/config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5001;

const startServer = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('Error: MONGODB_URI is missing. Copy server/.env.example to server/.env and configure it.');
    process.exit(1);
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    console.error('Error: JWT_SECRET must be set and at least 16 characters long.');
    process.exit(1);
  }

  await connectDB(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`PlaceTrack API running on http://localhost:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
