import { memo, useMemo } from "react";

const MonthlyTrends = memo(({ expenses }) => {
  const trends = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const current = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    }).reduce((sum, exp) => sum + exp.amount, 0);

    const previous = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === lastMonth && expDate.getFullYear() === lastMonthYear;
    }).reduce((sum, exp) => sum + exp.amount, 0);

    const change = previous > 0 ? ((current - previous) / previous) * 100 : 0;

    return { current, previous, change };
  }, [expenses]);

  if (trends.previous === 0) return null;

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const currentMonthName = monthNames[now.getMonth()];
  const lastMonthName = monthNames[now.getMonth() === 0 ? 11 : now.getMonth() - 1];

  return (
    <div className="monthly-trends">
      <h3>📊 Monthly Comparison</h3>
      <div className="trends-grid">
        <div className="trend-item">
          <span className="trend-month">{lastMonthName}</span>
          <span className="trend-amount">₹{trends.previous.toFixed(2)}</span>
        </div>
        <div className="trend-arrow">
          {trends.change > 0 ? '📈' : trends.change < 0 ? '📉' : '➡️'}
        </div>
        <div className="trend-item current">
          <span className="trend-month">{currentMonthName}</span>
          <span className="trend-amount">₹{trends.current.toFixed(2)}</span>
        </div>
      </div>
      <div className={`trend-change ${trends.change > 0 ? 'increase' : 'decrease'}`}>
        {trends.change > 0 ? '↑' : '↓'} {Math.abs(trends.change).toFixed(1)}% 
        {trends.change > 0 ? ' increase' : ' decrease'} from last month
      </div>
    </div>
  );
});

MonthlyTrends.displayName = "MonthlyTrends";

export default MonthlyTrends;
