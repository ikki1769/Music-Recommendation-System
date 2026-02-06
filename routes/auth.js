const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const { nextId } = require("../utils/counters");

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const users = req.db.collection("users");

    const exists = await users.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email already used" });

    const passwordHash = await bcrypt.hash(password, 10);

    // first user -> admin
    const count = await users.countDocuments();
    const role = count === 0 ? "admin" : "user";

    const userId = await nextId(req.db, "users");
    if (!Number.isInteger(userId)) {
      return res.status(500).json({ message: "Failed to generate userId" });
    }

    await users.insertOne({
      userId,
      username,
      email,
      passwordHash,
      role,
      createdAt: new Date()
    });

    return res.status(201).json({ userId, role });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Register failed" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Missing fields" });

    const users = req.db.collection("users");
    const user = await users.findOne({ email });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { userId: user.userId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: { userId: user.userId, username: user.username, role: user.role }
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Login failed" });
  }
});

module.exports = router;
