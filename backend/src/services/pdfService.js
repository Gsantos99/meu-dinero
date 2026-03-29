const pdfParse = require('pdf-parse');

/**
 * Extrai transações de um buffer de PDF de fatura de cartão.
 * Tenta identificar linhas com data, descrição e valor no formato
 * comum de faturas brasileiras.
 *
 * Padrões suportados (exemplos):
 *   "01/03 SUPERMERCADO XYZ          150,90"
 *   "15/03 NETFLIX.COM               -45,90"
 */
async function extractTransactionsFromPdf(buffer) {
  const data = await pdfParse(buffer);
  const text = data.text;
  const lines = text.split('\n');

  const transactions = [];

  // Regex: captura data (dd/mm), descrição e valor (pode ser negativo, formato BR)
  const transactionRegex =
    /(\d{2}\/\d{2})\s+(.+?)\s+([-]?\d{1,3}(?:\.\d{3})*(?:,\d{2}))/;

  const currentYear = new Date().getFullYear();

  for (const line of lines) {
    const match = line.match(transactionRegex);
    if (match) {
      const [, datePart, description, amountStr] = match;

      // Converte "150,90" → 150.90, "-45,90" → -45.90
      const amount = parseFloat(
        amountStr.replace(/\./g, '').replace(',', '.')
      );

      // Monta data completa (assume ano atual)
      const [day, month] = datePart.split('/');
      const date = new Date(`${currentYear}-${month}-${day}`);

      if (!isNaN(date) && !isNaN(amount)) {
        transactions.push({
          description: description.trim(),
          amount: Math.abs(amount),
          date,
          isRecurring: false,
          category: detectCategory(description),
        });
      }
    }
  }

  return transactions;
}

/**
 * Categorização simples por palavras-chave na descrição.
 */
function detectCategory(description) {
  const desc = description.toLowerCase();
  if (/supermerc|atacad|hortifrut|padaria|mercado/.test(desc)) return 'Alimentação';
  if (/netflix|spotify|prime|disney|deezer|hbo/.test(desc)) return 'Streaming';
  if (/posto|combustiv|gasolina|shell|ipiranga/.test(desc)) return 'Transporte';
  if (/farmacia|drogaria|remedio/.test(desc)) return 'Saúde';
  if (/restaurante|lanche|burger|pizza|ifood/.test(desc)) return 'Restaurante';
  if (/amazon|magalu|shopee|mercadolivre/.test(desc)) return 'Compras Online';
  return 'Outros';
}

module.exports = { extractTransactionsFromPdf };
