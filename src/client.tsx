import { useState, useEffect } from "react";
import { useCart } from "./context/CartContext";
import { useAuth } from "./context/AuthContext";
import { getProductsForWeather } from "./data/products";
import type { Product } from "./context/CartContext";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || "6d5a3bb52d5243ba9bd57a3fb3a06960";

// ─── Weather icon mapper ────────────────────────────────────────────────────────
const getWeatherIcon = (code: string): string => {
  if (code.startsWith("01")) return "☀️";
  if (code.startsWith("02")) return "⛅";
  if (code.startsWith("03") || code.startsWith("04")) return "☁️";
  if (code.startsWith("09")) return "🌧️";
  if (code.startsWith("10")) return "🌦️";
  if (code.startsWith("11")) return "⛈️";
  if (code.startsWith("13")) return "❄️";
  if (code.startsWith("50")) return "🌫️";
  return "🌡️";
};

// ─── Outfit recommendation ──────────────────────────────────────────────────────
interface OutfitRec {
  label: string;
  level: string;
  items: { icon: string; name: string; productTag: string }[];
  tip: string;
}

const getOutfitRec = (temp: number, weatherMain: string): OutfitRec => {
  const isRaining = ["Rain", "Drizzle", "Thunderstorm"].includes(weatherMain);
  const isSnowing = weatherMain === "Snow";

  if (temp < 0) return {
    label: "Freezing Cold",
    level: "❄️ Extreme Cold",
    items: [
      { icon: "🧥", name: "Heavy Winter Coat", productTag: "cold" },
      { icon: "🧣", name: "Scarf & Gloves", productTag: "cold" },
      { icon: "🩱", name: "Thermal Layers", productTag: "freezing" },
      { icon: "🥾", name: "Insulated Boots", productTag: "snow" },
      { icon: "🎩", name: "Wool Hat", productTag: "cold" },
    ],
    tip: "Stay warm! Layering is key in freezing temperatures. Avoid exposed skin.",
  };

  if (temp < 10) return {
    label: "Very Cold",
    level: "🥶 Cold",
    items: [
      { icon: "🧥", name: "Thick Jacket", productTag: "cold" },
      { icon: "👕", name: "Sweater / Hoodie", productTag: "cold" },
      { icon: "👖", name: "Warm Trousers", productTag: "cool" },
      { icon: "🧤", name: "Gloves", productTag: "cold" },
      { icon: "👟", name: "Closed-toe Shoes", productTag: "cool" },
    ],
    tip: isRaining
      ? "It's cold and rainy — carry an umbrella and wear waterproof shoes."
      : isSnowing
      ? "Snow expected! Wear waterproof boots and high-grip soles."
      : "Dress in warm layers. A wind-resistant outer layer will help greatly.",
  };

  if (temp < 18) return {
    label: "Mild & Cool",
    level: "😌 Cool",
    items: [
      { icon: "🧣", name: "Light Jacket", productTag: "cool" },
      { icon: "👕", name: "Full-sleeve Shirt", productTag: "cool" },
      { icon: "👖", name: "Jeans or Chinos", productTag: "cool" },
      { icon: "👟", name: "Sneakers", productTag: "cool" },
    ],
    tip: isRaining
      ? "Carry a light raincoat. Temperatures are mild but a drizzle can chill."
      : "A light jacket will keep you comfortable throughout the day.",
  };

  if (temp < 27) return {
    label: "Comfortable",
    level: "😊 Warm",
    items: [
      { icon: "👕", name: "T-Shirt", productTag: "warm" },
      { icon: "👖", name: "Jeans or Chinos", productTag: "cool" },
      { icon: "👟", name: "Sneakers or Loafers", productTag: "warm" },
      { icon: "🕶️", name: "Sunglasses", productTag: "warm" },
    ],
    tip: isRaining
      ? "Sunny but chance of rain — keep a compact umbrella handy."
      : "A classic tee-and-jeans day. Light, comfortable clothing works perfectly.",
  };

  return {
    label: "Hot",
    level: "🔥 Hot",
    items: [
      { icon: "🩱", name: "Tank Top / Sleeveless", productTag: "hot" },
      { icon: "🩳", name: "Shorts", productTag: "hot" },
      { icon: "🕶️", name: "Sunglasses", productTag: "hot" },
      { icon: "🧴", name: "Sunscreen SPF 50+", productTag: "hot" },
      { icon: "🧢", name: "Hat / Cap", productTag: "hot" },
      { icon: "👟", name: "Light Footwear", productTag: "warm" },
    ],
    tip: "Stay hydrated! Wear breathable fabrics like cotton or linen. Avoid peak sun hours (11am–3pm).",
  };
};

// ─── Helpers ────────────────────────────────────────────────────────────────────
const formatTime = (unix: number, offsetSec: number): string => {
  const d = new Date((unix + offsetSec) * 1000);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes().toString().padStart(2, "0");
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
};

const formatDay = (unix: number): string =>
  new Date(unix * 1000).toLocaleDateString("en-US", { weekday: "short" });

const windDir = (deg: number | undefined): string => {
  if (deg === undefined || deg === null) return "";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
};

interface ForecastDay {
  day: string;
  icon: string;
  high: number;
  low: number;
}

const processForecast = (forecastList: any[]): ForecastDay[] => {
  const dailyMap: Record<string, { highs: number[]; lows: number[]; icons: string[] }> = {};
  forecastList.forEach((item: any) => {
    const day = formatDay(item.dt);
    if (!dailyMap[day]) dailyMap[day] = { highs: [], lows: [], icons: [] };
    dailyMap[day].highs.push(item.main?.temp_max ?? item.main?.temp ?? 0);
    dailyMap[day].lows.push(item.main?.temp_min ?? item.main?.temp ?? 0);
    dailyMap[day].icons.push(item.weather?.[0]?.icon ?? "01d");
  });

  return Object.entries(dailyMap)
    .slice(0, 5)
    .map(([day, d]) => ({
      day,
      icon: getWeatherIcon(d.icons[Math.floor(d.icons.length / 2)] ?? "01d"),
      high: Math.round(Math.max(...d.highs)),
      low: Math.round(Math.min(...d.lows)),
    }));
};

// ─── Star rating ────────────────────────────────────────────────────────────────
const Stars = ({ rating }: { rating: number }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="stars">
      {"★".repeat(full)}
      {half ? "½" : ""}
      {"☆".repeat(5 - full - (half ? 1 : 0))}
    </span>
  );
};

// ─── Buy Now Modal ───────────────────────────────────────────────────────────────
interface BuyNowModalProps {
  product: Product | null;
  onClose: () => void;
  onAuthRequired: () => void;
}

const BuyNowModal = ({ product, onClose, onAuthRequired }: BuyNowModalProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState<"confirm" | "processing" | "success">("confirm");
  const [address, setAddress] = useState("");

  if (!product) return null;

  const handleBuy = async () => {
    if (!user) { onClose(); onAuthRequired(); return; }
    if (!address.trim()) { alert("Please enter a delivery address."); return; }
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          address: address.trim(),
          items: [{ id: product.id, qty: 1 }],
          totalPrice: product.price
        })
      });
      if (!res.ok) throw new Error("Checkout failed");
      setStep("success");
    } catch {
      alert("Failed to place order.");
      setStep("confirm");
    }
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box buy-modal">
        <button className="modal-close" onClick={onClose}>✕</button>

        {step === "success" ? (
          <div className="order-success-full">
            <div className="success-ring">🎉</div>
            <h2>Order Placed!</h2>
            <p>Thanks, <strong>{user?.name}</strong>! Your order for</p>
            <div className="success-product-name">{product.emoji} {product.name}</div>
            <p>has been confirmed. Delivery in <strong>3-5 business days</strong>.</p>
            <button className="auth-submit" style={{marginTop: "20px"}} onClick={onClose}>Continue Shopping →</button>
          </div>
        ) : (
          <>
            <div className="buy-modal-header">
              <span className="buy-modal-emoji">{product.emoji}</span>
              <div>
                <div className="buy-modal-brand">{product.brand}</div>
                <div className="buy-modal-name">{product.name}</div>
                <div className="buy-modal-price">
                  <span className="price-current">₹{product.price.toLocaleString("en-IN")}</span>
                  <span className="price-original">₹{product.originalPrice.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            {!user && (
              <div className="buy-login-prompt">
                <span>🔒</span>
                <span>You need to <strong onClick={() => { onClose(); onAuthRequired(); }} className="inline-link">sign in</strong> to purchase</span>
              </div>
            )}

            {user && (
              <div className="buy-form">
                <div className="buy-user-row">
                  <img src={user.avatar} alt={user.name} className="user-avatar" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{user.name}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{user.email}</div>
                  </div>
                </div>
                <div className="auth-field">
                  <label>Delivery Address</label>
                  <input
                    type="text"
                    placeholder="Enter your full delivery address..."
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                  />
                </div>
                <div className="buy-summary">
                  <div className="cart-summary-row">
                    <span>Product</span><span>₹{product.price.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="cart-summary-row">
                    <span>Delivery</span><span className="free-delivery">FREE</span>
                  </div>
                  <div className="cart-summary-row total">
                    <span>Total</span><span>₹{product.price.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="buy-actions">
              {user ? (
                <button
                  className="auth-submit"
                  onClick={handleBuy}
                  disabled={step === "processing"}
                >
                  {step === "processing" ? <><span className="btn-spinner" /> Processing...</> : `🛍️ Place Order • ₹${product.price.toLocaleString("en-IN")}`}
                </button>
              ) : (
                <button className="auth-submit" onClick={() => { onClose(); onAuthRequired(); }}>
                  🔐 Sign In to Buy
                </button>
              )}
              <button className="clear-cart-btn" onClick={onClose}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ─── Component ──────────────────────────────────────────────────────────────────
const Client = ({ onAuthRequired }: { onAuthRequired: () => void }) => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [buyProduct, setBuyProduct] = useState<Product | null>(null);

  const [allProducts, setAllProducts] = useState<Product[]>([]);

  const { addToCart, isInCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => setAllProducts(data))
      .catch(err => console.error(err));
  }, []);

  const fetchWeather = async () => {
    const trimmed = city.trim();
    if (!trimmed) { setError("Please enter a city name."); return; }

    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(trimmed)}&appid=${API_KEY}&units=metric`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(trimmed)}&appid=${API_KEY}&units=metric&cnt=40`),
      ]);

      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();

      if (weatherData.cod !== 200) {
        throw new Error(weatherData.message || "City not found. Check spelling and try again.");
      }

      setWeather(weatherData);

      if (forecastData.list && Array.isArray(forecastData.list)) {
        setForecast(processForecast(forecastData.list));
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") fetchWeather();
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setAddedIds(prev => new Set(prev).add(product.id));
    setTimeout(() => setAddedIds(prev => { const n = new Set(prev); n.delete(product.id); return n; }), 2000);
  };

  const handleBuyNow = (product: Product) => {
    if (!user) {
      onAuthRequired();
      return;
    }
    setBuyProduct(product);
  };

  const outfit = weather ? getOutfitRec(weather.main.temp, weather.weather[0].main) : null;
  const shopProducts = weather ? getProductsForWeather(weather.main.temp, weather.weather[0].main, allProducts) : [];

  // Find products matching outfit items
  const outfitProducts = outfit
    ? outfit.items
        .map(item => allProducts.find(p => p.tags.includes(item.productTag)))
        .filter(Boolean)
        .filter((p, i, arr) => arr.findIndex(q => q?.id === p?.id) === i)
        .slice(0, 3) as Product[]
    : [];

  return (
    <div className="page-wrapper">
      {/* Buy Now Modal */}
      <BuyNowModal
        product={buyProduct}
        onClose={() => setBuyProduct(null)}
        onAuthRequired={onAuthRequired}
      />

      {/* Hero */}
      <div className="hero">
        <h1>Dress for the Weather</h1>
        <p>Get real-time weather data, smart outfit recommendations, and shop weather-ready clothing for any city worldwide.</p>
      </div>

      {/* Search */}
      <div className="search-section">
        <div className="search-bar">
          <input
            id="city-input"
            type="text"
            placeholder="Search city (e.g. Mumbai, London, New York)..."
            value={city}
            onChange={e => setCity(e.target.value)}
            onKeyDown={handleKey}
          />
          <button id="search-btn" onClick={fetchWeather} disabled={loading}>
            {loading ? "Loading..." : "🔍 Get Weather"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && <div className="error-msg">⚠️ {error}</div>}

      {/* Loading */}
      {loading && (
        <div className="loading-wrapper">
          <div className="spinner" />
          <span>Fetching weather data…</span>
        </div>
      )}

      {/* Results */}
      {weather && outfit && !loading && (
        <div className="weather-results">

          {/* ── Main Card ── */}
          <div className="weather-main-card">
            <div className="city-header">
              <div className="city-info">
                <h2>{weather.name}</h2>
                <div className="country">
                  🌐 {weather.sys?.country} &bull;{" "}
                  {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </div>
              </div>
              <div className="weather-icon-big">
                {getWeatherIcon(weather.weather[0].icon)}
              </div>
            </div>
            <div className="temp-display">
              <span className="temp-main">{Math.round(weather.main.temp)}</span>
              <span className="temp-unit">°C</span>
            </div>
            <div className="weather-desc">{weather.weather[0].description}</div>
            <div className="feels-like">
              Feels like {Math.round(weather.main.feels_like)}°C &bull; H:{Math.round(weather.main.temp_max)}° L:{Math.round(weather.main.temp_min)}°
            </div>
          </div>

          {/* ── Stats Grid ── */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon-wrap blue">💧</div>
              <div>
                <div className="stat-label">Humidity</div>
                <div className="stat-value">{weather.main.humidity}%</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap purple">💨</div>
              <div>
                <div className="stat-label">Wind</div>
                <div className="stat-value">
                  {Math.round((weather.wind?.speed ?? 0) * 3.6)} km/h {windDir(weather.wind?.deg)}
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap amber">👁️</div>
              <div>
                <div className="stat-label">Visibility</div>
                <div className="stat-value">
                  {weather.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : "N/A"}
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap green">🌡️</div>
              <div>
                <div className="stat-label">Pressure</div>
                <div className="stat-value">{weather.main.pressure} hPa</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap red">☁️</div>
              <div>
                <div className="stat-label">Cloud Cover</div>
                <div className="stat-value">{weather.clouds?.all ?? 0}%</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap pink">🌬️</div>
              <div>
                <div className="stat-label">Wind Gust</div>
                <div className="stat-value">
                  {weather.wind?.gust ? `${Math.round(weather.wind.gust * 3.6)} km/h` : "—"}
                </div>
              </div>
            </div>
          </div>

          {/* ── Sunrise / Sunset ── */}
          {weather.sys?.sunrise && (
            <div className="sun-card">
              <h3>☀️ Sun Schedule</h3>
              <div className="sun-times">
                <div className="sun-time-item">
                  <span className="sun-emoji">🌅</span>
                  <div className="sun-time-label">Sunrise</div>
                  <div className="sun-time-value">{formatTime(weather.sys.sunrise, weather.timezone)}</div>
                </div>
                <div className="sun-divider" />
                <div className="sun-time-item">
                  <span className="sun-emoji">🌆</span>
                  <div className="sun-time-label">Sunset</div>
                  <div className="sun-time-value">{formatTime(weather.sys.sunset, weather.timezone)}</div>
                </div>
              </div>
            </div>
          )}

          {/* ── Outfit Recommendation ── */}
          <div className="outfit-card">
            <h3>👗 Outfit Recommendation</h3>
            <div className="outfit-badge">{outfit.level} · {outfit.label}</div>
            <div className="outfit-items">
              {outfit.items.map((item, i) => (
                <div className="outfit-item" key={i}>
                  <span>{item.icon}</span> {item.name}
                </div>
              ))}
            </div>
            <div className="outfit-tip">💡 {outfit.tip}</div>

            {/* Quick-buy outfit products */}
            {outfitProducts.length > 0 && (
              <div className="outfit-shop-strip">
                <div className="outfit-shop-label">🛒 Shop this outfit</div>
                <div className="outfit-quick-products">
                  {outfitProducts.map(p => (
                    <div className="outfit-quick-card" key={p.id}>
                      <span className="outfit-quick-emoji">{p.emoji}</span>
                      <div className="outfit-quick-info">
                        <div className="outfit-quick-name">{p.name}</div>
                        <div className="outfit-quick-price">₹{p.price.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="outfit-quick-btns">
                        <button
                          className="oq-cart-btn"
                          onClick={() => handleAddToCart(p)}
                          title="Add to Cart"
                        >
                          {addedIds.has(p.id) ? "✅" : isInCart(p.id) ? "✓" : "🛒"}
                        </button>
                        <button
                          className="oq-buy-btn"
                          onClick={() => handleBuyNow(p)}
                        >
                          Buy
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── 5-Day Forecast ── */}
          {forecast.length > 0 && (
            <div className="forecast-section">
              <div className="section-title">📅 5-Day Forecast</div>
              <div className="forecast-grid">
                {forecast.map((day, i) => (
                  <div className="forecast-card" key={i}>
                    <div className="forecast-day">{day.day}</div>
                    <span className="forecast-icon">{day.icon}</span>
                    <div className="forecast-temps">
                      <span className="forecast-high">{day.high}°</span>
                      <span className="forecast-low">{day.low}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Shop Section ── */}
          {shopProducts.length > 0 && (
            <div className="shop-section">
              <div className="shop-section-header">
                <div>
                  <div className="section-title">🛍️ Weather-Ready Outfits for {weather.name}</div>
                  <p className="shop-subtitle">
                    Curated picks for {Math.round(weather.main.temp)}°C · {weather.weather[0].main} conditions
                  </p>
                </div>
              </div>

              <div className="product-grid">
                {shopProducts.map(product => {
                  const inCart = isInCart(product.id);
                  const justAdded = addedIds.has(product.id);
                  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

                  return (
                    <div className="product-card" key={product.id}>
                      {product.badge && <div className="product-badge">{product.badge}</div>}
                      {discount > 0 && <div className="discount-badge">−{discount}%</div>}

                      <div className="product-emoji-wrap">
                        <span className="product-emoji">{product.emoji}</span>
                      </div>

                      <div className="product-info">
                        <div className="product-brand">{product.brand}</div>
                        <div className="product-name">{product.name}</div>

                        <div className="product-rating">
                          <Stars rating={product.rating} />
                          <span className="rating-num">{product.rating}</span>
                          <span className="review-count">({product.reviews.toLocaleString()})</span>
                        </div>

                        <div className="product-pricing">
                          <span className="price-current">₹{product.price.toLocaleString("en-IN")}</span>
                          <span className="price-original">₹{product.originalPrice.toLocaleString("en-IN")}</span>
                        </div>
                      </div>

                      <div className="product-btn-row">
                        <button
                          className={`add-to-cart-btn ${inCart || justAdded ? "in-cart" : ""}`}
                          onClick={() => handleAddToCart(product)}
                        >
                          {justAdded
                            ? "✅ Added!"
                            : inCart
                            ? "✓ In Cart"
                            : "🛒 Add to Cart"}
                        </button>
                        <button
                          className="buy-now-btn"
                          onClick={() => handleBuyNow(product)}
                        >
                          ⚡ Buy Now
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="shop-cta-bar">
                <p>🔒 Secure checkout &bull; 🚚 Free delivery above ₹999 &bull; ↩️ 30-day returns</p>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Client;
