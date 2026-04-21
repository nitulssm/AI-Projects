import Budget from '../models/Budget.js';

export const getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.findByUserId(req.user.id);
    res.json(budgets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createBudget = async (req, res) => {
  try {
    const { category, limit, period, startDate } = req.body;

    if (!category || !limit || !startDate) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const budget = await Budget.create({
      userId: req.user.id,
      category,
      limit: parseFloat(limit),
      period: period || 'monthly',
      startDate
    });

    res.status(201).json(budget);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const budget = await Budget.findByIdAndUser(id, req.user.id);
    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    const updatedBudget = await Budget.update(id, req.user.id, updates);
    res.json(updatedBudget);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findByIdAndUser(id, req.user.id);
    if (!budget) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    await Budget.delete(id, req.user.id);
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};