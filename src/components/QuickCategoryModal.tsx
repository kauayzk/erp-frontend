import { useState } from 'react';
import { api } from '../services/api';
import { X, CheckCircle } from 'lucide-react';

interface QuickCategoryModalProps {
  type: 'income' | 'outcome';
  onClose: () => void;
  onSuccess: (newCategory: any) => void;
}

export function QuickCategoryModal({ type, onClose, onSuccess }: QuickCategoryModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await api.post('/categories', { name, type, color }, { headers: { Authorization: `Bearer ${token}` } });
      onSuccess(res.data);
    } catch (error) {
      alert('Erro ao criar categoria.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 animate-slide-up overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Nova Categoria</h2>
            <p className="text-sm text-slate-500 font-medium mt-1">Criação rápida</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-xl transition-all">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nome da Categoria</label>
            <input type="text" className="w-full border border-slate-200 p-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Cor</label>
            <input type="color" className="w-full h-10 border border-slate-200 p-1 rounded-xl cursor-pointer" value={color} onChange={(e) => setColor(e.target.value)} />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2">
            <CheckCircle size={20} />
            {loading ? 'Salvando...' : 'Salvar Categoria'}
          </button>
        </form>
      </div>
    </div>
  );
}
