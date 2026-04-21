import express from 'express';
import cors from 'cors';
import auth from './middleware/auth.js';
import { register, login } from './controllers/authController.js';
import { getExpenses, createExpense, updateExpense, deleteExpense, getAnalytics } from './controllers/expenseController.js';
import { getBudgets, createBudget, updateBudget, deleteBudget } from './controllers/budgetController.js';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Auth routes
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

// Protected routes
app.get('/api/expenses', auth, getExpenses);
app.post('/api/expenses', auth, createExpense);
app.put('/api/expenses/:id', auth, updateExpense);
app.delete('/api/expenses/:id', auth, deleteExpense);

app.get('/api/budgets', auth, getBudgets);
app.post('/api/budgets', auth, createBudget);
app.put('/api/budgets/:id', auth, updateBudget);
app.delete('/api/budgets/:id', auth, deleteBudget);

app.get('/api/analytics', auth, getAnalytics);

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
