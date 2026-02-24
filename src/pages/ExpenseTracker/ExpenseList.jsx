import { memo, useCallback, useState, useEffect, useRef } from "react";
import { CATEGORIES } from "./constants";

const ITEM_HEIGHT = 100; // Height of each expense item
const BUFFER_SIZE = 5; // Number of items to render outside viewport

const ExpenseItem = memo(({ expense, onDelete, onEdit }) => {
  const category = CATEGORIES.find((c) => c.name === expense.category);
  
  return (
    <div className="expense-item">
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
        <span className="expense-amount">₹{expense.amount.toFixed(2)}</span>
        <div className="expense-actions">
          <button 
            className="edit-btn"
            onClick={() => onEdit(expense)}
            title="Edit expense"
          >
            ✏️
          </button>
          <button 
            className="delete-btn"
            onClick={() => onDelete(expense._id || expense.id)}
            title="Delete expense"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
});

ExpenseItem.displayName = "ExpenseItem";

const VirtualizedList = memo(({ expenses, onDelete, onEdit }) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrollTop(container.scrollTop);
    };

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });

    container.addEventListener('scroll', handleScroll);
    resizeObserver.observe(container);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
    };
  }, []);

  // Calculate visible range
  const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER_SIZE);
  const endIndex = Math.min(
    expenses.length - 1,
    Math.floor((scrollTop + containerHeight) / ITEM_HEIGHT) + BUFFER_SIZE
  );

  const visibleExpenses = expenses.slice(startIndex, endIndex + 1);
  const totalHeight = expenses.length * ITEM_HEIGHT;
  const offsetY = startIndex * ITEM_HEIGHT;

  return (
    <div 
      ref={containerRef}
      className="expenses-list-container"
    >
      <div 
        className="expenses-list-spacer" 
        style={{ height: `${totalHeight}px`, position: 'relative' }}
      >
        <div 
          className="expenses-list"
          style={{ 
            transform: `translateY(${offsetY}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0
          }}
        >
          {visibleExpenses.map((expense) => (
            <ExpenseItem 
              key={expense._id || expense.id} 
              expense={expense} 
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </div>
      </div>
    </div>
  );
});

VirtualizedList.displayName = "VirtualizedList";

const ExpenseList = memo(({ expenses, onDelete, onEdit, onAddExpense, searchTerm, onSearchChange }) => {
  const handleDelete = useCallback((id) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      onDelete(id);
    }
  }, [onDelete]);

  // Check if we have a search term but no results
  const hasSearchTerm = searchTerm && searchTerm.trim().length > 0;
  const noResults = expenses.length === 0 && hasSearchTerm;
  const noExpensesAtAll = expenses.length === 0 && !hasSearchTerm;

  if (noExpensesAtAll) {
    return (
      <div className="expenses-section">
        <h2>Recent Transactions</h2>
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No expenses found</p>
          <button className="add-btn-secondary" onClick={onAddExpense}>
            Add Your First Expense
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="expenses-section">
      <div className="expenses-header">
        <h2>Recent Transactions</h2>
        <div className="search-bar-inline">
          <input
            type="text"
            placeholder="🔍 Search expenses..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input-inline"
          />
        </div>
      </div>
      
      {noResults ? (
        <div className="no-search-results">
          <div className="empty-icon">🔍</div>
          <p>No expenses match "{searchTerm}"</p>
          <button className="clear-search-btn" onClick={() => onSearchChange('')}>            <span className="btn-icon">✖</span>            Clear Search
          </button>
        </div>
      ) : (
        <VirtualizedList 
          expenses={expenses}
          onDelete={handleDelete}
          onEdit={onEdit}
        />
      )}
    </div>
  );
});

ExpenseList.displayName = "ExpenseList";

export default ExpenseList;
