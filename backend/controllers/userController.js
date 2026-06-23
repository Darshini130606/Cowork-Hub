const User = require("../models/User");

exports.getUsers = async (req, res, next) => {
  try {
    const result = await User.getAll(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.update(req.auth.id, req.body);
    res.json({ message: "Profile updated successfully.", user });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.update(req.params.id, req.body);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "User updated successfully.", user });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const removed = await User.remove(req.params.id);
    if (!removed) return res.status(404).json({ message: "User not found." });
    res.json({ message: "User deleted successfully." });
  } catch (error) {
    next(error);
  }
};
