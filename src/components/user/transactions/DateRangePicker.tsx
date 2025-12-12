import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { formatDate } from '../../../utils/formatters';

interface DateRangePickerProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (range: { start: Date | null; end: Date | null }) => void;
  className?: string;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onChange,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempStart, setTempStart] = useState<Date | null>(startDate);
  const [tempEnd, setTempEnd] = useState<Date | null>(endDate);
  const pickerRef = useRef<HTMLDivElement>(null);

  const presetRanges = [
    { label: 'Today', getRange: () => ({ start: new Date(), end: new Date() }) },
    { label: 'Yesterday', getRange: () => ({ 
      start: new Date(new Date().setDate(new Date().getDate() - 1)), 
      end: new Date(new Date().setDate(new Date().getDate() - 1)) 
    }) },
    { label: 'Last 7 Days', getRange: () => ({ 
      start: new Date(new Date().setDate(new Date().getDate() - 7)), 
      end: new Date() 
    }) },
    { label: 'Last 30 Days', getRange: () => ({ 
      start: new Date(new Date().setDate(new Date().getDate() - 30)), 
      end: new Date() 
    }) },
    { label: 'This Month', getRange: () => ({ 
      start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), 
      end: new Date() 
    }) },
    { label: 'Last Month', getRange: () => ({ 
      start: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), 
      end: new Date(new Date().getFullYear(), new Date().getMonth(), 0) 
    }) },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleApply = () => {
    onChange({ start: tempStart, end: tempEnd });
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempStart(startDate);
    setTempEnd(endDate);
    setIsOpen(false);
  };

  const handlePresetSelect = (preset: typeof presetRanges[0]) => {
    const range = preset.getRange();
    setTempStart(range.start);
    setTempEnd(range.end);
  };

  const displayText = startDate && endDate 
    ? `${formatDate(startDate)} - ${formatDate(endDate)}`
    : 'Select date range';

  return (
    <div className={`relative ${className}`} ref={pickerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span>{displayText}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-white rounded-lg border border-gray-200 shadow-lg p-4 w-80">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={tempStart ? tempStart.toISOString().split('T')[0] : ''}
                onChange={(e) => setTempStart(e.target.value ? new Date(e.target.value) : null)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={tempEnd ? tempEnd.toISOString().split('T')[0] : ''}
                onChange={(e) => setTempEnd(e.target.value ? new Date(e.target.value) : null)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="text-xs font-medium text-gray-700 mb-2">Quick Select</div>
            <div className="grid grid-cols-2 gap-2">
              {presetRanges.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handlePresetSelect(preset)}
                  className="px-3 py-2 text-xs text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg font-medium"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-3 border-t border-gray-200">
            <button
              onClick={handleCancel}
              className="flex-1 px-3 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;