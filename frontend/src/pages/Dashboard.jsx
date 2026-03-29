import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import api from '../services/api';
import Header from '../components/Header';

const MOCK_MONTHLY = [
  { mes: 'Jan', cartao: 0, recorrentes: 0 },
  { mes: 'Fev', cartao: 0, recorrentes: 0 },
  { mes: 'Mar', cartao: 0, recorrentes: 0 },
  { mes: 'Abr', cartao: 0, recorrentes: 0 },
  { mes: 'Mai', cartao: 0, recorrentes: 0 },
  { mes: 'Jun', cartao: 0, recorrentes: 0 },
  { mes: 'Jul', cartao: 0, recorrentes: 0 },
  { mes: 'Ago', cartao: 0, recorrentes: 0 },
  { mes: 'Set', cartao: 0, recorrentes: 0 },
  { mes: 'Out', cartao: 0, recorrentes: 0 },
  { mes: 'Nov', cartao: 0, recorrentes: 0 },
  { mes: 'Dez', cartao: 0, recorrentes: 0 },
];

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

function StatusBadge({ status }) {
  const map = {
    Streaming: { bg: 'bg-violet-100', text: 'text-violet-700' },
    Alimentação: { bg: 'bg-green-100', text: 'text-green-700' },
    Transporte: { bg: 'bg-blue-100', text: 'text-blue-700' },
    Saúde: { bg: 'bg-red-100', text: 'text-red-700' },
    Restaurante: { bg: 'bg-orange-100', text: 'text-orange-700' },
    'Compras Online': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
    Outros: { bg: 'bg-gray-100', text: 'text-gray-600' },
  };
  const s = map[status] || map['Outros'];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status || 'Outros'}
    </span>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
	console.log("mes -->", now.getMonth());
	console.log("ano --> ", now.getFullYear());
    api
      .get(`/dashboard/summary?month=${now.getMonth()}&year=${now.getFullYear()}`)
      .then((res) => setSummary(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const chartData = MOCK_MONTHLY.map((m, i) => {
    const isCurrentMonth = i === new Date().getMonth();
    return {
      ...m,
      cartao: isCurrentMonth ? summary?.cardTotal ?? 0 : m.cartao,
      recorrentes: isCurrentMonth ? summary?.recurringTotal ?? 0 : m.recorrentes,
    };
  });

  return (
    <div>
      <Header
        title="Olá! Bem-vindo de volta."
        subtitle="Gerencie seus cartões e revise transações recentes."
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
        {/* Card: Total Fatura */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              Fatura Cartão
            </div>
            <button className="text-gray-300 hover:text-gray-500">•••</button>
          </div>
          <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {loading ? '...' : formatCurrency(summary?.cardTotal)}
          </p>
          <div className="flex items-center gap-2 mt-4">
            <span className="flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              38.64% ↗
            </span>
            <p className="text-xs text-gray-400">
              {summary?.recentTransactions?.length ?? 0} transaçōes este mês
            </p>
          </div>
        </div>

        {/* Card: Recorrentes */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Despesas Recorrentes
            </div>
            <button className="text-gray-300 hover:text-gray-500">•••</button>
          </div>
          <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {loading ? '...' : formatCurrency(summary?.recurringTotal)}
          </p>
          <div className="flex items-center gap-2 mt-4">
            <span className="flex items-center text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
              32.73% ↘
            </span>
            <p className="text-xs text-gray-400">
              {summary?.recurringExpenses?.length ?? 0} gastos fixos
            </p>
          </div>
        </div>

        {/* Card: Total Mês */}
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 shadow-xl shadow-brand-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform">
             <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-brand-100 text-sm font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Total do Mês
              </div>
            </div>
            <p className="text-4xl font-extrabold text-white tracking-tight">
              {loading ? '...' : formatCurrency(summary?.totalExpenses)}
            </p>
            <p className="text-xs text-brand-200 mt-4 font-medium uppercase tracking-wider">Consolidado Geral</p>
          </div>
        </div>
      </div>

      {/* Main Section: Chart and Side Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-10">
        <div className="lg:col-span-3 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold text-gray-800">Fluxo de Caixa Mensal</h2>
            <div className="flex items-center gap-2">
               <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-xl font-medium">Este Ano</span>
               <button className="text-gray-300 hover:text-gray-500">•••</button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData} barSize={20} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 13, fill: '#94a3b8', fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 13, fill: '#94a3b8', fontWeight: 500 }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(value) => [formatCurrency(value)]}
                cursor={{ fill: 'rgba(124, 90, 244, 0.05)', radius: [8, 8, 8, 8] }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 12px 32px rgba(0,0,0,0.12)', fontSize: '14px', padding: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '24px' }} iconType="circle" />
              <Bar dataKey="cartao" name="Cartão" fill="#7c5af4" radius={[6, 6, 0, 0]} />
              <Bar dataKey="recorrentes" name="Recorrentes" fill="#e0d9fd" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Side Panel (Optional but takes space) */}
        <div className="lg:col-span-1 bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mb-4 shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <h3 className="text-gray-900 font-bold mb-2">Meu saldo</h3>
            <p className="text-2xl font-extrabold text-gray-900 mb-1">R$ 87.376,00</p>
            <p className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-lg">58.42% ↗</p>
            
            <div className="mt-8 w-full">
                <div className="flex items-center justify-between text-xs text-gray-400 font-medium mb-3">
                    <span>PROGRESSO ANUAL</span>
                    <span>75%</span>
                </div>
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-brand-600 h-full w-3/4 shadow-lg shadow-brand-200"></div>
                </div>
            </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-10 overflow-hidden">
        <div className="flex items-center justify-between p-8 border-b border-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Transaçōes Recentes</h2>
          <a href="/transactions" className="text-sm text-brand-600 font-bold hover:text-brand-700 transition-all flex items-center gap-1">
            Ver todas <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Carregando...</div>
        ) : summary?.recentTransactions?.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            Nenhuma transação encontrada. Faça upload de uma fatura para começar!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-400 font-medium">
                  <th className="px-6 py-3 text-left">Transação</th>
                  <th className="px-6 py-3 text-left">Data</th>
                  <th className="px-6 py-3 text-left">Valor</th>
                  <th className="px-6 py-3 text-left">Categoria</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {summary?.recentTransactions?.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-sm flex-shrink-0">
                          {tx.description.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-800 truncate max-w-[200px]">
                          {tx.description}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(tx.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                      -{formatCurrency(tx.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={tx.category} />
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Importado
                      </span>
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
