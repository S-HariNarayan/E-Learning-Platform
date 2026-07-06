const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'Email already registered' });
  const user = await User.create({ name, email, password, role: role || 'student' });
  res.status(201).json({
    _id: user._id, name: user.name, email: user.email, role: user.role,
    avatar: user.avatar, points: user.points, badges: user.badges,
    token: generateToken(user._id),
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ message: 'Invalid credentials' });
  if (user.isBlocked) return res.status(403).json({ message: 'Account blocked' });
  res.json({
    _id: user._id, name: user.name, email: user.email, role: user.role,
    avatar: user.avatar, points: user.points, badges: user.badges,
    token: generateToken(user._id),
  });
};

const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
};

const updateProfile = async (req, res) => {
  const { name, bio, interests } = req.body;
  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (interests) user.interests = interests;
  if (req.file) user.avatar = req.file.path || req.file.filename;
  await user.save();
  res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, bio: user.bio, interests: user.interests });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  if (!(await user.matchPassword(currentPassword)))
    return res.status(400).json({ message: 'Current password incorrect' });
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
};

module.exports = { register, login, getMe, updateProfile, changePassword };
