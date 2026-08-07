import mongoose from 'mongoose';
import User from './src/models/User';
import dotenv from 'dotenv';
dotenv.config();

async function checkUser() {
  await mongoose.connect(process.env.MONGODB_URI as string);
  const user = await User.findOne({ email: 'akakash9383@gmail.com' }).lean();
  console.log("User:", JSON.stringify(user, null, 2));
  process.exit(0);
}
checkUser();
