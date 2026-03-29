import { useEffect, useState } from 'react';
import api from '../services/api';
import Header from '../components/Header';

function formatCurrency(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);
}

const EMPTY_FORM = { description: '', amount: '', startDate: '' };

export default function RecurringExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  async function fetchExpenses() {
    try {
      const res = await api.get('/recurring-expenses');
      setExpenses(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchExpenses(); }, []);

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setShowModal(true);
  }

  function openEdit(expense) {
    setForm({
      description: expense.description,
      amount: expense.amount,
      startDate: expense.startDate?.slice(0, 10) ?? '',
    });
    setEditId(expense.id);
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/recurring-expenses/${editId}`, form);
      } else {
        await api.post('/recurring-expenses', form);
      }
      setShowModal(false);
      fetchExpenses();
    } catch (err) {
      alert('Erro ao salvar: ' + (err.response?.data?.error || err.message));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Desativar essa despesa recorrente?')) return;
    try {
      await api.delete(`/recurring-expenses/${id}`);
      fetchExpenses();
    } catch (err) {
      alert('Erro ao desativar: ' + (err.response?.data?.error || err.message));
    }
  }

  const totalMonthly = expenses.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div>
      <Header title="Despesas Recorrentes" subtitle="Gerencie seus gastos fixos mensais." />

      {/* Summary Card */}
      <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 mb-10 flex items-center justify-between shadow-xl shadow-brand-100 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-40 h-40 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
        </div>
        <div className="relative z-10">
          <p className="text-brand-100 text-sm font-bold uppercase tracking-widest mb-2">Total Mensal Recorrente</p>
          <p className="text-4xl font-extrabold text-white tracking-tight">{formatCurrency(totalMonthly)}</p>
          <p className="text-brand-200 text-xs mt-3 font-medium bg-white/10 inline-block px-3 py-1 rounded-lg backdrop-blur-sm">
            {expenses.length} despesas ativas no sistema
          </p>
        </div>
        <button
          onClick={openCreate}
          className="relative z-10 flex items-center gap-2 bg-white text-brand-700 font-bold text-sm px-6 py-3.5 rounded-2xl hover:bg-brand-50 transition-all shadow-lg active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nova Despesa
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
          <h2 className="font-bold text-gray-800 text-lg">Gastos Fixos Cadastrados</h2>
          <span className="text-xs text-gray-400 font-bold bg-gray-50 px-3 py-1 rounded-lg border border-gray-100 uppercase tracking-wider">Gestão Mensal</span>
        </div>
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm animate-pulse font-medium">Carregando despesas...</div>
        ) : expenses.length === 0 ? (
          <div className="p-24 text-center">
            <div className="w-20 h-20 rounded-3xl bg-gray-50 flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <p className="text-gray-500 font-bold text-xl">Sem despesas fixas cadastradas</p>
            <p className="text-gray-400 text-sm mt-2 max-w-xs mx-auto">Mantenha o controle da sua casa cadastrando seus gastos recorrentes como luz, internet e assinaturas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs text-gray-400 font-bold uppercase tracking-wider border-b border-gray-50">
                  <th className="px-8 py-5">Descrição</th>
                  <th className="px-8 py-5">Valor Mensal</th>
                  <th className="px-8 py-5">Registrado desde</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 font-extrabold text-base flex-shrink-0 shadow-inner">
                          {exp.description.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-gray-800 text-base">{exp.description}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-extrabold text-gray-900 text-base">{formatCurrency(exp.amount)}</td>
                    <td className="px-8 py-5 text-gray-500 font-medium tracking-tight">
                      {new Date(exp.startDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </td>
                    <td className="px-8 py-5">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Ativo
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => openEdit(exp)}
                          className="p-2 rounded-xl text-gray-300 hover:text-brand-600 hover:bg-brand-50"
                          title="Editar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          className="p-2 rounded-xl text-gray-300 hover:text-red-600 hover:bg-red-50"
                          title="Desativar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900 text-lg">
                {editId ? 'Editar Despesa' : 'Nova Despesa Recorrente'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Descrição</label>
                <input
                  required
                  type="text"
                  placeholder="Ex: Netflix, Luz, Internet"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Valor Mensal (R$)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Data de Início</label>
                <input
                  required
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-transparent transition"
                />
              </div>
              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-60"
                >
                  {saving ? 'Salvando...' : editId ? 'Salvar Alterações' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
