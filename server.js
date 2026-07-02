const dotenv = require("dotenv");
dotenv.config();

const app = require("./app.js");
const redisClient = require("./config/redis.js");
const connectDB = require('./config/database.js');

const PORT = process.env.PORT;

async function startServer() {
  try {
    await connectDB();
    
    await redisClient.connect();

    console.log("Redis Connected");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Error starting the server:", error);
  }
}

startServer();

