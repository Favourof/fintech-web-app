const dotenv = require("dotenv").config();

const envConfig = {
  mongodb_url: process.env.MONGO_URI,
  port: process.env.PORT,
  jwt_secret: process.env.JWT_SECRET,
  node_env: process.env.NODE_ENV,
};

module.exports = envConfig;
