const mongoose = require('mongoose');
const User = require('./src/models/User').default;
require('dotenv').config();

async function checkUser() {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email: 'akakash9383@gmail.com' }).lean();
  console.log("User:", user);
  process.exit(0);
}
checkUser();
