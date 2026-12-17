const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pairup';
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    if ((process.env.MONGO_URI || '').includes('mongodb+srv://')) {
      console.error(
        'Hint: For MongoDB Atlas, verify your username, password, database name, and IP Network Access whitelist.'
      );
    }
    process.exit(1);
  }
};

module.exports = connectDB;
