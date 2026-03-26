const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// --- LOGIN ROUTE (POST /api/auth/login) ---
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Check if the user exists in the database
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // 2. Check if the password matches the encrypted hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // 3. The password is correct! Let's build the VIP Badge (JWT)
    // We pack the user's ID and Role into the token, and sign it with our secret key
    const token = jwt.sign(
      { userId: user._id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '24h' } // The badge expires in 24 hours
    );

    // 4. Send the badge back to the React frontend
    res.status(200).json({ 
      message: 'Login successful!', 
      token: token,
      role: user.role 
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// Add this right ABOVE your router.post('/login', ...) code in authRoutes.js

// --- REGISTER ROUTE (POST /api/auth/register) ---
router.post('/register', async (req, res) => {
  const { email, password } = req.body;

  // 1. Mandatory Fields Check
  if (!email || !password) {
    return res.status(400).json({ message: 'All fields are mandatory.' });
  }

  // 2. Strict Email Format Check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  // 3. Strict Password Check (8+ chars, at least 1 letter, 1 number, 1 symbol)
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ 
      message: 'Password must be at least 8 characters long and include a mix of letters, numbers, and symbols.' 
    });
  }

  try {
    // 4. Check if the user already exists
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    // 5. Encrypt the password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 6. Create the new Photographer
    const newUser = new User({
      email: email,
      password: hashedPassword,
      role: 'photographer' // Automatically assigns the artist role!
    });

    await newUser.save();
    res.status(201).json({ message: 'Registration successful! You can now log in.' });

  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});



module.exports = router;