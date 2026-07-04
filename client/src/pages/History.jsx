import { useState, useEffect } from 'react';
import axios from 'axios';
import { generateInvoicePDF } from '../utils/pdf';

const BILLS_API = `${import.meta.env.VITE_API_URL}/api/bills`;

function authHeader() {
  return { headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` } };
}

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function billDateOnly(dateStr) { return dateStr.slice(0, 10); }

function formatBilledAt(timestamp) {
  const d = new Date(timestamp);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function rowHighlight(returnDate, status, today, tomorrow) {
  if (status === 'returned') return 'transparent';
  if (returnDate < today) return 'var(--overdue-soft)';
  if (returnDate === today) return 'var(--due-soft)';
  if (returnDate === tomorrow) return '#FFFBEA';
  return 'transparent';
}

const panelStyle = {
  background: 'var(--panel)',
  borderRadius: 'var(--radius)',
  boxShadow: 'var(--shadow)',
  padding: '22px',
};

const btnSm = {
  padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--line)',
  background: 'white', fontSize: '12.5px', fontWeight: 600, color: 'var(--teal-dark)',
};

function History() {
  const [bills, setBills] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBills = async () => {
    setLoading(true);
    const res = await axios.get(BILLS_API, authHeader());
    setBills(res.data);
    setLoading(false);
  };

  useEffect(() => { loadBills(); }, []);

  const today = toLocalDateString(new Date());
  const tomorrow = toLocalDateString(new Date(Date.now() + 86400000));

  const filtered = bills.filter(b => {
    const returnDate = billDateOnly(b.return_date);
    const matchesFilter =
      filter === 'today' ? (b.status === 'out' && returnDate === today) :
      filter === 'tomorrow' ? (b.status === 'out' && returnDate === tomorrow) :
      filter === 'overdue' ? (b.status === 'out' && returnDate < today) :
      filter === 'returned' ? (b.status === 'returned') :
      true;
    const matchesSearch = search.trim()
      ? b.customer_name.toLowerCase().includes(search.trim().toLowerCase()) || (b.phone || '').includes(search.trim())
      : true;
    return matchesFilter && matchesSearch;
  });

  const sendReminder = (bill) => {
    const digits = (bill.phone || '').replace(/\D/g, '');
    if (!digits) { alert('No phone number saved for this customer.'); return; }
    const full = digits.length === 10 ? '91' + digits : digits;
    const returnDate = billDateOnly(bill.return_date);
    const overdue = returnDate < today;
    const msg = overdue
      ? `Namaste ${bill.customer_name},\n\nThis is a notice from *Sadguru Drapery* that your rented costume(s) under Invoice #${bill.invoice_no} were due for return on ${returnDate} and are currently overdue.\n\nPlease return the item(s) at the earliest to avoid further late charges.\n\nThank you.`
      : `Namaste ${bill.customer_name},\n\nThis is a reminder from *Sadguru Drapery* regarding your rented costume(s):\nInvoice #${bill.invoice_no}\nReturn due: ${returnDate}\n\nKindly return the item(s) on or before the due date to avoid additional charges.\n\nThank you for choosing Sadguru Drapery.`;
    window.open(`https://wa.me/${full}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const markReturned = async (billId) => {
    try {
      await axios.patch(`${BILLS_API}/${billId}/return`, {}, authHeader());
      loadBills();
    } catch (err) {
      alert('Failed to mark as returned.');
    }
  };

  const filters = ['all', 'today', 'tomorrow', 'overdue', 'returned'];

  return (
    <div style={{ padding: '30px 36px' }}>
      <div style={{ marginBottom: '22px' }}>
        <h2 style={{ fontSize: '26px', color: 'var(--teal-dark)' }}>History</h2>
        <div style={{ color: 'var(--ink-soft)', fontSize: '13.5px' }}>All bills, filterable by return status</div>
      </div>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by customer name or phone..."
        style={{ padding: '9px 13px', width: '300px', border: '1px solid var(--line)', borderRadius: '8px', fontSize: '14px', background: '#FBFBF9', marginBottom: '14px', display: 'block' }}
      />

      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 600,
              border: filter === f ? '1px solid var(--teal)' : '1px solid var(--line)',
              background: filter === f ? 'var(--teal)' : 'white',
              color: filter === f ? 'white' : 'var(--ink-soft)',
              textTransform: 'capitalize',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={panelStyle}>
        {loading ? (
          <p style={{ color: 'var(--ink-soft)' }}>Loading...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--ink-soft)', textAlign: 'center', padding: '30px 0' }}>No bills match this filter.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr>
                {['Invoice', 'Customer', 'Billed on', 'Return by', 'Status', 'Returned on', 'Total', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-soft)', padding: '10px 12px', borderBottom: '2px solid var(--line)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => {
                const returnDate = billDateOnly(b.return_date);
                const overdue = b.status === 'out' && returnDate < today;
                const badge = b.status === 'returned'
                  ? { text: 'Returned', bg: 'var(--success-soft)', color: 'var(--success)' }
                  : overdue
                    ? { text: 'Overdue', bg: 'var(--overdue-soft)', color: 'var(--overdue)' }
                    : { text: 'Out', bg: 'var(--due-soft)', color: '#8A6416' };
                return (
                  <tr key={b.id}>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }} className="mono">#{b.invoice_no}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }}>
                      {b.customer_name}<div style={{ fontSize: '11.5px', color: 'var(--ink-soft)' }}>{b.phone}</div>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)', fontSize: '12.5px' }} className="mono">{formatBilledAt(b.created_at)}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }} className="mono">{returnDate}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }}>
                      <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, background: badge.bg, color: badge.color }}>{badge.text}</span>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)', fontSize: '12.5px' }} className="mono">
                      {b.status === 'returned' && b.returned_at ? formatBilledAt(b.returned_at) : '—'}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }} className="mono">₹{b.total}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {b.status === 'out' && (
                        <>
                          <button onClick={() => sendReminder(b)} style={{ ...btnSm, borderColor: 'var(--success)', color: '#2E5C42', marginRight: '6px' }}>Send Reminder</button>
                          <button onClick={() => markReturned(b.id)} style={{ ...btnSm, marginRight: '6px' }}>Mark Returned</button>
                        </>
                      )}
                      <button onClick={() => generateInvoicePDF(b)} style={btnSm}>PDF</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default History;