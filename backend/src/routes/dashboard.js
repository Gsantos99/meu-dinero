const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// GET /api/dashboard/summary?month=3&year=2026
router.get('/summary', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month ?? now.getMonth() + 1);
    const year = parseInt(req.query.year ?? now.getFullYear());

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    // Transações do cartão no mês
    const transactions = await prisma.transaction.findMany({
      where: { date: { gte: start, lt: end } },
      orderBy: { date: 'desc' },
    });

    const cardTotal = transactions.reduce((acc, t) => acc + t.amount, 0);

    // Despesas recorrentes ativas cuja startDate <= fim do mês atual
    const recurring = await prisma.recurringExpense.findMany({
      where: {
        active: true,
        startDate: { lte: end },
      },
    });

    const recurringTotal = recurring.reduce((acc, r) => acc + r.amount, 0);
    const totalExpenses = cardTotal + recurringTotal;

    // Agrupamento por categoria para o gráfico de pizza
    const byCategory = transactions.reduce((acc, t) => {
      const cat = t.category ?? 'Outros';
      acc[cat] = (acc[cat] ?? 0) + t.amount;
      return acc;
    }, {});

    res.json({
      month,
      year,
      cardTotal: parseFloat(cardTotal.toFixed(2)),
      recurringTotal: parseFloat(recurringTotal.toFixed(2)),
      totalExpenses: parseFloat(totalExpenses.toFixed(2)),
      recentTransactions: transactions.slice(0, 10),
      recurringExpenses: recurring,
      byCategory,
    });
  } catch (err) {
    console.error('[dashboard summary]', err);
    res.status(500).json({ error: 'Erro ao gerar resumo do dashboard.' });
  }
});

module.exports = router;
