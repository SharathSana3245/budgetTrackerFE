import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import api from "../../api/axios";
import "./Income.css";

export default function Income() {
  const { accessToken, user } = useSelector((state) => state.auth);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [formData, setFormData] = useState({
    source: "",
    amount: "",
    description: "",
    date: new Date().toISOString().split('T')[0],
    type: "salary",
    familyMember: "self" // self, spouse, or dependent name
  });

  const incomeTypes = [
    { value: "salary", label: "💼 Salary", icon: "💼" },
    { value: "freelance", label: "💻 Freelance", icon: "💻" },
    { value: "investment", label: "📈 Investment", icon: "📈" },
    { value: "rental", label: "🏠 Rental", icon: "🏠" },
    { value: "business", label: "🏢 Business", icon: "🏢" },
    { value: "other", label: "💰 Other", icon: "💰" }
  ];

  const familyMembers = useMemo(() => {
    const members = [{ value: "self", label: `👤 ${user?.name || 'Self'}` }];
    
    console.log('Income - User data:', user);
    console.log('Income - Family details:', user?.familyDetails);
    
    if (user?.familyDetails) {
      const { maritalStatus, spouseName, numberOfChildren, dependents } = user.familyDetails;
      
      console.log('Marital Status:', maritalStatus);
      console.log('Spouse Name:', spouseName);
      
      if (maritalStatus === 'married' && spouseName) {
        members.push({ value: "spouse", label: `💑 ${spouseName}` });
      }
      
      if (numberOfChildren > 0) {
        for (let i = 1; i <= numberOfChildren; i++) {
          members.push({ value: `child${i}`, label: `👶 Child ${i}` });
        }
      }
      
      if (dependents > 0) {
        for (let i = 1; i <= dependents; i++) {
          members.push({ value: `dependent${i}`, label: `👨‍👩‍👦 Dependent ${i}` });
        }
      }
    }
    
    console.log('Final family members:', members);
    return members;
  }, [user]);

  useEffect(() => {
    fetchIncomes();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/profile", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setProfileData(response.data);
    } catch (error) {
      console.error("Failed to fetch profile");
    }
  };

  const fetchIncomes = async () => {
    try {
      setLoading(true);
      const response = await api.get("/income", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setIncomes(response.data || []);
    } catch (error) {
      toast.error("Failed to fetch incomes");
    } finally {
      setLoading(false);
    }
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/income", formData, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setIncomes([...incomes, response.data]);
      toast.success("Income added successfully!");
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to add income");
    }
  };

  const handleUpdateIncome = async (e) => {
    e.preventDefault();
    try {
      const response = await api.patch(`/income/${editingIncome._id}`, formData, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setIncomes(incomes.map(inc => inc._id === editingIncome._id ? response.data : inc));
      toast.success("Income updated successfully!");
      setShowAddModal(false);
      setEditingIncome(null);
      resetForm();
    } catch (error) {
      toast.error("Failed to update income");
    }
  };

  const handleDeleteIncome = async (id) => {
    if (!confirm("Are you sure you want to delete this income?")) return;
    
    try {
      await api.delete(`/income/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setIncomes(incomes.filter(inc => inc._id !== id));
      toast.success("Income deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete income");
    }
  };

  const handleEdit = (income) => {
    setEditingIncome(income);
    setFormData({
      source: income.source,
      amount: income.amount,
      description: income.description || "",
      date: new Date(income.date).toISOString().split('T')[0],
      type: income.type,
      familyMember: income.familyMember || "self"
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      source: "",
      amount: "",
      description: "",
      date: new Date().toISOString().split('T')[0],
      type: "salary",
      familyMember: "self"
    });
    setEditingIncome(null);
  };

  const totalIncome = useMemo(() => {
    return incomes.reduce((sum, inc) => sum + inc.amount, 0);
  }, [incomes]);

  const monthlyIncome = useMemo(() => {
    const now = new Date();
    const currentMonth = incomes.filter(inc => {
      const incDate = new Date(inc.date);
      return incDate.getMonth() === now.getMonth() && 
             incDate.getFullYear() === now.getFullYear();
    });
    return currentMonth.reduce((sum, inc) => sum + inc.amount, 0);
  }, [incomes]);

  const incomeByType = useMemo(() => {
    const byType = {};
    incomes.forEach(inc => {
      byType[inc.type] = (byType[inc.type] || 0) + inc.amount;
    });
    return byType;
  }, [incomes]);

  const incomeByMember = useMemo(() => {
    const byMember = {};
    incomes.forEach(inc => {
      const member = inc.familyMember || "self";
      byMember[member] = (byMember[member] || 0) + inc.amount;
    });
    return byMember;
  }, [incomes]);

  return (
    <div className="income-container">
      <div className="income-header">
        <div className="header-info">
          <h2>💰 Income Management</h2>
          <p className="header-subtitle">Track all your income sources</p>
        </div>
        <button className="add-income-btn" onClick={() => setShowAddModal(true)}>
          + Add Income
        </button>
      </div>

      {/* Stats Cards */}
      <div className="income-stats">
        <div className="income-stat-card">
          <div className="stat-icon">💵</div>
          <div className="stat-details">
            <h3>Total Income</h3>
            <p className="stat-amount">₹{totalIncome.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="income-stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-details">
            <h3>This Month</h3>
            <p className="stat-amount">₹{monthlyIncome.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="income-stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-details">
            <h3>Sources</h3>
            <p className="stat-amount">{incomes.length}</p>
          </div>
        </div>
      </div>

      {/* Family Members */}
      {user?.familyDetails && (
        <div className="family-members-section">
          <h3>👨‍👩‍👧‍👦 Family Members</h3>
          <div className="family-members-grid">
            <div className="family-member-card">
              <span className="member-icon">👤</span>
              <div className="member-info">
                <span className="member-name">{user?.name || 'You'}</span>
                <span className="member-role">Self</span>
              </div>
            </div>
            
            {user.familyDetails.maritalStatus === 'married' && user.familyDetails.spouseName && (
              <div className="family-member-card">
                <span className="member-icon">💑</span>
                <div className="member-info">
                  <span className="member-name">{user.familyDetails.spouseName}</span>
                  <span className="member-role">Spouse</span>
                </div>
              </div>
            )}
            
            {user.familyDetails.numberOfChildren > 0 && (
              Array.from({ length: user.familyDetails.numberOfChildren }, (_, i) => (
                <div key={`child${i}`} className="family-member-card">
                  <span className="member-icon">👶</span>
                  <div className="member-info">
                    <span className="member-name">Child {i + 1}</span>
                    <span className="member-role">Child</span>
                  </div>
                </div>
              ))
            )}
            
            {user.familyDetails.dependents > 0 && (
              Array.from({ length: user.familyDetails.dependents }, (_, i) => (
                <div key={`dependent${i}`} className="family-member-card">
                  <span className="member-icon">👨‍👩‍👦</span>
                  <div className="member-info">
                    <span className="member-name">Dependent {i + 1}</span>
                    <span className="member-role">Dependent</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Income by Type */}
      {Object.keys(incomeByType).length > 0 && (
        <div className="income-breakdown">
          <h3>Income by Type</h3>
          <div className="breakdown-grid">
            {Object.entries(incomeByType).map(([type, amount]) => {
              const typeInfo = incomeTypes.find(t => t.value === type);
              return (
                <div key={type} className="breakdown-item">
                  <span className="breakdown-icon">{typeInfo?.icon}</span>
                  <div className="breakdown-info">
                    <span className="breakdown-type">{typeInfo?.label.split(' ')[1] || type}</span>
                    <span className="breakdown-amount">₹{amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Income by Family Member */}
      {Object.keys(incomeByMember).length > 0 && (
        <div className="income-breakdown">
          <h3>Income by Family Member</h3>
          <div className="breakdown-grid">
            {Object.entries(incomeByMember).map(([member, amount]) => {
              const memberInfo = familyMembers.find(m => m.value === member);
              return (
                <div key={member} className="breakdown-item family-member">
                  <span className="breakdown-icon">{memberInfo?.label.split(' ')[0] || '👤'}</span>
                  <div className="breakdown-info">
                    <span className="breakdown-type">{memberInfo?.label.split(' ').slice(1).join(' ') || member}</span>
                    <span className="breakdown-amount">₹{amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Income List */}
      <div className="income-list">
        <h3>All Income Records</h3>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : incomes.length === 0 ? (
          <div className="no-income">
            <div className="no-income-icon">📭</div>
            <p>No income records found</p>
            <button onClick={() => setShowAddModal(true)} className="add-first-btn">
              Add Your First Income
            </button>
          </div>
        ) : (
          <div className="income-items">
            {incomes.sort((a, b) => new Date(b.date) - new Date(a.date)).map(income => {
              const typeInfo = incomeTypes.find(t => t.value === income.type);
              return (
                <div key={income._id} className="income-item">
                  <div className="income-item-icon">{typeInfo?.icon}</div>
                  <div className="income-item-details">
                    <h4>{income.source}</h4>
                    <p className="income-item-desc">{income.description}</p>
                    <div className="income-item-meta">
                      <span className="income-item-member">
                        {familyMembers.find(m => m.value === (income.familyMember || "self"))?.label || '👤 Self'}
                      </span>
                      <span className="income-item-date">
                        {new Date(income.date).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <div className="income-item-right">
                    <span className="income-item-amount">
                      ₹{income.amount.toLocaleString('en-IN')}
                    </span>
                    <div className="income-item-actions">
                      <button onClick={() => handleEdit(income)} className="edit-income-btn">
                        ✏️
                      </button>
                      <button onClick={() => handleDeleteIncome(income._id)} className="delete-income-btn">
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="income-modal-overlay" onClick={() => {
          setShowAddModal(false);
          setEditingIncome(null);
          resetForm();
        }}>
          <div className="income-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingIncome ? 'Edit Income' : 'Add Income'}</h3>
            <form onSubmit={editingIncome ? handleUpdateIncome : handleAddIncome}>
              <div className="form-group">
                <label>Source *</label>
                <input
                  type="text"
                  placeholder="e.g., Monthly Salary, Freelance Project"
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  required
                >
                  {incomeTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Family Member *</label>
                <select
                  value={formData.familyMember}
                  onChange={(e) => setFormData({ ...formData, familyMember: e.target.value })}
                  required
                >
                  {familyMembers.map(member => (
                    <option key={member.value} value={member.value}>{member.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Amount *</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Additional details (optional)"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => {
                  setShowAddModal(false);
                  setEditingIncome(null);
                  resetForm();
                }} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingIncome ? 'Update' : 'Add'} Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
