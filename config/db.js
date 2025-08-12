// Database connection configuration
// Establishes connection to MongoDB using Mongoose

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Ensure we have a MongoDB URI
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/blog-app";

    if (!mongoURI || mongoURI === "undefined") {
      throw new Error(
        "MongoDB URI is not defined. Please check your .env file."
      );
    }

    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("Database connection error:", error.message);
    console.log("Please ensure:");
    console.log("1. MongoDB is running");
    console.log("2. .env file exists with MONGODB_URI");
    console.log("3. MONGODB_URI is correctly formatted");
    process.exit(1);
  }
};

connectDB();
