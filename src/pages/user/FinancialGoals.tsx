import { Plus, Target, Calendar, TrendingUp, Search, RefreshCw, MoreVertical, CheckCircle2, X, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { useGetFinancialGoalsQuery, useGetFinancialGoalStatisticsQuery, useCreateFinancialGoalMutation, useAllocateToGoalMutation } from '../../features/FinancialGoals/FinancialGoalsApi';
import type { FinancialGoal, CreateFinancialGoal } from '../../types/user/types';
import { formatDate } from '../../utils/formatters';

interface NewGoalForm {
  description: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
  financialGoalType: 'emergency_fund' | 'vacation' | 'purchase' | 'debt_payoff' | 'retirement' | 'other';
  priority: 'low' | 'medium' | 'high';
}

const FinancialGoals: React.FC = () => {
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [filter, setFilter] = useState<'all' | 'active' | 'achieved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewGoalModal, setShowNewGoalModal] = useState(false);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<FinancialGoal | null>(null);
  const [allocating, setAllocating] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form state for new goals
  const [formData, setFormData] = useState<NewGoalForm>({
    description: '',
    targetAmount: 0,
    currentAmount: 0,
    deadline: '',
    category: '',
    financialGoalType: 'purchase',
    priority: 'medium'
  });

  // API hooks
  const {
    data: goals = [],
    isLoading: goalsLoading,
    isError: goalsError,
    error: goalsErrorDetail,
    refetch: refetchGoals
  } = useGetFinancialGoalsQuery({});

  const {
    data: statistics,
    isError: statsError
  } = useGetFinancialGoalStatisticsQuery({});

  const [createGoal] = useCreateFinancialGoalMutation();
  const [allocateToGoal] = useAllocateToGoalMutation();

  // Filter goals based on UI state
  const filteredGoals = goals.filter(goal => {
    const matchesSearch = goal.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (goal.category && goal.category.toLowerCase().includes(searchQuery.toLowerCase()));
    
    let matchesFilter = true;
    if (filter === 'active') {
      const deadlineValid = goal.deadline && !isNaN(new Date(goal.deadline).getTime());
      matchesFilter = !goal.isAchieved && (!goal.deadline || (deadlineValid && new Date(goal.deadline) > new Date()));
    } else if (filter === 'achieved') {
      matchesFilter = goal.isAchieved;
    }
    
    return matchesSearch && matchesFilter;
  });

  const handleInputChange = (field: keyof NewGoalForm, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description.trim() || !formData.targetAmount) {
      alert('Please fill in all required fields');
      return;
    }

    setCreating(true);
    try {
      const newGoal: CreateFinancialGoal = {
        description: formData.description,
        targetAmount: formData.targetAmount,
        currentAmount: formData.currentAmount,
        deadline: formData.deadline || undefined,
        category: formData.category || undefined,
        financialGoalType: formData.financialGoalType,
        priority: formData.priority,
        isAchieved: false
      };

      await createGoal(newGoal).unwrap();
      setShowNewGoalModal(false);
      setFormData({
        description: '',
        targetAmount: 0,
        currentAmount: 0,
        deadline: '',
        category: '',
        financialGoalType: 'purchase',
        priority: 'medium'
      });
      refetchGoals();
    } catch (error) {
      console.error('Failed to create goal:', error);
      alert('Failed to create goal. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const handleAllocate = async (amount: number) => {
    if (!selectedGoal || amount <= 0) return;

    setAllocating(true);
    try {
      await allocateToGoal({
        goalId: selectedGoal.id,
        allocation: {
          goal_id: selectedGoal.id,
          amount
        }
      }).unwrap();
      
      setShowAllocateModal(false);
      setSelectedGoal(null);
      refetchGoals();
    } catch (error) {
      console.error('Failed to allocate funds:', error);
      alert('Failed to allocate funds. Please try again.');
    } finally {
      setAllocating(false);
    }
  };

  const getProgressPercentage = (goal: FinancialGoal) => {
    if (goal.targetAmount === 0) return 0;
    return Math.min(100, ((goal.currentAmount || 0) / goal.targetAmount) * 100);
  };

  const getDaysRemaining = (deadline: string) => {
    if (!deadline || isNaN(new Date(deadline).getTime())) {
      return null;
    }
    const endDate = new Date(deadline);
    const today = new Date();
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const getGoalStatusColor = (goal: FinancialGoal) => {
    if (goal.isAchieved) return 'bg-emerald-100 text-emerald-700';
    
    const progress = getProgressPercentage(goal);
    const daysRemaining = goal.deadline ? getDaysRemaining(goal.deadline) : null;
    
    if (daysRemaining !== null && daysRemaining <= 30 && progress < 80) {
      return 'bg-red-100 text-red-700';
    } else if (daysRemaining !== null && daysRemaining <= 60 && progress < 60) {
      return 'bg-yellow-100 text-yellow-700';
    }
    
    return 'bg-blue-100 text-blue-700';
  };

  const getGoalStatusText = (goal: FinancialGoal) => {
    if (goal.isAchieved) return 'Achieved';
    
    const progress = getProgressPercentage(goal);
    const daysRemaining = goal.deadline ? getDaysRemaining(goal.deadline) : null;
    
    if (daysRemaining !== null && daysRemaining <= 30 && progress < 80) {
      return 'At Risk';
    } else if (daysRemaining !== null && daysRemaining <= 60 && progress < 60) {
      return 'Behind';
    } else if (progress >= 80) {
      return 'On Track';
    } else {
      return 'In Progress';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Financial Goals</h1>
            <p className="text-gray-600 mt-1">Track and achieve your financial objectives</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search goals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button 
              onClick={() => refetchGoals()}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button 
              onClick={() => setShowNewGoalModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
            >
              <Plus className="w-5 h-5" />
              Add Goal
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {statistics && (
          <div className="grid grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Total Goals</span>
                <Target className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{statistics.total_goals}</div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Achieved</span>
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{statistics.achieved_goals}</div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Total Saved</span>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900">${statistics.total_saved.toLocaleString()}</div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">Avg Progress</span>
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{statistics.average_progress.toFixed(1)}%</div>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-8">
        <button 
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium ${filter === 'all' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          All Goals
        </button>
        <button 
          onClick={() => setFilter('active')}
          className={`px-4 py-2 rounded-lg font-medium ${filter === 'active' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Active
        </button>
        <button 
          onClick={() => setFilter('achieved')}
          className={`px-4 py-2 rounded-lg font-medium ${filter === 'achieved' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Achieved
        </button>
      </div>
      {/* Error state */}
      {goalsError && (
        <div className="col-span-full bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Something went wrong</h3>
          <p className="text-red-700 mb-4">
            {goalsErrorDetail && typeof goalsErrorDetail === 'object' && 'data' in goalsErrorDetail && (goalsErrorDetail as any).data?.message
              ? (goalsErrorDetail as any).data.message
              : 'An unexpected error occurred. This has been logged for review.'}
          </p>
          <button 
            onClick={() => refetchGoals()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Goals Grid */}

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goalsLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-2 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))
        ) : filteredGoals.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl p-12 border border-gray-200 text-center">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Goals Found</h3>
            <p className="text-gray-500 mb-6">
              {goals.length === 0 
                ? "You haven't created any financial goals yet."
                : "No goals match your current filters."
              }
            </p>
            <button 
              onClick={() => setShowNewGoalModal(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          filteredGoals.map((goal) => {
            const progress = getProgressPercentage(goal);
            const daysRemaining = goal.deadline ? getDaysRemaining(goal.deadline) : null;
            const statusColor = getGoalStatusColor(goal);
            const statusText = getGoalStatusText(goal);
            
            return (
              <div key={goal.id} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{goal.description}</h3>
                    {goal.category && (
                      <p className="text-sm text-gray-500">{goal.category}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                      {statusText}
                    </span>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Progress Section */}
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-semibold text-gray-900">
                        ${(goal.currentAmount || 0).toLocaleString()} / ${goal.targetAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${
                          goal.isAchieved ? 'bg-green-500' : 
                          progress >= 80 ? 'bg-blue-500' : 
                          progress >= 60 ? 'bg-yellow-500' : 'bg-orange-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                      <span>{progress.toFixed(1)}% complete</span>
                      {goal.isAchieved && <span className="text-green-600 font-medium">✓ Achieved</span>}
                    </div>
                  </div>

                  {/* Goal Details */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {goal.deadline && (
                      <div>
                        <p className="text-gray-500">Target Date</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">
                            {formatDate(goal.deadline)}
                          </span>
                        </div>
                        {daysRemaining !== null && (
                          <p className="text-xs text-gray-500 mt-1">
                            {daysRemaining} days remaining
                          </p>
                        )}
                      </div>
                    )}
                    
                    <div>
                      <p className="text-gray-500">Priority</p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                        goal.priority === 'high' ? 'bg-red-100 text-red-700' :
                        goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {goal.priority ? goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1) : 'Not Set'}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-2">
                    {!goal.isAchieved && (
                      <button 
                        onClick={() => {
                          setSelectedGoal(goal);
                          setShowAllocateModal(true);
                        }}
                        className="flex-1 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
                      >
                        Add Funds
                      </button>
                    )}
                    <button className="px-3 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition">
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Goal Modal */}
      {showNewGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Goal</h2>
              <button
                onClick={() => setShowNewGoalModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Goal Description *</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="e.g., Emergency Fund"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Goal Type *</label>
                <select
                  value={formData.financialGoalType}
                  onChange={(e) => handleInputChange('financialGoalType', e.target.value as 'emergency_fund' | 'vacation' | 'purchase' | 'debt_payoff' | 'retirement' | 'other')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                >
                  <option value="emergency_fund">Emergency Fund</option>
                  <option value="vacation">Vacation</option>
                  <option value="purchase">Purchase</option>
                  <option value="debt_payoff">Debt Payoff</option>
                  <option value="retirement">Retirement</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Target Amount *</label>
                  <input
                    type="number"
                    value={formData.targetAmount || ''}
                    onChange={(e) => handleInputChange('targetAmount', parseFloat(e.target.value) || 0)}
                    placeholder="10000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Amount</label>
                  <input
                    type="number"
                    value={formData.currentAmount || ''}
                    onChange={(e) => handleInputChange('currentAmount', parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Date</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => handleInputChange('deadline', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    placeholder="e.g., Security"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => handleInputChange('priority', e.target.value as 'low' | 'medium' | 'high')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewGoalModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Allocate Funds Modal */}
      {showAllocateModal && selectedGoal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add Funds to Goal</h2>
              <button
                onClick={() => setShowAllocateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900">{selectedGoal.description}</h3>
              <p className="text-sm text-gray-600">
                Current: ${(selectedGoal.currentAmount || 0).toLocaleString()} / ${selectedGoal.targetAmount.toLocaleString()}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount to Add *</label>
                <input
                  type="number"
                  placeholder="Enter amount"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowAllocateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const amountInput = document.querySelector('input[type="number"]') as HTMLInputElement;
                    const amount = parseFloat(amountInput.value) || 0;
                    handleAllocate(amount);
                  }}
                  disabled={allocating}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {allocating ? 'Adding...' : 'Add Funds'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancialGoals;