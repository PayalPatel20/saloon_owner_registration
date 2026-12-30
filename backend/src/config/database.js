const mongoose = require("mongoose");

async function connectDatabase() {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is missing. Add it to backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URL, {
    dbName: process.env.DB_NAME || "saloon_registration",
  });

  console.log("MongoDB connected");
}

module.exports = connectDatabase;
