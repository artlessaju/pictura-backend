const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User'); 

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('🟢 Connected to MongoDB for Seeding...');
    
    const adminExists = await User.findOne({ email: 'admin@pictura.com' });
    if (adminExists) {
      console.log('⚠️ Admin already exists in the database. Aborting.');
      process.exit();
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const adminUser = new User({
      email: 'admin@pictura.com',
      password: hashedPassword,
      role: 'admin'
    });

    await adminUser.save();
    console.log('✅ Master Admin successfully created! You can now log in.');
    process.exit();
  })
  .catch((err) => {
    console.error('❌ Error seeding database:', err);
    process.exit(1);
  });