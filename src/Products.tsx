import { useEffect, useState } from 'react';
import { api } from './services/api';
import { Plus, Trash2, Package, Search, AlertCircle, Pencil } from 'lucide-react';
import { CurrencyInput } from './components/CurrencyInput';
import { QuickCategoryModal } from './components/QuickCategoryModal';
import { QuickPersonModal } from './components/QuickPersonModal';

interface Category {
  id: string;
  name: string;
}

interface Supplier {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  internalCode?: string | null;
  barcode?: string | null;
  costPrice: number;
  salePrice: number;
  stockQuantity: number;
  minStock: number;
  location?: string | null;
  category?: Category | null;
  supplier?: Supplier | null;
}

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');

  // Estados do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [internalCode, setInternalCode] = useState('');
  const [barcode, setBarcode] = useState('');
  const [costPrice, setCostPrice] = useState<number>(0);
  const [salePrice, setSalePrice] = useState<number>(0);
  const [stockQuantity, setStockQuantity] = useState('');
  const [minStock, setMinStock] = useState('5');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [supplierId, setSupplierId] = useState('');

  // Quick Modals
  const [showQuickCategory, setShowQuickCategory] = useState(false);
  const [showQuickSupplier, setShowQuickSupplier] = useState(false);

  const loadData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
        api.get('/products', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/categories', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/suppliers', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
      setSuppliers(suppliersRes.data);
    } catch (error) {
      alert('Erro ao carregar os dados de estoque.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    setInternalCode(product.internalCode || '');
    setBarcode(product.barcode || '');
    setCostPrice(Number(product.costPrice));
    setSalePrice(Number(product.salePrice));
    setStockQuantity(String(product.stockQuantity));
    setMinStock(String(product.minStock));
    setLocation(product.location || '');
    setCategoryId(product.category?.id || '');
    setSupplierId(product.supplier?.id || '');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingProductId(null);
    setName('');
    setInternalCode('');
    setBarcode('');
    setCostPrice(0);
    setSalePrice(0);
    setStockQuantity('');
    setMinStock('5');
    setLocation('');
    setCategoryId('');
    setSupplierId('');
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const productData = {
      name,
      internalCode: internalCode || null,
      barcode: barcode || null,
      costPrice,
      salePrice,
      stockQuantity: Number(stockQuantity),
      minStock: Number(minStock),
      location: location || null,
      categoryId: categoryId || null,
      supplierId: supplierId || null,
    };

    try {
      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, productData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await api.post('/products', productData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      handleCloseModal();
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao salvar produto.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza de que deseja excluir este produto?')) return;
    const token = localStorage.getItem('token');
    try {
      await api.delete(`/products/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      loadData();
    } catch (error) {
      alert('Erro ao remover produto.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.internalCode?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.includes(search)
  );

  const lowStockCount = products.filter((p) => p.stockQuantity <= p.minStock).length;

  // Calculadoras em tempo real de Markup e Margin para o Form
  const cost = costPrice || 0;
  const sale = salePrice || 0;
  const markup = cost > 0 ? ((sale - cost) / cost) * 100 : 0;
  const margin = sale > 0 ? ((sale - cost) / sale) * 100 : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Controle de Estoque</h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Gerencie produtos, preços e fornecedores da loja.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-5 py-3 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          Novo Produto
        </button>
      </div>

      {lowStockCount > 0 && (
        <div className="bg-rose-50/75 border border-rose-200/50 rounded-2xl p-4 flex items-center gap-3 text-rose-850 shadow-sm animate-pulse">
          <div className="bg-rose-100 p-2 rounded-xl text-rose-600">
            <AlertCircle size={22} />
          </div>
          <div>
            <h4 className="font-extrabold text-sm md:text-base text-rose-950">Atenção: Estoque Crítico!</h4>
            <p className="text-xs md:text-sm text-rose-800 font-semibold">
              Existem <strong>{lowStockCount}</strong> {lowStockCount === 1 ? 'produto que atingiu' : 'produtos que atingiram'} o estoque mínimo de reposição.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3 hover:shadow-md transition-all">
        <Search className="text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Pesquise por nome, código interno ou código de barras..."
          className="w-full outline-none text-sm text-slate-800 font-semibold bg-transparent placeholder-slate-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
        <div className="p-0 overflow-x-auto">
          {filteredProducts.length === 0 ? (
            <p className="text-slate-400 text-center py-10 font-semibold text-sm">Nenhum produto encontrado.</p>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <th className="p-4 pl-6 font-bold">Produto</th>
                  <th className="p-4 font-bold">Fornecedor</th>
                  <th className="p-4 font-bold">Categoria</th>
                  <th className="p-4 font-bold">Preço Custo</th>
                  <th className="p-4 font-bold">Preço Venda</th>
                  <th className="p-4 font-bold">Estoque</th>
                  <th className="p-4 pr-6 font-bold text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const isLowStock = product.stockQuantity <= product.minStock;
                  return (
                    <tr key={product.id} className={`border-b border-slate-100 ${isLowStock ? 'bg-rose-50/10' : 'hover:bg-slate-50/50'} transition-colors`}>
                      <td className="p-4 pl-6 font-semibold text-slate-800 flex items-center gap-2.5">
                        <Package size={16} className={isLowStock ? "text-rose-500 animate-pulse" : "text-slate-400"} />
                        <div>
                          <span className="block font-bold">{product.name}</span>
                          {product.internalCode && <span className="block text-[10px] text-slate-400 font-extrabold mt-0.5">CÓD: {product.internalCode}</span>}
                        </div>
                      </td>
                      <td className="p-4 text-xs font-bold text-slate-500">{product.supplier?.name || <span className="text-slate-300">-</span>}</td>
                      <td className="p-4">
                        {product.category ? <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-lg text-xs font-bold">{product.category.name}</span> : <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-4 text-xs font-bold text-slate-500">{formatCurrency(Number(product.costPrice))}</td>
                      <td className="p-4 text-sm font-extrabold text-slate-800">{formatCurrency(Number(product.salePrice))}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-extrabold ${isLowStock ? 'text-rose-600' : 'text-slate-700'}`}>{product.stockQuantity} un</span>
                          {isLowStock && (
                            <span className="bg-rose-50 text-rose-700 text-[10px] px-2.5 py-0.5 rounded-lg font-extrabold border border-rose-200/50 uppercase tracking-wider flex items-center gap-1">
                              <AlertCircle size={10} className="animate-pulse" /> Crítico
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button onClick={() => handleOpenEditModal(product)} className="text-slate-400 hover:text-orange-500 p-2 rounded-xl transition-all" title="Editar"><Pencil size={15} /></button>
                          <button onClick={() => handleDelete(product.id)} className="text-slate-400 hover:text-rose-600 p-2 rounded-xl transition-all" title="Excluir"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] animate-scale-in border border-slate-100">
            <h2 className="text-2xl font-black mb-6 text-slate-900 tracking-tight">{editingProductId ? 'Editar Produto' : 'Novo Produto'}</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nome do Produto *</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Ex: Caderno Espiral 96 Fls"
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Código Interno</label>
                  <input 
                    type="text" 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                    value={internalCode} 
                    onChange={(e) => setInternalCode(e.target.value)} 
                    placeholder="Ex: CAD096"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Código de Barras</label>
                  <input 
                    type="text" 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                    value={barcode} 
                    onChange={(e) => setBarcode(e.target.value)} 
                    placeholder="Ex: 7891234567890"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Preço de Custo *</label>
                  <CurrencyInput 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                    value={costPrice} 
                    onChange={setCostPrice} 
                    placeholder="0,00"
                    required 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Preço de Venda *</label>
                  <CurrencyInput 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                    value={salePrice} 
                    onChange={setSalePrice} 
                    placeholder="0,00"
                    required 
                  />
                </div>
              </div>

              {/* Métrica de Lucro em Tempo Real */}
              {cost > 0 && sale > 0 && (
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs font-bold text-slate-600 animate-slide-up">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">Margem de Lucro</span>
                    <span className={`text-base font-extrabold ${margin >= 30 ? "text-emerald-600" : "text-amber-600"}`}>
                      {margin.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 border-l border-slate-200 pl-4">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">Markup</span>
                    <span className="text-base font-extrabold text-orange-500">
                      {markup.toFixed(2)}%
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Qtd em Estoque *</label>
                  <input 
                    type="number" 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                    value={stockQuantity} 
                    onChange={(e) => setStockQuantity(e.target.value)} 
                    placeholder="0"
                    required 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Estoque Mínimo</label>
                  <input 
                    type="number" 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                    value={minStock} 
                    onChange={(e) => setMinStock(e.target.value)} 
                    placeholder="5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Categoria</label>
                    <button type="button" onClick={() => setShowQuickCategory(true)} className="text-orange-500 bg-orange-50 hover:bg-orange-100 rounded p-0.5"><Plus size={14}/></button>
                  </div>
                  <select 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-800 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm" 
                    value={categoryId} 
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    <option value="">Nenhuma</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Fornecedor</label>
                    <button type="button" onClick={() => setShowQuickSupplier(true)} className="text-orange-500 bg-orange-50 hover:bg-orange-100 rounded p-0.5"><Plus size={14}/></button>
                  </div>
                  <select 
                    className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-800 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm" 
                    value={supplierId} 
                    onChange={(e) => setSupplierId(e.target.value)}
                  >
                    <option value="">Nenhum</option>
                    {suppliers.map(sup => <option key={sup.id} value={sup.id}>{sup.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={handleCloseModal} 
                  className="w-full bg-slate-100 text-slate-700 p-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-4 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showQuickCategory && (
        <QuickCategoryModal 
          type="outcome" 
          onClose={() => setShowQuickCategory(false)} 
          onSuccess={(newCat) => {
            setCategories([...categories, newCat]);
            setCategoryId(newCat.id);
            setShowQuickCategory(false);
          }} 
        />
      )}

      {showQuickSupplier && (
        <QuickPersonModal 
          type="supplier" 
          onClose={() => setShowQuickSupplier(false)} 
          onSuccess={(newSup) => {
            setSuppliers([...suppliers, newSup]);
            setSupplierId(newSup.id);
            setShowQuickSupplier(false);
          }} 
        />
      )}
    </div>
  );
}

export default Products;