import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../AuthContext";
import "./ExpenseTracker.css";

export default function ExpenseTracker() {
  const { setAccessToken } = useContext(AuthContext);
  const [expenses, setExpenses] = useState(() => {
    // Initialize from localStorage
    const savedExpenses = localStorage.getItem("expenses");
    return savedExpenses ? JSON.parse(savedExpenses) : [];
  });
  const [form, setForm] = useState({
    amount: "",
    category: "Food",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterMonth, setFilterMonth] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);

  const categories = [
    { name: "Food", icon: "🍔", color: "#ff6b6b" },
    { name: "Transport", icon: "🚗", color: "#4ecdc4" },
    { name: "Shopping", icon: "🛍️", color: "#45b7d1" },
    { name: "Entertainment", icon: "🎮", color: "#f9ca24" },
    { name: "Bills", icon: "💡", color: "#6c5ce7" },
    { name: "Health", icon: "⚕️", color: "#00b894" },
    { name: "Education", icon: "📚", color: "#fdcb6e" },
    { name: "Other", icon: "📝", color: "#95a5a6" },
  ];

  useEffect(() => {
    // Save to localStorage
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  // Derived state for filtered expenses
  const filteredExpenses = expenses.filter((exp) => {
    const categoryMatch = filterCategory === "All" || exp.category === filterCategory;
    const monthMatch = filterMonth === "All" || 
      new Date(exp.date).getMonth() === parseInt(filterMonth);
    return categoryMatch && monthMatch;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    
    const newExpense = {
      id: Date.now(),
      amount: parseFloat(form.amount),
      category: form.category,
      description: form.description,
      date: form.date,
    };
    
    setExpenses([newExpense, ...expenses]);
    setForm({
      amount: "",
      category: "Food",
      description: "",
      date: new Date().toISOString().split("T")[0],
    });
    setShowAddModal(false);
  };

  const deleteExpense = (id) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      setExpenses(expenses.filter((exp) => exp.id !== id));
    }
  };

  const handleLogout = () => {
    setAccessToken(null);
    localStorage.removeItem("expenses");
  };

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const getCategoryStats = () => {
    const stats = {};
    filteredExpenses.forEach((exp) => {
      stats[exp.category] = (stats[exp.category] || 0) + exp.amount;
    });
    return stats;
  };

  const categoryStats = getCategoryStats();

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="expense-tracker">
      <header className="tracker-header">
        <div className="header-content">
          <h1>💰 Expense Tracker</h1>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="container">
        {/* Summary Cards */}
        <div className="summary-section">
          <div className="summary-card total">
            <div className="summary-icon">💵</div>
            <div className="summary-details">
              <h3>Total Expenses</h3>
              <p className="amount">${totalExpenses.toFixed(2)}</p>
            </div>
          </div>
          <div className="summary-card count">
            <div className="summary-icon">📊</div>
            <div className="summary-details">
              <h3>Transactions</h3>
              <p className="amount">{filteredExpenses.length}</p>
            </div>
          </div>
          <div className="summary-card average">
            <div className="summary-icon">📈</div>
            <div className="summary-details">
              <h3>Average</h3>
              <p className="amount">
                ${filteredExpenses.length > 0 
                  ? (totalExpenses / filteredExpenses.length).toFixed(2) 
                  : "0.00"}
              </p>
            </div>
          </div>
        </div>

        {/* Category Stats */}
        {Object.keys(categoryStats).length > 0 && (
          <div className="category-stats">
            <h2>Spending by Category</h2>
            <div className="stats-grid">
              {categories
                .filter((cat) => categoryStats[cat.name])
                .map((cat) => (
                  <div 
                    key={cat.name} 
                    className="stat-card"
                    style={{ borderColor: cat.color }}
                  >
                    <div className="stat-icon" style={{ background: cat.color }}>
                      {cat.icon}
                    </div>
                    <div className="stat-info">
                      <span className="stat-name">{cat.name}</span>
                      <span className="stat-amount">${categoryStats[cat.name].toFixed(2)}</span>
                    </div>
                    <div className="stat-percentage">
                      {((categoryStats[cat.name] / totalExpenses) * 100).toFixed(1)}%
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="controls">
          <button className="add-btn" onClick={() => setShowAddModal(true)}>
            + Add Expense
          </button>
          
          <div className="filters">
            <select 
              value={filterCategory} 
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>{cat.icon} {cat.name}</option>
              ))}
            </select>
            
            <select 
              value={filterMonth} 
              onChange={(e) => setFilterMonth(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Months</option>
              {months.map((month, idx) => (
                <option key={idx} value={idx}>{month}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Expenses List */}
        <div className="expenses-section">
          <h2>Recent Transactions</h2>
          {filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>No expenses found</p>
              <button className="add-btn-secondary" onClick={() => setShowAddModal(true)}>
                Add Your First Expense
              </button>
            </div>
          ) : (
            <div className="expenses-list">
              {filteredExpenses.map((expense) => {
                const category = categories.find((c) => c.name === expense.category);
                return (
                  <div key={expense.id} className="expense-item">
                    <div 
                      className="expense-icon" 
                      style={{ background: category?.color }}
                    >
                      {category?.icon}
                    </div>
                    <div className="expense-details">
                      <h4>{expense.description || expense.category}</h4>
                      <div className="expense-meta">
                        <span className="expense-category">{expense.category}</span>
                        <span className="expense-date">
                          {new Date(expense.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="expense-amount-section">
                      <span className="expense-amount">${expense.amount.toFixed(2)}</span>
                      <button 
                        className="delete-btn"
                        onClick={() => deleteExpense(expense.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Expense</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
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
                  {categories.map((cat) => (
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
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
