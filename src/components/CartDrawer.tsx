import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthRequired: () => void;
}

export default function CartDrawer({ isOpen, onClose, onAuthRequired }: CartDrawerProps) {
  const { items, removeFromCart, updateQty, clearCart, totalItems, totalPrice } = useCart();
  const { user } = useAuth();
  const [ordered, setOrdered] = useState(false);
  const [ordering, setOrdering] = useState(false);

  const handleCheckout = async () => {
    if (!user) { onAuthRequired(); return; }
    setOrdering(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          address: "Saved Address (Update in Profile)",
          items: items,
          totalPrice: totalPrice,
        })
      });
      if (!res.ok) throw new Error("Failed to order");
      
      setOrdered(true);
      clearCart();
      setTimeout(() => { setOrdered(false); onClose(); }, 2500);
    } catch (err) {
      alert("Failed to checkout: " + err);
    } finally {
      setOrdering(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="drawer-backdrop" onClick={onClose} />}

      {/* Drawer */}
      <div className={`cart-drawer ${isOpen ? "open" : ""}`}>
        <div className="cart-drawer-header">
          <h2>🛒 Your Cart {totalItems > 0 && <span className="cart-count-badge">{totalItems}</span>}</h2>
          <button className="drawer-close" onClick={onClose}>✕</button>
        </div>

        <div className="cart-drawer-body">
          {ordered ? (
            <div className="order-success">
              <div className="order-success-icon">🎉</div>
              <h3>Order Placed!</h3>
              <p>Thank you, {user?.name}! Your order is confirmed.</p>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-empty">
              <span className="cart-empty-icon">🛍️</span>
              <p>Your cart is empty</p>
              <small>Search a city and add weather-appropriate outfits!</small>
            </div>
          ) : (
            <>
              <div className="cart-items-list">
                {items.map(item => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-emoji">{item.emoji}</div>
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-brand">{item.brand}</div>
                      <div className="cart-item-price">₹{(item.price * item.qty).toLocaleString("en-IN")}</div>
                    </div>
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                      </div>
                      <button className="remove-btn" onClick={() => removeFromCart(item.id)} title="Remove">🗑</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="cart-summary-row">
                  <span>Subtotal ({totalItems} items)</span>
                  <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Delivery</span>
                  <span className="free-delivery">FREE</span>
                </div>
                <div className="cart-summary-row total">
                  <span>Total</span>
                  <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {!ordered && items.length > 0 && (
          <div className="cart-drawer-footer">
            {!user && (
              <p className="cart-login-hint">
                🔒 <span onClick={onAuthRequired}>Sign in</span> to checkout
              </p>
            )}
            <button
              className="checkout-btn"
              onClick={handleCheckout}
              disabled={ordering}
            >
              {ordering ? <><span className="btn-spinner" /> Processing...</> : `🛍️ ${user ? "Place Order" : "Sign in to Checkout"} • ₹${totalPrice.toLocaleString("en-IN")}`}
            </button>
            <button className="clear-cart-btn" onClick={clearCart}>Clear Cart</button>
          </div>
        )}
      </div>
    </>
  );
}
