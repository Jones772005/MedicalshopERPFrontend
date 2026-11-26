import { useState, useEffect, useRef, forwardRef, useCallback } from 'react';
import { Search, Plus, X } from 'lucide-react';
import { getCustomers, createCustomer } from '../../services/customerApi';
import { isValidIndianMobile, normalizeIndianMobile, notifyValidationError } from '../../utils/validation';
import Input from '../common/Input';
import Button from '../common/Button';

const CustomerSelector = forwardRef(({ onSelect, onSelectComplete }, ref) => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phoneNumber: '' });
  const [modalErrors, setModalErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const internalInputRef = useRef(null);
  const searchInputRef = ref || internalInputRef;
  const wrapperRef = useRef(null);
  const newCustomerBtnRef = useRef(null);
  const modalNameInputRef = useRef(null);
  const itemRefs = useRef([]);

  const fetchCustomers = useCallback(async () => {
    try {
      const response = await getCustomers();
      setCustomers(response.data);
    } catch (err) {
      console.error('Failed to load customers', err);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const response = await getCustomers();
        if (!ignore) {
          setCustomers(response.data);
        }
      } catch (err) {
        if (!ignore) {
          console.error('Failed to load customers', err);
        }
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus name field when modal opens
  useEffect(() => {
    if (showModal) {
      const timer = setTimeout(() => {
        modalNameInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [showModal]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.phoneNumber && c.phoneNumber.includes(searchTerm))
  );

  // Total items in dropdown = 1 (Walk-in Customer) + filteredCustomers.length
  const totalItems = 1 + filteredCustomers.length;

  useEffect(() => {
    if (isDropdownOpen && itemRefs.current[highlightedIndex]) {
      itemRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isDropdownOpen]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setIsDropdownOpen(true);
    setHighlightedIndex(0);
    if (selectedCustomer) {
      setSelectedCustomer(null);
      onSelect(null);
    }
  };

  const handleSelect = (customer) => {
    setSelectedCustomer(customer);
    setSearchTerm(customer ? `${customer.name} (${customer.phoneNumber})` : 'Walk-in Customer');
    setIsDropdownOpen(false);
    onSelect(customer);
    if (onSelectComplete) {
      onSelectComplete(customer);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isDropdownOpen) {
        setIsDropdownOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isDropdownOpen) {
        setIsDropdownOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
      }
    } else if (e.key === 'Enter') {
      if (isDropdownOpen) {
        e.preventDefault();
        if (highlightedIndex === 0) {
          handleSelect(null); // Walk-in customer
        } else if (filteredCustomers[highlightedIndex - 1]) {
          handleSelect(filteredCustomers[highlightedIndex - 1]);
        }
      }
    } else if (e.key === 'Escape') {
      if (isDropdownOpen) {
        e.preventDefault();
        setIsDropdownOpen(false);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setNewCustomer({ name: '', phoneNumber: '' });
    setModalErrors({});
    // Restore focus back to the button that opened modal
    newCustomerBtnRef.current?.focus();
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    const errors = {};
    const trimmedName = (newCustomer.name || '').trim();
    const trimmedPhone = (newCustomer.phoneNumber || '').trim();

    if (!trimmedName) {
      errors.name = 'Customer name is required';
    } else if (trimmedName.length < 2) {
      errors.name = 'Customer name must be at least 2 characters';
    }

    if (!trimmedPhone) {
      errors.phoneNumber = 'Phone number is required';
    } else if (!isValidIndianMobile(trimmedPhone)) {
      errors.phoneNumber = 'Enter a valid 10-digit Indian mobile number (e.g., 9876543210)';
    }

    if (Object.keys(errors).length > 0) {
      setModalErrors(errors);
      notifyValidationError(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createCustomer({ 
        name: trimmedName,
        phoneNumber: normalizeIndianMobile(trimmedPhone), 
        type: 'New', 
        loyaltyPoints: 0, 
        outstandingPayment: 0, 
        status: 'Active' 
      });
      await fetchCustomers();
      handleSelect(res.data);
      setShowModal(false);
      setNewCustomer({ name: '', phoneNumber: '' });
      setModalErrors({});
    } catch (err) {
      console.error('Failed to create customer', err);
      setModalErrors({ submit: err.message || 'Failed to create customer' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative mb-4" ref={wrapperRef}>
      <label htmlFor="customerSearchInput" className="block text-[13px] font-bold text-[#1C2024] dark:text-[#F5F5F5] mb-1">
        Customer
      </label>
      <div className="flex space-x-2">
        <div className="relative flex-grow">
          <Input
            ref={searchInputRef}
            id="customerSearchInput"
            placeholder="Search Customer (Name/Phone)... (F3)"
            value={searchTerm}
            onChange={handleSearchChange}
            onFocus={() => {
              setIsDropdownOpen(true);
              setHighlightedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            icon={<Search className="w-4 h-4" />}
            aria-label="Customer search"
          />
          {isDropdownOpen && (
            <div 
              className="absolute z-50 w-full mt-1 bg-white dark:bg-[#1E2226] border border-[#E2E8F0] dark:border-[#343A40] rounded-lg shadow-xl max-h-60 overflow-y-auto"
              role="listbox"
              aria-label="Customer options"
            >
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#343A40] p-1">
                {/* Option 0: Walk-in Customer */}
                <li 
                  ref={(el) => { itemRefs.current[0] = el; }}
                  role="option"
                  aria-selected={highlightedIndex === 0}
                  className={`p-3 rounded-lg cursor-pointer font-medium text-[#1C2024] dark:text-[#F5F5F5] transition-colors ${
                    highlightedIndex === 0 
                      ? 'bg-[#FEF2F2] dark:bg-[#991B1B]/25 ring-2 ring-[#991B1B]' 
                      : 'hover:bg-[#F8FAFC] dark:hover:bg-[#252A30]'
                  }`}
                  onMouseEnter={() => setHighlightedIndex(0)}
                  onClick={() => handleSelect(null)}
                >
                  Walk-in Customer
                </li>

                {/* Filtered Customers */}
                {filteredCustomers.map((c, idx) => {
                  const itemIndex = idx + 1;
                  const isHighlighted = highlightedIndex === itemIndex;

                  return (
                    <li 
                      key={c.id}
                      ref={(el) => { itemRefs.current[itemIndex] = el; }}
                      role="option"
                      aria-selected={isHighlighted}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isHighlighted 
                          ? 'bg-[#FEF2F2] dark:bg-[#991B1B]/25 ring-2 ring-[#991B1B]' 
                          : 'hover:bg-[#F8FAFC] dark:hover:bg-[#252A30]'
                      }`}
                      onMouseEnter={() => setHighlightedIndex(itemIndex)}
                      onClick={() => handleSelect(c)}
                    >
                      <div className="font-medium text-[#1C2024] dark:text-[#F5F5F5]">{c.name}</div>
                      <div className="text-sm text-[#64748B] dark:text-[#A1AAB5]">{c.phoneNumber}</div>
                    </li>
                  );
                })}

                {filteredCustomers.length === 0 && searchTerm && (
                  <li className="p-3 text-sm text-gray-500 dark:text-slate-400">No customers found.</li>
                )}
              </ul>
            </div>
          )}
        </div>
        <Button 
          ref={newCustomerBtnRef}
          type="button" 
          variant="outline" 
          onClick={() => setShowModal(true)} 
          className="px-3 focus:outline-none focus:ring-2 focus:ring-[#991B1B]" 
          title="New Customer"
          aria-label="Add new customer"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {showModal && (
        <div 
          className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              handleCloseModal();
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-customer-title"
        >
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
            onClick={handleCloseModal}
          ></div>
          <div className="relative bg-white dark:bg-[#1E2226] rounded-xl max-w-sm w-full p-6 shadow-2xl border border-[#E2E8F0] dark:border-[#343A40]">
            <div className="flex justify-between items-center mb-4">
              <h3 id="new-customer-title" className="text-[15px] font-bold text-[#1C2024] dark:text-[#F5F5F5]">
                Add New Customer
              </h3>
              <button 
                type="button"
                onClick={handleCloseModal} 
                aria-label="Close add customer dialog"
                className="text-[#64748B] hover:text-[#1C2024] dark:text-[#A1AAB5] dark:hover:text-[#F5F5F5] transition-colors rounded p-1 focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomer} className="space-y-4">
              {modalErrors.submit && (
                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  {modalErrors.submit}
                </div>
              )}
              <Input 
                ref={modalNameInputRef}
                label="Name" 
                value={newCustomer.name}
                error={modalErrors.name}
                onChange={(e) => {
                  setNewCustomer({ ...newCustomer, name: e.target.value });
                  if (modalErrors.name) setModalErrors(prev => ({ ...prev, name: '' }));
                }}
                required
              />
              <Input 
                label="Phone Number" 
                value={newCustomer.phoneNumber}
                error={modalErrors.phoneNumber}
                onChange={(e) => {
                  setNewCustomer({ ...newCustomer, phoneNumber: e.target.value });
                  if (modalErrors.phoneNumber) setModalErrors(prev => ({ ...prev, phoneNumber: '' }));
                }}
                required
              />
              <div className="pt-2 flex justify-end space-x-2">
                <Button type="button" variant="secondary" onClick={handleCloseModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Customer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});

CustomerSelector.displayName = 'CustomerSelector';

export default CustomerSelector;
