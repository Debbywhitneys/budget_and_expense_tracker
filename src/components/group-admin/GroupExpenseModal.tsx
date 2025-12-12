import React, { useState } from 'react';
import { X, Loader2, Calendar, Users, DollarSign, Split, Tag } from 'lucide-react';
import { EnumSelect } from '../common/EnumSelect';
import { SPLIT_METHOD_OPTIONS } from '../../constants/enums';
import { formatCurrency, parseCurrency } from '../../utils/currency';

interface GroupMember {
  id: number;
  user_id: number;
  name: string;
  email: string;
  role: string;
}

interface GroupExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  groupId: number;
  groupMembers: GroupMember[];
  currentUserId: number;
  isLoading: boolean;
}

const GroupExpenseModal: React.FC<GroupExpenseModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  groupId,
  groupMembers,
  currentUserId,
  isLoading
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    total_amount: '',
    currency: 'USD',
    category: '',
    expenseDate: new Date().toISOString().split('T')[0],
    split_method: 'equal',
    paid_by_id: currentUserId.toString(),
    participants: [] as string[], // Array of user IDs
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Expense name is required';
    }

    if (!formData.total_amount.trim()) {
      newErrors.total_amount = 'Amount is required';
    } else {
      const amount = parseCurrency(formData.total_amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.total_amount = 'Amount must be a positive number';
      }
    }

    if (!formData.paid_by_id) {
      newErrors.paid_by_id = 'Please select who paid';
    }

    if (formData.participants.length === 0) {
      newErrors.participants = 'Please select at least one participant';
    }

    if (formData.split_method === 'equal' && formData.participants.length === 0) {
      newErrors.participants = 'Participants are required for equal split';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const amount = parseCurrency(formData.total_amount);
    const participants = formData.participants.map(userId => {
      const member = groupMembers.find(m => m.user_id.toString() === userId);
      return {
        user_id: parseInt(userId),
        email: member?.email || '',
        name: member?.name || '',
        amount: formData.split_method === 'equal' ? amount / formData.participants.length : 0,
        paid: parseInt(userId) === parseInt(formData.paid_by_id),
        settled: false
      };
    });

    const submitData = {
      name: formData.name,
      description: formData.description || undefined,
      total_amount: amount,
      currency: formData.currency,
      category: formData.category || undefined,
      group_id: groupId,
      created_by: currentUserId,
      split_method: formData.split_method as 'equal' | 'custom',
      participants,
      expenseDate: formData.expenseDate
    };

    await onSubmit(submitData);
    
    if (!isLoading) {
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      total_amount: '',
      currency: 'USD',
      category: '',
      expenseDate: new Date().toISOString().split('T')[0],
      split_method: 'equal',
      paid_by_id: currentUserId.toString(),
      participants: [],
    });
    setErrors({});
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // Auto-select all participants when split method changes to equal
    if (field === 'split_method' && value === 'equal') {
      const allParticipantIds = groupMembers.map(m => m.user_id.toString());
      setFormData(prev => ({ ...prev, participants: allParticipantIds }));
    }
  };

  const handleParticipantToggle = (userId: string) => {
    setFormData(prev => ({
      ...prev,
      participants: prev.participants.includes(userId)
        ? prev.participants.filter(id => id !== userId)
        : [...prev.participants, userId]
    }));
    
    if (errors.participants) {
      setErrors(prev => ({ ...prev, participants: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Add Group Expense</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-gray-500 text-sm mt-1">Split an expense with your group</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Expense Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expense Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="What was this expense for?"
              required
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Total Amount *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={formData.total_amount}
                onChange={(e) => handleChange('total_amount', e.target.value)}
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.total_amount ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
                required
              />
            </div>
            {errors.total_amount && (
              <p className="mt-1 text-sm text-red-600">{errors.total_amount}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Expense Date *
            </label>
            <input
              type="date"
              value={formData.expenseDate}
              onChange={(e) => handleChange('expenseDate', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Tag className="w-4 h-4 inline mr-2" />
              Category (Optional)
            </label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Food, Transportation, Utilities"
            />
          </div>

          {/* Who Paid */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Who Paid? *
            </label>
            <select
              value={formData.paid_by_id}
              onChange={(e) => handleChange('paid_by_id', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.paid_by_id ? 'border-red-300' : 'border-gray-300'
              }`}
              required
            >
              <option value="">Select who paid</option>
              {groupMembers.map(member => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
            {errors.paid_by_id && (
              <p className="mt-1 text-sm text-red-600">{errors.paid_by_id}</p>
            )}
          </div>

          {/* Split Method */}
          <EnumSelect
            value={formData.split_method}
            onChange={(value) => handleChange('split_method', value)}
            options={SPLIT_METHOD_OPTIONS}
            label="Split Method"
            placeholder="Choose how to split"
            required
          />

          {/* Participants */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="w-4 h-4 inline mr-2" />
              Participants * ({formData.participants.length} selected)
            </label>
            <div className="space-y-2 max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-3">
              {groupMembers.map(member => (
                <label key={member.user_id} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.participants.includes(member.user_id.toString())}
                    onChange={() => handleParticipantToggle(member.user_id.toString())}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    {member.name} ({member.email})
                  </span>
                </label>
              ))}
            </div>
            {errors.participants && (
              <p className="mt-1 text-sm text-red-600">{errors.participants}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Additional details about this expense..."
              rows={3}
            />
          </div>

          {/* Summary */}
          {formData.total_amount && formData.participants.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Split Summary</h4>
              <p className="text-sm text-blue-700">
                Total: {formatCurrency(parseCurrency(formData.total_amount), formData.currency)} • 
                {formData.participants.length} participants
                {formData.split_method === 'equal' && (
                  <span> • Each pays: {formatCurrency(parseCurrency(formData.total_amount) / formData.participants.length, formData.currency)}</span>
                )}
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Split className="w-4 h-4 mr-2" />
                  Create Expense
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GroupExpenseModal;