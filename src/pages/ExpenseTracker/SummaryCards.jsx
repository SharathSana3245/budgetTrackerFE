import { memo, useMemo } from "react";

const SummaryCards = memo(({ expenses }) => {
  const stats = useMemo(() => {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const count = expenses.length;
    const average = count > 0 ? total / count : 0;
    
    return { total, count, average };
  }, [expenses]);

  return (
    <div className="summary-section">
      <div className="summary-card total">
        <div className="summary-icon">💵</div>
        <div className="summary-details">
          <h3>Total Expenses</h3>
          <p className="amount">₹{stats.total.toFixed(2)}</p>
        </div>
      </div>
      <div className="summary-card count">
        <div className="summary-icon">📊</div>
        <div className="summary-details">
          <h3>Transactions</h3>
          <p className="amount">{stats.count}</p>
        </div>
      </div>
      <div className="summary-card average">
        <div className="summary-icon">📈</div>
        <div className="summary-details">
          <h3>Average</h3>
          <p className="amount">₹{stats.average.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
});

SummaryCards.displayName = "SummaryCards";

export default SummaryCards;
