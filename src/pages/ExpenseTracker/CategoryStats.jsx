import { memo, useMemo } from "react";
import { CATEGORIES } from "./constants";

const CategoryStats = memo(({ expenses }) => {
  const categoryStats = useMemo(() => {
    const stats = {};
    expenses.forEach((exp) => {
      stats[exp.category] = (stats[exp.category] || 0) + exp.amount;
    });
    return stats;
  }, [expenses]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  if (Object.keys(categoryStats).length === 0) {
    return null;
  }

  return (
    <div className="category-stats">
      <h2>Spending by Category</h2>
      <div className="stats-grid">
        {CATEGORIES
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
                <span className="stat-amount">₹{categoryStats[cat.name].toFixed(2)}</span>
              </div>
              <div className="stat-percentage">
                {((categoryStats[cat.name] / totalExpenses) * 100).toFixed(1)}%
              </div>
            </div>
          ))}
      </div>
    </div>
  );
});

CategoryStats.displayName = "CategoryStats";

export default CategoryStats;
