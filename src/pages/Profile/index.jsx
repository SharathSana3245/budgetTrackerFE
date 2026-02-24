import { useSelector, useDispatch } from 'react-redux';
import { selectExpenses } from '../../store/slices/expenseSlice';
import { selectBudgets } from '../../store/slices/budgetSlice';
import { selectUser, selectAccessToken, updateUser } from '../../store/slices/authSlice';
import { useMemo, useState, useEffect } from 'react';
import { CATEGORIES } from '../ExpenseTracker/constants';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
  const dispatch = useDispatch();
  const expenses = useSelector(selectExpenses);
  const budgets = useSelector(selectBudgets);
  const user = useSelector(selectUser);
  const accessToken = useSelector(selectAccessToken);

  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    familyDetails: {
      maritalStatus: user?.familyDetails?.maritalStatus || '',
      spouseName: user?.familyDetails?.spouseName || '',
      numberOfChildren: user?.familyDetails?.numberOfChildren || 0,
      dependents: user?.familyDetails?.dependents || 0
    }
  });
  const [loading, setLoading] = useState(false);

  // Fetch profile data on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = accessToken || localStorage.getItem('accessToken');
        
        if (!token) {
          return;
        }

        const response = await api.get('auth/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data) {
          // Update Redux store with fetched user data
          dispatch(updateUser(response.data));
          
          // Update local profile form data
          setProfileData({
            name: response.data.name || '',
            familyDetails: {
              maritalStatus: response.data.familyDetails?.maritalStatus || '',
              spouseName: response.data.familyDetails?.spouseName || '',
              numberOfChildren: response.data.familyDetails?.numberOfChildren || 0,
              dependents: response.data.familyDetails?.dependents || 0
            }
          });
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        // Don't show error toast on mount - user might not have profile data yet
      }
    };

    fetchProfile();
  }, [dispatch, accessToken]);

  const stats = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalBudget = Object.values(budgets).reduce((sum, budget) => sum + budget.amount, 0);
    const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;

    // Category breakdown
    const categorySpending = {};
    expenses.forEach(exp => {
      categorySpending[exp.category] = (categorySpending[exp.category] || 0) + exp.amount;
    });
    const topCategory = Object.keys(categorySpending).reduce((a, b) => 
      categorySpending[a] > categorySpending[b] ? a : b, 'None'
    );

    // Monthly stats
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    });
    const monthlyTotal = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Savings
    const savings = totalBudget - totalExpenses;
    const savingsRate = totalBudget > 0 ? ((savings / totalBudget) * 100).toFixed(1) : 0;

    // Achievements
    const achievements = [];
    if (expenses.length >= 10) achievements.push({ icon: '🎯', name: 'Getting Started', desc: 'Added 10 expenses' });
    if (expenses.length >= 50) achievements.push({ icon: '📊', name: 'Expense Tracker', desc: 'Added 50 expenses' });
    if (expenses.length >= 100) achievements.push({ icon: '🏆', name: 'Expense Master', desc: 'Added 100 expenses' });
    if (savings > 0) achievements.push({ icon: '💰', name: 'Budget Saver', desc: 'Stayed within budget' });
    if (savingsRate > 20) achievements.push({ icon: '🌟', name: 'Super Saver', desc: 'Saved over 20%' });
    if (Object.keys(budgets).length >= 3) achievements.push({ icon: '📅', name: 'Budget Planner', desc: 'Set 3+ budgets' });

    return {
      totalExpenses,
      totalBudget,
      avgExpense,
      topCategory,
      categorySpending,
      monthlyTotal,
      savings,
      savingsRate,
      achievements,
      expenseCount: expenses.length
    };
  }, [expenses, budgets]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('family.')) {
      const field = name.split('.')[1];
      setProfileData(prev => ({
        ...prev,
        familyDetails: {
          ...prev.familyDetails,
          [field]: field === 'numberOfChildren' || field === 'dependents' ? parseInt(value) || 0 : value
        }
      }));
    } else {
      setProfileData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      // Get token from Redux store or localStorage as fallback
      const token = accessToken || localStorage.getItem('accessToken');
      
      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        setLoading(false);
        return;
      }

      const response = await api.patch('/auth/profile', profileData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Update Redux store with new user data
      dispatch(updateUser(response.data));
      
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setProfileData({
      name: user?.name || '',
      familyDetails: {
        maritalStatus: user?.familyDetails?.maritalStatus || '',
        spouseName: user?.familyDetails?.spouseName || '',
        numberOfChildren: user?.familyDetails?.numberOfChildren || 0,
        dependents: user?.familyDetails?.dependents || 0
      }
    });
    setIsEditing(false);
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* User Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || '👤'}
          </div>
          <div className="profile-info">
            <h1>{user?.name || 'User'}</h1>
            <p>{user?.email}</p>
            <p className="member-since">Member since {new Date().toLocaleDateString()}</p>
          </div>
          <button 
            className="edit-profile-btn" 
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? '✖ Cancel' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Profile Edit Form */}
        {isEditing && (
          <div className="profile-edit-section">
            <h2>📝 Edit Profile Information</h2>
            <div className="profile-form">
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="maritalStatus">Marital Status</label>
                <select
                  id="maritalStatus"
                  name="family.maritalStatus"
                  value={profileData.familyDetails.maritalStatus}
                  onChange={handleInputChange}
                >
                  <option value="">Select status</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                </select>
              </div>

              {profileData.familyDetails.maritalStatus === 'Married' && (
                <div className="form-group">
                  <label htmlFor="spouseName">Spouse Name</label>
                  <input
                    type="text"
                    id="spouseName"
                    name="family.spouseName"
                    value={profileData.familyDetails.spouseName}
                    onChange={handleInputChange}
                    placeholder="Enter spouse name"
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="numberOfChildren">Number of Children</label>
                <input
                  type="number"
                  id="numberOfChildren"
                  name="family.numberOfChildren"
                  value={profileData.familyDetails.numberOfChildren}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="dependents">Total Dependents</label>
                <input
                  type="number"
                  id="dependents"
                  name="family.dependents"
                  value={profileData.familyDetails.dependents}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>

              <div className="form-actions">
                <button 
                  className="save-btn" 
                  onClick={handleSaveProfile}
                  disabled={loading}
                >
                  {loading ? '💾 Saving...' : '💾 Save Changes'}
                </button>
                <button 
                  className="cancel-btn" 
                  onClick={handleCancelEdit}
                  disabled={loading}
                >
                  ✖ Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Family Details Display */}
        {!isEditing && (user?.name || user?.familyDetails) && (
          <div className="family-details-section">
            <h2>👨‍👩‍👧‍👦 Personal & Family Information</h2>
            <div className="details-grid">
              {user?.name && (
                <div className="detail-item">
                  <span className="detail-label">Name</span>
                  <span className="detail-value">{user.name}</span>
                </div>
              )}
              {user?.familyDetails?.maritalStatus && (
                <div className="detail-item">
                  <span className="detail-label">Marital Status</span>
                  <span className="detail-value">{user.familyDetails.maritalStatus}</span>
                </div>
              )}
              {user?.familyDetails?.maritalStatus === 'Married' && user?.familyDetails?.spouseName && (
                <div className="detail-item">
                  <span className="detail-label">Spouse Name</span>
                  <span className="detail-value">{user.familyDetails.spouseName}</span>
                </div>
              )}
              {user?.familyDetails?.numberOfChildren > 0 && (
                <div className="detail-item">
                  <span className="detail-label">Number of Children</span>
                  <span className="detail-value">{user.familyDetails.numberOfChildren}</span>
                </div>
              )}
              {user?.familyDetails?.dependents > 0 && (
                <div className="detail-item">
                  <span className="detail-label">Total Dependents</span>
                  <span className="detail-value">{user.familyDetails.dependents}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">💸</div>
            <div className="stat-content">
              <h3>Total Expenses</h3>
              <p className="stat-value">₹{stats.totalExpenses.toLocaleString()}</p>
              <span className="stat-label">{stats.expenseCount} transactions</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>Total Budget</h3>
              <p className="stat-value">₹{stats.totalBudget.toLocaleString()}</p>
              <span className="stat-label">{Object.keys(budgets).length} budgets set</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>Average Expense</h3>
              <p className="stat-value">₹{stats.avgExpense.toLocaleString()}</p>
              <span className="stat-label">Per transaction</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-content">
              <h3>This Month</h3>
              <p className="stat-value">₹{stats.monthlyTotal.toLocaleString()}</p>
              <span className="stat-label">Current month spending</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💎</div>
            <div className="stat-content">
              <h3>Savings</h3>
              <p className="stat-value" style={{ color: stats.savings >= 0 ? '#00b894' : '#f5576c' }}>
                ₹{stats.savings.toLocaleString()}
              </p>
              <span className="stat-label">{stats.savingsRate}% savings rate</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <h3>Top Category</h3>
              <p className="stat-value">{stats.topCategory}</p>
              <span className="stat-label">Most spending</span>
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="achievements-section">
          <h2>🏆 Achievements</h2>
          <div className="achievements-grid">
            {stats.achievements.length > 0 ? (
              stats.achievements.map((achievement, index) => (
                <div key={index} className="achievement-card">
                  <div className="achievement-icon">{achievement.icon}</div>
                  <h3>{achievement.name}</h3>
                  <p>{achievement.desc}</p>
                </div>
              ))
            ) : (
              <p className="no-achievements">Start tracking expenses to unlock achievements!</p>
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="category-breakdown">
          <h2>📊 Category Breakdown</h2>
          <div className="category-list">
            {Object.entries(stats.categorySpending)
              .sort(([, a], [, b]) => b - a)
              .map(([category, amount]) => {
                const percentage = ((amount / stats.totalExpenses) * 100).toFixed(1);
                const categoryInfo = CATEGORIES.find(cat => cat.name === category);
                const categoryColor = categoryInfo?.color || '#667eea';
                
                return (
                  <div key={category} className="category-item">
                    <div className="category-info">
                      <span className="category-name">
                        {categoryInfo?.icon || '📝'} {category}
                      </span>
                      <span className="category-amount">₹{amount.toLocaleString()}</span>
                    </div>
                    <div className="category-bar">
                      <div
                        className="category-fill"
                        style={{ 
                          width: `${percentage}%`,
                          background: categoryColor
                        }}
                      ></div>
                    </div>
                    <span className="category-percent">{percentage}%</span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
