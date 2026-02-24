import {  useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { 
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import "./Analytics.css";

const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#6366f1', '#14b8a6'];

export default function Analytics() {
  const expenses = useSelector((state) => state.expenses?.items || []);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });

  // Category-wise spending
  const categoryData = useMemo(() => {
    const categoryTotals = {};
    expenses
      .filter(exp => {
        const expDate = new Date(exp.date);
        const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
        return expMonth === selectedMonth;
      })
      .forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
      });
    
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses, selectedMonth]);

  // Monthly trend (last 6 months) - for line chart
  const monthlyTrend = useMemo(() => {
    const monthData = {};
    const date = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(date.getFullYear(), date.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthName = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthData[key] = { month: monthName, amount: 0 };
    }

    expenses.forEach(exp => {
      const expDate = new Date(exp.date);
      const key = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
      if (monthData[key]) {
        monthData[key].amount += exp.amount;
      }
    });

    return Object.values(monthData);
  }, [expenses]);

  // Weekly breakdown for selected month
  const weeklyPieData = useMemo(() => {
    const weekData = { 'Week 1': 0, 'Week 2': 0, 'Week 3': 0, 'Week 4': 0, 'Week 5': 0 };
    
    expenses
      .filter(exp => {
        const expDate = new Date(exp.date);
        const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
        return expMonth === selectedMonth;
      })
      .forEach(exp => {
        const day = new Date(exp.date).getDate();
        const week = Math.ceil(day / 7);
        weekData[`Week ${week}`] += exp.amount;
      });

    return Object.entries(weekData)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [expenses, selectedMonth]);

  // Daily spending (current month)
  const dailySpending = useMemo(() => {
    const dailyData = {};
    expenses
      .filter(exp => {
        const expDate = new Date(exp.date);
        const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
        return expMonth === selectedMonth;
      })
      .forEach(exp => {
        const day = new Date(exp.date).getDate();
        dailyData[day] = (dailyData[day] || 0) + exp.amount;
      });

    // const days = Object.keys(dailyData).length;
    return Object.entries(dailyData)
      .map(([day, amount]) => ({ day: `Day ${day}`, amount }))
      .slice(0, 15); // Show last 15 days
  }, [expenses, selectedMonth]);

  // Stats with comparison
  const stats = useMemo(() => {
    const monthExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
      return expMonth === selectedMonth;
    });

    // Previous month for comparison
    const [year, month] = selectedMonth.split('-').map(Number);
    const prevDate = new Date(year, month - 2, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    
    const prevMonthExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
      return expMonth === prevMonth;
    });

    const total = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const prevTotal = prevMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const change = prevTotal > 0 ? ((total - prevTotal) / prevTotal) * 100 : 0;
    
    const avg = monthExpenses.length > 0 ? total / monthExpenses.length : 0;
    const highest = monthExpenses.length > 0 ? Math.max(...monthExpenses.map(e => e.amount)) : 0;
    const topCategory = categoryData.length > 0 ? categoryData[0].name : 'N/A';

    return { total, avg, highest, count: monthExpenses.length, prevTotal, change, topCategory };
  }, [expenses, selectedMonth, categoryData]);

  // Top expenses for selected month
  const topExpenses = useMemo(() => {
    return expenses
      .filter(exp => {
        const expDate = new Date(exp.date);
        const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
        return expMonth === selectedMonth;
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [expenses, selectedMonth]);

  // Spending prediction
  const prediction = useMemo(() => {
    const currentDate = new Date();
    const [year, month] = selectedMonth.split('-').map(Number);
    const isCurrentMonth = year === currentDate.getFullYear() && month === currentDate.getMonth() + 1;
    
    if (!isCurrentMonth) return null;

    const dayOfMonth = currentDate.getDate();
    const daysInMonth = new Date(year, month, 0).getDate();
    const monthExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getFullYear() === year && expDate.getMonth() + 1 === month;
    });

    const totalSoFar = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const dailyAverage = totalSoFar / dayOfMonth;
    const projected = dailyAverage * daysInMonth;

    return {
      projected,
      daysRemaining: daysInMonth - dayOfMonth,
      percentComplete: (dayOfMonth / daysInMonth) * 100
    };
  }, [expenses, selectedMonth]);

  // Insights
  const insights = useMemo(() => {
    const tips = [];
    
    if (stats.change > 20) {
      tips.push({ type: 'warning', text: `Spending increased by ${stats.change.toFixed(1)}% compared to last month` });
    } else if (stats.change < -20) {
      tips.push({ type: 'success', text: `Great! Spending decreased by ${Math.abs(stats.change).toFixed(1)}% compared to last month` });
    }

    if (categoryData.length > 0 && categoryData[0].value > stats.total * 0.4) {
      tips.push({ type: 'info', text: `${categoryData[0].name} accounts for ${((categoryData[0].value / stats.total) * 100).toFixed(0)}% of your spending` });
    }

    if (prediction && prediction.projected > stats.total * 1.2) {
      tips.push({ type: 'warning', text: `Projected to spend ₹${prediction.projected.toLocaleString('en-IN', { maximumFractionDigits: 0 })} by month end` });
    }

    if (stats.count > 50) {
      tips.push({ type: 'info', text: 'Consider consolidating frequent small purchases' });
    }

    return tips;
  }, [stats, categoryData, prediction]);

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div className="month-selector">
          <label>Select Month:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            max={new Date().toISOString().slice(0, 7)}
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>Total Spending</h3>
            <p className="stat-value">₹{stats.total.toLocaleString('en-IN')}</p>
            {stats.prevTotal > 0 && (
              <span className={`stat-change ${stats.change >= 0 ? 'negative' : 'positive'}`}>
                {stats.change >= 0 ? '↑' : '↓'} {Math.abs(stats.change).toFixed(1)}% vs last month
              </span>
            )}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>Average Expense</h3>
            <p className="stat-value">₹{stats.avg.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            <span className="stat-meta">{stats.count} transactions</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-info">
            <h3>Highest Expense</h3>
            <p className="stat-value">₹{stats.highest.toLocaleString('en-IN')}</p>
            <span className="stat-meta">Top category: {stats.topCategory}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-info">
            <h3>Total Transactions</h3>
            <p className="stat-value">{stats.count}</p>
            {prediction && (
              <span className="stat-meta">{prediction.daysRemaining} days remaining</span>
            )}
          </div>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="insights-section">
          {insights.map((insight, index) => (
            <div key={index} className={`insight-card ${insight.type}`}>
              <span className="insight-icon">
                {insight.type === 'warning' ? '⚠️' : insight.type === 'success' ? '✅' : 'ℹ️'}
              </span>
              <span className="insight-text">{insight.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Prediction */}
      {prediction && (
        <div className="prediction-card">
          <h3>📈 Spending Projection</h3>
          <div className="prediction-content">
            <div className="prediction-stat">
              <span className="prediction-label">Current Spending</span>
              <span className="prediction-value">₹{stats.total.toLocaleString('en-IN')}</span>
            </div>
            <div className="prediction-stat">
              <span className="prediction-label">Projected Total</span>
              <span className="prediction-value">₹{prediction.projected.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="prediction-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${prediction.percentComplete}%` }}
                >
                  <span className="progress-text">{prediction.percentComplete.toFixed(0)}% of month</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Expenses */}
      {topExpenses.length > 0 && (
        <div className="top-expenses-section">
          <h3>🏆 Top 5 Expenses</h3>
          <div className="top-expenses-list">
            {topExpenses.map((expense, index) => (
              <div key={expense._id || expense.id} className="top-expense-item">
                <div className="expense-rank">#{index + 1}</div>
                <div className="expense-info">
                  <span className="expense-desc">{expense.description || expense.category}</span>
                  <span className="expense-cat">{expense.category}</span>
                </div>
                <div className="expense-details">
                  <span className="expense-amt">₹{expense.amount.toLocaleString('en-IN')}</span>
                  <span className="expense-dt">{new Date(expense.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Category Pie Chart */}
        <div className="chart-card">
          <h2>Spending by Category</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No expenses found for this month</div>
          )}
        </div>

        {/* Weekly Distribution Pie Chart */}
        <div className="chart-card">
          <h2>Weekly Distribution</h2>
          {weeklyPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={weeklyPieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {weeklyPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No expenses found for this month</div>
          )}
        </div>

        {/* Category Bar Chart */}
        <div className="chart-card">
          <h2>Category Comparison</h2>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No expenses found for this month</div>
          )}
        </div>

        {/* Monthly Trend Line Chart */}
        <div className="chart-card full-width">
          <h2>6-Month Spending Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              <Legend />
              <Line type="monotone" dataKey="amount" stroke="#8b5cf6" strokeWidth={2} name="Spending" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Spending */}
        {dailySpending.length > 0 && (
          <div className="chart-card full-width">
            <h2>Daily Spending Pattern</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailySpending}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Bar dataKey="amount" fill="#ec4899" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
