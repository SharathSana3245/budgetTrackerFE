import { memo, useState, useCallback, useMemo } from "react";
import { CATEGORIES } from "./constants";

const AddExpenseModal = memo(({ onClose, onAddExpense, onUpdateExpense, editingExpense }) => {
  const initialForm = useMemo(() => {
    if (editingExpense) {
      return {
        amount: editingExpense.amount.toString(),
        category: editingExpense.category,
        description: editingExpense.description || "",
        date: editingExpense.date.split("T")[0],
      };
    }
    return {
      amount: "",
      category: "Food",
      description: "",
      date: new Date().toISOString().split("T")[0],
    };
  }, [editingExpense]);

  const [form, setForm] = useState(initialForm);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    
    const expenseData = {
      amount: parseFloat(form.amount),
      category: form.category,
      description: form.description,
      date: form.date,
    };
    
    if (editingExpense) {
      await onUpdateExpense(editingExpense._id || editingExpense.id, expenseData);
    } else {
      await onAddExpense(expenseData);
    }
    onClose();
  }, [form, onAddExpense, onUpdateExpense, editingExpense, onClose]);

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Expense</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="expense-form">
          <div className="form-group">
            <label>Amount *</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Category *</label>
            <div className="category-grid">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  className={`category-btn ${form.category === cat.name ? "active" : ""}`}
                  style={{
                    borderColor: form.category === cat.name ? cat.color : "#ddd",
                    background: form.category === cat.name ? `${cat.color}15` : "white",
                  }}
                  onClick={() => setForm({ ...form, category: cat.name })}
                >
                  <span className="cat-icon">{cat.icon}</span>
                  <span className="cat-name">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              placeholder="e.g., Lunch at cafe"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Date *</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              {editingExpense ? "Update Expense" : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

AddExpenseModal.displayName = "AddExpenseModal";

export default AddExpenseModal;
