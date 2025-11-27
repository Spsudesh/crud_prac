// frontend/src/App.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', quantity: '' });
  const [editingId, setEditingId] = useState(null);

  // Load items
  const loadItems = async () => {
    try {
      const res = await axios.get('http://localhost:5000/items');
      setItems(res.data);
    } catch (err) {
      console.error('Failed to load items:', err);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  // Submit (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { name: form.name, quantity: Number(form.quantity) || 0 };

      if (editingId) {
        await axios.put(`http://localhost:5000/items/${editingId}`, payload);
        setEditingId(null);
        alert('Item updated successfully');
      } else {
        await axios.post('http://localhost:5000/items', payload);
        alert('Item added successfully');
      }

      setForm({ name: '', quantity: '' });
      await loadItems();
    } catch (err) {
      console.error('Save error:', err);
      const message = err.response?.data?.message || err.message;
      alert('Error: ' + message);
    }
  };

  // Start editing
  const handleEdit = (item) => {
    setForm({ name: item.name, quantity: String(item.quantity) });
    setEditingId(item._id);
    window.scrollTo(0, 0);
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await axios.delete(`http://localhost:5000/items/${id}`);
      alert('Item deleted');
      await loadItems();
    } catch (err) {
      console.error('Delete error:', err);
      const message = err.response?.data?.message || err.message;
      alert('Error: ' + message);
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h1>Item Form</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          style={{ padding: 6, marginRight: 8 }}
        />
        <input
          type="number"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          required
          style={{ padding: 6, width: 100, marginRight: 8 }}
        />
        <button type="submit" style={{ padding: '6px 12px' }}>
          {editingId ? 'Update Item' : 'Add Item'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm({ name: '', quantity: '' });
            }}
            style={{ marginLeft: 10, padding: '6px 12px', background: '#ccc' }}
          >
            Cancel
          </button>
        )}
      </form>

      <h2>Item list</h2>
      <table border={1} style={{ width: '90%', margin: 'auto', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ padding: 8 }}>ID</th>
            <th style={{ padding: 8 }}>Name</th>
            <th style={{ padding: 8 }}>Quantity</th>
            <th style={{ padding: 8 }}>Edit</th>
            <th style={{ padding: 8 }}>Delete</th>
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? (
            items.map((it) => (
              <tr key={it._id}>
                <td style={{ padding: 8, wordBreak: 'break-all' }}>{it._id}</td>
                <td style={{ padding: 8 }}>{it.name}</td>
                <td style={{ padding: 8, textAlign: 'center' }}>{it.quantity}</td>
                <td style={{ padding: 8, textAlign: 'center' }}>
                  <button onClick={() => handleEdit(it)} style={{ padding: '6px 10px' }}>
                    Edit
                  </button>
                </td>
                <td style={{ padding: 8, textAlign: 'center' }}>
                  <button onClick={() => handleDelete(it._id)} style={{ padding: '6px 10px' }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ padding: 12, textAlign: 'center' }}>
                No items found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
