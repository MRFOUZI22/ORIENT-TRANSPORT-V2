import React, { useContext, useState, useEffect, useMemo } from 'react';
import { AuthContext } from '../utils/AuthContext';
import { updateUser, getUsers } from '../models/User';
import { FaEdit, FaTrashAlt, FaPlus } from 'react-icons/fa';
import { DataGrid } from '@mui/x-data-grid';

function Settings() {
  const { auth } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('account');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [expenseTypes, setExpenseTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expenseTypeFormData, setExpenseTypeFormData] = useState({ expense_type: '', category: 'Direct costs' });
  const [editingExpenseType, setEditingExpenseType] = useState(null);
  const [showExpenseTypeModal, setShowExpenseTypeModal] = useState(false);
  const [expenseTypeMessage, setExpenseTypeMessage] = useState('');
  const [expenseTypeError, setExpenseTypeError] = useState('');
  const [selectedExpenseTypeId, setSelectedExpenseTypeId] = useState(null);
  const [expenseTypeToDelete, setExpenseTypeToDelete] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showExpenseTypeDropdown, setShowExpenseTypeDropdown] = useState(false);
  const [filteredExpenseTypes, setFilteredExpenseTypes] = useState([]);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [showDeleteNotification, setShowDeleteNotification] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  // Tire Management (Tire Types) state
  const [tireTypes, setTireTypes] = useState([]);
  const [tireLoading, setTireLoading] = useState(true);
  const [tireFormData, setTireFormData] = useState({ tire_code: '', tire_name: '' });
  const [editingTireType, setEditingTireType] = useState(null);
  const [showTireModal, setShowTireModal] = useState(false);
  const [tireMessage, setTireMessage] = useState('');
  const [tireError, setTireError] = useState('');
  const [selectedTireId, setSelectedTireId] = useState(null);
  const [tireToDelete, setTireToDelete] = useState(null);
  const [showTireDeleteConfirm, setShowTireDeleteConfirm] = useState(false);
  const [showTireSaveNotification, setShowTireSaveNotification] = useState(false);
  const [showTireDeleteNotification, setShowTireDeleteNotification] = useState(false);
  const [availableCategories] = useState([
    'Balance',
    'Direct costs',
    'Truck-Related Expenses',
    'Administrative Expenses'
  ]);
  
  const predefinedExpenseTypes = [
    { expense_type: 'Advance', category: 'Balance' },
    { expense_type: 'Supplementary advance', category: 'Balance' },
    { expense_type: 'Unused balance', category: 'Balance' },
    { expense_type: 'Mission', category: 'Direct costs' },
    { expense_type: 'Fuel', category: 'Direct costs' },
    { expense_type: 'Overtime day', category: 'Direct costs' },
    { expense_type: 'Tyre repair', category: 'Direct costs' },
    { expense_type: 'Extra cost', category: 'Direct costs' },
    { expense_type: 'Equipment', category: 'Direct costs' },
    { expense_type: 'Oil Change', category: 'Truck-Related Expenses' },
    { expense_type: 'Tires', category: 'Truck-Related Expenses' },
    { expense_type: 'Repairs & Maintenance', category: 'Truck-Related Expenses' },
    { expense_type: 'Spare Parts', category: 'Truck-Related Expenses' },
    { expense_type: 'Vehicle Insurance', category: 'Truck-Related Expenses' },
    { expense_type: 'Technical Inspection', category: 'Truck-Related Expenses' },
    { expense_type: 'Salaries', category: 'Administrative Expenses' },
    { expense_type: 'Social Security Contributions', category: 'Administrative Expenses' }
  ];
  const predefinedMap = useMemo(() => {
    const map = new Map();
    predefinedExpenseTypes.forEach(item => map.set(item.expense_type, item.category));
    return map;
  }, []);
  const predefinedNames = useMemo(() => predefinedExpenseTypes.map(p => p.expense_type), []);

  useEffect(() => {
    loadExpenseTypes();
    loadTireTypes();
  }, []);

  const loadExpenseTypes = async () => {
    try {
      setLoading(true);
      const result = await window.electronAPI.getExpenseTypes();
      if (result.success) {
        // Combine default types with custom types, ensuring defaults come first
        const defaultExpenseTypes = predefinedExpenseTypes.map((type, index) => ({
          id: `default-${index}`,
          expense_type: type.expense_type,
          category: type.category,
          is_default: 1
        }));
        
        // Filter custom types and migrate old categories to new ones
        const customTypes = result.data
          .filter(et => !predefinedMap.has(et.expense_type))
          .map(et => {
            // Migrate old categories to new ones
            let category = et.category || 'Direct costs';
            // If category is not one of the valid categories, migrate to Direct costs
            const validCategories = ['Balance', 'Direct costs', 'Truck-Related Expenses', 'Administrative Expenses'];
            if (!validCategories.includes(category)) {
              category = 'Direct costs';
            }
            return { ...et, category };
          });
        
        setExpenseTypes([...defaultExpenseTypes, ...customTypes]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading expense types:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedExpenseTypeId) return;
    const exists = expenseTypes.some((et) => et.id === selectedExpenseTypeId);
    if (!exists) {
      setSelectedExpenseTypeId(null);
    }
  }, [expenseTypes, selectedExpenseTypeId]);

  const loadTireTypes = async () => {
    try {
      setTireLoading(true);
      const result = await window.electronAPI.getTireTypes();
      if (result.success) {
        setTireTypes(result.data);
      }
      setTireLoading(false);
    } catch (error) {
      console.error('Error loading tire types:', error);
      setTireLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedTireId) return;
    const exists = tireTypes.some((tt) => tt.id === selectedTireId);
    if (!exists) {
      setSelectedTireId(null);
    }
  }, [tireTypes, selectedTireId]);

  const handleAddTireType = () => {
    setEditingTireType(null);
    setTireFormData({ tire_code: '', tire_name: '' });
    setTireMessage('');
    setTireError('');
    setShowTireModal(true);
  };

  const handleEditTireType = (tireType) => {
    setEditingTireType(tireType);
    setTireFormData({ tire_code: tireType.tire_code, tire_name: tireType.tire_name });
    setTireMessage('');
    setTireError('');
    setShowTireModal(true);
  };

  const handleSubmitTireType = async (e) => {
    e.preventDefault();
    setTireMessage('');
    setTireError('');

    if (!tireFormData.tire_code.trim()) {
      setTireError('Tire code is required');
      return;
    }
    if (!tireFormData.tire_name.trim()) {
      setTireError('Tire name is required');
      return;
    }

    try {
      let result;
      if (editingTireType) {
        result = await window.electronAPI.updateTireType(editingTireType.id, tireFormData);
      } else {
        result = await window.electronAPI.addTireType(tireFormData);
      }

      if (result.success) {
        await loadTireTypes();
        handleCloseTireModal();
        setShowTireSaveNotification(true);
        setTimeout(() => {
          setShowTireSaveNotification(false);
        }, 3000);
      } else {
        setTireError(result.error || 'Failed to save tire type');
      }
    } catch (error) {
      console.error('Error saving tire type:', error);
      setTireError('An error occurred while saving tire type');
    }
  };

  const handleDeleteTireType = async (id) => {
    try {
      const result = await window.electronAPI.deleteTireType(id);
      if (result.success) {
        await loadTireTypes();
        setSelectedTireId(null);
        setShowTireDeleteConfirm(false);
        setTireToDelete(null);
        setShowTireDeleteNotification(true);
        setTimeout(() => {
          setShowTireDeleteNotification(false);
        }, 3000);
      } else {
        alert('Error deleting tire type: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting tire type:', error);
      alert('Error deleting tire type: ' + error.message);
    }
  };

  const handleTireDeleteClick = (id) => {
    const tireType = tireTypes.find(tt => tt.id === id);
    if (tireType) {
      setTireToDelete(tireType);
      setShowTireDeleteConfirm(true);
    }
  };

  const handleEditSelectedTire = () => {
    if (!selectedTireId) return;
    const tireType = tireTypes.find((tt) => tt.id === selectedTireId);
    if (tireType) {
      handleEditTireType(tireType);
    }
  };

  const handleDeleteSelectedTire = () => {
    if (!selectedTireId) return;
    const tireType = tireTypes.find(tt => tt.id === selectedTireId);
    if (tireType) {
      setTireToDelete(tireType);
      setShowTireDeleteConfirm(true);
    }
  };

  const handleCloseTireModal = () => {
    setShowTireModal(false);
    setEditingTireType(null);
    setTireFormData({ tire_code: '', tire_name: '' });
    setTireMessage('');
    setTireError('');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }

    // Find current user
    const users = await getUsers();
    const currentUser = users.find(u => u.username === auth.username);

    if (!currentUser || currentUser.password !== passwordData.currentPassword) {
      setError('Current password is incorrect');
      return;
    }

    // Update password
    await updateUser(currentUser.id, { password: passwordData.newPassword });
    setMessage('Password updated successfully!');
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const handleAddExpenseType = () => {
    setEditingExpenseType(null);
    setExpenseTypeFormData({ expense_type: '', category: 'Direct costs' });
    setExpenseTypeMessage('');
    setExpenseTypeError('');
    setShowExpenseTypeModal(true);
  };

  const handleEditExpenseType = (expenseType) => {
    setEditingExpenseType(expenseType);
    setExpenseTypeFormData({ expense_type: expenseType.expense_type, category: expenseType.category || 'Direct costs' });
    setExpenseTypeMessage('');
    setExpenseTypeError('');
    setShowExpenseTypeModal(true);
    setShowExpenseTypeDropdown(false);
  };

  const handleSubmitExpenseType = async (e) => {
    e.preventDefault();
    setExpenseTypeMessage('');
    setExpenseTypeError('');

    if (!expenseTypeFormData.expense_type.trim()) {
      setExpenseTypeError('Expense type is required');
      return;
    }
    if (!expenseTypeFormData.category.trim()) {
      setExpenseTypeError('Category is required');
      return;
    }

    try {
      let result;
      if (editingExpenseType) {
        result = await window.electronAPI.updateExpenseType(editingExpenseType.id, expenseTypeFormData);
      } else {
        result = await window.electronAPI.addExpenseType(expenseTypeFormData);
      }

      if (result.success) {
        await loadExpenseTypes();
        handleCloseExpenseTypeModal();
        setShowSaveNotification(true);
        setTimeout(() => {
          setShowSaveNotification(false);
        }, 3000);
      } else {
        setExpenseTypeError(result.error || 'Failed to save expense type');
      }
    } catch (error) {
      console.error('Error saving expense type:', error);
      setExpenseTypeError('An error occurred while saving expense type');
    }
  };

  const handleDeleteExpenseType = async (id) => {
    try {
      const result = await window.electronAPI.deleteExpenseType(id);
      if (result.success) {
        await loadExpenseTypes();
        setSelectedExpenseTypeId(null);
        setShowDeleteConfirm(false);
        setExpenseTypeToDelete(null);
        setShowDeleteNotification(true);
        setTimeout(() => {
          setShowDeleteNotification(false);
        }, 3000);
      } else {
        alert('Error deleting expense type: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting expense type:', error);
      alert('Error deleting expense type: ' + error.message);
    }
  };

  const handleDeleteClick = (id) => {
    const expenseType = expenseTypes.find(et => et.id === id);
    if (expenseType) {
      setExpenseTypeToDelete(expenseType);
      setShowDeleteConfirm(true);
    }
  };

  const handleEditSelected = () => {
    if (!selectedExpenseTypeId) return;
    const expenseType = expenseTypes.find((et) => et.id === selectedExpenseTypeId);
    if (expenseType) {
      if (expenseType.is_default) {
        alert('Cannot edit default expense types');
        return;
      }
      handleEditExpenseType(expenseType);
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedExpenseTypeId) return;
    const expenseType = expenseTypes.find(et => et.id === selectedExpenseTypeId);
    if (expenseType) {
      if (expenseType.is_default) {
        alert('Cannot delete default expense types');
        return;
      }
      setExpenseTypeToDelete(expenseType);
      setShowDeleteConfirm(true);
    }
  };

  const handleCloseExpenseTypeModal = () => {
    setShowExpenseTypeModal(false);
    setEditingExpenseType(null);
    setExpenseTypeFormData({ expense_type: '', category: 'Direct costs' });
    setExpenseTypeMessage('');
    setExpenseTypeError('');
    setShowExpenseTypeDropdown(false);
  };

  const handleExpenseTypeInputChange = (value) => {
    setExpenseTypeFormData(prev => ({ ...prev, expense_type: value, category: predefinedMap.get(value) || prev.category || 'Direct costs' }));
    if (value.trim() === '') {
      setFilteredExpenseTypes(predefinedNames);
    } else {
      const filtered = predefinedNames.filter(type => 
        type.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredExpenseTypes(filtered);
    }
    setShowExpenseTypeDropdown(true);
  };

  const handleExpenseTypeInputFocus = () => {
    if (!editingExpenseType) {
      setShowExpenseTypeDropdown(true);
      setFilteredExpenseTypes(predefinedNames);
    }
  };

  const handleExpenseTypeSelect = (type) => {
    setExpenseTypeFormData(prev => ({ ...prev, expense_type: type, category: predefinedMap.get(type) || prev.category || 'Direct costs' }));
    setShowExpenseTypeDropdown(false);
  };

  const handleExpenseTypeInputBlur = () => {
    setTimeout(() => {
      setShowExpenseTypeDropdown(false);
    }, 200);
  };

  // Category inline editing handlers
  const handleCategoryClick = (rowId) => {
    const expenseType = expenseTypes.find(et => et.id === rowId);
    if (expenseType && expenseType.is_default !== 1) {
      setEditingCategory(rowId);
      setCategoryDropdownOpen(true);
    }
  };

  const handleCategoryChange = (rowId, value) => {
    // Update local state for the input field
    const expenseType = expenseTypes.find(et => et.id === rowId);
    if (expenseType) {
      const updatedTypes = expenseTypes.map(et => 
        et.id === rowId ? { ...et, category: value } : et
      );
      setExpenseTypes(updatedTypes);
    }
  };

  const handleCategoryBlur = async (rowId) => {
    const expenseType = expenseTypes.find(et => et.id === rowId);
    if (expenseType && expenseType.is_default !== 1) {
      const newCategory = expenseType.category || 'Direct costs';
      try {
        const result = await window.electronAPI.updateExpenseType(rowId, { category: newCategory });
        if (result.success) {
          await loadExpenseTypes();
        } else {
          console.error('Failed to update category:', result.error);
          await loadExpenseTypes(); // Revert on error
        }
      } catch (error) {
        console.error('Error updating category:', error);
        await loadExpenseTypes(); // Revert on error
      }
    }
    setEditingCategory(null);
    setCategoryDropdownOpen(false);
  };

  const handleCategorySelect = (rowId, category) => {
    // Update local state immediately for visual feedback
    const updatedTypes = expenseTypes.map(et => 
      et.id === rowId ? { ...et, category } : et
    );
    setExpenseTypes(updatedTypes);
  };

  // Columns for MUI Data Grid
  const expenseTypeColumns = [
    { field: 'id', headerName: 'ID', width: 80 },
    { 
      field: 'expense_type', 
      headerName: 'Expense Type', 
      minWidth: 200, 
      flex: 1,
      renderCell: (params) => (
        <div className="flex items-center gap-2">
          <span>{params.value}</span>
          {params.row.is_default === 1 && (
            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
              Default
            </span>
          )}
        </div>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      minWidth: 160,
      flex: 0.8,
      renderCell: (params) => {
        const isEditing = editingCategory === params.row.id;
        const currentCategory = params.value || 'Direct costs';
        
        return (
          <div className="relative w-full">
            {isEditing ? (
              <div className="relative">
                <input
                  type="text"
                  value={currentCategory}
                  onChange={(e) => handleCategoryChange(params.row.id, e.target.value)}
                  onBlur={() => handleCategoryBlur(params.row.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCategoryBlur(params.row.id);
                    } else if (e.key === 'Escape') {
                      setEditingCategory(null);
                      setCategoryDropdownOpen(false);
                    }
                  }}
                  className="w-full px-2 py-1 border border-blue-500 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  autoFocus
                />
                {categoryDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-40 overflow-y-auto">
                    {availableCategories
                      .filter(cat => cat.toLowerCase().includes(currentCategory.toLowerCase()))
                      .map(category => (
                        <div
                          key={category}
                          className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                          onClick={() => handleCategorySelect(params.row.id, category)}
                        >
                          {category}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                className="px-2 py-1 cursor-pointer hover:bg-gray-100 rounded text-sm"
                onClick={() => handleCategoryClick(params.row.id)}
              >
                {currentCategory}
              </div>
            )}
          </div>
        );
      },
    }
  ];

  const expenseTypeRows = expenseTypes.map((et, index) => ({ 
    ...et, 
    category: et.category || 'Direct costs',
    id: et.id || `expense-type-${index}` 
  }));

  // Columns for Tire Types Data Grid
  const tireTypeColumns = [
    { field: 'id', headerName: 'ID', width: 80 },
    {
      field: 'tire_code',
      headerName: 'Tire Code',
      minWidth: 160,
      flex: 1,
    },
    {
      field: 'tire_name',
      headerName: 'Tire Name / Type',
      minWidth: 220,
      flex: 1.5,
    },
  ];

  const tireTypeRows = tireTypes.map((tt, index) => ({
    ...tt,
    id: tt.id || `tire-type-${index}`
  }));

  return (
    <div className="container mx-auto px-3 py-3 h-[calc(100vh-140px)] flex flex-col">
      {/* Header Section */}
      <div className="bg-[#F4F4F4] border border-gray-300 rounded-lg mb-4">
        <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-[#F4F4F4] border border-gray-300 rounded-lg px-4 py-3">
              <h1 className="text-xl font-semibold text-gray-800">Settings</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {activeTab === 'expense-types' && (
              <>
                <button
                  onClick={handleAddExpenseType}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold transition-all hover:bg-indigo-700"
                >
                  <FaPlus /> Add
                </button>
                <button
                  onClick={handleEditSelected}
                  disabled={!selectedExpenseTypeId || (expenseTypes.find(et => et.id === selectedExpenseTypeId)?.is_default === 1)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold transition-all ${
                    selectedExpenseTypeId && !(expenseTypes.find(et => et.id === selectedExpenseTypeId)?.is_default === 1)
                      ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <FaEdit /> Edit
                </button>
                <button
                  onClick={handleDeleteSelected}
                  disabled={!selectedExpenseTypeId || (expenseTypes.find(et => et.id === selectedExpenseTypeId)?.is_default === 1)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold transition-all ${
                    selectedExpenseTypeId && !(expenseTypes.find(et => et.id === selectedExpenseTypeId)?.is_default === 1)
                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <FaTrashAlt /> Delete
                </button>
              </>
            )}
            {activeTab === 'tire-types' && (
              <>
                <button
                  onClick={handleAddTireType}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold transition-all hover:bg-indigo-700"
                >
                  <FaPlus /> Add
                </button>
                <button
                  onClick={handleEditSelectedTire}
                  disabled={!selectedTireId}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold transition-all ${
                    selectedTireId
                      ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <FaEdit /> Edit
                </button>
                <button
                  onClick={handleDeleteSelectedTire}
                  disabled={!selectedTireId}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg font-semibold transition-all ${
                    selectedTireId
                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <FaTrashAlt /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 mb-6 flex-shrink-0">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab('account')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'account'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Account
          </button>
          <button
            onClick={() => setActiveTab('expense-types')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'expense-types'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Expense Types ({expenseTypes.length})
          </button>
          <button
            onClick={() => setActiveTab('tire-types')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'tire-types'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Tire Management ({tireTypes.length})
          </button>
        </nav>
      </div>

      <div className="flex-1 min-h-0">
      {activeTab === 'account' && (
        <div className="h-full flex flex-col">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Account Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Username</h4>
                  <p className="text-gray-900 font-medium">{auth?.username}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Role</h4>
                  <p className="text-gray-900 font-medium">{auth?.role}</p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Change Password</h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-gray-700 font-medium text-sm">Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      className="px-3 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-gray-700 font-medium text-sm">New Password</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="Enter new password"
                      className="px-3 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-gray-700 font-medium text-sm">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                      className="px-3 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-indigo-500"
                    />
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 bg-red-50 px-3 py-3 rounded-lg text-sm text-center">
                    {error}
                  </div>
                )}
                {message && (
                  <div className="text-green-600 bg-green-50 px-3 py-3 rounded-lg text-sm text-center">
                    {message}
                  </div>
                )}

                <div className="flex justify-start">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold transition-all hover:bg-blue-600"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>          
          </div>
        </div>
      )}

      {activeTab === 'expense-types' && (
        <div className="h-full flex flex-col">
          {expenseTypes.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <p className="text-gray-500">No expense types found. Add your first expense type!</p>
            </div>
          ) : (
            <div className="flex-1 bg-[#F4F4F4] border border-gray-300 rounded-lg" style={{ height: 'calc(100vh - 400px)', width: '100%' }}>
              <DataGrid
                rows={expenseTypeRows}
                columns={expenseTypeColumns}
                loading={loading}
                disableRowSelectionOnClick
                onRowClick={(params) => setSelectedExpenseTypeId(params.row.id)}
                getRowClassName={(params) => 
                  selectedExpenseTypeId === params.row.id ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : 'hover:bg-gray-50'
                }
                initialState={{
                  pagination: { paginationModel: { page: 0, pageSize: 100 } },
                  columns: {
                    columnVisibilityModel: {
                      id: false,
                    },
                  },
                }}
                pageSizeOptions={[100]}
                sx={{
                  '& .MuiDataGrid-root': {
                    backgroundColor: '#FDFDFD',
                  },
                  '& .MuiDataGrid-main': {
                    backgroundColor: '#FDFDFD',
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#F4F4F4',
                    borderBottom: '2px solid #9CA3AF',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                  },
                  '& .MuiDataGrid-columnHeader': {
                    backgroundColor: '#F4F4F4',
                    '&:focus': {
                      outline: 'none',
                    },
                    '&:focus-within': {
                      outline: 'none',
                    },
                  },
                  '& .MuiDataGrid-columnSeparator': {
 color: '#D1D5DB',
                  opacity: 1,                  },
                  '& .MuiDataGrid-footerContainer': {
                        color: '#D1D5DB',
                        backgroundColor: '#F4F4F4',
                      },
                  '& .MuiDataGrid-row': {
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease',
                  },
                  '& .MuiDataGrid-row:hover': {
                    backgroundColor: '#f9fafb',
                  },
                  '& .MuiDataGrid-row.Mui-selected': {
                    backgroundColor: '#eef2ff',
                    borderLeft: '4px solid #6366f1',
                  },
                }}
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'tire-types' && (
        <div className="h-full flex flex-col">
          {tireTypes.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <p className="text-gray-500">No tire types found. Add your first tire type!</p>
            </div>
          ) : (
            <div className="flex-1 bg-[#F4F4F4] border border-gray-300 rounded-lg" style={{ height: 'calc(100vh - 400px)', width: '100%' }}>
              <DataGrid
                rows={tireTypeRows}
                columns={tireTypeColumns}
                loading={tireLoading}
                disableRowSelectionOnClick
                onRowClick={(params) => setSelectedTireId(params.row.id)}
                onRowDoubleClick={(params) => {
                  const tireType = tireTypes.find((tt) => tt.id === params.row.id);
                  if (tireType) {
                    handleEditTireType(tireType);
                  }
                }}
                getRowClassName={(params) =>
                  selectedTireId === params.row.id ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : 'hover:bg-gray-50'
                }
                initialState={{
                  pagination: { paginationModel: { page: 0, pageSize: 100 } },
                  columns: {
                    columnVisibilityModel: {
                      id: false,
                    },
                  },
                }}
                pageSizeOptions={[100]}
                sx={{
                  '& .MuiDataGrid-root': {
                    backgroundColor: '#FDFDFD',
                  },
                  '& .MuiDataGrid-main': {
                    backgroundColor: '#FDFDFD',
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#F4F4F4',
                    borderBottom: '2px solid #9CA3AF',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                  },
                  '& .MuiDataGrid-columnHeader': {
                    backgroundColor: '#F4F4F4',
                    '&:focus': {
                      outline: 'none',
                    },
                    '&:focus-within': {
                      outline: 'none',
                    },
                  },
                  '& .MuiDataGrid-columnSeparator': {
                    color: '#D1D5DB',
                    opacity: 1,
                  },
                  '& .MuiDataGrid-footerContainer': {
                    color: '#D1D5DB',
                    backgroundColor: '#F4F4F4',
                  },
                  '& .MuiDataGrid-row': {
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease',
                  },
                  '& .MuiDataGrid-row:hover': {
                    backgroundColor: '#f9fafb',
                  },
                  '& .MuiDataGrid-row.Mui-selected': {
                    backgroundColor: '#eef2ff',
                    borderLeft: '4px solid #6366f1',
                  },
                }}
              />
            </div>
          )}
        </div>
      )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && expenseTypeToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
            <div className="px-6 pt-6 pb-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Delete Expense Type</h2>
              <p className="text-gray-600">
                Are you sure you want to delete expense type 
                <span className="font-semibold text-gray-800"> {expenseTypeToDelete.expense_type}</span>? This action cannot be undone.
              </p>
            </div>
            <div className="px-6 py-4 bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setExpenseTypeToDelete(null);
                }}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteExpenseType(expenseTypeToDelete.id)}
                className="px-4 py-2.5 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tire Type Delete Confirmation Modal */}
      {showTireDeleteConfirm && tireToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
            <div className="px-6 pt-6 pb-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Delete Tire Type</h2>
              <p className="text-gray-600">
                Are you sure you want to delete tire type
                <span className="font-semibold text-gray-800"> {tireToDelete.tire_code} - {tireToDelete.tire_name}</span>? This action cannot be undone.
              </p>
            </div>
            <div className="px-6 py-4 bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowTireDeleteConfirm(false);
                  setTireToDelete(null);
                }}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTireType(tireToDelete.id)}
                className="px-4 py-2.5 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expense Type Modal */}
      {showExpenseTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={handleCloseExpenseTypeModal}>
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-gray-800 text-2xl font-semibold">{editingExpenseType ? 'Edit Expense Type' : 'Add Expense Type'}</h2>
              <button className="text-gray-500 text-3xl leading-none hover:text-gray-800" onClick={handleCloseExpenseTypeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitExpenseType} className="p-6 space-y-6">
              {expenseTypeError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{expenseTypeError}</p>
                </div>
              )}
              {expenseTypeMessage && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm">{expenseTypeMessage}</p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="text-gray-700 font-medium text-sm">Expense Type</label>
                <input
                  type="text"
                  value={expenseTypeFormData.expense_type}
                  onChange={(e) => setExpenseTypeFormData({ expense_type: e.target.value })}
                  placeholder="Enter expense type"
                  className="px-3 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseExpenseTypeModal}
                  className="flex-1 px-3 py-3 border-2 border-gray-200 bg-white text-gray-600 rounded-lg font-semibold transition-all hover:border-gray-400 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-3 py-3 bg-blue-500 text-white rounded-lg font-semibold transition-all hover:bg-blue-600"
                >
                  {editingExpenseType ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tire Type Modal */}
      {showTireModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={handleCloseTireModal}>
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-gray-800 text-2xl font-semibold">{editingTireType ? 'Edit Tire Type' : 'Add Tire Type'}</h2>
              <button className="text-gray-500 text-3xl leading-none hover:text-gray-800" onClick={handleCloseTireModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitTireType} className="p-6 space-y-6">
              {tireError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{tireError}</p>
                </div>
              )}
              {tireMessage && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm">{tireMessage}</p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="text-gray-700 font-medium text-sm">Tire Code</label>
                <input
                  type="text"
                  value={tireFormData.tire_code}
                  onChange={(e) => setTireFormData({ ...tireFormData, tire_code: e.target.value })}
                  placeholder="Enter tire code"
                  className="px-3 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-gray-700 font-medium text-sm">Tire Name / Type</label>
                <input
                  type="text"
                  value={tireFormData.tire_name}
                  onChange={(e) => setTireFormData({ ...tireFormData, tire_name: e.target.value })}
                  placeholder="Enter tire name / type"
                  className="px-3 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseTireModal}
                  className="flex-1 px-3 py-3 border-2 border-gray-200 bg-white text-gray-600 rounded-lg font-semibold transition-all hover:border-gray-400 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-3 py-3 bg-blue-500 text-white rounded-lg font-semibold transition-all hover:bg-blue-600"
                >
                  {editingTireType ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifications */}
      {(showSaveNotification || showDeleteNotification) && (
        <div className="fixed bottom-14 left-4 z-40 flex gap-3">
          {showSaveNotification && (
            <div className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
              <span className="inline-block h-2 w-2 rounded-full bg-white"></span>
              <span>Expense type {editingExpenseType ? 'edited' : 'added'} successfully.</span>
            </div>
          )}
          {showDeleteNotification && (
            <div className="bg-gray-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
              <span className="inline-block h-2 w-2 rounded-full bg-green-400"></span>
              <span>Expense type deleted successfully.</span>
            </div>
          )}
        </div>
      )}

      {/* Tire Type Notifications */}
      {(showTireSaveNotification || showTireDeleteNotification) && (
        <div className="fixed bottom-14 right-4 z-40 flex gap-3">
          {showTireSaveNotification && (
            <div className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
              <span className="inline-block h-2 w-2 rounded-full bg-white"></span>
              <span>Tire type {editingTireType ? 'edited' : 'added'} successfully.</span>
            </div>
          )}
          {showTireDeleteNotification && (
            <div className="bg-gray-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
              <span className="inline-block h-2 w-2 rounded-full bg-green-400"></span>
              <span>Tire type deleted successfully.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Settings;
