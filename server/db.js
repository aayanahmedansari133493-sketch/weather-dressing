const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error('MongoDB Connection Error:', err.message);
    process.exit(1);
  }
};

// --- Mongoose Schemas ---

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String },
});

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  brand: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number, required: true },
  emoji: { type: String },
  category: { type: String },
  rating: { type: Number },
  reviews: { type: Number },
  badge: { type: String },
  tags: { type: [String], default: [] }, // Array of Strings
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  address: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, default: 'processing' },
  items: [
    {
      productId: { type: String, required: true },
      quantity: { type: Number, required: true, default: 1 }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);

// --- Product Seeder ---
const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      const products = [
        { id: "p001", name: "Arctic Puffer Jacket", brand: "NorthFace", price: 4999, originalPrice: 7999, emoji: "🧥", category: "cold", rating: 4.8, reviews: 2341, badge: "Bestseller", tags: ["cold", "freezing", "winter"] },
        { id: "p002", name: "Merino Wool Sweater", brand: "Levi's", price: 1899, originalPrice: 2999, emoji: "🧶", category: "cold", rating: 4.6, reviews: 876, tags: ["cold", "cool", "winter"] },
        { id: "p003", name: "Thermal Base Layer Set", brand: "Columbia", price: 1499, originalPrice: 2499, emoji: "🧣", category: "cold", rating: 4.7, reviews: 1203, badge: "Hot Deal", tags: ["cold", "freezing", "winter"] },
        { id: "p004", name: "Insulated Snow Boots", brand: "Timberland", price: 5499, originalPrice: 7499, emoji: "🥾", category: "cold", rating: 4.9, reviews: 3102, badge: "Top Rated", tags: ["cold", "freezing", "snow"] },
        { id: "p005", name: "Wool-lined Gloves", brand: "Sealskinz", price: 899, originalPrice: 1299, emoji: "🧤", category: "cold", rating: 4.5, reviews: 654, tags: ["cold", "freezing"] },
        { id: "p006", name: "Cashmere Scarf", brand: "Ralph Lauren", price: 2199, originalPrice: 3499, emoji: "🧣", category: "cold", rating: 4.7, reviews: 432, tags: ["cold", "cool"] },
        { id: "p007", name: "Classic Denim Jacket", brand: "Levi's", price: 2799, originalPrice: 3999, emoji: "🧥", category: "cool", rating: 4.6, reviews: 1876, badge: "Trending", tags: ["cool", "mild"] },
        { id: "p008", name: "Oxford Button-down Shirt", brand: "Tommy Hilfiger", price: 1299, originalPrice: 1999, emoji: "👕", category: "cool", rating: 4.5, reviews: 923, tags: ["cool", "mild", "warm"] },
        { id: "p009", name: "Slim Fit Chinos", brand: "H&M", price: 999, originalPrice: 1599, emoji: "👖", category: "cool", rating: 4.4, reviews: 2102, tags: ["cool", "mild", "warm"] },
        { id: "p010", name: "Classic White Sneakers", brand: "Nike", price: 3999, originalPrice: 5499, emoji: "👟", category: "cool", rating: 4.8, reviews: 5421, badge: "Bestseller", tags: ["cool", "mild", "warm", "hot"] },
        { id: "p011", name: "Graphic Oversized Tee", brand: "Uniqlo", price: 799, originalPrice: 1199, emoji: "👕", category: "warm", rating: 4.5, reviews: 3421, tags: ["warm", "hot"] },
        { id: "p012", name: "Cargo Shorts", brand: "Zara", price: 1199, originalPrice: 1799, emoji: "🩳", category: "warm", rating: 4.3, reviews: 1234, tags: ["warm", "hot"] },
        { id: "p013", name: "Aviator Sunglasses", brand: "RayBan", price: 4599, originalPrice: 6000, emoji: "🕶️", category: "warm", rating: 4.9, reviews: 8762, badge: "Premium", tags: ["warm", "hot"] },
        { id: "p014", name: "Bucket Hat", brand: "New Era", price: 699, originalPrice: 999, emoji: "🧢", category: "warm", rating: 4.4, reviews: 876, tags: ["warm", "hot"] },
        { id: "p015", name: "Linen Shirt (Breathable)", brand: "Marks & Spencer", price: 1499, originalPrice: 2199, emoji: "👔", category: "warm", rating: 4.6, reviews: 1543, badge: "Summer Pick", tags: ["warm", "hot"] },
        { id: "p016", name: "SPF 50+ Sunscreen", brand: "Neutrogena", price: 399, originalPrice: 599, emoji: "🧴", category: "warm", rating: 4.7, reviews: 6234, tags: ["warm", "hot"] },
        { id: "p017", name: "Waterproof Rain Jacket", brand: "Patagonia", price: 6999, originalPrice: 9999, emoji: "🌧️", category: "rain", rating: 4.9, reviews: 2109, badge: "Bestseller", tags: ["rain", "cold", "cool"] },
        { id: "p018", name: "Compact Travel Umbrella", brand: "Totes", price: 599, originalPrice: 999, emoji: "☂️", category: "rain", rating: 4.6, reviews: 4321, tags: ["rain"] },
        { id: "p019", name: "Waterproof Chelsea Boots", brand: "Dr. Martens", price: 7499, originalPrice: 9999, emoji: "👢", category: "rain", rating: 4.8, reviews: 1876, tags: ["rain", "cold", "cool"] },
        { id: "p020", name: "Quick-dry Joggers", brand: "Adidas", price: 1799, originalPrice: 2799, emoji: "🩱", category: "rain", rating: 4.5, reviews: 987, tags: ["rain", "cool"] },
      ];
      await Product.insertMany(products);
      console.log("Seeded products to MongoDB");
    }
  } catch (err) {
    console.error("Failed to seed DB:", err);
  }
};

module.exports = {
  connectDB,
  User,
  Product,
  Order,
  seedProducts
};
