const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const profileRoutes = require('./routes/profileRoutes');
const adminRoutes = require('./routes/adminRoutes');
const Admin = require('./models/Admin');

const app = express();

// Connect to MongoDB
connectDB().then(() => {
  // Seed admin account on successful database connection
  seedAdmin();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploads static folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);

// Simple root endpoint
app.get('/', (req, res) => {
  res.send('College Complaint Portal API is running...');
});

// Seed admin account if not exists
async function seedAdmin() {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      // Password hashing is handled by the Admin model pre-save hook
      await Admin.create({
        name: 'System Admin',
        email: 'admin@college.com',
        password: 'admin123'
      });
      console.log('------------------------------------------------------------');
      console.log('Default Admin Account Seeded successfully!');
      console.log('Email: admin@college.com');
      console.log('Password: admin123');
      console.log('------------------------------------------------------------');
    } else {
      console.log('Admin account already exists, skipping seeding.');
    }
  } catch (error) {
    console.error('Error seeding admin account:', error.message);
  }
}

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
