import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import toast from "react-hot-toast";
import "./Reports.css";

export default function Reports() {
  const expenses = useSelector((state) => state.expenses?.items || []);
  const [reportType, setReportType] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  // Filter expenses based on report type
  const filteredExpenses = useMemo(() => {
    if (reportType === "monthly") {
      return expenses.filter(exp => {
        const expDate = new Date(exp.date);
        const expMonth = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`;
        return expMonth === selectedMonth;
      });
    } else if (reportType === "yearly") {
      return expenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getFullYear().toString() === selectedYear;
      });
    }
    return expenses;
  }, [expenses, reportType, selectedMonth, selectedYear]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryTotals = {};
    
    filteredExpenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
    const avgExpense = filteredExpenses.length > 0 ? total / filteredExpenses.length : 0;
    const maxExpense = filteredExpenses.length > 0 ? Math.max(...filteredExpenses.map(e => e.amount)) : 0;

    return {
      total,
      categoryTotals,
      topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
      avgExpense,
      maxExpense,
      count: filteredExpenses.length
    };
  }, [filteredExpenses]);

  // Export to CSV
  const exportCSV = () => {
    if (filteredExpenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }

    const headers = ["Date", "Category", "Description", "Amount"];
    const rows = filteredExpenses.map(exp => [
      new Date(exp.date).toLocaleDateString('en-IN'),
      exp.category,
      exp.description || "-",
      `₹${exp.amount.toLocaleString('en-IN')}`
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expense-report-${reportType}-${reportType === 'monthly' ? selectedMonth : selectedYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("CSV exported successfully!");
  };

  // Export to PDF
  const exportPDF = () => {
    if (filteredExpenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }

    try {
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(20);
      doc.setTextColor(139, 92, 246);
      doc.text("Expense Report", 14, 20);
      
      // Add report info
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      const reportTitle = reportType === 'monthly' 
        ? `Monthly Report - ${new Date(selectedMonth).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`
        : `Yearly Report - ${selectedYear}`;
      doc.text(reportTitle, 14, 30);
      doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 37);

      // Add summary statistics
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text("Summary", 14, 50);
      
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      let yPos = 58;
      doc.text(`Total Expenses: Rs ${stats.total.toLocaleString('en-IN')}`, 14, yPos);
      yPos += 7;
      doc.text(`Number of Transactions: ${stats.count}`, 14, yPos);
      yPos += 7;
      doc.text(`Average Expense: Rs ${Math.round(stats.avgExpense).toLocaleString('en-IN')}`, 14, yPos);
      yPos += 7;
      doc.text(`Highest Expense: Rs ${stats.maxExpense.toLocaleString('en-IN')}`, 14, yPos);
      yPos += 7;
      if (stats.topCategory) {
        doc.text(`Top Category: ${stats.topCategory.name} (Rs ${stats.topCategory.amount.toLocaleString('en-IN')})`, 14, yPos);
        yPos += 10;
      }

      // Category breakdown
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text("Category Breakdown", 14, yPos);
      yPos += 8;

      const categoryData = Object.entries(stats.categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => [
          category,
          `Rs ${amount.toLocaleString('en-IN')}`,
          `${((amount / stats.total) * 100).toFixed(1)}%`
        ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Category', 'Amount', 'Percentage']],
        body: categoryData,
        theme: 'striped',
        headStyles: { fillColor: [139, 92, 246] },
        margin: { left: 14, right: 14 }
      });

      // Expense details
      yPos = doc.lastAutoTable.finalY + 15;
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text("Expense Details", 14, yPos);
      yPos += 8;

      const expenseData = filteredExpenses.map(exp => [
        new Date(exp.date).toLocaleDateString('en-IN'),
        exp.category,
        exp.description || "-",
        `Rs ${exp.amount.toLocaleString('en-IN')}`
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Date', 'Category', 'Description', 'Amount']],
        body: expenseData,
        theme: 'striped',
        headStyles: { fillColor: [139, 92, 246] },
        margin: { left: 14, right: 14 }
      });

      // Save PDF
      const fileName = `expense-report-${reportType}-${reportType === 'monthly' ? selectedMonth : selectedYear}.pdf`;
      doc.save(fileName);
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to export PDF. Error: " + error.message);
    }
  };

  return (
    <div className="reports-container">
      <div className="reports-header">

        <div className="report-actions">
          <button onClick={exportCSV} className="export-btn csv-btn">
            📊 Export CSV
          </button>
          <button onClick={exportPDF} className="export-btn pdf-btn">
            📑 Export PDF
          </button>
        </div>
      </div>

      {/* Report Type Selection */}
      <div className="report-controls">
        <div className="control-group">
          <label>Report Type:</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="monthly">Monthly Report</option>
            <option value="yearly">Yearly Report</option>
            <option value="all">All Time</option>
          </select>
        </div>

        {reportType === "monthly" && (
          <div className="control-group">
            <label>Select Month:</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              max={new Date().toISOString().slice(0, 7)}
            />
          </div>
        )}

        {reportType === "yearly" && (
          <div className="control-group">
            <label>Select Year:</label>
            <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="report-stats">
        <div className="stat-box">
          <div className="stat-label">Total Spending</div>
          <div className="stat-value">₹{stats.total.toLocaleString('en-IN')}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Transactions</div>
          <div className="stat-value">{stats.count}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Average Expense</div>
          <div className="stat-value">₹{stats.avgExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Highest Expense</div>
          <div className="stat-value">₹{stats.maxExpense.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="category-breakdown">
        <h2>Category Breakdown</h2>
        {Object.keys(stats.categoryTotals).length > 0 ? (
          <div className="category-list">
            {Object.entries(stats.categoryTotals)
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => {
                const percentage = (amount / stats.total) * 100;
                return (
                  <div key={category} className="category-item">
                    <div className="category-info">
                      <span className="category-name">{category}</span>
                      <span className="category-amount">₹{amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="category-bar-container">
                      <div 
                        className="category-bar" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="category-percentage">{percentage.toFixed(1)}%</span>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="no-data">No expenses found for the selected period</div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="recent-transactions">
        <h2>Recent Transactions</h2>
        {filteredExpenses.length > 0 ? (
          <div className="transactions-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.slice(0, 10).map((exp) => (
                  <tr key={exp._id || exp.id}>
                    <td>{new Date(exp.date).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className="category-badge">{exp.category}</span>
                    </td>
                    <td>{exp.description || "-"}</td>
                    <td className="amount-cell">₹{exp.amount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredExpenses.length > 10 && (
              <div className="table-footer">
                Showing 10 of {filteredExpenses.length} transactions
              </div>
            )}
          </div>
        ) : (
          <div className="no-data">No transactions found for the selected period</div>
        )}
      </div>
    </div>
  );
}
