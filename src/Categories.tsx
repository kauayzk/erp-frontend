import { useEffect, useState } from 'react';
import { api } from './services/api';
import { Tags, Plus, Trash2 } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  type: 'income' | 'outcome';
}

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'income' | 'outcome'>('outcome');

  const loadCategories = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await api.get('/categories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await api.post('/categories', { name: newName, type: newType }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewName('');
      loadCategories();
    } catch (error) {
      alert('Erro ao criar categoria.');
    }
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm('Apagar esta categoria?');
    if (!confirmDelete) return;

    const token = localStorage.getItem('token');
    try {
      await api.delete(`/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      loadCategories();
    } catch (error) {
      alert('Erro ao apagar. Pode haver transações vinculadas a ela.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* CABEÇALHO */}
      <div className="flex items-center gap-3">
        <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 border border-emerald-100">
          <Tags size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Centros de Custo</h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Gerencie categorias para receitas e despesas.</p>
        </div>
      </div>

      {/* FORMULÁRIO DE NOVA CATEGORIA */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Nova Categoria</h2>
        <form onSubmit={handleCreateCategory} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nome da Categoria</label>
            <input
              type="text"
              placeholder="Ex: Vendas, Salários, Infraestrutura..."
              className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
          </div>
          <div className="w-full sm:w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Tipo</label>
            <select
              className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-850 font-bold outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm"
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'income' | 'outcome')}
            >
              <option value="outcome">Saída (Despesa)</option>
              <option value="income">Entrada (Receita)</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-6 py-3.5 rounded-2xl font-extrabold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm flex items-center justify-center gap-1.5"
          >
            <Plus size={18} />
            Adicionar
          </button>
        </form>
      </div>

      {/* TABELA DE CATEGORIAS */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <th className="p-4 pl-6 font-bold">Nome</th>
              <th className="p-4 font-bold">Tipo</th>
              <th className="p-4 pr-6 font-bold text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-8 text-center text-slate-400 font-semibold text-sm">Nenhuma categoria cadastrada.</td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 pl-6 font-bold text-slate-800 text-sm">{cat.name}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider border ${
                      cat.type === 'income' ? 'bg-green-50 text-green-700 border-green-200/55' : 'bg-rose-50 text-rose-700 border-rose-200/55'
                    }`}>
                      {cat.type === 'income' ? 'Receita' : 'Despesa'}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-slate-400 hover:text-rose-600 p-2 rounded-xl transition-all"
                      title="Excluir"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default Categories;
