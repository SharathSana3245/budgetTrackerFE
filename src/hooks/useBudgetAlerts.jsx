import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectExpenses } from '../store/slices/expenseSlice';
import { selectBudgets } from '../store/slices/budgetSlice';
import toast from 'react-hot-toast';

export const useBudgetAlerts = () => {
  const expenses = useSelector(selectExpenses);
  const budgets = useSelector(selectBudgets);

  useEffect(() => {
    const budgetAlertsEnabled = JSON.parse(localStorage.getItem('budgetAlerts') || 'true');
    if (!budgetAlertsEnabled) return;

    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
    const currentBudget = budgets[currentMonth];

    if (!currentBudget) return;

    // Calculate current month's spending
    const monthlyExpenses = expenses.filter(exp => 
      exp.date.startsWith(currentMonth)
    );
    const totalSpent = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    
    const percentageSpent = (totalSpent / currentBudget.amount) * 100;
    const remaining = currentBudget.amount - totalSpent;

    // Alert thresholds
    if (percentageSpent >= 100 && !sessionStorage.getItem(`budget-exceeded-${currentMonth}`)) {
      toast.error(
        `🚨 Budget Exceeded! You've spent ₹${totalSpent.toLocaleString()} (${percentageSpent.toFixed(0)}% of budget)`,
        { duration: 5000 }
      );
      sessionStorage.setItem(`budget-exceeded-${currentMonth}`, 'true');
    } else if (percentageSpent >= 90 && !sessionStorage.getItem(`budget-warning-90-${currentMonth}`)) {
      toast((t) => (
        <div>
          <strong>⚠️ Budget Warning!</strong>
          <p style={{ margin: '5px 0 0 0', fontSize: '13px' }}>
            You've used {percentageSpent.toFixed(0)}% of your budget. ₹{remaining.toLocaleString()} remaining.
          </p>
        </div>
      ), { duration: 4000 });
      sessionStorage.setItem(`budget-warning-90-${currentMonth}`, 'true');
    } else if (percentageSpent >= 75 && !sessionStorage.getItem(`budget-warning-75-${currentMonth}`)) {
      toast.success(
        `💡 You've used ${percentageSpent.toFixed(0)}% of your monthly budget. ₹${remaining.toLocaleString()} left.`,
        { duration: 3000 }
      );
      sessionStorage.setItem(`budget-warning-75-${currentMonth}`, 'true');
    }
  }, [expenses, budgets]);
};
