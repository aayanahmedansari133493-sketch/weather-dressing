require('dotenv').config();
const mongoose = require('mongoose');

async function check() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/weatherfit');
  const User = mongoose.model('User', new mongoose.Schema({ name: String, email: String }));
  const users = await User.find({});
  console.log("USERS:", users);
  
  const Order = mongoose.model('Order', new mongoose.Schema({ userId: String, totalPrice: Number }));
  const orders = await Order.find({});
  console.log("ORDERS:", orders);
  
  process.exit(0);
}
check();
