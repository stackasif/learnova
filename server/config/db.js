import mongoose from 'mongoose';

// Connect to MongoDB Atlas using MONGODB_URI from .env
export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri === 'YOUR_MONGODB_ATLAS_CONNECTION_STRING') {
    throw new Error(
      'MONGODB_URI is missing or still set to the placeholder in server/.env. Please add your MongoDB Atlas connection string.'
    );
  }

  const connection = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
}
