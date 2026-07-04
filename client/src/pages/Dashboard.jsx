import { useState, useEffect } from 'react';
import axios from 'axios';

const API = `${import.meta.env.VITE_API_URL}/api/dashboard`;

function authHeader() {
  return { headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` } };
}

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const cardStyle = {
  background: 'var(--panel)',
  borderRadius: 'var(--radius)',
  padding: '18px 20px',
  boxShadow: 'var(--shadow)',
  borderLeft: '4px solid var(--teal)',
  minWidth: '170px',
  flex: '1 1 170px',
};

const panelStyle = {
  background: 'var(--panel)',
  borderRadius: 'var(--radius)',
  boxShadow: 'var(--shadow)',
  padding: '22px',
};

function Dashboard({ goTo }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(API, authHeader()).then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '30px' }}>Loading dashboard...</div>;
  if (!data) return <div style={{ padding: '30px' }}>Could not load dashboard.</div>;

  const today = toLocalDateString(new Date());
  const tomorrow = toLocalDateString(new Date(Date.now() + 86400000));

  const sendReminder = (bill) => {
    const digits = (bill.phone || '').replace(/\D/g, '');
    if (!digits) { alert('No phone number saved for this customer.'); return; }
    const full = digits.length === 10 ? '91' + digits : digits;
    const returnDate = bill.return_date.slice(0, 10);
    const overdue = returnDate < today;
    const msg = overdue
      ? `Namaste ${bill.customer_name},\n\nThis is a notice from *Sadguru Drapery* that your rented costume(s) under Invoice #${bill.invoice_no} were due for return on ${returnDate} and are currently overdue.\n\nPlease return the item(s) at the earliest to avoid further late charges.\n\nThank you.`
      : `Namaste ${bill.customer_name},\n\nThis is a reminder from *Sadguru Drapery* regarding your rented costume(s):\nInvoice #${bill.invoice_no}\nReturn due: ${returnDate}\n\nKindly return the item(s) on or before the due date to avoid additional charges.\n\nThank you for choosing Sadguru Drapery.`;
    window.open(`https://wa.me/${full}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const rowBg = (returnDate) => {
    if (returnDate < today) return 'var(--overdue-soft)';
    if (returnDate === today) return 'var(--due-soft)';
    if (returnDate === tomorrow) return '#FFFBEA';
    return 'transparent';
  };

  const statusLabel = (returnDate) => {
    if (returnDate < today) return { text: 'Overdue', color: 'var(--overdue)' };
    if (returnDate === today) return { text: 'Due today', color: '#8A6416' };
    if (returnDate === tomorrow) return { text: 'Due tomorrow', color: '#8A6416' };
    return { text: '', color: 'var(--ink)' };
  };

  return (
    <div style={{ padding: '30px 36px' }}>
      <h2 style={{ fontSize: '26px', color: 'var(--teal-dark)', marginBottom: '22px' }}>Dashboard</h2>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '28px' }}>
        <div style={cardStyle}>
          <div className="mono" style={{ fontSize: '28px', fontWeight: 600 }}>₹{data.todaysRevenue}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '2px' }}>Today's revenue ({data.todaysBillCount} bills)</div>
        </div>
        <div style={{ ...cardStyle, borderLeftColor: 'var(--marigold)' }}>
          <div className="mono" style={{ fontSize: '28px', fontWeight: 600 }}>{data.dueToday}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '2px' }}>Due today</div>
        </div>
        <div style={{ ...cardStyle, borderLeftColor: 'var(--marigold)' }}>
          <div className="mono" style={{ fontSize: '28px', fontWeight: 600 }}>{data.dueTomorrow}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '2px' }}>Due tomorrow</div>
        </div>
        <div style={{ ...cardStyle, borderLeftColor: 'var(--overdue)' }}>
          <div className="mono" style={{ fontSize: '28px', fontWeight: 600, color: data.overdue > 0 ? 'var(--overdue)' : 'var(--ink)' }}>{data.overdue}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '2px' }}>Overdue</div>
        </div>
        <div style={cardStyle}>
          <div className="mono" style={{ fontSize: '28px', fontWeight: 600 }}>{data.inventoryCount}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '2px' }}>Costumes in inventory</div>
        </div>
        <div style={cardStyle}>
          <div className="mono" style={{ fontSize: '28px', fontWeight: 600 }}>₹{data.inventoryValue}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '2px' }}>Inventory value</div>
        </div>
      </div>

      <div style={panelStyle}>
        <h3 style={{ fontSize: '16px', color: 'var(--teal-dark)', marginBottom: '14px' }}>Needs attention</h3>

        {data.needsAttention.length === 0 && data.lowStock.length === 0 ? (
          <p style={{ color: 'var(--ink-soft)', textAlign: 'center', padding: '30px 0' }}>
            All clear — nothing due, nothing overdue, nothing low on stock.
          </p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <tbody>
              {data.needsAttention.map(b => {
                const returnDate = b.return_date.slice(0, 10);
                const label = statusLabel(returnDate);
                return (
                  <tr key={'bill-' + b.id} style={{ background: rowBg(returnDate) }}>
                    <td style={{ padding: '12px', fontWeight: 600, color: label.color }}>{label.text}</td>
                    <td style={{ padding: '12px' }}>{b.customer_name}</td>
                    <td style={{ padding: '12px' }} className="mono">Return by {returnDate}</td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <button onClick={() => sendReminder(b)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--success)', color: '#2E5C42', background: 'white', fontWeight: 600, fontSize: '12.5px', marginRight: '6px' }}>
                        Send Reminder
                      </button>
                      <button onClick={() => goTo('history')} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--line)', background: 'white', fontWeight: 600, fontSize: '12.5px', color: 'var(--teal-dark)' }}>
                        View in History
                      </button>
                    </td>
                  </tr>
                );
              })}
              {data.lowStock.map(i => (
                <tr key={'item-' + i.id}>
                  <td style={{ padding: '12px', fontWeight: 600, color: 'var(--overdue)' }}>Low stock</td>
                  <td style={{ padding: '12px' }}>{i.name}</td>
                  <td style={{ padding: '12px' }} className="mono">Only {i.stock} left</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <button onClick={() => goTo('inventory')} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--line)', background: 'white', fontWeight: 600, fontSize: '12.5px', color: 'var(--teal-dark)' }}>
                      View in Inventory
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;