import { useMemo } from "react";
import { useSelector } from "react-redux";
import { selectExpenses } from "../store/slices/expenseSlice";
import { selectBudgets } from "../store/slices/budgetSlice";
import { CATEGORIES } from "../pages/ExpenseTracker/constants";
import "./BudgetOverview.css";

export default function BudgetOverview() {
  const expenses = useSelector(selectExpenses) || [];
  const budgetsData = useSelector(selectBudgets);

  const currentMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth()}`;
  }, []);

  const currentMonthBudget = useMemo(() => {
    // budgetsData is an object keyed by "year-month"
    // Direct lookup using the key
    if (budgetsData && budgetsData[currentMonth]) {
      return budgetsData[currentMonth];
    }
    // Fallback: search by year and month properties
    const budgetsArray = Object.values(budgetsData || {});
    const now = new Date();
    return budgetsArray.find(b => 
      b.year === now.getFullYear() && b.month === now.getMonth()
    );
  }, [budgetsData, currentMonth]);

  const categorySpending = useMemo(() => {
    const spending = {};
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthNum = now.getMonth();

    expenses
      .filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getFullYear() === currentYear && expDate.getMonth() === currentMonthNum;
      })
      .forEach(exp => {
        spending[exp.category] = (spending[exp.category] || 0) + exp.amount;
      });

    return spending;
  }, [expenses]);

  const totalSpent = useMemo(() => {
    return Object.values(categorySpending).reduce((sum, amt) => sum + amt, 0);
  }, [categorySpending]);

  const budgetLimit = currentMonthBudget?.amount || 0;
  const percentUsed = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;

  const categoryBreakdown = useMemo(() => {
    return CATEGORIES.map(cat => {
      const spent = categorySpending[cat.name] || 0;
      const categoryBudget = budgetLimit / CATEGORIES.length; // Equal distribution for now
      const percent = categoryBudget > 0 ? (spent / categoryBudget) * 100 : 0;
      
      return {
        ...cat,
        spent,
        budget: categoryBudget,
        percent: Math.min(percent, 100),
        isOverBudget: spent > categoryBudget
      };
    }).filter(cat => cat.spent > 0);
  }, [categorySpending, budgetLimit]);

  if (!currentMonthBudget) {
    return (
      <div className="budget-overview">
        <h3>💰 Budget Overview</h3>
        <div className="no-budget-message">
          <p>No budget set for this month</p>
          <small>Set a budget in the Dashboard to track your spending</small>
        </div>
      </div>
    );
  }

  return (
    <div className="budget-overview">
      <h3>💰 Budget Overview</h3>
      
      <div className="budget-summary">
        <div className="budget-main">
          <div className="budget-amounts">
            <div className="budget-amount-item">
              <span className="budget-label">Spent</span>
              <span className="budget-value spent">₹{totalSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="budget-divider">/</div>
            <div className="budget-amount-item">
              <span className="budget-label">Budget</span>
              <span className="budget-value">₹{budgetLimit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
          </div>
          
          <div className="budget-progress-main">
            <div className="progress-bar-wrapper">
              <div 
                className={`progress-bar-fill ${percentUsed >= 100 ? 'over-budget' : percentUsed >= 80 ? 'warning' : 'normal'}`}
                style={{ width: `${Math.min(percentUsed, 100)}%` }}
              >
                <span className="progress-percent">{percentUsed.toFixed(0)}%</span>
              </div>
            </div>
            <div className="budget-remaining">
              <span className={totalSpent > budgetLimit ? 'over' : 'under'}>
                {totalSpent > budgetLimit ? (
                  <>Over by ₹{(totalSpent - budgetLimit).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</>
                ) : (
                  <>₹{(budgetLimit - totalSpent).toLocaleString('en-IN', { maximumFractionDigits: 0 })} remaining</>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {categoryBreakdown.length > 0 && (
        <div className="category-breakdown">
          <h4>Category Spending</h4>
          <div className="category-progress-list">
            {categoryBreakdown.map(cat => (
              <div key={cat.name} className="category-progress-item">
                <div className="category-header">
                  <div className="category-name-icon">
                    <span className="category-icon" style={{ background: cat.color }}>
                      {cat.icon}
                    </span>
                    <span className="category-name">{cat.name}</span>
                  </div>
                  <span className="category-amount">₹{cat.spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                </div>
                <div className="category-progress-bar">
                  <div 
                    className={`category-progress-fill ${cat.isOverBudget ? 'over' : ''}`}
                    style={{ 
                      width: `${cat.percent}%`,
                      background: cat.isOverBudget ? '#ef4444' : cat.color
                    }}
                  />
                </div>
                <div className="category-percent">
                  {cat.percent.toFixed(0)}% of allocation
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
