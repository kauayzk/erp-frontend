import { useState } from 'react';
import { api } from '../services/api';
import { X, Plus } from 'lucide-react';

interface QuickCategoryModalProps {
  type: 'income' | 'outcome';
  onClose: () => void;
  onSuccess: (newCategory: any) => void;
}

export function QuickCategoryModal({ type, onClose, onSuccess }: QuickCategoryModalProps) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      // No color being sent!
      const res = await api.post('/categories', { name, type }, { headers: { Authorization: `Bearer ${token}` } });
      onSuccess(res.data);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Erro ao criar categoria.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100 animate-slide-up overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-slate-800">Nova Categoria</h2>
            <p className="text-sm text-slate-500 font-medium mt-1">
              {type === 'income' ? 'Receita' : 'Despesa'}
            </p>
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
              Nome da Categoria
            </label>
            <input 
              type="text" 
              className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold bg-white" 
              placeholder="Ex: Vendas, Infraestrutura..."
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              autoFocus 
            />
          </div>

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
