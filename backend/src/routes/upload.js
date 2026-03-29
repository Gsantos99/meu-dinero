const express = require('express');
const multer = require('multer');
const { extractTransactionsFromPdf } = require('../services/pdfService');
const prisma = require('../lib/prisma');

const router = express.Router();

// Armazena o arquivo em memória (sem gravar no disco)
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos PDF são aceitos.'), false);
    }
  },
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

// POST /api/upload-invoice
router.post('/', upload.single('invoice'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    const transactions = await extractTransactionsFromPdf(req.file.buffer);

    if (transactions.length === 0) {
      return res.status(200).json({
        message: 'PDF processado, mas nenhuma transação foi identificada. Verifique o formato do arquivo.',
        transactions: [],
      });
    }

    // Salva todas as transações no banco em batch
    const created = await prisma.$transaction(
      transactions.map((tx) =>
        prisma.transaction.create({ data: tx })
      )
    );

    res.status(201).json({
      message: `${created.length} transações importadas com sucesso.`,
      transactions: created,
    });
  } catch (err) {
    console.error('[upload-invoice]', err);
    res.status(500).json({ error: 'Erro ao processar o PDF.' });
  }
});

module.exports = router;
