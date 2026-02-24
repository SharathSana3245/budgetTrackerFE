import { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectExpenses } from '../../store/slices/expenseSlice';
import { CATEGORIES } from '../ExpenseTracker/constants';
import './Categories.css';

const Categories = () => {
  const expenses = useSelector(selectExpenses);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('spending'); // spending, name, count

  // Calculate category statistics
  const categoryStats = useMemo(() => {
    const stats = {};
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Initialize all categories
    CATEGORIES.forEach(cat => {
      stats[cat.name] = {
        ...cat,
        totalSpent: 0,
        count: 0,
        percentage: 0,
        avgExpense: 0,
        lastExpense: null
      };
    });

    // Calculate stats from expenses
    expenses.forEach(exp => {
      if (stats[exp.category]) {
        stats[exp.category].totalSpent += exp.amount;
        stats[exp.category].count += 1;
        
        // Track last expense date
        const expDate = new Date(exp.date);
        if (!stats[exp.category].lastExpense || expDate > new Date(stats[exp.category].lastExpense)) {
          stats[exp.category].lastExpense = exp.date;
        }
      }
    });

    // Calculate percentages and averages
    Object.keys(stats).forEach(cat => {
      stats[cat].percentage = totalExpenses > 0 
        ? ((stats[cat].totalSpent / totalExpenses) * 100).toFixed(1) 
        : 0;
      stats[cat].avgExpense = stats[cat].count > 0 
        ? (stats[cat].totalSpent / stats[cat].count).toFixed(2) 
        : 0;
    });

    return Object.values(stats);
  }, [expenses]);

  // Filter and sort categories
  const filteredCategories = useMemo(() => {
    let filtered = categoryStats.filter(cat => 
      cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'spending':
          return b.totalSpent - a.totalSpent;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'count':
          return b.count - a.count;
        default:
          return 0;
      }
    });

    return filtered;
  }, [categoryStats, searchTerm, sortBy]);

  const totalSpent = categoryStats.reduce((sum, cat) => sum + cat.totalSpent, 0);
  const totalTransactions = categoryStats.reduce((sum, cat) => sum + cat.count, 0);
  const activeCategories = categoryStats.filter(cat => cat.count > 0).length;

  return (
    <div className="categories-page">
      <div className="categories-container">
        {/* Header Stats */}
        <div className="categories-header">
          <div className="header-stat">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <p className="stat-label">Total Spending</p>
              <h3 className="stat-value">₹{totalSpent.toLocaleString()}</h3>
            </div>
          </div>
          <div className="header-stat">
            <div className="stat-icon">🏷️</div>
            <div className="stat-info">
              <p className="stat-label">Active Categories</p>
              <h3 className="stat-value">{activeCategories} / {CATEGORIES.length}</h3>
            </div>
          </div>
          <div className="header-stat">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <p className="stat-label">Total Transactions</p>
              <h3 className="stat-value">{totalTransactions}</h3>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="categories-controls">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sort-controls">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="spending">Spending (High to Low)</option>
              <option value="name">Name (A-Z)</option>
              <option value="count">Transactions (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="categories-grid">
          {filteredCategories.map(cat => (
            <div key={cat.name} className="category-card">
              <div className="category-header">
                <div 
                  className="category-icon-wrapper" 
                  style={{ background: cat.color }}
                >
                  <span className="category-icon-large">{cat.icon}</span>
                </div>
                <div className="category-title">
                  <h3>{cat.name}</h3>
                  <span className="category-percentage">{cat.percentage}% of total</span>
                </div>
              </div>

              <div className="category-stats-section">
                <div className="stat-row">
                  <span className="stat-label">Total Spent</span>
                  <span className="stat-value">₹{cat.totalSpent.toLocaleString()}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Transactions</span>
                  <span className="stat-value">{cat.count}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Average</span>
                  <span className="stat-value">₹{cat.avgExpense}</span>
                </div>
                {cat.lastExpense && (
                  <div className="stat-row">
                    <span className="stat-label">Last Expense</span>
                    <span className="stat-value">
                      {new Date(cat.lastExpense).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div className="category-progress">
                <div 
                  className="category-progress-fill" 
                  style={{ 
                    width: `${cat.percentage}%`,
                    background: cat.color
                  }}
                ></div>
              </div>

              {cat.count === 0 && (
                <div className="no-expenses-badge">
                  No expenses yet
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredCategories.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <p>No categories found matching "{searchTerm}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;
