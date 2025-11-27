const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json()); 

mongoose.connect('mongodb://localhost:27017/itemlist', {})
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));


//schema
  const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, default: 0 }
});
const Item = mongoose.model('Item', itemSchema);


// GET all items
app.get('/items', async (req, res) => {
  try {
    const items = await Item.find();
    return res.json(items);
  } catch (err) {
    console.error('Error fetching items:', err);
    return res.status(500).json({ message: err.message });
  }
});

// POST create item
app.post('/items', async (req, res) => {
  try {
    const { name, quantity } = req.body;
    // basic validation
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const newItem = new Item({
      name,
      quantity: Number(quantity) || 0
    });

    const saved = await newItem.save();
    return res.status(201).json(saved);
  } catch (err) {
    console.error('Error saving item:', err);
    return res.status(400).json({ message: err.message });
  }
});

// PUT update item
app.put('/items/:id', async (req, res) => {
  try {
    const { name, quantity } = req.body;
    const updated = await Item.findByIdAndUpdate(
      req.params.id,
      { name, quantity: Number(quantity) || 0 },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Item not found' });
    return res.json(updated);
  } catch (err) {
    console.error('Error updating item:', err);
    return res.status(400).json({ message: err.message });
  }
});

// DELETE item
app.delete('/items/:id', async (req, res) => {
  try {
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Item not found' });
    return res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    console.error('Error deleting item:', err);
    return res.status(400).json({ message: err.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
