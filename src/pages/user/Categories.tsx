import React, { useState } from 'react';
import { Search, Plus, Tag, TrendingDown, TrendingUp, Circle, ShoppingCart, Utensils, Car, Home, Film, Heart, Zap, GraduationCap, Edit2, MoreVertical, Trash2, X } from 'lucide-react';
import type { Category } from '../../types/user/types';
// Uncomment when backend is ready:
// import { useGetCategoriesQuery, useGetCategoryStatsQuery, useCreateCategoryMutation, useUpdateCategoryMutation, useDeleteCategoryMutation } from '../../features/Categories/categoriesApi';

// Icon mapping for dynamic rendering
const iconMap: Record<string, React.ReactNode> = {
  ShoppingCart: <ShoppingCart className="w-7 h-7 text-white" />,
  Utensils: <Utensils className="w-7 h-7 text-white" />,
  Car: <Car className="w-7 h-7 text-white" />,
  Home: <Home className="w-7 h-7 text-white" />,
  Film: <Film className="w-7 h-7 text-white" />,
  Heart: <Heart className="w-7 h-7 text-white" />,
  Zap: <Zap className="w-7 h-7 text-white" />,
  GraduationCap: <GraduationCap className="w-7 h-7 text-white" />,
};

// Mock data - replace with API data
const mockCategories: Category[] = [
  { id: 1, name: 'Shopping', type: 'expense', color: 'bg-indigo-600', icon: 'ShoppingCart', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 890, transactions_count: 24 },
  { id: 2, name: 'Food & Dining', type: 'expense', color: 'bg-orange-500', icon: 'Utensils', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 645, transactions_count: 38 },
  { id: 3, name: 'Transportation', type: 'expense', color: 'bg-green-600', icon: 'Car', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 320, transactions_count: 15 },
  { id: 4, name: 'Housing', type: 'expense', color: 'bg-indigo-600', icon: 'Home', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 1800, transactions_count: 3 },
  { id: 5, name: 'Entertainment', type: 'expense', color: 'bg-pink-600', icon: 'Film', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 180, transactions_count: 12 },
  { id: 6, name: 'Health & Fitness', type: 'expense', color: 'bg-cyan-600', icon: 'Heart', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 250, transactions_count: 8 },
  { id: 7, name: 'Utilities', type: 'expense', color: 'bg-orange-500', icon: 'Zap', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 420, transactions_count: 5 },
  { id: 8, name: 'Education', type: 'expense', color: 'bg-blue-600', icon: 'GraduationCap', currency: 'USD', isActive: true, user_id: 1, createdAt: '', updatedAt: '', this_month_amount: 150, transactions_count: 4 },
];

const mockStats = {
  total_categories: 18,
  expense_categories: 14,
  income_categories: 4,
  most_used: 'Shopping',
};

const CategoriesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'expense' | 'income'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  // Add form state for category creation with required fields
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    type: 'expense' as 'income' | 'expense',
    color: 'bg-indigo-600',
    icon: 'ShoppingCart',
    currency: 'USD',
    isActive: true
  });

  // API hooks - uncomment when backend is ready:
  // const { data: categories = [], isLoading } = useGetCategoriesQuery({ type: activeTab, search: searchQuery });
  // const { data: stats } = useGetCategoryStatsQuery();
  // const [createCategory] = useCreateCategoryMutation();
  // const [updateCategory] = useUpdateCategoryMutation();
  // const [deleteCategory] = useDeleteCategoryMutation();

  // Use mock data for now
  const categories = mockCategories;
  const stats = mockStats;

  const filteredCategories = categories.filter((cat) => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeTab === 'all' || cat.type === activeTab;
    return matchesSearch && matchesType;
  });

  const handleCategorySubmit = async () => {
    if (!categoryForm.name.trim()) {
      alert('Category name is required');
      return;
    }

    try {
      // await createCategory(categoryForm).unwrap(); // Uncomment when API is ready
      console.log('Creating category:', categoryForm);
      setShowCreateModal(false);
      setCategoryForm({
        name: '',
        type: 'expense',
        color: 'bg-indigo-600',
        icon: 'ShoppingCart',
        currency: 'USD',
        isActive: true
      });
    } catch (error) {
      console.error('Failed to create category:', error);
      alert('Failed to create category. Please try again.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      // await deleteCategory(id);
      console.log('Delete category:', id);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setShowCreateModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-500 mt-1">Organize your transactions with custom categories</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <button 
            onClick={() => { setEditingCategory(null); setShowCreateModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            <Plus className="w-5 h-5" />
            Add Category
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex items-center gap-2">
        <button 
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'all' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          All Categories
        </button>
        <button 
          onClick={() => setActiveTab('expense')}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'expense' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Expense
        </button>
        <button 
          onClick={() => setActiveTab('income')}
          className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'income' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Income
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Total Categories</span>
            <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
              <Tag className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900">{stats.total_categories}</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Expense Categories</span>
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900">{stats.expense_categories}</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Income Categories</span>
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900">{stats.income_categories}</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-600">Most Used</span>
            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
              <Circle className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.most_used}</div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-3 gap-6">
        {filteredCategories.map((category) => (
          <div key={category.id} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-14 h-14 ${category.color} rounded-xl flex items-center justify-center`}>
                {category.icon && iconMap[category.icon as keyof typeof iconMap] ?
                  iconMap[category.icon as keyof typeof iconMap] :
                  <Tag className="w-7 h-7 text-white" />}
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleEdit(category)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Edit2 className="w-4 h-4 text-gray-500" />
                </button>
                <button 
                  onClick={() => handleDelete(category.id)}
                  className="p-2 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-500" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <MoreVertical className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-1">{category.name}</h3>
            <p className="text-sm text-gray-500 mb-6 capitalize">{category.type}</p>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">This Month</p>
                <p className="text-lg font-bold text-gray-900">${category.this_month_amount?.toLocaleString() || 0}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 mb-1">Transactions</p>
                <p className="text-lg font-bold text-gray-900">{category.transactions_count || 0}</p>
              </div>
            </div>
          </div>
        ))}

        {/* Create New Category Card */}
        <div 
          onClick={() => { setEditingCategory(null); setShowCreateModal(true); }}
          className="bg-white rounded-xl p-6 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center min-h-[240px] hover:border-indigo-400 hover:bg-indigo-50/50 transition-colors cursor-pointer"
        >
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Create New Category</h3>
          <p className="text-sm text-gray-500 text-center max-w-xs">
            Add a custom category to organize your transactions
          </p>
        </div>
      </div>

      {filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No categories found matching your criteria.</p>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h2>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleCategorySubmit(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Category name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select
                  value={categoryForm.type}
                  onChange={(e) => setCategoryForm({...categoryForm, type: e.target.value as 'income' | 'expense'})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Currency *</label>
                <select
                  value={categoryForm.currency}
                  onChange={(e) => setCategoryForm({...categoryForm, currency: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="KES">KES (KSh)</option>
                  <option value="JPY">JPY (¥)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <div className="flex gap-2">
                  {['bg-indigo-600', 'bg-orange-500', 'bg-green-600', 'bg-pink-600', 'bg-cyan-600', 'bg-blue-600'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCategoryForm({...categoryForm, color})}
                      className={`w-8 h-8 ${color} rounded-lg border-2 ${
                        categoryForm.color === color ? 'border-gray-900' : 'border-transparent'
                      } hover:border-gray-400`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                >
                  {editingCategory ? 'Update' : 'Create'} Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;
