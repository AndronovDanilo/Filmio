const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Невірний формат email']
  },
  password: {
    type: String,
    required: true,
    minlength: [8, 'Пароль має бути мінімум 8 символів']
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: [2, 'Ім\'я має бути мінімум 2 символи'],
    maxlength: [50, 'Ім\'я має бути максимум 50 символів']
  },
  photo: {
    data: Buffer,
    contentType: {
      type: String,
      enum: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);