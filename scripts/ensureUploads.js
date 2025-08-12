// Utility script to ensure uploads directory exists
// Creates the uploads directory if it doesn't exist

const fs = require("fs");
const path = require("path");

const uploadsDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log("✅ Uploads directory created successfully");
} else {
  console.log("✅ Uploads directory already exists");
}
