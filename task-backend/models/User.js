// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['MANAGER', 'MEMBER'], required: true },
});

//replace the version with logs+error handling 
userSchema.pre('save', async function () {
  // 'this' is the document
  if (!this.isModified('password')) return;  // Skip if password not changed

  console.log('PRE-SAVE HOOK: Password before hash →', this.password);

  try {
    this.password = await bcrypt.hash(this.password, 10);
    console.log('PRE-SAVE: Hashed password →', this.password.substring(0, 20) + '...'); // partial log for safety
  } catch (err) {
    console.error('BCRYPT HASH FAILED:', err.message);
    throw err;  // Let Mongoose catch it → route catch block will handle
  }
});
userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);