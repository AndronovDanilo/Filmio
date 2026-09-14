const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  uploadPhoto,
  getPhoto,
  refreshToken,
  logout
} = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/registration', register);
router.post('/login', login);
router.post('/refresh-token', refreshToken);
router.post('/logout', authMiddleware, logout);
router.get('/profile', authMiddleware, getProfile);
router.post('/upload-photo', authMiddleware, uploadPhoto);
router.get('/photo', authMiddleware, getPhoto);

module.exports = router;