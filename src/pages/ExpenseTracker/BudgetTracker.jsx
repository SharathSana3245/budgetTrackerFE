import { memo, useState, useMemo, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { 
  selectBudgets, 
  selectBudgetsLoading,
  fetchBudgets,
  addBudget,
  updateBudget,
  deleteBudget
} from "../../store/slices/budgetSlice";

const BudgetTracker = memo(({ expenses, onBudgetChange }) => {
  const dispatch = useDispatch();
  const budgets = useSelector(selectBudgets);
  const loading = useSelector(selectBudgetsLoading);
  
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [editingMonth, setEditingMonth] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [showMonthSelector, setShowMonthSelector] = useState(false);

  const currentMonthYear = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth()}`;
  }, []);

  const currentYear = useMemo(() => new Date().getFullYear(), []);

  // Fetch budgets from backend
  useEffect(() => {
    dispatch(fetchBudgets());
  }, [dispatch]);

  // Generate all months in current year
  const allMonthsInYear = useMemo(() => {
    const months = [];
    const now = new Date();
    const currentMonth = now.getMonth();
    
    for (let i = currentMonth; i < 12; i++) {
      const date = new Date(currentYear, i, 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const name = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const shortName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      months.push({
        key,
        name,
        shortName,
        isCurrent: key === currentMonthYear,
        date
      });
    }
    
    return months;
  }, [currentYear, currentMonthYear]);

  // Get months that have budgets set or are current
  const activeMonths = useMemo(() => {
    return allMonthsInYear.filter(month => 
      month.isCurrent || budgets[month.key] !== undefined
    );
  }, [allMonthsInYear, budgets]);

  // Get months available to add (in current year, not already added)
  const availableMonths = useMemo(() => {
    return allMonthsInYear.filter(month => 
      !month.isCurrent && budgets[month.key] === undefined
    );
  }, [allMonthsInYear, budgets]);

  const currentMonthData = allMonthsInYear[0];
  const currentBudget = budgets[currentMonthYear]?.amount || 0;

  const getMonthExpenses = useCallback((monthKey) => {
    const [year, month] = monthKey.split('-').map(Number);
    
    return expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === month && expDate.getFullYear() === year;
    }).reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  const currentMonthExpenses = useMemo(() => {
    return getMonthExpenses(currentMonthYear);
  }, [getMonthExpenses, currentMonthYear]);

  const percentage = currentBudget > 0 ? (currentMonthExpenses / currentBudget) * 100 : 0;
  const remaining = currentBudget - currentMonthExpenses;

  const handleSaveBudget = async (monthKey) => {
    try {
      const newBudget = parseFloat(inputValue) || 0;
      const [year, month] = monthKey.split('-').map(Number);
      const date = new Date(year, month, 1);
      const existingBudget = budgets[monthKey];

      if (existingBudget && existingBudget._id) {
        // Update existing budget
        await dispatch(updateBudget({ 
          id: existingBudget._id, 
          data: { amount: newBudget } 
        })).unwrap();
      } else {
        // Create new budget
        await dispatch(addBudget({
          amount: newBudget,
          month: month,
          year: year,
          monthName: date.toLocaleDateString('en-US', { month: 'long' }),
          monthYear: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        })).unwrap();
      }

      setEditingMonth(null);
      setInputValue("");
      if (onBudgetChange) onBudgetChange(newBudget);
    } catch (error) {
      console.error("Failed to save budget:", error);
      alert(error || "Failed to save budget");
    }
  };

  const handleEdit = (monthKey, currentValue) => {
    setEditingMonth(monthKey);
    const budgetAmount = budgets[monthKey]?.amount || currentValue;
    setInputValue(budgetAmount.toString());
  };

  const handleCancelEdit = () => {
    setEditingMonth(null);
    setInputValue("");
  };

  const handleAddMonth = async (monthKey) => {
    try {
      const [year, month] = monthKey.split('-').map(Number);
      const date = new Date(year, month, 1);

      await dispatch(addBudget({
        amount: 0,
        month: month,
        year: year,
        monthName: date.toLocaleDateString('en-US', { month: 'long' }),
        monthYear: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      })).unwrap();

      setShowMonthSelector(false);
      setEditingMonth(monthKey);
    } catch (error) {
      console.error("Failed to add month:", error);
      alert(error || "Failed to add month budget");
    }
  };

  const handleRemoveMonth = async (monthKey) => {
    if (!confirm("Remove budget for this month?")) return;
    
    try {
      const budget = budgets[monthKey];
      if (!budget?._id) return;

      await dispatch(deleteBudget(budget._id)).unwrap();
    } catch (error) {
      console.error("Failed to remove budget:", error);
      alert("Failed to remove budget");
    }
  };

  if (loading) {
    return (
      <div className="budget-tracker">
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
          Loading budgets...
        </div>
      </div>
    );
  }

  if (!currentBudget && !showAllMonths && !editingMonth) {
    return (
      <div className="budget-tracker no-budget">
        <h3>💰 Monthly Budget - {currentMonthData.name}</h3>
        <p className="budget-hint">Set spending limits for upcoming months</p>
        <div className="budget-actions-group">
          <button className="set-budget-btn" onClick={() => handleEdit(currentMonthYear, 0)}>
            + Set Current Month Budget
          </button>
          {availableMonths.length > 0 && (
            <button className="view-all-btn" onClick={() => setShowAllMonths(true)}>
              📅 Manage Months ({currentYear})
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`budget-tracker ${percentage > 100 ? 'over-budget' : percentage > 80 ? 'warning' : ''}`}>
      <div className="budget-header">
        <h3>💰 Monthly Budgets ({currentYear})</h3>
        <div className="header-actions">
          {(activeMonths.length > 1 || availableMonths.length > 0) && (
            <button 
              className="toggle-view-btn" 
              onClick={() => setShowAllMonths(!showAllMonths)}
            >
              {showAllMonths ? '▲ Collapse' : '▼ Manage Months'}
            </button>
          )}
          {availableMonths.length > 0 && showAllMonths && (
            <button 
              className="add-month-btn" 
              onClick={() => setShowMonthSelector(!showMonthSelector)}
            >
              + Add Month
            </button>
          )}
        </div>
      </div>

      {/* Month Selector Dropdown */}
      {showMonthSelector && showAllMonths && (
        <div className="month-selector">
          <p className="selector-title">Select a month to add:</p>
          <div className="month-options">
            {availableMonths.map(month => (
              <button
                key={month.key}
                className="month-option-btn"
                onClick={() => handleAddMonth(month.key)}
              >
                {month.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Current Month Summary */}
      {!showAllMonths && (
        <div className="current-month-summary">
          <div className="month-title-row">
            <h4>{currentMonthData.name}</h4>
            {editingMonth !== currentMonthYear && (
              <button 
                className="edit-budget-btn" 
                onClick={() => handleEdit(currentMonthYear, currentBudget)}
              >
                ✏️
              </button>
            )}
          </div>

          {editingMonth === currentMonthYear ? (
            <div className="budget-edit-inline">
              <input
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter budget amount"
                className="budget-input-small"
                autoFocus
              />
              <button onClick={() => handleSaveBudget(currentMonthYear)} className="save-btn-small">✓</button>
              <button onClick={handleCancelEdit} className="cancel-btn-tiny">✕</button>
            </div>
          ) : (
            <>
              <div className="budget-amounts">
                <div className="budget-item">
                  <span className="budget-label">Budget</span>
                  <span className="budget-value">₹{currentBudget.toFixed(2)}</span>
                </div>
                <div className="budget-item">
                  <span className="budget-label">Spent</span>
                  <span className="budget-value spent">₹{currentMonthExpenses.toFixed(2)}</span>
                </div>
                <div className="budget-item">
                  <span className="budget-label">Remaining</span>
                  <span className={`budget-value ${remaining < 0 ? 'negative' : 'positive'}`}>
                    ₹{Math.abs(remaining).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="budget-progress">
                <div 
                  className="budget-progress-bar"
                  style={{ 
                    width: `${Math.min(percentage, 100)}%`,
                    backgroundColor: percentage > 100 ? '#ef4444' : percentage > 80 ? '#f59e0b' : '#10b981'
                  }}
                />
              </div>

              <div className="budget-status">
                {percentage > 100 && (
                  <span className="budget-alert error">⚠️ Over budget by {(percentage - 100).toFixed(1)}%</span>
                )}
                {percentage > 80 && percentage <= 100 && (
                  <span className="budget-alert warning">⚡ {(100 - percentage).toFixed(1)}% budget remaining</span>
                )}
                {percentage <= 80 && percentage > 0 && (
                  <span className="budget-alert success">✅ {percentage.toFixed(1)}% of budget used</span>
                )}
                {currentBudget === 0 && (
                  <span className="budget-alert info">ℹ️ No budget set for this month</span>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* All Months View */}
      {showAllMonths && (
        <div className="all-months-grid">
          {activeMonths.map((month) => {
            const monthBudget = budgets[month.key]?.amount || 0;
            const monthExpenses = getMonthExpenses(month.key);
            const monthPercentage = monthBudget > 0 ? (monthExpenses / monthBudget) * 100 : 0;
            const isEditing = editingMonth === month.key;

            return (
              <div 
                key={month.key} 
                className={`month-card ${month.isCurrent ? 'current-month' : 'future-month'}`}
              >
                <div className="month-card-header">
                  <div className="month-info">
                    <span className="month-name">{month.shortName}</span>
                    {month.isCurrent && <span className="current-badge">Current</span>}
                  </div>
                  <div className="month-actions">
                    {!isEditing && (
                      <button 
                        className="edit-icon-btn" 
                        onClick={() => handleEdit(month.key, monthBudget)}
                      >
                        ✏️
                      </button>
                    )}
                    {!month.isCurrent && !isEditing && (
                      <button 
                        className="remove-icon-btn" 
                        onClick={() => handleRemoveMonth(month.key)}
                        title="Remove month"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="month-edit-inline">
                    <input
                      type="number"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Budget"
                      className="month-input"
                      autoFocus
                    />
                    <div className="edit-actions">
                      <button onClick={() => handleSaveBudget(month.key)} className="save-icon">✓</button>
                      <button onClick={handleCancelEdit} className="cancel-icon">✕</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="month-budget-amount">
                      {monthBudget > 0 ? (
                        <>
                          <span className="budget-text">₹{monthBudget.toFixed(0)}</span>
                          {month.isCurrent && (
                            <span className="spent-text">Spent: ₹{monthExpenses.toFixed(0)}</span>
                          )}
                        </>
                      ) : (
                        <span className="no-budget-text">Not Set</span>
                      )}
                    </div>

                    {monthBudget > 0 && month.isCurrent && (
                      <div className="month-progress-mini">
                        <div 
                          className="month-progress-bar-mini"
                          style={{ 
                            width: `${Math.min(monthPercentage, 100)}%`,
                            backgroundColor: monthPercentage > 100 ? '#ef4444' : monthPercentage > 80 ? '#f59e0b' : '#10b981'
                          }}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

BudgetTracker.displayName = "BudgetTracker";

export default BudgetTracker;
