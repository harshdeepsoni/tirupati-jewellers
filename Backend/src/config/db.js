const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tirupati_jewellers';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
    });
    isConnected = true;
    console.log(`[MongoDB Connected] Host: ${conn.connection.host} | Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    isConnected = false;
    console.warn(`\n[MongoDB Notice] Could not connect to MongoDB at "${uri}".`);
    console.warn(`Reason: ${error.message}`);
    console.warn(`-> If you are using MongoDB Atlas, update MONGODB_URI in Backend/.env`);
    console.warn(`-> If you are running MongoDB locally, make sure mongod is started.\n`);
    return null;
  }
};

const getDBStatus = () => ({
  isConnected: mongoose.connection.readyState === 1,
  readyState: mongoose.connection.readyState,
  host: mongoose.connection.host || 'Disconnected',
  name: mongoose.connection.name || 'None'
});

module.exports = { connectDB, getDBStatus };
