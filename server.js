const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();
const authRoutes = require('./routes/authRoutes');
// Initialize the app
const app = express();
connectDB(); 

// Middleware
app.use(cors()); 
app.use(express.json()); 

// Make the 'uploads' folder publicly accessible to the frontend
app.use('/uploads', express.static('uploads')); 

// Import and use our routes
const photoRoutes = require('./routes/photoRoutes');
const contactRoutes = require('./routes/contactRoutes'); // 👈 ADD THIS LINE

app.use('/api/photos', photoRoutes);
app.use('/api/contact', contactRoutes); // 👈 ADD THIS LINE
app.use('/api/auth', authRoutes);
// A simple test route
app.get('/', (req, res) => {
  res.send('Pictura API is running securely.');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server ignited and listening on port ${PORT}`);
});