import { Routes, Route, Navigate, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../store/slices/authSlice";
import { useTheme } from "../context/ThemeContext";
import { useMemo, useEffect, useState } from "react";
import { fetchExpenses } from "../store/slices/expenseSlice";
import { fetchBudgets } from "../store/slices/budgetSlice";
import BudgetOverview from "../components/BudgetOverview";
import ExpenseTracker from "./ExpenseTracker/index";
import Analytics from "./Analytics";
import Reports from "./Reports";
import Income from "./Income/index";
import Settings from "./Settings/index";
import Profile from "./Profile/index";
import Categories from "./Categories/index";
import toast from "react-hot-toast";
import "./Dashboard.css";

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Fetch all necessary data when Dashboard mounts (regardless of which route)
  useEffect(() => {
    dispatch(fetchExpenses());
    dispatch(fetchBudgets());
  }, [dispatch]);

  const pageTitle = useMemo(() => {
    const path = location.pathname;
    if (path === '/dashboard' || path === '/dashboard/') return '🏠 Dashboard';
    if (path.includes('/analytics')) return 'Analytics';
    if (path.includes('/reports')) return 'Reports';
    if (path.includes('/income')) return 'Income';
    if (path.includes('/categories')) return 'Categories';
    if (path.includes('/profile')) return 'Profile';
    if (path.includes('/settings')) return 'Settings';
    return 'ExpenseFlow Dashboard';
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <aside className={`sidebar ${isSidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-logo">
            <span className="logo-icon">💸</span>
            <span className="logo-text">ExpenseFlow</span>
          </h2>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">🏠</span>
            <span className="nav-label">Dashboard</span>
          </NavLink>
          <NavLink to="/dashboard/analytics" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">📊</span>
            <span className="nav-label">Analytics</span>
          </NavLink>
          <NavLink to="/dashboard/reports" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">📄</span>
            <span className="nav-label">Reports</span>
          </NavLink>
          <NavLink to="/dashboard/income" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">💰</span>
            <span className="nav-label">Income</span>
          </NavLink>
          <NavLink to="/dashboard/categories" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">🏷️</span>
            <span className="nav-label">Categories</span>
          </NavLink>
          <NavLink to="/dashboard/profile" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">👤</span>
            <span className="nav-label">Profile</span>
          </NavLink>
          <NavLink to="/dashboard/settings" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <span className="nav-icon">⚙️</span>
            <span className="nav-label">Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn-sidebar" onClick={handleLogout}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className={`main-content ${isSidebarOpen ? '' : 'expanded'}`}>
        <header className="dashboard-header">
          <div className="header-left">
            <button 
              className="sidebar-toggle-btn" 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle sidebar"
            >
              {isSidebarOpen ? '☰' : '☰'}
            </button>
            <h1 className="header-title">{`Expense ${pageTitle}`}</h1>
          </div>
          <div className="header-right">
            <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle theme">
              {isDarkMode ? '☀️' : '🌙'}
              <span className="theme-label">{isDarkMode ? 'Light' : 'Dark'} Mode</span>
            </button>
          </div>
        </header>
        
        <div className="dashboard-content">
          <Routes>
            <Route index element={
              <>
                <BudgetOverview />
                <ExpenseTracker />
              </>
            } />
            <Route path="analytics" element={<Analytics />} />
            <Route path="reports" element={<Reports />} />
            <Route path="income" element={<Income />} />
            <Route path="categories" element={<Categories />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function ComingSoon({ title }) {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100%',
      gap: '1rem'
    }}>
      <h1 style={{ fontSize: '2rem', color: '#9333ea' }}>🚧 {title}</h1>
      <p style={{ color: '#666' }}>This feature is coming soon!</p>
    </div>
  );
}
