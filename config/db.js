const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // The await keyword pauses the code until MongoDB responds
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    console.log(`🟢 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`🔴 Error: ${error.message}`);
    process.exit(1); // Kills the server if the database fails
  }
};

module.exports = connectDB;