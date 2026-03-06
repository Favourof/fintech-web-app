const app = require("./app");
const connectDB = require("./config/db");
const envConfig = require("./config/env");

const PORT = envConfig.port || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
