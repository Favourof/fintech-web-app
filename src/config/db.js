const mongoose = require("mongoose");
const envConfig = require("./env");

const connectDB = async () => {
  try {
    await mongoose.connect(envConfig.mongodb_url);

    console.log("MongoDB connected");
  } catch (error) {
    console.error("Database connection error:", error);
    process.exit(1);
  }
};

module.exports = connectDB;
