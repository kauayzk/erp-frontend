import { useState } from 'react';
import { api } from '../services/api';
import { X, CheckCircle, Plus } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';

interface QuickPersonModalProps {
  type: 'client' | 'supplier';
  onClose: () => void;
  onSuccess: (newPerson: any) => void;
}

export function QuickPersonModal({ type, onClose, onSuccess }: QuickPersonModalProps) {
  const [form, setForm] = useState({
    name: '',
    document: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
    creditLimit: 500,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    setLoading(true);
    setError('');

    const payload = {
      name: form.name,
      document: form.document || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      ...(type === 'client' ? { 
        notes: form.notes || null,
        creditLimit: form.creditLimit || 0
      } : {}),
    };

    try {
      const token = localStorage.getItem('token');
      const endpoint = type === 'client' ? '/clients' : '/suppliers';
      const res = await api.post(endpoint, payload, { headers: { Authorization: `Bearer ${token}` } });
      onSuccess(res.data);
    } catch (error: any) {
      setError(error.response?.data?.error || `Erro ao criar ${type === 'client' ? 'cliente' : 'fornecedor'}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 animate-slide-up overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-slate-800">
              Novo {type === 'client' ? 'Cliente' : 'Fornecedor'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-xl transition-all">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Nome <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
              placeholder={type === 'client' ? 'Nome do cliente' : 'Razão social / Nome'}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                CPF / CNPJ
              </label>
              <input
                type="text"
                className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
                placeholder="000.000.000-00"
                value={form.document}
                onChange={(e) => setForm({ ...form, document: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Telefone
              </label>
              <input
                type="text"
                className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
                placeholder="(00) 90000-0000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              E-mail
            </label>
            <input
              type="email"
              className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
              placeholder="contato@exemplo.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Endereço
            </label>
            <input
              type="text"
              className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
              placeholder="Rua, número, bairro..."
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          {type === 'client' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Limite de Fiado (R$)
                </label>
                <CurrencyInput
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
                  placeholder="500,00"
                  value={form.creditLimit}
                  onChange={(val) => setForm({ ...form, creditLimit: val })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Observações
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white"
                  placeholder="Obs. do cliente"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-slate-100 text-slate-700 p-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-4 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-60 text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Plus size={16} />
              )}
              {loading ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
