import { useEffect, useState } from 'react';
import api from '../services/api';
import Header from '../components/Header';

function formatCurrency(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);
}

const CATEGORIES = ['Alimentação', 'Streaming', 'Transporte', 'Saúde', 'Restaurante', 'Compras Online', 'Outros'];

const CATEGORY_COLORS = {
  Streaming: 'bg-violet-100 text-violet-700',
  Alimentação: 'bg-green-100 text-green-700',
  Transporte: 'bg-blue-100 text-blue-700',
  Saúde: 'bg-red-100 text-red-700',
  Restaurante: 'bg-orange-100 text-orange-700',
  'Compras Online': 'bg-yellow-100 text-yellow-700',
  Outros: 'bg-gray-100 text-gray-600',
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('');

  useEffect(() => {
    const now = new Date();
    api
      .get(`/transactions?month=${now.getMonth() + 1}&year=${now.getFullYear()}`)
      .then((r) => setTransactions(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    if (!confirm('Excluir essa transação?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      alert('Erro ao excluir transação');
    }
  }

  const filtered = filterCat ? transactions.filter((t) => t.category === filterCat) : transactions;
  const total = filtered.reduce((acc, t) => acc + t.amount, 0);

  return (
    <div>
      <Header title="Transações" subtitle="Histórico de gastos do mês atual." />

      {/* Filters and Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterCat('')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filterCat === '' ? 'bg-brand-600 text-white shadow-lg shadow-brand-100' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            }`}
          >
            Todas
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat === filterCat ? '' : cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filterCat === cat ? 'bg-brand-600 text-white shadow-lg shadow-brand-100' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="text-sm font-medium text-gray-400 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
          Total Filtrado: <span className="text-gray-900 font-bold ml-1">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm animate-pulse">Carregando transaçōes...</div>
        ) : filtered.length === 0 ? (
          <div className="p-20 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
            </div>
            <p className="text-gray-500 font-bold text-lg">Nenhuma transação encontrada.</p>
            <p className="text-gray-400 text-sm mt-1">Faça upload de uma fatura para importar seus gastos.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs text-gray-400 font-bold uppercase tracking-wider border-b border-gray-50">
                  <th className="px-8 py-5">Transação</th>
                  <th className="px-8 py-5">Data</th>
                  <th className="px-8 py-5">Valor</th>
                  <th className="px-8 py-5">Categoria</th>
                  <th className="px-8 py-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 font-extrabold text-base flex-shrink-0 shadow-inner">
                          {tx.description.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-gray-800 text-base">{tx.description}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-gray-500 font-medium">{new Date(tx.date).toLocaleDateString('pt-BR')}</td>
                    <td className="px-8 py-5 font-extrabold text-gray-900 text-base">-{formatCurrency(tx.amount)}</td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${CATEGORY_COLORS[tx.category] || CATEGORY_COLORS['Outros']}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {tx.category || 'Outros'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="p-2.5 rounded-xl text-gray-300 hover:text-red-600 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                        title="Excluir"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
