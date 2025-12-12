import React from 'react';
import { Trash2, Download, X, AlertCircle } from 'lucide-react';

interface BulkActionsMenuProps {
  selectedCount: number;
  onDelete: () => void;
  onExport: () => void;
  onClear: () => void;
  onMarkAs?: (status: string) => void;
}

const BulkActionsMenu: React.FC<BulkActionsMenuProps> = ({
  selectedCount,
  onDelete,
  onExport,
  onClear,
  onMarkAs
}) => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-blue-900">
              {selectedCount} transaction{selectedCount !== 1 ? 's' : ''} selected
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={onDelete}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected
            </button>
            
            <button
              onClick={onExport}
              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg font-medium hover:bg-gray-50"
            >
              <Download className="w-4 h-4" />
              Export Selected
            </button>
            
            {onMarkAs && (
              <select
                onChange={(e) => onMarkAs(e.target.value)}
                className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                defaultValue=""
              >
                <option value="" disabled>Mark as...</option>
                <option value="reviewed">Reviewed</option>
                <option value="tax_deductible">Tax Deductible</option>
                <option value="reimbursable">Reimbursable</option>
              </select>
            )}
          </div>
        </div>
        
        <button
          onClick={onClear}
          className="flex items-center gap-2 px-3 py-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          <X className="w-4 h-4" />
          Clear Selection
        </button>
      </div>
    </div>
  );
};

export default BulkActionsMenu;