require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const rateLimit = require('express-rate-limit');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Load environment variables here (TOP LEVEL)
const DB_USER = process.env.DB_USER;
const DB_PASS = process.env.DB_PASS;
const SECRET_KEY = process.env.SECRET_KEY;
const PORT = process.env.PORT || 5000;

// ✅ Dummy user
const users = [
  {
    username: "admin",
    passwordHash: bcrypt.hashSync("admin", 10)
  }
];

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "Too many login attempts. Try later." }
});

app.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }

  const user = users.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.status(200).json({ message: "Login successful" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});