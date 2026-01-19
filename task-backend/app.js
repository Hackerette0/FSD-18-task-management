// app.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const bodyParser = require('body-parser');

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/task'));
app.use('/api/assignments', require('./routes/assignments'));

const PORT = process.env.PORT || 5000;
app.get('/test-db', async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();  
    res.json({ status: 'MongoDB is connected and responsive!' });
  } catch (err) {
    res.status(500).json({ error: 'DB not responding', details: err.message });
  }
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));