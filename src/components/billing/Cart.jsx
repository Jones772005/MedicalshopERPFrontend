import { useState, useEffect, useRef, forwardRef } from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { calculateItemDiscount, calculateItemSubtotal } from '../../utils/billingCalculations';

const CartQuantityInput = forwardRef(({ quantity, maxQuantity, onChange, onCommit: onCommitCallback }, ref) => {
  const [localVal, setLocalVal] = useState(quantity.toString());
  const [prevQuantity, setPrevQuantity] = useState(quantity);

  if (prevQuantity !== quantity) {
    setPrevQuantity(quantity);
    setLocalVal(quantity.toString());
  }

  const handleCommit = () => {
    let val = parseInt(localVal, 10);
    if (isNaN(val) || val <= 0) {
      val = 1; // Fallback to 1 if empty/invalid
    } else if (val > maxQuantity) {
      val = maxQuantity; // Clamp to available stock
    }
    setLocalVal(val.toString());
    if (val !== quantity) {
      onChange(val);
    }
    if (onCommitCallback) {
      onCommitCallback(val);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const current = parseInt(localVal, 10) || 0;
      const next = Math.min(maxQuantity, current + 1);
      setLocalVal(next.toString());
      if (next !== quantity) onChange(next);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const current = parseInt(localVal, 10) || 0;
      const next = Math.max(1, current - 1);
      setLocalVal(next.toString());
      if (next !== quantity) onChange(next);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleCommit();
    }
  };

  return (
    <input
      ref={ref}
      type="number"
      min="1"
      max={maxQuantity}
      value={localVal}
      onChange={(e) => setLocalVal(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={handleCommit}
      onKeyDown={handleKeyDown}
      className="w-12 h-8 text-center text-sm font-medium border border-[#E2E8F0] dark:border-[#343A40] bg-white dark:bg-[#141619] text-[#1C2024] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#991B1B] focus:border-[#991B1B] rounded-[4px] [&::-webkit-inner-spin-button]:appearance-none transition-colors"
      style={{ MozAppearance: 'textfield' }}
    />
  );
});

CartQuantityInput.displayName = 'CartQuantityInput';

const Cart = ({ 
  items, 
  onUpdateQuantity, 
  onRemove, 
  onUpdateDiscount, 
  selectedItemIndex, 
  onSelectItemIndex,
  focusQuantityTrigger 
}) => {
  const rowRefs = useRef([]);
  const quantityInputRefs = useRef([]);

  // Auto-focus quantity input when requested by focusQuantityTrigger
  useEffect(() => {
    if (focusQuantityTrigger && typeof focusQuantityTrigger.index === 'number') {
      const targetIndex = focusQuantityTrigger.index;
      if (quantityInputRefs.current[targetIndex]) {
        quantityInputRefs.current[targetIndex]?.focus();
        quantityInputRefs.current[targetIndex]?.select();
      }
    }
  }, [focusQuantityTrigger]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-slate-400">
        <p className="font-medium">Cart is empty</p>
        <p className="text-sm mt-1">Search for medicines or scan a barcode to add items. (F2)</p>
      </div>
    );
  }

  const handleRowKeyDown = (e, index) => {
    // If the event originated inside an input (like quantity or discount), don't intercept row navigation or delete
    if (e.target.tagName === 'INPUT') {
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (index < items.length - 1) {
        rowRefs.current[index + 1]?.focus();
        if (onSelectItemIndex) onSelectItemIndex(index + 1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (index > 0) {
        rowRefs.current[index - 1]?.focus();
        if (onSelectItemIndex) onSelectItemIndex(index - 1);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      quantityInputRefs.current[index]?.focus();
      quantityInputRefs.current[index]?.select();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onRemove(index);
      // Retain focus on the nearest row after removal
      const nextFocusIdx = Math.min(index, items.length - 2);
      if (nextFocusIdx >= 0) {
        setTimeout(() => {
          rowRefs.current[nextFocusIdx]?.focus();
          if (onSelectItemIndex) onSelectItemIndex(nextFocusIdx);
        }, 0);
      }
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-[#E2E8F0] dark:divide-[#343A40]" role="table">
        <thead className="bg-[#1C2024] text-white border-b-2 border-[#991B1B]">
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider">Item</th>
            <th scope="col" className="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-wider">Qty</th>
            <th scope="col" className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider">Rate</th>
            <th scope="col" className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider">Disc %</th>
            <th scope="col" className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider">Amount</th>
            <th scope="col" className="px-4 py-3 w-10"></th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-[#1E2226] divide-y divide-[#E2E8F0] dark:divide-[#343A40]">
          {items.map((item, index) => {
            const isRowSelected = selectedItemIndex === index;

            return (
              <tr 
                key={`${item.medicine.id}-${item.batch.id}`} 
                ref={(el) => { rowRefs.current[index] = el; }}
                tabIndex={0}
                onFocus={() => { if (onSelectItemIndex) onSelectItemIndex(index); }}
                onKeyDown={(e) => handleRowKeyDown(e, index)}
                aria-label={`${item.medicine.name}, Batch ${item.batch.batch || item.batch.batchNumber || '-'}, Quantity ${item.quantity}`}
                className={`transition-colors focus:outline-none focus:ring-2 focus:ring-[#991B1B] focus:bg-[#FEF2F2]/60 dark:focus:bg-[#252A30] cursor-pointer ${
                  isRowSelected ? 'bg-[#FEF2F2]/50 dark:bg-[#991B1B]/10' : 'hover:bg-[#F8FAFC] dark:hover:bg-[#252A30]'
                }`}
              >
                <td className="px-4 py-3">
                  <div className="text-[13px] font-semibold text-[#1C2024] dark:text-[#F5F5F5]">{item.medicine.name}</div>
                  <div className="text-[11px] text-[#64748B] dark:text-[#A1AAB5]">Batch: {item.batch.batch || item.batch.batchNumber || '-'}</div>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <button 
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F5F7FA] dark:bg-[#252A30] text-[#1C2024] dark:text-[#F5F5F5] disabled:opacity-50 hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#2D333B] focus:outline-none focus:ring-2 focus:ring-[#991B1B] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    
                    <CartQuantityInput 
                      ref={(el) => { quantityInputRefs.current[index] = el; }}
                      quantity={item.quantity} 
                      maxQuantity={item.batch.quantity} 
                      onChange={(newQty) => onUpdateQuantity(index, newQty)} 
                      aria-label={`Quantity for ${item.medicine.name}`}
                    />

                    <button 
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                      disabled={item.quantity >= item.batch.quantity}
                      className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F5F7FA] dark:bg-[#252A30] text-[#1C2024] dark:text-[#F5F5F5] disabled:opacity-50 hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#2D333B] focus:outline-none focus:ring-2 focus:ring-[#991B1B] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-[13px] text-[#1C2024] dark:text-[#F5F5F5]">
                  ₹{item.rate.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right">
                  {item.discountType ? (
                    <div className="text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {item.discountType === 'percentage' ? `${item.discountValue}%` : `₹${item.discountValue}`}
                      <div className="text-[11px] text-[#64748B] dark:text-[#A1AAB5]">(-₹{calculateItemDiscount(calculateItemSubtotal(item.quantity, item.rate), item).toFixed(2)})</div>
                    </div>
                  ) : (
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discount}
                      aria-label={`Discount percentage for ${item.medicine.name}`}
                      onChange={(e) => onUpdateDiscount(index, Number(e.target.value) || 0)}
                      className="w-16 p-1 text-right text-[13px] border border-[#E2E8F0] dark:border-[#343A40] rounded bg-white dark:bg-[#141619] text-[#1C2024] dark:text-[#F5F5F5] focus:ring-2 focus:ring-[#991B1B] focus:outline-none"
                    />
                  )}
                </td>
                <td className="px-4 py-3 text-right text-[13px] font-bold text-[#1C2024] dark:text-[#F5F5F5]">
                  ₹{item.amount.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-center">
                  <button 
                    type="button"
                    aria-label={`Remove ${item.medicine.name} from bill`}
                    onClick={() => onRemove(index)}
                    className="text-[#64748B] hover:text-red-500 cursor-pointer p-1 rounded focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default Cart;
