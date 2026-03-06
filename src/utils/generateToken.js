const jwt = require("jsonwebtoken");
const envConfig = require("../config/env");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, envConfig.jwt_secret, { expiresIn: "7d" });
};

module.exports = generateToken;
