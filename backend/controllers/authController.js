const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Admin = require("../models/Admin");

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });

const userPayload = (user) => ({
  id: user.user_id,
  name: user.name,
  email: user.email,
  role: "user"
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const existing = await User.findByEmail(email);

    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, phone, address });
    const token = signToken(userPayload(user));

    res.status(201).json({ message: "Registration successful.", token, user: userPayload(user) });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email);

    if (!user || user.status !== "Active") {
      return res.status(401).json({ message: "Invalid credentials or inactive account." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signToken(userPayload(user));
    res.json({ message: "Login successful.", token, user: userPayload(user) });
  } catch (error) {
    next(error);
  }
};

exports.adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findByEmail(email);

    if (!admin) {
      return res.status(401).json({ message: "Invalid admin credentials." });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid admin credentials." });
    }

    const payload = {
      id: admin.admin_id,
      name: admin.name,
      email: admin.email,
      role: "admin"
    };
    const token = signToken(payload);

    res.json({ message: "Admin login successful.", token, user: payload });
  } catch (error) {
    next(error);
  }
};
