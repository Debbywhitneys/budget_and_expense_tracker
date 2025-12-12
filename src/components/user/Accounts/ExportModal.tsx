import React, { useState } from 'react';
import { X, Loader2, Download, FileText, FileSpreadsheet, Calendar, Filter, Info } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: any[];
}

const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  accounts
}) => {
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'pdf'>('csv');
  const [dateRange, setDateRange] = useState<'all' | 'last_month' | 'last_quarter' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedAccounts, setSelectedAccounts] = useState<number[]>([]);
  const [includeTransactions, setIncludeTransactions] = useState(true);
  const [includeBalanceHistory, setIncludeBalanceHistory] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleAccountToggle = (accountId: number) => {
    setSelectedAccounts(prev =>
      prev.includes(accountId)
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    );
  };

  const handleSelectAll = () => {
    if (selectedAccounts.length === accounts.length) {
      setSelectedAccounts([]);
    } else {
      setSelectedAccounts(accounts.map(acc => acc.id));
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    // Simulate export process
    const exportData = {
      format: exportFormat,
      dateRange,
      customStartDate: dateRange === 'custom' ? customStartDate : undefined,
      customEndDate: dateRange === 'custom' ? customEndDate : undefined,
      accountIds: selectedAccounts.length > 0 ? selectedAccounts : accounts.map(acc => acc.id),
      includeTransactions,
      includeBalanceHistory
    };

    console.log('Exporting data:', exportData);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsExporting(false);
    // In production, this would trigger a file download
    alert(`Export completed! Your ${exportFormat.toUpperCase()} file is ready.`);
    onClose();
  };

  const formatOptions = [
    { value: 'csv', label: 'CSV', icon: FileText, description: 'Compatible with Excel, Google Sheets' },
    { value: 'excel', label: 'Excel', icon: FileSpreadsheet, description: 'Native Excel format (.xlsx)' },
    { value: 'pdf', label: 'PDF', icon: FileText, description: 'Printable report format' }
  ];

  const dateRangeOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'last_month', label: 'Last 30 Days' },
    { value: 'last_quarter', label: 'Last 90 Days' },
    { value: 'custom', label: 'Custom Range' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Export Account Data</h2>
              <p className="text-gray-500 text-sm mt-1">Export your account information and transactions</p>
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

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Export Format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Export Format
            </label>
            <div className="grid grid-cols-3 gap-3">
              {formatOptions.map((format) => (
                <button
                  key={format.value}
                  type="button"
                  onClick={() => setExportFormat(format.value as any)}
                  className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
                    exportFormat === format.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <format.icon className="w-6 h-6 text-gray-600 mb-2" />
                  <span className="font-medium text-gray-900 mb-1">{format.label}</span>
                  <span className="text-xs text-gray-500 text-center">{format.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Calendar className="w-4 h-4 inline mr-2" />
              Date Range
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {dateRangeOptions.map((range) => (
                <button
                  key={range.value}
                  type="button"
                  onClick={() => setDateRange(range.value as any)}
                  className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                    dateRange === range.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
            
            {/* Custom Date Range Inputs */}
            {dateRange === 'custom' && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Accounts Selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                <Filter className="w-4 h-4 inline mr-2" />
                Select Accounts
              </label>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                {selectedAccounts.length === accounts.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
              {accounts.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No accounts available</p>
              ) : (
                <div className="space-y-2">
                  {accounts.map((account) => (
                    <label
                      key={account.id}
                      className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAccounts.includes(account.id)}
                        onChange={() => handleAccountToggle(account.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{account.name}</div>
                        <div className="text-sm text-gray-500">
                          {account.type} • Balance: ${account.balance?.toFixed(2)}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {selectedAccounts.length === 0 || selectedAccounts.length === accounts.length
                ? 'All accounts will be exported'
                : `${selectedAccounts.length} account${selectedAccounts.length !== 1 ? 's' : ''} selected`
              }
            </p>
          </div>

          {/* Additional Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Additional Options
            </label>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Include Transactions</div>
                    <div className="text-sm text-gray-500">Export all transactions within selected date range</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIncludeTransactions(!includeTransactions)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    includeTransactions ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  role="switch"
                  aria-checked={includeTransactions}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      includeTransactions ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>

              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Include Balance History</div>
                    <div className="text-sm text-gray-500">Daily balance snapshot for each account</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIncludeBalanceHistory(!includeBalanceHistory)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    includeBalanceHistory ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  role="switch"
                  aria-checked={includeBalanceHistory}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      includeBalanceHistory ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-700">
                Exported data will include account details, current balances, and selected transaction history.
                Files are generated in real-time and may take a moment depending on the amount of data.
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              disabled={isExporting}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center"
              disabled={isExporting}
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export Data
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;