import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

const COLORS = [
  "#FF5733", "#33C3FF", "#A855F7", "#F59E0B",
  "#10B981", "#EF4444", "#EC4899", "#6366F1",
];

const SPECIALTIES = [
  "Hair Color", "Cuts & Style", "Bridal", "Beard & Grooming",
  "Highlights", "Balayage", "Keratin", "Extensions",
];

const StylistModal = ({ isOpen, onClose, onSave, stylist }) => {
  const [form, setForm] = useState({ name: "", color: COLORS[0], specialty: SPECIALTIES[0] });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (stylist) {
      setForm({ name: stylist.name, color: stylist.color, specialty: stylist.specialty || SPECIALTIES[0] });
    } else {
      setForm({ name: "", color: COLORS[0], specialty: SPECIALTIES[0] });
    }
    setErrors({});
  }, [stylist, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onSave({ id: stylist?.id || uuidv4(), ...form });
    onClose();
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{stylist ? "Edit Stylist" : "Add Stylist"}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Name *</label>
            <input value={form.name} onChange={set("name")} placeholder="Stylist name" className={errors.name ? "error" : ""} />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label>Specialty</label>
            <select value={form.specialty} onChange={set("specialty")}>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Color</label>
            <div className="color-picker">
              {COLORS.map((c) => (
                <div
                  key={c}
                  className={`color-dot ${form.color === c ? "selected" : ""}`}
                  style={{ background: c }}
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit}>{stylist ? "Save" : "Add Stylist"}</button>
        </div>
      </div>
    </div>
  );
};

export default StylistModal;
