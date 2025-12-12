import React, { useState, useEffect } from 'react';
import { 
  X, 
  Loader2, 
  Building2, 
  CreditCard, 
  Wallet, 
  Star
} from 'lucide-react';

import type { Account, User } from '../../../types/user/types';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Account>) => Promise<void>;
  account?: Account;
  isLoading: boolean;
  categories?: any[];
  user?: User;
}

const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  account,
  isLoading,
  user
}) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'bank',
    category: '',
    account_number: '',
    initial_balance: '',
    current_balance: '',
    currency: 'USD',
    institution: '',
    credit_limit: '',
    interest_rate: '',
    notes: '',
    is_default: false,
    color: '#3B82F6' // Default blue
  });

  // Category presets
  const categoryPresets = {
    expense: [
      { value: 'groceries', label: 'Groceries' },
      { value: 'rent', label: 'Rent' },
      { value: 'utilities', label: 'Utilities' },
      { value: 'transport', label: 'Transport' },
      { value: 'subscriptions', label: 'Subscriptions' }
    ],
    income: [
      { value: 'salary', label: 'Salary' },
      { value: 'bonus', label: 'Bonus' },
      { value: 'investments', label: 'Investments' },
      { value: 'gift', label: 'Gift' }
    ]
  };

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form with account data when editing
  useEffect(() => {
    if (account) {
      setFormData(() => ({
        name: account.name || '',
        type: account.type || 'bank',
        category: '',
        account_number: account.account_number || '',
        initial_balance: account.initial_balance?.toString() || '',
        current_balance: account.current_balance?.toString() || '',
        currency: account.currency || 'USD',
        institution: account.institution_name || '',
        credit_limit: '',
        interest_rate: '',
        notes: account.notes || '',
        is_default: false,
        color: '#3B82F6'
      }));
    } else {
      // Reset form for new account
      setFormData({
        name: '',
        type: 'bank',
        category: '',
        account_number: '',
        initial_balance: '',
        current_balance: '',
        currency: 'USD',
        institution: '',
        credit_limit: '',
        interest_rate: '',
        notes: '',
        is_default: false,
        color: '#3B82F6'
      });
    }
    setErrors({});
  }, [account, isOpen]);

  const accountTypes = [
    { value: 'bank', label: 'Bank Account', icon: Building2, color: 'text-blue-600' },
    { value: 'credit_card', label: 'Credit Card', icon: CreditCard, color: 'text-purple-600' },
    { value: 'cash', label: 'Cash', icon: Wallet, color: 'text-green-600' }
  ];

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Account name is required';
    }

    if (formData.type === 'credit_card' && formData.credit_limit) {
      const limit = parseFloat(formData.credit_limit);
      if (isNaN(limit) || limit <= 0) {
        newErrors.credit_limit = 'Credit limit must be a positive number';
      }
    }

    if (formData.initial_balance) {
      const balance = parseFloat(formData.initial_balance);
      if (isNaN(balance)) {
        newErrors.initial_balance = 'Initial balance must be a valid number';
      }
    }

    if (formData.current_balance) {
      const balance = parseFloat(formData.current_balance);
      if (isNaN(balance)) {
        newErrors.current_balance = 'Current balance must be a valid number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData = {
      ...formData,
      user_id: user?.user_id || 0, // Add required user_id for backend
      initial_balance: formData.initial_balance ? parseFloat(formData.initial_balance) : 0,
      current_balance: formData.current_balance ? parseFloat(formData.current_balance) : 
        (formData.initial_balance ? parseFloat(formData.initial_balance) : 0), // Use current_balance if provided, otherwise use initial_balance
      credit_limit: formData.credit_limit ? parseFloat(formData.credit_limit) : undefined,
      interest_rate: formData.interest_rate ? parseFloat(formData.interest_rate) : undefined,
      // Fix field name mismatch - backend expects institution_name, not institution
      institution_name: formData.institution || undefined,
      // Remove empty strings
      account_number: formData.account_number || undefined,
      notes: formData.notes || undefined
    };

    await onSubmit(submitData as Partial<Account>);
  };

  const handleChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {account ? 'Edit Account' : 'Add New Account'}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {account ? 'Update your account details' : 'Add a new financial account to track'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Account Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Account Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {accountTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => handleChange('type', type.value)}
                  className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
                    formData.type === type.value
                      ? type.value === 'bank' ? 'border-blue-500 bg-blue-50' :
                        type.value === 'credit_card' ? 'border-purple-500 bg-purple-50' :
                        type.value === 'cash' ? 'border-green-500 bg-green-50' :
                        type.value === 'investment' ? 'border-yellow-500 bg-yellow-50' :
                        'border-gray-500 bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <type.icon className={`w-5 h-5 mb-1 ${type.color}`} />
                  <span className="text-xs font-medium text-gray-700">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category (Optional)
            </label>
            <div className="space-y-3">
              {/* Preset Categories */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Expense Categories</div>
                <div className="flex flex-wrap gap-2">
                  {categoryPresets.expense.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => handleChange('category', preset.value)}
                      className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                        formData.category === preset.value
                          ? 'bg-red-50 border-red-300 text-red-700'
                          : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Income Categories</div>
                <div className="flex flex-wrap gap-2">
                  {categoryPresets.income.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => handleChange('category', preset.value)}
                      className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                        formData.category === preset.value
                          ? 'bg-green-50 border-green-300 text-green-700'
                          : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Custom Category Input */}
              <div className="pt-2 border-t border-gray-200">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Or create custom</div>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter custom category name"
                />
              </div>
            </div>
          </div>

          {/* Account Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="e.g., Chase Checking, Amex Gold"
              required
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Number (Optional)
            </label>
            <input
              type="text"
              value={formData.account_number}
              onChange={(e) => handleChange('account_number', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Last 4 digits"
            />
          </div>

          {/* Initial Balance - Only show for new accounts or make it read-only for editing */}
          {!account && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Initial Balance *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.initial_balance}
                  onChange={(e) => handleChange('initial_balance', e.target.value)}
                  className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.initial_balance ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  required={!account}
                />
              </div>
              {errors.initial_balance && (
                <p className="mt-1 text-sm text-red-600">{errors.initial_balance}</p>
              )}
            </div>
          )}

          {/* Current Balance - Show for editing accounts */}
          {account && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Balance *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.current_balance}
                  onChange={(e) => handleChange('current_balance', e.target.value)}
                  className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.current_balance ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  required
                />
              </div>
              {errors.current_balance && (
                <p className="mt-1 text-sm text-red-600">{errors.current_balance}</p>
              )}
            </div>
          )}

          {/* Institution */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Financial Institution (Optional)
            </label>
            <input
              type="text"
              value={formData.institution}
              onChange={(e) => handleChange('institution', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Chase Bank, Bank of America"
            />
          </div>

          {/* Credit Limit (for credit cards) */}
          {formData.type === 'credit_card' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credit Limit
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.credit_limit}
                  onChange={(e) => handleChange('credit_limit', e.target.value)}
                  className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.credit_limit ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 5000.00"
                />
              </div>
              {errors.credit_limit && (
                <p className="mt-1 text-sm text-red-600">{errors.credit_limit}</p>
              )}
            </div>
          )}

          {/* Interest Rate (for investments/credit cards) */}
          {(formData.type === 'investment' || formData.type === 'credit_card') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interest Rate % (Optional)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  value={formData.interest_rate}
                  onChange={(e) => handleChange('interest_rate', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 2.5"
                />
                <span className="absolute right-3 top-3 text-gray-500">%</span>
              </div>
            </div>
          )}

          {/* Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              value={formData.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {currencies.map(currency => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>

          {/* Default Account */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <div className="font-medium text-gray-900">Set as Default Account</div>
                <div className="text-sm text-gray-500">This account will be used for quick transactions</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleChange('is_default', !formData.is_default)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.is_default ? 'bg-blue-600' : 'bg-gray-300'
              }`}
              role="switch"
              aria-checked={formData.is_default}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.is_default ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Any additional information..."
              rows={3}
            />
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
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
                  {account ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                account ? 'Update Account' : 'Create Account'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountModal;