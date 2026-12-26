import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri === 'your_mongodb_atlas_connection_string') {
    throw new Error(
      'MONGO_URI is missing or still set to the placeholder value. Please configure server/.env with a valid MongoDB Atlas connection string.'
    );
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
