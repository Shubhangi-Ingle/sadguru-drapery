import { useState, useEffect } from 'react';
import axios from 'axios';
import { generateInvoicePDF } from '../utils/pdf';

const INVENTORY_API = `${import.meta.env.VITE_API_URL}/api/inventory`;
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

function todayLocal() { return toLocalDateString(new Date()); }

function addDaysLocal(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toLocalDateString(d);
}

const panelStyle = {
  background: 'var(--panel)',
  borderRadius: 'var(--radius)',
  boxShadow: 'var(--shadow)',
  padding: '22px',
  marginBottom: '18px',
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid var(--line)',
  borderRadius: '8px',
  fontSize: '14px',
  background: '#FBFBF9',
};

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: 'var(--ink-soft)',
  marginBottom: '5px',
  fontWeight: 600,
};

function Billing() {
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [outDate, setOutDate] = useState(todayLocal());
  const [returnDate, setReturnDate] = useState(addDaysLocal(todayLocal(), 3));
  const [error, setError] = useState('');
  const [lastBill, setLastBill] = useState(null);

  useEffect(() => {
    axios.get(INVENTORY_API, authHeader()).then(res => setInventory(res.data));
  }, []);

  const suggestions = search.trim()
    ? inventory.filter(i =>
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        (i.category || '').toLowerCase().includes(search.toLowerCase())
      ).slice(0, 8)
    : [];

  const addToCart = (id) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setSearch('');
  };

  const changeQty = (id, delta) => {
    setCart(prev => {
      const next = { ...prev, [id]: (prev[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  };

  const cartItems = Object.keys(cart).map(id => {
    const item = inventory.find(i => i.id === Number(id));
    return item ? { ...item, qty: cart[id] } : null;
  }).filter(Boolean);

  const days = Math.max(1, Math.round((new Date(returnDate) - new Date(outDate)) / (1000 * 60 * 60 * 24)));
  const total = cartItems.reduce((sum, i) => sum + i.rate * i.qty * days, 0);

  const generateInvoice = async () => {
    setError('');
    if (!customerName.trim()) { setError('Customer name is required.'); return; }
    if (cartItems.length === 0) { setError('Add at least one costume.'); return; }
    try {
      const res = await axios.post(BILLS_API, {
        customerName, phone, outDate, returnDate,
        items: cartItems.map(i => ({ itemId: i.id, name: i.name, qty: i.qty, rate: Number(i.rate) })),
      }, authHeader());

      setLastBill(res.data);
      setCart({});
      setCustomerName('');
      setPhone('');
      setOutDate(todayLocal());
      setReturnDate(addDaysLocal(todayLocal(), 3));

      const invRes = await axios.get(INVENTORY_API, authHeader());
      setInventory(invRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create bill.');
    }
  };

  return (
    <div style={{ padding: '30px 36px', maxWidth: '640px' }}>
      <div style={{ marginBottom: '22px' }}>
        <h2 style={{ fontSize: '26px', color: 'var(--teal-dark)' }}>New Bill</h2>
        <div style={{ color: 'var(--ink-soft)', fontSize: '13.5px' }}>Search for a costume by name, tap it to add, then generate the invoice</div>
      </div>

      {error && <p style={{ color: 'var(--overdue)', fontSize: '13px' }}>{error}</p>}

      {lastBill && (
        <div style={{ background: 'var(--success-soft)', border: '1px solid var(--success)', borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: '18px' }}>
          <strong style={{ color: 'var(--success)' }}>Bill created!</strong> Invoice #{lastBill.invoice_no}, Total: <span className="mono">₹{lastBill.total}</span>
          <br />
          <button onClick={() => generateInvoicePDF(lastBill)} style={{ marginTop: '10px', padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'var(--teal)', color: 'white', fontWeight: 600, fontSize: '13px' }}>
            Download Invoice PDF
          </button>
        </div>
      )}

      <div style={{ ...panelStyle, position: 'relative' }}>
        <label style={labelStyle}>Search by name or category</label>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Start typing... e.g. Lehenga, Red, Sherwani"
          autoComplete="off"
          style={inputStyle}
        />
        {suggestions.length > 0 && (
          <div style={{
            position: 'absolute', left: '22px', right: '22px', top: '78px',
            background: 'white', border: '1px solid var(--line)', borderRadius: '8px',
            maxHeight: '280px', overflowY: 'auto', boxShadow: 'var(--shadow)', zIndex: 30,
          }}>
            {suggestions.map(i => (
              <div
                key={i.id}
                onClick={() => addToCart(i.id)}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--line)' }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>
                    {i.name}{cart[i.id] ? <span className="mono" style={{ color: 'var(--teal)', fontWeight: 700 }}> (in cart: {cart[i.id]})</span> : ''}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--ink-soft)' }}>
                    {i.category}{i.size ? ` · ${i.size}` : ''}
                    {i.stock <= 2 && <span style={{ color: 'var(--overdue)', fontWeight: 600, marginLeft: '6px' }}>{i.stock} left</span>}
                  </div>
                </div>
                <div className="mono" style={{ fontWeight: 600, color: 'var(--teal-dark)', fontSize: '13.5px' }}>₹{i.rate}/day</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={panelStyle}>
        <h3 style={{ fontSize: '15px', color: 'var(--teal-dark)', marginBottom: '14px' }}>Customer &amp; dates</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div><label style={labelStyle}>Customer name</label><input value={customerName} onChange={e => setCustomerName(e.target.value)} style={inputStyle} /></div>
          <div><label style={labelStyle}>Phone (for WhatsApp reminder)</label><input value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} /></div>
          <div><label style={labelStyle}>Rented on</label><input type="date" value={outDate} onChange={e => setOutDate(e.target.value)} style={inputStyle} /></div>
          <div><label style={labelStyle}>Return by</label><input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} style={inputStyle} /></div>
        </div>
      </div>

      <div style={panelStyle}>
        <h3 style={{ fontSize: '15px', color: 'var(--teal-dark)', marginBottom: '14px' }}>
          Cart {cartItems.length > 0 ? `(${days} day${days !== 1 ? 's' : ''} rental)` : ''}
        </h3>
        {cartItems.length === 0 ? (
          <p style={{ color: 'var(--ink-soft)', textAlign: 'center', padding: '20px 0' }}>Tap a costume above to add it to this bill.</p>
        ) : (
          <>
            {cartItems.map(i => (
              <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px dashed var(--line)', fontSize: '14px' }}>
                <div>{i.name} <span className="mono" style={{ color: 'var(--ink-soft)' }}>× {i.qty}</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => changeQty(i.id, -1)} style={{ width: '24px', height: '24px', borderRadius: '50%', border: '1px solid var(--line)', background: 'white', fontWeight: 700 }}>−</button>
                  <span className="mono">₹{i.rate * i.qty * days}</span>
                  <button onClick={() => changeQty(i.id, 1)} style={{ width: '24px', height: '24px', borderRadius: '50%', border: '1px solid var(--line)', background: 'white', fontWeight: 700 }}>+</button>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', marginTop: '8px', borderTop: '1px dashed var(--line)', fontSize: '15px', fontWeight: 700 }}>
              <span>Total ({days} day{days !== 1 ? 's' : ''})</span><span className="mono">₹{total}</span>
            </div>
          </>
        )}
        <div style={{ marginTop: '16px', textAlign: 'right' }}>
          <button
            onClick={generateInvoice}
            disabled={cartItems.length === 0}
            style={{
              padding: '10px 18px', borderRadius: '8px', border: 'none',
              background: cartItems.length === 0 ? 'var(--teal)' : 'var(--teal)',
              color: 'white', fontWeight: 600, fontSize: '14px',
              opacity: cartItems.length === 0 ? 0.45 : 1,
              cursor: cartItems.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Generate Invoice
          </button>
        </div>
      </div>
    </div>
  );
}

export default Billing;