require('dotenv').config();
const { v2: cloudinary } = require('cloudinary');

// The API secret stays on the server. Never put it in React.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});
module.exports = cloudinary;
