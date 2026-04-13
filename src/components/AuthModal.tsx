import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) { setError(""); setSuccess(""); setLoading(false); }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!email || !password) { setError("Email and password are required."); return; }
    if (tab === "signup" && !name.trim()) { setError("Please enter your name."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }

    setLoading(true);
    try {
      if (tab === "login") {
        await login(email, password);
      } else {
        await signup(name.trim(), email, password);
      }
      setSuccess(tab === "login" ? "Welcome back! 🎉" : "Account created! Welcome to WeatherFit 🎉");
      setTimeout(onClose, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (t: "login" | "signup") => {
    setTab(t); setError(""); setSuccess(""); setName(""); setEmail(""); setPassword("");
  };

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="modal-box auth-modal">
        {/* Close */}
        <button className="modal-close" onClick={onClose} title="Close">✕</button>

        {/* Icon */}
        <div className="auth-icon">⛅</div>
        <h2 className="auth-title">
          {tab === "login" ? "Welcome Back" : "Create Account"}
        </h2>
        <p className="auth-subtitle">
          {tab === "login"
            ? "Sign in to access your cart and purchases"
            : "Join WeatherFit for personalized outfit shopping"}
        </p>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={tab === "login" ? "auth-tab active" : "auth-tab"} onClick={() => switchTab("login")}>Sign In</button>
          <button className={tab === "signup" ? "auth-tab active" : "auth-tab"} onClick={() => switchTab("signup")}>Sign Up</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          {tab === "signup" && (
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
          )}
          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              placeholder={tab === "signup" ? "Min 6 characters" : "Your password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
            />
          </div>

          {error && <div className="auth-error">⚠️ {error}</div>}
          {success && <div className="auth-success">✅ {success}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : null}
            {loading ? "Please wait..." : tab === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </form>

        <p className="auth-switch">
          {tab === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <span onClick={() => switchTab(tab === "login" ? "signup" : "login")}>
            {tab === "login" ? "Sign up free" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}
