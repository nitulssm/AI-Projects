import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const checkBudgetAlerts = async (userId, category, amount) => {
  const budgets = await Budget.findByUserId(userId);
  const budget = budgets.find(b => b.category === category);
  if (!budget) return;

  const spent = await Budget.getCurrentSpending(userId, category, budget.period);
  const newTotal = spent + amount;
  const percentage = (newTotal / budget.limit_amount) * 100;

  if (percentage >= 90) {
    // Send email alert
    const user = await import('../models/User.js').then(m => m.default.findById(userId));
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Budget Alert',
      text: `You have spent ${percentage.toFixed(1)}% of your ${category} budget.`
    };
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) console.error(error);
    });
  }
};

export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findByUserId(req.user.id);
    res.json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createExpense = async (req, res) => {
  try {
    const { description, amount, category, date, isRecurring, receiptUrl } = req.body;

    if (!description || !amount || !category || !date) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const expense = await Expense.create({
      userId: req.user.id,
      description,
      amount: parseFloat(amount),
      category,
      date,
      isRecurring: isRecurring || false,
      receiptUrl
    });

    // Check budget alerts
    await checkBudgetAlerts(req.user.id, category, parseFloat(amount));

    res.status(201).json(expense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const expense = await Expense.findByIdAndUser(id, req.user.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const updatedExpense = await Expense.update(id, req.user.id, updates);
    res.json(updatedExpense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findByIdAndUser(id, req.user.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    await Expense.delete(id, req.user.id);
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate || '2026-01-01';
    const end = endDate || '2026-12-31';

    const spendingByCategory = await Expense.getSpendingByCategory(req.user.id, start, end);
    const monthlyTrends = await Expense.getMonthlyTrends(req.user.id);

    res.json({ spendingByCategory, monthlyTrends });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};