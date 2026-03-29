const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// GET /api/recurring-expenses
router.get('/', async (req, res) => {
  try {
    const expenses = await prisma.recurringExpense.findMany({
      where: { active: true },
      orderBy: { startDate: 'asc' },
    });
    res.json(expenses);
  } catch (err) {
    console.error('[recurring GET]', err);
    res.status(500).json({ error: 'Erro ao buscar despesas recorrentes.' });
  }
});

// POST /api/recurring-expenses
router.post('/', async (req, res) => {
  try {
    const { description, amount, startDate } = req.body;
    const expense = await prisma.recurringExpense.create({
      data: {
        description,
        amount: parseFloat(amount),
        startDate: new Date(startDate),
        active: true,
      },
    });
    res.status(201).json(expense);
  } catch (err) {
    console.error('[recurring POST]', err);
    res.status(500).json({ error: 'Erro ao criar despesa recorrente.' });
  }
});

// PUT /api/recurring-expenses/:id
router.put('/:id', async (req, res) => {
  try {
    const { description, amount, startDate, active } = req.body;
    const expense = await prisma.recurringExpense.update({
      where: { id: parseInt(req.params.id) },
      data: {
        description,
        amount: amount !== undefined ? parseFloat(amount) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        active,
      },
    });
    res.json(expense);
  } catch (err) {
    console.error('[recurring PUT]', err);
    res.status(500).json({ error: 'Erro ao atualizar despesa recorrente.' });
  }
});

// DELETE /api/recurring-expenses/:id  (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    await prisma.recurringExpense.update({
      where: { id: parseInt(req.params.id) },
      data: { active: false },
    });
    res.json({ message: 'Despesa desativada com sucesso.' });
  } catch (err) {
    console.error('[recurring DELETE]', err);
    res.status(500).json({ error: 'Erro ao desativar despesa recorrente.' });
  }
});

module.exports = router;
