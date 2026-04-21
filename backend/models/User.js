import db from '../db.js';
import bcrypt from 'bcryptjs';

class User {
  static create({ email, password, name }) {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = { id: Date.now(), email, password: hashedPassword, name };
    db.users.push(user);
    db.save();
    return { id: user.id, email, name };
  }

  static findByEmail(email) {
    return db.users.find(u => u.email === email);
  }

  static findById(id) {
    return db.users.find(u => u.id == id);
  }

  static comparePassword(password, hashedPassword) {
    return bcrypt.compareSync(password, hashedPassword);
  }
}

export default User;