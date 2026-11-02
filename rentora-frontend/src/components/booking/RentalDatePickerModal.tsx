import React, { useState } from 'react';
import { 
  X, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Tag, 
  Truck
} from 'lucide-react';
import { AvailabilityRange } from '../../types/product';

interface RentalDatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  startDate: string;
  endDate: string;
  onSelectRange: (start: string, end: string) => void;
  blockedRanges: AvailabilityRange[];
}

export const RentalDatePickerModal: React.FC<RentalDatePickerModalProps> = ({
  isOpen,
  onClose,
  startDate,
  endDate,
  onSelectRange,
  blockedRanges
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [tempStart, setTempStart] = useState<string>(startDate);
  const [tempEnd, setTempEnd] = useState<string>(endDate);

  if (!isOpen) return null;

  const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);

  const prevMonthNav = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonthNav = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const isDateBlocked = (dateStr: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (dateStr < todayStr) return true; // Past dates blocked

    return blockedRanges.some((range) => {
      return dateStr >= range.startDate && dateStr <= range.endDate;
    });
  };

  const handleDateClick = (dateStr: string) => {
    if (isDateBlocked(dateStr)) return;

    if (!tempStart || (tempStart && tempEnd)) {
      setTempStart(dateStr);
      setTempEnd('');
    } else if (tempStart && !tempEnd) {
      if (dateStr < tempStart) {
        setTempStart(dateStr);
        setTempEnd('');
      } else if (dateStr === tempStart) {
        // Minimum 1 day rental
        const nextDay = new Date(dateStr);
        nextDay.setDate(nextDay.getDate() + 1);
        setTempEnd(nextDay.toISOString().split('T')[0]);
      } else {
        // Check if any date in between is blocked
        let hasBlocked = false;
        let curr = new Date(tempStart);
        const end = new Date(dateStr);
        while (curr <= end) {
          const s = curr.toISOString().split('T')[0];
          if (isDateBlocked(s)) {
            hasBlocked = true;
            break;
          }
          curr.setDate(curr.getDate() + 1);
        }

        if (hasBlocked) {
          setTempStart(dateStr);
          setTempEnd('');
        } else {
          setTempEnd(dateStr);
        }
      }
    }
  };

  const calculateDays = () => {
    if (!tempStart || !tempEnd) return 0;
    const s = new Date(tempStart).getTime();
    const e = new Date(tempEnd).getTime();
    const diff = Math.round((e - s) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const days = calculateDays();

  const handleApply = () => {
    if (tempStart && tempEnd) {
      onSelectRange(tempStart, tempEnd);
      onClose();
    }
  };

  const renderMonthCalendar = (monthDate: Date) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthName = monthDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const cells = [];
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push(<div key={`empty-${i}`} className="h-9 w-9"></div>);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(year, month, d);
      const dateStr = dayDate.toISOString().split('T')[0];
      const blocked = isDateBlocked(dateStr);
      const isStart = tempStart === dateStr;
      const isEnd = tempEnd === dateStr;
      const isInRange = tempStart && tempEnd && dateStr > tempStart && dateStr < tempEnd;

      cells.push(
        <button
          key={dateStr}
          type="button"
          disabled={blocked}
          onClick={() => handleDateClick(dateStr)}
          className={`h-9 w-9 rounded-full text-xs font-semibold flex items-center justify-center transition-all ${
            blocked
              ? 'text-gray-300 line-through cursor-not-allowed bg-gray-50'
              : isStart || isEnd
              ? 'bg-rentora-indigo text-white shadow-md font-bold scale-105'
              : isInRange
              ? 'bg-indigo-100 text-rentora-indigo rounded-none'
              : 'text-gray-800 hover:bg-rentora-cloud'
          } ${isStart ? 'rounded-l-full' : ''} ${isEnd ? 'rounded-r-full' : ''}`}
        >
          {d}
        </button>
      );
    }

    return (
      <div className="space-y-3">
        <h4 className="font-bold text-sm text-[#171A2F] text-center">{monthName}</h4>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-gray-400 mb-1">
          {dayNames.map((n) => (
            <div key={n}>{n}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 place-items-center">
          {cells}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-[#171A2F] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#5B5FEF]/30 border border-[#5B5FEF]/40 flex items-center justify-center text-[#22C7B8]">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Select Rental Dates</h3>
              <p className="text-xs text-gray-300">Choose pickup and return dates with guaranteed real-time availability</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar Navigation & 2-Month Grid */}
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={prevMonthNav}
              className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              2-Month Live Calendar
            </span>
            <button
              onClick={nextMonthNav}
              className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-100 pb-6">
            {renderMonthCalendar(currentMonth)}
            {renderMonthCalendar(nextMonth)}
          </div>

          {/* Long Duration Savings Banner (FR-29 & FR-30) */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Tag className="w-4 h-4" />
            </div>
            <div className="text-xs text-emerald-950">
              <strong className="block text-emerald-800">Long Duration Savings:</strong>
              Rent for 7+ days to get <strong className="text-emerald-700">8% OFF</strong>, or 30+ days for <strong className="text-emerald-700">15% OFF</strong> automatically.
            </div>
          </div>

          {/* Delivery & Logistics Notice */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Truck className="w-4 h-4 text-rentora-indigo shrink-0" />
            <span>Pickup and returns are coordinated directly with the verified local owner between 9 AM and 7 PM.</span>
          </div>
        </div>

        {/* Footer / Summary Action Bar */}
        <div className="p-5 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <div className="text-xs text-gray-500">Your Rental Period</div>
            <div className="text-sm font-extrabold text-[#171A2F]">
              {tempStart && tempEnd ? (
                <span>
                  {new Date(tempStart).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — {new Date(tempEnd).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}{' '}
                  <span className="text-rentora-indigo font-bold ml-1">({days} {days === 1 ? 'day' : 'days'})</span>
                </span>
              ) : tempStart ? (
                <span className="text-amber-600">Please choose return date</span>
              ) : (
                <span className="text-gray-400">No dates selected yet</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none btn-secondary text-xs px-4 py-2.5"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!tempStart || !tempEnd}
              onClick={handleApply}
              className="flex-1 sm:flex-none btn-primary text-xs px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              Apply Dates
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
