const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college-complaint';
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (!process.env.MONGO_URI && process.env.NODE_ENV !== 'production') {
      try {
        if (!mongoServer) {
          mongoServer = await MongoMemoryServer.create();
        }
        const conn = await mongoose.connect(mongoServer.getUri());
        console.log(`MongoDB Connected via in-memory server: ${conn.connection.host}`);
        return conn;
      } catch (fallbackError) {
        console.error(`MongoDB Connection Error: ${fallbackError.message}`);
        process.exit(1);
      }
    }

    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
