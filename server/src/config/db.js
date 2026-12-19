import mongoose from 'mongoose';

export const connectDB = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  return conn;
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
};
