import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from "react";
import { useSelector, useDispatch } from "react-redux";
import { 
  selectExpenses, 
  selectExpensesLoading, 
  fetchExpenses,
  addExpense,
  updateExpense,
  deleteExpense
} from "../../store/slices/expenseSlice";
import { useBudgetAlerts } from "../../hooks/useBudgetAlerts.jsx";
import toast from "react-hot-toast";
import FilterControls from "./FilterControls";
import SearchBar from "./SearchBar";
import BudgetTracker from "./BudgetTracker";
import MonthlyTrends from "./MonthlyTrends";
import "./ExpenseTracker.css";

// Lazy load heavy components
const SummaryCards = lazy(() => import("./SummaryCards"));
const CategoryStats = lazy(() => import("./CategoryStats"));
const ExpenseList = lazy(() => import("./ExpenseList"));
const AddExpenseModal = lazy(() => import("./AddExpenseModal"));

// Loading component
const LoadingSpinner = () => (
  <div style={{ textAlign: "center", padding: "2rem" }}>
    <div style={{ fontSize: "2rem" }}>⏳</div>
  </div>
);

export default function ExpenseTracker() {
  const dispatch = useDispatch();
  const expenses = useSelector(selectExpenses) || [];
  const loading = useSelector(selectExpensesLoading);
  
  // Enable budget alerts
  useBudgetAlerts();
  
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterMonth, setFilterMonth] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [amountRange, setAmountRange] = useState({ min: "", max: "" });

  // Fetch expenses from API if not already loaded
  useEffect(() => {
    if (expenses.length === 0) {
      dispatch(fetchExpenses());
    }
  }, [dispatch, expenses.length]);

  // Derived state for filtered expenses with useMemo
  const filteredExpenses = useMemo(() => {
    let filtered = expenses.filter((exp) => {
      const categoryMatch = filterCategory === "All" || exp.category === filterCategory;
      const monthMatch = filterMonth === "All" || 
        new Date(exp.date).getMonth() === parseInt(filterMonth);
      
      const searchMatch = !searchTerm || 
        (exp.description && exp.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        exp.category.toLowerCase().includes(searchTerm.toLowerCase());

      let dateMatch = true;
      if (dateRange.start) {
        dateMatch = dateMatch && new Date(exp.date) >= new Date(dateRange.start);
      }
      if (dateRange.end) {
        dateMatch = dateMatch && new Date(exp.date) <= new Date(dateRange.end);
      }

      let amountMatch = true;
      if (amountRange.min) {
        amountMatch = amountMatch && exp.amount >= parseFloat(amountRange.min);
      }
      if (amountRange.max) {
        amountMatch = amountMatch && exp.amount <= parseFloat(amountRange.max);
      }

      return categoryMatch && monthMatch && searchMatch && dateMatch && amountMatch;
    });

    // Sort expenses
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.date) - new Date(a.date);
        case "date-asc":
          return new Date(a.date) - new Date(b.date);
        case "amount-desc":
          return b.amount - a.amount;
        case "amount-asc":
          return a.amount - b.amount;
        case "category":
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });

    return filtered;
  }, [expenses, filterCategory, filterMonth, searchTerm, sortBy, dateRange, amountRange]);

  const handleAddExpense = useCallback(async (newExpense) => {
    try {
      const expenseData = {
        amount: newExpense.amount,
        category: newExpense.category,
        description: newExpense.description,
        date: newExpense.date,
      };

      await dispatch(addExpense(expenseData)).unwrap();
      toast.success("Expense added successfully!");
    } catch (error) {
      console.error("Failed to add expense:", error);
      toast.error("Failed to add expense. Please try again.");
    }
  }, [dispatch]);

  const handleDeleteExpense = useCallback(async (id) => {
    try {
      await dispatch(deleteExpense(id)).unwrap();
      toast.success("Expense deleted successfully!");
    } catch (error) {
      console.error("Failed to delete expense:", error);
      toast.error("Failed to delete expense. Please try again.");
    }
  }, [dispatch]);

  const handleUpdateExpense = useCallback(async (id, updatedData) => {
    try {
      await dispatch(updateExpense({ id, data: updatedData })).unwrap();
      toast.success("Expense updated successfully!");
    } catch (error) {
      console.error("Failed to update expense:", error);
      toast.error("Failed to update expense. Please try again.");
    }
  }, [dispatch]);

  const handleEditExpense = useCallback((expense) => {
    setEditingExpense(expense);
    setShowAddModal(true);
  }, []);

  const handleOpenModal = useCallback(() => {
    setShowAddModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowAddModal(false);
    setEditingExpense(null);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilterCategory("All");
    setFilterMonth("All");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setAmountRange({ min: "", max: "" });
    setSortBy("date-desc");
  }, []);

  const handleExportCSV = useCallback(() => {
    if (filteredExpenses.length === 0) {
      alert("No expenses to export");
      return;
    }

    const headers = ["Date", "Category", "Description", "Amount"];
    const csvData = filteredExpenses.map(exp => [
      new Date(exp.date).toLocaleDateString(),
      exp.category,
      exp.description || "",
      exp.amount.toFixed(2)
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `expenses_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [filteredExpenses]);

  if (loading) {
    return (
      <div className="expense-tracker">
        <div className="container">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="expense-tracker">
      <div className="container">
        <BudgetTracker expenses={expenses} />

        <MonthlyTrends expenses={expenses} />

        <Suspense fallback={<LoadingSpinner />}>
          <SummaryCards expenses={filteredExpenses} />
        </Suspense>

        <Suspense fallback={<LoadingSpinner />}>
          <CategoryStats expenses={filteredExpenses} />
        </Suspense>

        <FilterControls
          filterCategory={filterCategory}
          filterMonth={filterMonth}
          onCategoryChange={setFilterCategory}
          onMonthChange={setFilterMonth}
          onAddExpense={handleOpenModal}
          onResetFilters={handleResetFilters}
          sortBy={sortBy}
          onSortChange={setSortBy}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          amountRange={amountRange}
          onAmountRangeChange={setAmountRange}
          onExport={handleExportCSV}
        />

        <Suspense fallback={<LoadingSpinner />}>
          <ExpenseList 
            expenses={filteredExpenses}
            onDelete={handleDeleteExpense}
            onEdit={handleEditExpense}
            onAddExpense={handleOpenModal}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        </Suspense>
      </div>

      {showAddModal && (
        <Suspense fallback={null}>
          <AddExpenseModal 
            onClose={handleCloseModal}
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            editingExpense={editingExpense}
          />
        </Suspense>
      )}
    </div>
  );
}
