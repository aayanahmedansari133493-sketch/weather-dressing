import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useState } from "react";
import Client from "./client";
import Admin from "./admin";
import AuthModal from "./components/AuthModal";
import CartDrawer from "./components/CartDrawer";
import { useCart } from "./context/CartContext";
import { useAuth } from "./context/AuthContext";

function NavBar() {
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <>
      <nav className="nav">
        <div className="nav-brand">
          <div className="logo-icon">⛅</div>
          <h2>WeatherFit</h2>
        </div>

        <div className="nav-center">
          <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            🌍 Weather
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            ⚙️ Admin
          </NavLink>
        </div>

        <div className="nav-actions">
          {/* Cart */}
          <button id="cart-btn" className="cart-nav-btn" onClick={() => setShowCart(true)}>
            🛒
            {totalItems > 0 && <span className="cart-dot">{totalItems}</span>}
          </button>

          {/* Auth */}
          {user ? (
            <div className="user-menu-wrap">
              <button className="user-avatar-btn" onClick={() => setShowUserMenu(p => !p)}>
                <img src={user.avatar} alt={user.name} className="user-avatar" />
                <span className="user-name">{user.name.split(" ")[0]}</span>
                <span className="chevron">▾</span>
              </button>
              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <img src={user.avatar} alt={user.name} />
                    <div>
                      <div className="ud-name">{user.name}</div>
                      <div className="ud-email">{user.email}</div>
                    </div>
                  </div>
                  <button className="ud-item" onClick={() => { setShowUserMenu(false); logout(); }}>
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button id="login-btn" className="login-nav-btn" onClick={() => setShowAuth(true)}>
              Sign In
            </button>
          )}
        </div>
      </nav>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      <CartDrawer
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        onAuthRequired={() => { setShowCart(false); setShowAuth(true); }}
      />
    </>
  );
}

export default function App() {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <BrowserRouter>
      <NavBar />

      <Routes>
        <Route path="/" element={<Client onAuthRequired={() => setShowAuth(true)} />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
    </BrowserRouter>
  );
}