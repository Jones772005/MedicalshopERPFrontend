import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getSalesReturns, recordSalesReturnRefund } from '../../services/returnApi';
import { getPayments } from '../../services/paymentApi';
import { resolveDocumentBranding } from '../../utils/documentBranding';

const SalesReturnDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ret, setRet] = useState(null);
  const [refundPayment, setRefundPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  // Refund Form State
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundFormAmount, setRefundFormAmount] = useState(0);
  const [refundFormMethod, setRefundFormMethod] = useState('Cash');
  const [refundFormNotes, setRefundFormNotes] = useState('');
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundError, setRefundError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [returnsRes, paymentsRes] = await Promise.all([
          getSalesReturns(),
          getPayments()
        ]);

        const allReturns = returnsRes.data || [];
        const found = allReturns.find(r => r.id === id || r.id === String(id));
        if (!found) {
          navigate('/sales/returns');
          return;
        }
        setRet(found);

        // Find the associated refund payment by referenceId or reference field
        const allPayments = paymentsRes.data || [];
        const payment = allPayments.find(p =>
          p.referenceId === found.id ||
          p.referenceId === String(found.id) ||
          p.reference === found.id ||
          p.reference === `SR-${found.id}`
        );
        setRefundPayment(payment || null);
      } catch (err) {
        console.error('Failed to load sales return details:', err);
        navigate('/sales/returns');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleRecordRefund = async () => {
    if (refundFormAmount <= 0) {
      setRefundError('Refund amount must be greater than 0.');
      return;
    }
    if (refundFormAmount > Number(ret.refundAmount || ret.amount || 0)) {
      setRefundError('Refund amount cannot exceed the total return amount.');
      return;
    }

    setRefundError('');
    setSubmittingRefund(true);
    try {
      const res = await recordSalesReturnRefund(ret.id, {
        amount: Number(refundFormAmount),
        paymentMethod: refundFormMethod,
        notes: refundFormNotes
      });
      
      // Update local state
      setRefundPayment(res.data);
      setRet(prev => ({ ...prev, status: 'Refunded' }));
      setShowRefundForm(false);
    } catch (err) {
      setRefundError(err.message || 'Failed to record refund.');
    } finally {
      setSubmittingRefund(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!ret) return null;

  const items = ret.items || [];
  const refundAmount = Number(ret.refundAmount) || Number(ret.amount) || 0;
  const docBranding = resolveDocumentBranding(ret);

  return (
    <div className="space-y-6 pb-12">
      {/* Printable Return Slip Header */}
      <div className="hidden print:flex items-center justify-between border-b-2 border-gray-800 pb-4 mb-6">
        <div className="flex items-center gap-4">
          {docBranding.displayLogo && (
            <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center overflow-hidden">
              <img
                src={docBranding.displayLogo}
                alt={`${docBranding.name} Logo`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold uppercase text-gray-900">{docBranding.name}</h1>
            {docBranding.fullAddress && (
              <p className="text-xs text-gray-600">{docBranding.fullAddress}</p>
            )}
            {docBranding.contactLine && (
              <p className="text-xs text-gray-600">{docBranding.contactLine}</p>
            )}
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold uppercase text-gray-800">Sales Return Slip</h2>
          <p className="text-sm font-semibold">Return ID: {ret.id}</p>
          <p className="text-xs text-gray-500">Date: {ret.date ? new Date(ret.date).toLocaleDateString() : '-'}</p>
        </div>
      </div>

      {/* Back navigation & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5 print:hidden">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate('/sales/returns')} className="p-1.5 h-auto text-[#64748B] hover:text-[#1C2024] dark:hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-1" />
            <span className="text-xs font-semibold">Back to Returns</span>
          </Button>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#991B1B]/10 text-[#991B1B] dark:bg-[#991B1B]/20 dark:text-[#FCA5A5] border border-[#991B1B]/20">
            {ret.id}
          </span>
          <StatusBadge status={ret.status || 'Processed'} />
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="self-end sm:self-auto">
          <Printer className="w-3.5 h-3.5 mr-1.5" /> Print Return Slip
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Return Information */}
        <div className="bg-white dark:bg-[#141619] p-6 rounded-xl border border-[#E2E8F0] dark:border-[#343A40] shadow-sm">
          <h2 className="text-lg font-bold text-[#1C2024] dark:text-white mb-4">Return Information</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B] dark:text-slate-400">Return ID:</span>
              <span className="font-bold text-[#991B1B]">{ret.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-slate-400">Original Invoice:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {ret.invoiceNumber ? (
                  <Link to={`/billing/invoice/${ret.saleId}`} className="text-primary-600 dark:text-primary-400 hover:underline">
                    {ret.invoiceNumber}
                  </Link>
                ) : (ret.saleId ? `INV-${ret.saleId}` : '-')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-slate-400">Customer:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {ret.customerId ? (
                  <Link to={`/customers/${ret.customerId}`} className="text-primary-600 dark:text-primary-400 hover:underline">
                    {ret.customerName || 'Customer'}
                  </Link>
                ) : (ret.customerName || 'Walk-in Customer')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-slate-400">Return Date:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {ret.date ? new Date(ret.date).toLocaleString() : '-'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-slate-400">Status:</span>
              <StatusBadge status={ret.status || 'Processed'} />
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-slate-400">Refund Amount:</span>
              <span className="font-bold text-gray-900 dark:text-white">₹{refundAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B] dark:text-slate-400">Reason:</span>
              <span className="font-medium text-[#1C2024] dark:text-white">{ret.reason || ret.globalReason || '-'}</span>
            </div>
          </div>
        </div>

        {/* Refund Payment */}
        <div className="bg-white dark:bg-[#141619] p-6 rounded-xl border border-[#E2E8F0] dark:border-[#343A40] shadow-sm">
          <h2 className="text-lg font-bold text-[#1C2024] dark:text-white mb-4">Refund Payment</h2>
          {refundPayment ? (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-slate-400">Payment ID:</span>
                <span className="font-bold text-[#991B1B]">#{refundPayment.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">Reference:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {refundPayment.reference 
                    ? refundPayment.reference.replace(/^SR-SR-/, 'SR-')
                    : refundPayment.referenceId || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">Refund Amount:</span>
                <span className="font-bold text-gray-900 dark:text-white">₹{Number(refundPayment.amount || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">Method:</span>
                <span className="font-medium text-gray-900 dark:text-white">{refundPayment.paymentMethod || refundPayment.method || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">Status:</span>
                <StatusBadge status={refundPayment.status || 'Completed'} />
              </div>
              {refundPayment.date && (
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-slate-400">Date:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{new Date(refundPayment.date).toLocaleString()}</span>
                </div>
              )}
            </div>
          ) : ret.status === 'Pending Refund' ? (
            showRefundForm ? (
              <div className="space-y-4">
                {refundError && (
                  <div className="p-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 rounded">
                    {refundError}
                  </div>
                )}
                <div>
                  <Input 
                    label="Refund Amount (₹)" 
                    type="number" 
                    min="0.01" 
                    max={refundAmount} 
                    step="0.01"
                    value={refundFormAmount || refundAmount} 
                    onChange={e => setRefundFormAmount(e.target.value)} 
                  />
                  <p className="text-xs text-gray-500 mt-1">Max: ₹{refundAmount.toFixed(2)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#64748B] dark:text-slate-300 mb-1">Refund Method</label>
                  <select 
                    value={refundFormMethod} 
                    onChange={e => setRefundFormMethod(e.target.value)}
                    className="block w-full rounded-md border border-[#E2E8F0] dark:border-[#343A40] bg-white dark:bg-[#141619] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#991B1B] text-[#1C2024] dark:text-slate-100"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <Input 
                    label="Notes / Transaction No (Optional)" 
                    value={refundFormNotes} 
                    onChange={e => setRefundFormNotes(e.target.value)} 
                    placeholder="Enter reference ID"
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <Button variant="secondary" onClick={() => setShowRefundForm(false)} disabled={submittingRefund}>Cancel</Button>
                  <Button onClick={handleRecordRefund} disabled={submittingRefund}>
                    {submittingRefund ? 'Processing...' : 'Confirm Refund'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">No refund payment recorded yet.</p>
                <Button onClick={() => {
                  setRefundFormAmount(refundAmount);
                  setShowRefundForm(true);
                }}>
                  Record Refund
                </Button>
              </div>
            )
          ) : (
            <p className="text-sm text-gray-400 dark:text-slate-500">No refund payment record linked.</p>
          )}
        </div>
      </div>

      {/* Returned Items */}
      <div className="bg-white dark:bg-[#141619] rounded-xl border border-[#E2E8F0] dark:border-[#343A40] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#343A40]">
          <h2 className="text-lg font-bold text-[#1C2024] dark:text-white">Returned Items</h2>
        </div>
        {items.length === 0 ? (
          <p className="px-6 py-4 text-sm text-gray-400 dark:text-slate-500">No item details stored.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E2E8F0] dark:divide-[#343A40]">
              <thead className="bg-[#1C2024] text-white border-b-2 border-[#991B1B]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase">Medicine</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase">Batch</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase">Qty Returned</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase">Rate</th>
                  {items.some(i => i.discount) && (
                    <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase">Discount</th>
                  )}
                  {items.some(i => i.gst) && (
                    <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase">GST</th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase">Reason</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-[#141619] divide-y divide-[#E2E8F0] dark:divide-[#343A40]">
                {items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#F5F7FA] dark:hover:bg-[#141619]">
                    <td className="px-6 py-3 text-sm font-medium text-[#1C2024] dark:text-white">{item.medicineName || item.name || '-'}</td>
                    <td className="px-6 py-3 text-sm text-[#64748B] dark:text-slate-400">{item.batchNumber || item.batch || '-'}</td>
                    <td className="px-6 py-3 text-sm text-right text-[#1C2024] dark:text-white font-medium">{item.quantity ?? item.returnQty ?? '-'}</td>
                    <td className="px-6 py-3 text-sm text-right text-[#1C2024] dark:text-white">
                      {item.sellingPrice != null ? `₹${Number(item.sellingPrice).toFixed(2)}` : (item.rate != null ? `₹${Number(item.rate).toFixed(2)}` : '-')}
                    </td>
                    {items.some(i => i.discount) && (
                      <td className="px-6 py-3 text-sm text-right text-[#64748B] dark:text-slate-400">
                        {item.discount != null ? `${item.discount}%` : '-'}
                      </td>
                    )}
                    {items.some(i => i.gst) && (
                      <td className="px-6 py-3 text-sm text-right text-[#64748B] dark:text-slate-400">
                        {item.gst != null ? `${item.gst}%` : '-'}
                      </td>
                    )}
                    <td className="px-6 py-3 text-sm text-[#64748B] dark:text-slate-400">{item.reason || ret.reason || '-'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#F5F7FA] dark:bg-[#141619]">
                <tr>
                  <td colSpan={3 + (items.some(i => i.discount) ? 1 : 0) + (items.some(i => i.gst) ? 1 : 0)} className="px-6 py-4 text-sm font-bold text-[#1C2024] dark:text-white text-right">
                    Total Refund:
                  </td>
                  <td className="px-6 py-4 text-lg font-bold text-[#1C2024] dark:text-white text-right" colSpan="2">
                    ₹{refundAmount.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalesReturnDetails;
