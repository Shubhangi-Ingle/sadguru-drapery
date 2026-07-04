import { useState, useEffect } from 'react';
import axios from 'axios';

const API = `${import.meta.env.VITE_API_URL}/api/inventory`;

function authHeader() {
  return { headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` } };
}

const panelStyle = {
  background: 'var(--panel)',
  borderRadius: 'var(--radius)',
  boxShadow: 'var(--shadow)',
  padding: '22px',
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid var(--line)',
  borderRadius: '8px',
  fontSize: '14px',
  marginBottom: '10px',
  background: '#FBFBF9',
};

function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [size, setSize] = useState('');
  const [rate, setRate] = useState('');
  const [stock, setStock] = useState('');
  const [editingId, setEditingId] = useState(null);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API, authHeader());
      setItems(res.data);
    } catch (err) {
      setError('Could not load inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadItems(); }, []);

  const resetForm = () => {
    setName(''); setCategory(''); setSize(''); setRate(''); setStock('');
    setEditingId(null);
  };

  const handleSubmit = async () => {
    setError('');
    if (!name || rate === '' || stock === '') {
      setError('Name, rate, and stock are required.');
      return;
    }
    const payload = { name, category, size, rate: Number(rate), stock: Number(stock) };
    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, payload, authHeader());
      } else {
        await axios.post(API, payload, authHeader());
      }
      resetForm();
      loadItems();
    } catch (err) {
      setError('Failed to save costume.');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category || '');
    setSize(item.size || '');
    setRate(item.rate);
    setStock(item.stock);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/${id}`, authHeader());
      loadItems();
    } catch (err) {
      setError('Failed to delete costume.');
    }
  };

  const filtered = search.trim()
    ? items.filter(i =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      (i.category || '').toLowerCase().includes(search.toLowerCase())
    )
    : items;

  return (
    <div style={{ padding: '30px 36px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '22px' }}>
        <div>
          <h2 style={{ fontSize: '26px', color: 'var(--teal-dark)' }}>Inventory</h2>
          <div style={{ color: 'var(--ink-soft)', fontSize: '13.5px' }}>Every costume available to rent out</div>
        </div>
      </div>

      <div style={{ ...panelStyle, marginBottom: '18px', maxWidth: '440px' }}>
        <h3 style={{ fontSize: '15px', color: 'var(--teal-dark)', marginBottom: '14px' }}>
          {editingId ? 'Edit costume' : 'Add costume'}
        </h3>
        {error && <p style={{ color: 'var(--overdue)', fontSize: '13px' }}>{error}</p>}
        <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
        <input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} style={inputStyle} />
        <input placeholder="Size" value={size} onChange={e => setSize(e.target.value)} style={inputStyle} />
        <input placeholder="Rate per day" type="number" value={rate} onChange={e => setRate(e.target.value)} style={inputStyle} />
        <input placeholder="Stock quantity" type="number" value={stock} onChange={e => setStock(e.target.value)} style={inputStyle} />
        <button onClick={handleSubmit} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', background: 'var(--teal)', color: 'white', fontWeight: 600, fontSize: '14px' }}>
          {editingId ? 'Save changes' : 'Add costume'}
        </button>
        {editingId && (
          <button onClick={resetForm} style={{ marginLeft: '10px', padding: '10px 18px', borderRadius: '8px', border: '1px solid var(--line)', background: 'white', fontWeight: 600, fontSize: '14px' }}>
            Cancel
          </button>
        )}
      </div>

      <div style={panelStyle}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search inventory by name or category..."
          style={{ ...inputStyle, maxWidth: '360px', marginBottom: '16px' }}
        />

        {loading ? (
          <p style={{ color: 'var(--ink-soft)' }}>Loading...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--ink-soft)', textAlign: 'center', padding: '30px 0' }}>
            {items.length === 0 ? 'No costumes added yet.' : 'No costumes match your search.'}
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr>
                  {['Name', 'Category', 'Size', 'Rate/day', 'Stock', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-soft)', padding: '10px 12px', borderBottom: '2px solid var(--line)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)', fontWeight: 600 }}>{item.name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }}>{item.category || '—'}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }}>{item.size || '—'}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }} className="mono">₹{item.rate}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)' }} className="mono">
                      {item.stock}
                      {item.stock <= 2 && (
                        <span style={{ marginLeft: '6px', padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, background: 'var(--overdue-soft)', color: 'var(--overdue)' }}>Low</span>
                      )}
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid var(--line)', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => handleEdit(item)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--line)', background: 'white', fontWeight: 600, fontSize: '12.5px', color: 'var(--teal-dark)', marginRight: '6px' }}>Edit</button>
                      <button onClick={() => handleDelete(item.id)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--overdue)', background: 'white', fontWeight: 600, fontSize: '12.5px', color: 'var(--overdue)' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
          </table>
          </div>
        )}
          </div>
    </div>
      );
}

      export default Inventory;