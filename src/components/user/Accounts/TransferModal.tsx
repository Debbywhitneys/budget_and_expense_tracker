import React, { useState, useEffect } from 'react';
import { X, Loader2, RefreshCw, ArrowRight, Calendar, Info } from 'lucide-react';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    from_account_id: number;
    to_account_id: number;
    amount: number;
    description?: string;
    date?: string;
  }) => Promise<void>;
  accounts: any[];
  isLoading: boolean;
}

const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  accounts,
  isLoading
}) => {
  const [formData, setFormData] = useState({
    from_account_id: '',
    to_account_id: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      const defaultFrom = accounts.find(a => a.is_default)?.id || accounts[0]?.id || '';
      const defaultTo = accounts.find(a => a.id !== defaultFrom && !a.is_archived)?.id || '';
      
      setFormData({
        from_account_id: defaultFrom.toString(),
        to_account_id: defaultTo.toString(),
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
      setErrors({});
    }
  }, [isOpen, accounts]);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.from_account_id) {
      newErrors.from_account_id = 'Please select source account';
    }

    if (!formData.to_account_id) {
      newErrors.to_account_id = 'Please select destination account';
    }

    if (formData.from_account_id === formData.to_account_id) {
      newErrors.to_account_id = 'Source and destination accounts must be different';
    }

    if (!formData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'Amount must be a positive number';
      } else {
        const fromAccount = accounts.find(a => a.id.toString() === formData.from_account_id);
        if (fromAccount && amount > (fromAccount.balance || 0)) {
          newErrors.amount = `Insufficient balance. Available: $${fromAccount.balance.toFixed(2)}`;
        }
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

    await onSubmit({
      from_account_id: parseInt(formData.from_account_id),
      to_account_id: parseInt(formData.to_account_id),
      amount: parseFloat(formData.amount),
      description: formData.description || `Transfer between accounts`,
      date: formData.date
    });

    // Reset form
    setFormData({
      from_account_id: '',
      to_account_id: '',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const fromAccount = accounts.find(a => a.id.toString() === formData.from_account_id);
  const toAccount = accounts.find(a => a.id.toString() === formData.to_account_id);

  const formatAccountLabel = (account: any) => {
    if (!account) return '';
    return `${account.name} ($${account.balance?.toFixed(2)})`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Transfer Funds</h2>
              <p className="text-gray-500 text-sm mt-1">Move money between your accounts</p>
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
          {/* From Account */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Account *
            </label>
            <select
              value={formData.from_account_id}
              onChange={(e) => handleChange('from_account_id', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.from_account_id ? 'border-red-300' : 'border-gray-300'
              }`}
              required
            >
              <option value="">Select source account</option>
              {accounts
                .filter(account => !account.is_archived)
                .map(account => (
                  <option key={account.id} value={account.id}>
                    {formatAccountLabel(account)}
                  </option>
                ))}
            </select>
            {errors.from_account_id && (
              <p className="mt-1 text-sm text-red-600">{errors.from_account_id}</p>
            )}
            {fromAccount && (
              <p className="mt-1 text-sm text-gray-500">
                Available balance: <span className="font-medium">${fromAccount.balance?.toFixed(2)}</span>
              </p>
            )}
          </div>

          {/* Arrow Icon */}
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <ArrowRight className="w-6 h-6 text-blue-600" />
            </div>
          </div>

          {/* To Account */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To Account *
            </label>
            <select
              value={formData.to_account_id}
              onChange={(e) => handleChange('to_account_id', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.to_account_id ? 'border-red-300' : 'border-gray-300'
              }`}
              required
            >
              <option value="">Select destination account</option>
              {accounts
                .filter(account => !account.is_archived && account.id.toString() !== formData.from_account_id)
                .map(account => (
                  <option key={account.id} value={account.id}>
                    {formatAccountLabel(account)}
                  </option>
                ))}
            </select>
            {errors.to_account_id && (
              <p className="mt-1 text-sm text-red-600">{errors.to_account_id}</p>
            )}
            {toAccount && (
              <p className="mt-1 text-sm text-gray-500">
                Current balance: <span className="font-medium">${toAccount.balance?.toFixed(2)}</span>
              </p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-gray-500">$</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.amount ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
                required
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
            )}
            {fromAccount && formData.amount && !errors.amount && (
              <p className="mt-1 text-sm text-gray-500">
                New balance in source: <span className="font-medium">
                  ${(fromAccount.balance - parseFloat(formData.amount)).toFixed(2)}
                </span>
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Transfer Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Monthly savings transfer"
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-700">
                This transfer will create two transactions (debit and credit) in your transaction history.
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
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
                  Processing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Transfer Funds
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferModal;