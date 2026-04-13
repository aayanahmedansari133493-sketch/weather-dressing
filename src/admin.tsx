import { useState } from "react";

interface Rule {
  id: number;
  min: string;
  max: string;
  clothes: string;
  note: string;
}

let nextId = 1;

export default function Admin() {
  const [rules, setRules] = useState<Rule[]>([
    { id: nextId++, min: "0", max: "10", clothes: "Heavy Jacket, Sweater, Gloves, Boots", note: "Very cold conditions" },
    { id: nextId++, min: "10", max: "18", clothes: "Light Jacket, Full-sleeve Shirt, Jeans", note: "Cool and mild" },
    { id: nextId++, min: "18", max: "27", clothes: "T-Shirt, Jeans, Sneakers", note: "Comfortable temperature" },
    { id: nextId++, min: "27", max: "50", clothes: "Shorts, Tank Top, Sunglasses, Hat", note: "Hot and sunny" },
  ]);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [clothes, setClothes] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  const addRule = () => {
    setFormError("");

    if (!min || !max || !clothes) {
      setFormError("Please fill in all required fields (Min Temp, Max Temp, Outfit).");
      return;
    }

    const minNum = parseFloat(min);
    const maxNum = parseFloat(max);

    if (isNaN(minNum) || isNaN(maxNum)) {
      setFormError("Temperature values must be valid numbers.");
      return;
    }

    if (minNum >= maxNum) {
      setFormError("Min temperature must be less than Max temperature.");
      return;
    }

    setRules([...rules, { id: nextId++, min, max, clothes, note }]);
    setMin("");
    setMax("");
    setClothes("");
    setNote("");
  };

  const deleteRule = (id: number) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  return (
    <div className="page-wrapper admin-wrapper">
      {/* Header */}
      <div className="admin-hero">
        <h1>⚙️ Admin Panel</h1>
        <p>Manage outfit rules based on temperature ranges. These rules define what clothing is suggested to users.</p>
      </div>

      {/* Add Rule Form */}
      <div className="admin-form-card">
        <h3>➕ Add New Rule</h3>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="min-temp">Min Temp (°C) *</label>
            <input
              id="min-temp"
              type="number"
              placeholder="e.g. 0"
              value={min}
              onChange={(e) => setMin(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="max-temp">Max Temp (°C) *</label>
            <input
              id="max-temp"
              type="number"
              placeholder="e.g. 15"
              value={max}
              onChange={(e) => setMax(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: "14px" }}>
          <label htmlFor="outfit-input">Outfit Recommendation *</label>
          <input
            id="outfit-input"
            type="text"
            placeholder="e.g. Heavy jacket, Thermal layers, Gloves"
            value={clothes}
            onChange={(e) => setClothes(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: "6px" }}>
          <label htmlFor="note-input">Note / Tip (optional)</label>
          <input
            id="note-input"
            type="text"
            placeholder="e.g. Layer up for wind chill"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {formError && (
          <div className="error-msg" style={{ marginTop: "12px", marginBottom: "0" }}>
            ⚠️ {formError}
          </div>
        )}

        <button id="add-rule-btn" className="btn-primary" onClick={addRule}>
          ➕ Add Rule
        </button>
      </div>

      {/* Rules List */}
      <div className="rules-card">
        <h3>
          <span>📋 Current Rules</span>
          <span className="rules-count">{rules.length}</span>
        </h3>

        {rules.length === 0 ? (
          <div className="empty-rules">
            <span className="empty-icon">📭</span>
            No rules added yet. Create your first rule above!
          </div>
        ) : (
          rules.map((rule) => (
            <div className="rule-item" key={rule.id}>
              <div>
                <div className="rule-temp-range">
                  <span className="temp-badge">{rule.min}°C</span>
                  <span className="rule-arrow">→</span>
                  <span className="temp-badge">{rule.max}°C</span>
                </div>
                <div className="rule-clothes" style={{ marginTop: "6px", marginLeft: "0" }}>
                  👕 {rule.clothes}
                </div>
                {rule.note && (
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
                    💡 {rule.note}
                  </div>
                )}
              </div>
              <button
                className="btn-delete"
                onClick={() => deleteRule(rule.id)}
                title="Delete rule"
              >
                🗑 Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
