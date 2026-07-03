import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000/api/inventory';

function authHeader() {
  return { headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` } };
}

function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // form state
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

  useEffect(() => {
    loadItems();
  }, []);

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

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif' }}>
      <h1>Inventory</h1>

      <div style={{ border: '1px solid #ccc', padding: '16px', marginBottom: '20px', maxWidth: '500px' }}>
        <h3>{editingId ? 'Edit costume' : 'Add costume'}</h3>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} style={{ display: 'block', marginBottom: '8px', width: '100%', padding: '6px' }} />
        <input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} style={{ display: 'block', marginBottom: '8px', width: '100%', padding: '6px' }} />
        <input placeholder="Size" value={size} onChange={e => setSize(e.target.value)} style={{ display: 'block', marginBottom: '8px', width: '100%', padding: '6px' }} />
        <input placeholder="Rate per day" type="number" value={rate} onChange={e => setRate(e.target.value)} style={{ display: 'block', marginBottom: '8px', width: '100%', padding: '6px' }} />
        <input placeholder="Stock quantity" type="number" value={stock} onChange={e => setStock(e.target.value)} style={{ display: 'block', marginBottom: '8px', width: '100%', padding: '6px' }} />
        <button onClick={handleSubmit}>{editingId ? 'Save changes' : 'Add costume'}</button>
        {editingId && <button onClick={resetForm} style={{ marginLeft: '8px' }}>Cancel</button>}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No costumes added yet.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>Name</th><th>Category</th><th>Size</th><th>Rate</th><th>Stock</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{item.size}</td>
                <td>₹{item.rate}</td>
                <td>{item.stock}</td>
                <td>
                  <button onClick={() => handleEdit(item)}>Edit</button>
                  <button onClick={() => handleDelete(item.id)} style={{ marginLeft: '6px' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Inventory;