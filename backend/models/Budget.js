import db from '../db.js';

class Budget {
  static create({ userId, category, limit, period = 'monthly', startDate }) {
    const budget = { id: Date.now(), userId, category, limit_amount: limit, period, start_date: startDate };
    db.budgets.push(budget);
    db.save();
    return budget;
  }

  static findByUserId(userId) {
    return db.budgets.filter(b => b.userId == userId);
  }

  static findByIdAndUser(id, userId) {
    return db.budgets.find(b => b.id == id && b.userId == userId);
  }

  static update(id, userId, updates) {
    const budget = this.findByIdAndUser(id, userId);
    if (budget) {
      Object.assign(budget, updates);
      db.save();
    }
    return budget;
  }

  static delete(id, userId) {
    const index = db.budgets.findIndex(b => b.id == id && b.userId == userId);
    if (index > -1) {
      db.budgets.splice(index, 1);
      db.save();
    }
  }

  static getCurrentSpending(userId, category, period = 'monthly') {
    const now = new Date();
    let start;
    if (period === 'monthly') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'weekly') {
      const day = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - day);
    } else {
      start = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    }
    const expenses = db.expenses.filter(e => e.userId == userId && e.category === category && new Date(e.date) >= start);
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }
}

export default Budget;