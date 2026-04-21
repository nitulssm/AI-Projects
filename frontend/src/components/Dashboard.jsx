import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [analytics, setAnalytics] = useState({ spendingByCategory: [], monthlyTrends: [] });
  const [form, setForm] = useState({ description: '', amount: '', category: '' });
  const [budgetForm, setBudgetForm] = useState({ category: '', limit: '', period: 'monthly' });
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = useMemo(() => {
    return user.name
      .split(' ')
      .map((item) => item[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [user.name]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [expensesRes, budgetsRes, analyticsRes] = await Promise.all([
        axios.get('/api/expenses'),
        axios.get('/api/budgets'),
        axios.get('/api/analytics')
      ]);
      setExpenses(expensesRes.data);
      setBudgets(budgetsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    try {
      const newExpense = {
        description: form.description,
        amount: parseFloat(form.amount),
        category: form.category,
        date: new Date().toISOString().slice(0, 10)
      };
      await axios.post('/api/expenses', newExpense);
      setForm({ description: '', amount: '', category: '' });
      fetchData();
    } catch (error) {
      alert('Failed to add expense');
    }
  };

  const handleBudgetSubmit = async (e) => {
    e.preventDefault();
    try {
      const newBudget = {
        category: budgetForm.category,
        limit: parseFloat(budgetForm.limit),
        period: budgetForm.period,
        startDate: new Date().toISOString().slice(0, 10)
      };
      await axios.post('/api/budgets', newBudget);
      setBudgetForm({ category: '', limit: '', period: 'monthly' });
      fetchData();
    } catch (error) {
      alert('Failed to add budget');
    }
  };

  const handleProfileClick = () => {
    setMenuOpen(false);
    navigate('/profile');
  };

  const handleLogoutClick = () => {
    setMenuOpen(false);
    logout();
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="dashboard-shell">
      <div className="dashboard-topbar">
        <div className="user-panel">
          <button className="avatar-button" onClick={() => setMenuOpen((prev) => !prev)}>
            {initials}
          </button>
          {menuOpen && (
            <div className="profile-menu">
              <button type="button" onClick={handleProfileClick}>
                View profile
              </button>
              <button type="button" onClick={handleLogoutClick}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="dashboard-header-card">
        <div className="dashboard-title">
          <p className="eyebrow">Expense & Budget</p>
          <h1>Expense & Budget Tracker</h1>
          <p>Welcome back, {user.name}! Manage your spending and budgets with ease.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <h2>Add Expense</h2>
          <form onSubmit={handleExpenseSubmit}>
            <input
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
            <input
              name="amount"
              type="number"
              step="0.01"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <input
              name="category"
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
            <button type="submit">Add Expense</button>
          </form>
        </section>

        <section className="card">
          <h2>Add Budget</h2>
          <form onSubmit={handleBudgetSubmit}>
            <input
              name="category"
              placeholder="Category"
              value={budgetForm.category}
              onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}
              required
            />
            <input
              name="limit"
              type="number"
              step="0.01"
              placeholder="Limit"
              value={budgetForm.limit}
              onChange={(e) => setBudgetForm({ ...budgetForm, limit: e.target.value })}
              required
            />
            <select
              name="period"
              value={budgetForm.period}
              onChange={(e) => setBudgetForm({ ...budgetForm, period: e.target.value })}
            >
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
            </select>
            <button type="submit">Add Budget</button>
          </form>
        </section>
      </div>

      <div className="dashboard-grid dashboard-grid--cards">
        <section className="card">
          <h2>Recent Expenses</h2>
          <ul>
            {expenses.slice(0, 10).map((expense) => (
              <li key={expense.id}>
                <span>{expense.description}</span>
                <span>${expense.amount}</span>
                <span>{expense.category}</span>
                <span>{expense.date}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Budgets</h2>
          <ul>
            {budgets.map((budget) => (
              <li key={budget.id}>
                <span>{budget.category}</span>
                <span>${budget.limit_amount}</span>
                <span>{budget.period}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card card-full-width">
        <h2>Analytics</h2>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ width: '50%' }}>
            <h3>Spending by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.spendingByCategory}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  label
                >
                  {analytics.spendingByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ width: '50%' }}>
            <h3>Monthly Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;