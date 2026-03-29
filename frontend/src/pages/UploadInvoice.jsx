import { useState, useRef } from 'react';
import api from '../services/api';
import Header from '../components/Header';

export default function UploadInvoice() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState(null); // 'loading' | 'success' | 'error'
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  function handleFile(f) {
    if (f && f.type === 'application/pdf') {
      setFile(f);
      setStatus(null);
      setResult(null);
    } else {
      alert('Por favor envie apenas arquivos PDF.');
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }

  async function handleUpload() {
    if (!file) return;
    setStatus('loading');

    const formData = new FormData();
    formData.append('invoice', file);

    try {
      const res = await api.post('/upload-invoice', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setResult({ message: err.response?.data?.error || 'Erro ao enviar o arquivo.' });
    }
  }

  function formatCurrency(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);
  }

  return (
    <div>
      <Header title="Upload de Fatura" subtitle="Importe sua fatura de cartão em PDF." />

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current.click()}
        className={`relative cursor-pointer rounded-3xl border-2 border-dashed p-16 text-center transition-all duration-300 ${
          dragging
            ? 'border-brand-500 bg-brand-50/50 scale-[1.01] shadow-xl shadow-brand-100'
            : file
            ? 'border-brand-400 bg-brand-50 shadow-sm'
            : 'border-gray-200 bg-white hover:border-brand-300 hover:bg-gray-50 hover:shadow-md'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {file ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-brand-100 flex items-center justify-center shadow-inner">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-brand-800 font-bold text-lg">{file.name}</p>
            <p className="text-gray-400 text-sm font-medium">{(file.size / 1024).toFixed(1)} KB — Clique para selecionar outro arquivo</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-gray-50 flex items-center justify-center shadow-inner mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <p className="text-gray-900 font-extrabold text-xl">Arraste seu PDF aqui</p>
            <p className="text-gray-500 font-medium max-w-xs mx-auto">Importe sua fatura de cartão de crédito para processar os gastos automaticamente.</p>
            <div className="mt-2 text-xs text-brand-600 font-bold bg-brand-50 px-4 py-2 rounded-full border border-brand-100">
               ARQUIVOS ATÉ 20MB ACEITOS
            </div>
          </div>
        )}
      </div>

      {/* Upload Button */}
      {file && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleUpload}
            disabled={status === 'loading'}
            className="px-10 py-4 bg-brand-600 text-white rounded-2xl font-bold text-base hover:bg-brand-700 transition-all shadow-xl shadow-brand-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-3 active:scale-95"
          >
            {status === 'loading' ? (
              <>
                <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                Trabalhando no processamento...
              </>
            ) : (
              <>
                <span>Processar Fatura</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </>
            )}
          </button>
        </div>
      )}

      {/* Result */}
      {status === 'success' && result && (
        <div className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3 text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-2xl px-6 py-4 mb-8 text-base font-bold shadow-sm">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
            </div>
            {result.message}
          </div>
          
          {result.transactions?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-10">
              <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                <h3 className="font-bold text-gray-800 text-lg">Transações Extraídas</h3>
                <span className="text-xs font-bold text-brand-600 bg-white border border-brand-100 px-3 py-1.5 rounded-xl uppercase tracking-wider">Extração Automatizada</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                      <th className="px-8 py-5">Descrição</th>
                      <th className="px-8 py-5">Data</th>
                      <th className="px-8 py-5">Valor</th>
                      <th className="px-8 py-5">Categoria</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {result.transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-5 font-bold text-gray-900 text-base">{tx.description}</td>
                        <td className="px-8 py-5 text-gray-500 font-medium">{new Date(tx.date).toLocaleDateString('pt-BR')}</td>
                        <td className="px-8 py-5 font-extrabold text-gray-900 text-base">{formatCurrency(tx.amount)}</td>
                        <td className="px-8 py-5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-100 text-gray-600">
                                {tx.category || 'Outros'}
                            </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {status === 'error' && result && (
        <div className="mt-8 flex items-center gap-3 text-red-800 bg-red-50 border border-red-100 rounded-2xl px-6 py-4 text-base font-bold shadow-sm animate-in shake duration-300">
          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
          </div>
          {result.message}
        </div>
      )}
    </div>
  );
}
