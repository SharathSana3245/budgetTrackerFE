import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useSelector } from "react-redux";
import { selectUser } from "../../store/slices/authSlice";
import toast from "react-hot-toast";
import "./Settings.css";

const Settings = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const user = useSelector(selectUser);
  const [currency, setCurrency] = useState(
    localStorage.getItem("currency") || "INR",
  );
  const [notifications, setNotifications] = useState(
    JSON.parse(localStorage.getItem("notifications") || "true"),
  );
  const [budgetAlerts, setBudgetAlerts] = useState(
    JSON.parse(localStorage.getItem("budgetAlerts") || "true"),
  );

  const currencies = [
    { code: "INR", symbol: "₹", name: "Indian Rupee" },
    { code: "USD", symbol: "$", name: "US Dollar" },
    { code: "EUR", symbol: "€", name: "Euro" },
    { code: "GBP", symbol: "£", name: "British Pound" },
    { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  ];

  const handleCurrencyChange = (e) => {
    const newCurrency = e.target.value;
    setCurrency(newCurrency);
    localStorage.setItem("currency", newCurrency);
    toast.success(`Currency changed to ${newCurrency}`);
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem("notifications", JSON.stringify(newValue));
    toast.success(`Notifications ${newValue ? "enabled" : "disabled"}`);
  };

  const handleBudgetAlertsToggle = () => {
    const newValue = !budgetAlerts;
    setBudgetAlerts(newValue);
    localStorage.setItem("budgetAlerts", JSON.stringify(newValue));
    toast.success(`Budget alerts ${newValue ? "enabled" : "disabled"}`);
  };

  const handleExportData = () => {
    const expenses = JSON.parse(localStorage.getItem("expenses") || "[]");
    const budgets = JSON.parse(localStorage.getItem("budgets") || "{}");
    const data = { expenses, budgets, exportedAt: new Date().toISOString() };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expense-tracker-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully!");
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.expenses)
          localStorage.setItem("expenses", JSON.stringify(data.expenses));
        if (data.budgets)
          localStorage.setItem("budgets", JSON.stringify(data.budgets));
        toast.success("Data imported successfully! Please refresh the page.");
      } catch (error) {
        console.error(error);
        toast.error("Failed to import data. Invalid file format.");
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all data? This cannot be undone!",
      )
    ) {
      localStorage.removeItem("expenses");
      localStorage.removeItem("budgets");
      toast.success("All data cleared! Please refresh the page.");
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        {/* Appearance Section */}
        <div className="settings-section">
          <h2>🎨 Appearance</h2>
          <div className="setting-item">
            <div className="setting-info">
              <h3>Dark Mode</h3>
              <p>Toggle between light and dark theme</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={isDarkMode}
                onChange={toggleTheme}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>

        {/* Currency Section */}
        <div className="settings-section">
          <h2>💰 Currency</h2>
          <div className="setting-item">
            <div className="setting-info">
              <h3>Preferred Currency</h3>
              <p>Select your default currency</p>
            </div>
            <select
              value={currency}
              onChange={handleCurrencyChange}
              className="currency-select"
            >
              {currencies.map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.symbol} {curr.name} ({curr.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="settings-section">
          <h2>🔔 Notifications</h2>
          <div className="setting-item">
            <div className="setting-info">
              <h3>Enable Notifications</h3>
              <p>Receive toast notifications for actions</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={notifications}
                onChange={handleNotificationsToggle}
              />
              <span className="slider"></span>
            </label>
          </div>
          <div className="setting-item">
            <div className="setting-info">
              <h3>Budget Alerts</h3>
              <p>Get notified when approaching budget limits</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={budgetAlerts}
                onChange={handleBudgetAlertsToggle}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>

        {/* Data Management Section */}
        <div className="settings-section">
          <h2>📦 Data Management</h2>
          <div className="setting-item-column">
            <button className="btn-export" onClick={handleExportData}>
              📥 Export Data
            </button>
            <p className="setting-description">
              Download your expenses and budgets as JSON
            </p>
          </div>
          <div className="setting-item-column">
            <label className="btn-import">
              📤 Import Data
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                style={{ display: "none" }}
              />
            </label>
            <p className="setting-description">
              Upload previously exported data
            </p>
          </div>
          <div className="setting-item-column">
            <button className="btn-danger" onClick={handleClearData}>
              🗑️ Clear All Data
            </button>
            <p className="setting-description">
              Permanently delete all expenses and budgets
            </p>
          </div>
        </div>

        {/* Account Section */}
        <div className="settings-section">
          <h2>👤 Account</h2>
          <div className="account-info">
            <p>
              <strong>Email:</strong> {user?.email || "Not available"}
            </p>
            <p>
              <strong>User ID:</strong> {user?.id || "Not available"}
            </p>
            <p>
              <strong>Member since:</strong> {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
