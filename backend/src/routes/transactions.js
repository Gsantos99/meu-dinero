const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const { month, year } = req.query;
    let where = {};

    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);
      where.date = { gte: start, lt: end };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
    });
    res.json(transactions);
  } catch (err) {
    console.error('[transactions GET]', err);
    res.status(500).json({ error: 'Erro ao buscar transações.' });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { description, amount, date, isRecurring, category, cardInfo, userId } = req.body;
    const transaction = await prisma.transaction.create({
      data: {
        description,
        amount: parseFloat(amount),
        date: new Date(date),
        isRecurring: isRecurring ?? false,
        category,
        cardInfo,
        userId: userId ? parseInt(userId) : null,
      },
    });
    res.status(201).json(transaction);
  } catch (err) {
    console.error('[transactions POST]', err);
    res.status(500).json({ error: 'Erro ao criar transação.' });
  }
});

// PATCH /api/transactions/:id
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { category, description, amount, date, cardInfo } = req.body;
    
    const updateData = {};
    if (category !== undefined) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (date !== undefined) updateData.date = new Date(date);
    if (cardInfo !== undefined) updateData.cardInfo = cardInfo;

    const transaction = await prisma.transaction.update({
      where: { id: parseInt(id) },
      data: updateData,
    });
    
    res.json(transaction);
  } catch (err) {
    console.error('[transactions PATCH]', err);
    res.status(500).json({ error: 'Erro ao atualizar transação.' });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    await prisma.transaction.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Transação removida.' });
  } catch (err) {
    console.error('[transactions DELETE]', err);
    res.status(500).json({ error: 'Erro ao remover transação.' });
  }
});

module.exports = router;
