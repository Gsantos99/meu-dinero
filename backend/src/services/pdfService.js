const pdfParse = require('pdf-parse');

/**
 * Mapeamento de meses abreviados em português para números (0-11).
 */
const MONTH_MAP = {
  JAN: 0, FEV: 1, MAR: 2, ABR: 3, MAI: 4, JUN: 5,
  JUL: 6, AGO: 7, SET: 8, OUT: 9, NOV: 10, DEZ: 11
};

/**
 * Extrai transações de um buffer de PDF de fatura de cartão.
 * Adaptado para Banco do Brasil, Nubank e Itaú.
 */
async function extractTransactionsFromPdf(buffer) {
  const data = await pdfParse(buffer);
  const text = data.text;
  
  console.log(`[pdfService] Texto extraído (primeiros 500 chars):\n${text.substring(0, 500)}`);

  const lines = text.split('\n');
  const transactions = [];
  const currentYear = new Date().getFullYear();

  // Padrões para identificar datas isoladas (comum em quebras de linha do pdf-parse)
  const soloDateStd = /^(\d{2}\/\d{2})$/;
  const soloDateNu = /^(\d{2})\s+(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)$/i;

  // Padrões para linhas completas ou linhas de valores
  const standardRegex = /(\d{2}\/\d{2})\s+(.+?)\s*(?:[A-Z]{2}\s+)?(?:R\$\s*)?([-]?\d{1,3}(?:\.\d{3})*(?:,\d{2})[-]?)/i;
  const nubankRegex = /(\d{2})\s+(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)\s+(.+?)\s*R\$\s*([-]?\d{1,3}(?:\.\d{3})*(?:,\d{2}))/i;
  const amountOnlyRegex = /R\$\s*([-]?\d{1,3}(?:\.\d{3})*(?:,\d{2})[-]?)$/i;
  const cardInfoRegex = /([•*]{4}\s*\d{4})/;

  let pendingDate = null;
  let lastCardInfo = null;
  let isCollecting = false;

  console.log(`[pdfService] Analisando ${lines.length} linhas com marcadores regionais...`);

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    // Marcadores de Início
    if (line.includes('TRANSAÇÕES') || 
        line.includes('Data Descrição País Valor') || 
        line.includes('DATA PRODUTOS/SERVIÇOS VALOR EM R$')) {
      isCollecting = true;
      continue;
    }

    // Marcadores de Fim (Interrompe a coleta)
    if (line.includes('Pagamentos e Financiamentos') || 
        line.includes('Total parcelado para próxima fatura') || 
        line.includes('Próxima fatura')) {
      isCollecting = false;
      continue;
    }

    if (!isCollecting) continue;

    // Detectar info do cartão (•••• 9031) para compor as transações seguintes
    const cardMatch = line.match(cardInfoRegex);
    if (cardMatch) {
      lastCardInfo = cardMatch[1];
    }

    // 1. Tentar identificar data isolada
    let dMatch = line.match(soloDateStd);
    if (dMatch) {
      const [day, month] = dMatch[1].split('/').map(Number);
      pendingDate = new Date(currentYear, month - 1, day);
      continue;
    }
    dMatch = line.match(soloDateNu);
    if (dMatch) {
      const day = parseInt(dMatch[1]);
      const month = MONTH_MAP[dMatch[2].toUpperCase()];
      pendingDate = new Date(currentYear, month, day);
      continue;
    }

    // 2. Tentar linha completa (Standard)
    let match = line.match(standardRegex);
    if (match) {
      const [, datePart, description, amountStr] = match;
      if (isMetadata(description)) continue;
      let amount = parseValue(amountStr);
      const [day, month] = datePart.split('/').map(Number);
      const date = new Date(currentYear, month - 1, day);
      addTransaction(transactions, cleanDescription(description), amount, date, lastCardInfo);
      pendingDate = null;
      continue;
    }

    // 3. Tentar linha completa (Nubank)
    match = line.match(nubankRegex);
    if (match) {
      const [, day, monthStr, description, amountStr] = match;
      if (isMetadata(description)) continue;
      let amount = parseValue(amountStr);
      const month = MONTH_MAP[monthStr.toUpperCase()];
      const date = new Date(currentYear, month, parseInt(day));
      addTransaction(transactions, cleanDescription(description), amount, date, lastCardInfo);
      pendingDate = null;
      continue;
    }

    // 4. Se tivermos uma data pendente, tentar achar apenas o valor nesta linha
    if (pendingDate) {
      const aMatch = line.match(amountOnlyRegex);
      if (aMatch) {
        const amountStr = aMatch[1];
        const description = line.replace(aMatch[0], '').trim();
        addTransaction(transactions, cleanDescription(description), parseValue(amountStr), pendingDate, lastCardInfo);
        pendingDate = null;
      }
    }
  }

  // Fallback Global (Usa os mesmos padrões mas sem quebra de linha)
  if (transactions.length === 0) {
    console.log("[pdfService] Fallback Global...");
    const globalStd = new RegExp(standardRegex.source, 'gi');
    let m;
    while ((m = globalStd.exec(text)) !== null) {
      const [, datePart, description, amountStr] = m;
      if (isMetadata(description)) continue;
      const [day, month] = datePart.split('/').map(Number);
      addTransaction(transactions, cleanDescription(description), parseValue(amountStr), new Date(currentYear, month - 1, day));
    }
    const globalNu = new RegExp(nubankRegex.source, 'gi');
    while ((m = globalNu.exec(text)) !== null) {
      const [, day, monthStr, description, amountStr] = m;
      if (isMetadata(description)) continue;
      const month = MONTH_MAP[monthStr.toUpperCase()];
      addTransaction(transactions, cleanDescription(description), parseValue(amountStr), new Date(currentYear, month, parseInt(day)));
    }
  }

  console.log(`[pdfService] Finalizado: ${transactions.length} transações.`);
  return transactions;
}

function cleanDescription(desc) {
  // Remove padrões tipo "•••• 9031" ou "Card 1234"
  return desc.replace(/[•*]{4}\s*\d{4}/g, '').replace(/R\$/g, '').trim();
}

function isMetadata(desc) {
  return /subtotal|total|pagamento efetuado|saldo anterior|página|extrato/i.test(desc);
}

function parseValue(val) {
  if (!val) return 0;
  let clean = val.replace(/R\$/g, '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  let isNegative = clean.includes('-');
  let num = parseFloat(clean.replace(/-/g, ''));
  return isNegative ? -num : num;
}

function extractNubankDescription(line) {
  // Tenta pegar o que está entre o cartão e o valor (R$)
  const match = line.match(/\d{4}\s+(.+?)\s+R\$/);
  return match ? match[1].trim() : line;
}

function addTransaction(list, description, amount, date, cardInfo = null) {
  // Ignorar créditos/pagamentos se o valor for negativo (ou ajuste conforme necessidade)
  // No controle de gastos, geralmente queremos apenas as despesas (valores positivos na fatura)
  if (amount <= 0) return; 

  if (!isNaN(date.getTime()) && !isNaN(amount)) {
    list.push({
      description: description.trim(),
      amount: amount,
      date,
      isRecurring: false,
      category: detectCategory(description),
      cardInfo: cardInfo, // Novo campo
    });
  }
}

/**
 * Categorização simples por palavras-chave.
 */
function detectCategory(description) {
  const desc = description.toLowerCase();
  if (/supermerc|atacad|hortifrut|padaria|mercado|carrefour|extra|pao de acucar|assai/.test(desc)) return 'Alimentação';
  if (/netflix|spotify|prime|disney|deezer|hbo/.test(desc)) return 'Streaming';
  if (/posto|combustiv|gasolina|shell|ipiranga|uber|99app/.test(desc)) return 'Transporte';
  if (/farmacia|drogaria|remedio|drogasil|paguemenos/.test(desc)) return 'Saúde';
  if (/restaurante|lanche|burger|pizza|ifood|mcdonald|bk/.test(desc)) return 'Restaurante';
  if (/amazon|magalu|shopee|mercadolivre|apple/.test(desc)) return 'Compras Online';
  return 'Outros';
}

module.exports = { extractTransactionsFromPdf };
