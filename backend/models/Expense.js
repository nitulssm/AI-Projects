import db from '../db.js';

class Expense {
  static create({ userId, description, amount, category, date, isRecurring = false, receiptUrl = null }) {
    const expense = { id: Date.now(), userId, description, amount, category, date, isRecurring, receiptUrl };
    db.expenses.push(expense);
    db.save();
    return expense;
  }

  static findByUserId(userId) {
    return db.expenses.filter(e => e.userId == userId).sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  static findByIdAndUser(id, userId) {
    return db.expenses.find(e => e.id == id && e.userId == userId);
  }

  static update(id, userId, updates) {
    const expense = this.findByIdAndUser(id, userId);
    if (expense) {
      Object.assign(expense, updates);
      db.save();
    }
    return expense;
  }

  static delete(id, userId) {
    const index = db.expenses.findIndex(e => e.id == id && e.userId == userId);
    if (index > -1) {
      db.expenses.splice(index, 1);
      db.save();
    }
  }

  static getSpendingByCategory(userId, startDate, endDate) {
    const expenses = db.expenses.filter(e => e.userId == userId && e.date >= startDate && e.date <= endDate);
    const grouped = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
    return Object.entries(grouped).map(([category, total]) => ({ category, total }));
  }

  static getMonthlyTrends(userId, months = 12) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - months, 1);
    const expenses = db.expenses.filter(e => e.userId == userId && new Date(e.date) >= start);
    const grouped = expenses.reduce((acc, e) => {
      const month = e.date.slice(0, 7); // YYYY-MM
      acc[month] = (acc[month] || 0) + e.amount;
      return acc;
    }, {});
    return Object.entries(grouped).map(([month, total]) => ({ month, total })).sort((a, b) => a.month.localeCompare(b.month));
  }
}

export default Expense;