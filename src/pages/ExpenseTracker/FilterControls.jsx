import { memo } from "react";
import { CATEGORIES, MONTHS } from "./constants";

const FilterControls = memo(({ 
  filterCategory, 
  filterMonth, 
  onCategoryChange, 
  onMonthChange, 
  onAddExpense,
  onResetFilters,
  sortBy,
  onSortChange,
  dateRange,
  onDateRangeChange,
  amountRange,
  onAmountRangeChange,
  onExport
}) => {
  const hasActiveFilters = filterCategory !== "All" || filterMonth !== "All" || 
                          dateRange.start || dateRange.end || amountRange.min || amountRange.max;

  return (
    <div className="controls">
      <div className="controls-row">
        <button className="add-btn" onClick={onAddExpense}>
          + Add Expense
        </button>
        
        <button className="export-btn" onClick={onExport} title="Export to CSV">
          📥 Export CSV
        </button>
      </div>
      
      <div className="filters">
        <select 
          value={filterCategory} 
          onChange={(e) => onCategoryChange(e.target.value)}
          className="filter-select"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
        
        <select 
          value={filterMonth} 
          onChange={(e) => onMonthChange(e.target.value)}
          className="filter-select"
        >
          <option value="All">All Months</option>
          {MONTHS.map((month, idx) => (
            <option key={idx} value={idx}>
              {month}
            </option>
          ))}
        </select>

        <select 
          value={sortBy} 
          onChange={(e) => onSortChange(e.target.value)}
          className="filter-select"
        >
          <option value="date-desc">Latest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
          <option value="category">Category A-Z</option>
        </select>

        <div className="date-range-group">
          <label className="date-label">From:</label>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => onDateRangeChange({ ...dateRange, start: e.target.value })}
            className="filter-select date-input"
          />
          <label className="date-label">To:</label>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => onDateRangeChange({ ...dateRange, end: e.target.value })}
            className="filter-select date-input"
          />
        </div>

        <div className="amount-range-group">
          <label className="amount-label">Min:</label>
          <input
            type="number"
            placeholder="₹0"
            value={amountRange.min}
            onChange={(e) => onAmountRangeChange({ ...amountRange, min: e.target.value })}
            className="filter-select amount-input"
            min="0"
          />
          <label className="amount-label">Max:</label>
          <input
            type="number"
            placeholder="₹999999"
            value={amountRange.max}
            onChange={(e) => onAmountRangeChange({ ...amountRange, max: e.target.value })}
            className="filter-select amount-input"
            min="0"
          />
        </div>

        {hasActiveFilters && (
          <button className="reset-btn" onClick={onResetFilters}>
            🔄 Reset
          </button>
        )}
      </div>
    </div>
  );
});

FilterControls.displayName = "FilterControls";

export default FilterControls;
