import { useEffect, useState } from 'react';
import { api } from './services/api';
import { Receipt, Plus, Trash2, ArrowUpCircle, ArrowDownCircle, Building, User as UserIcon, Filter, Users } from 'lucide-react';
import { CurrencyInput } from './components/CurrencyInput';
import { QuickCategoryModal } from './components/QuickCategoryModal';
import { QuickPersonModal } from './components/QuickPersonModal';

interface Category {
    id: string;
    name: string;
    type: string;
}

interface Contact {
    id: string;
    name: string;
}

interface Transaction {
    id: string;
    title: string;
    amount: number;
    type: 'income' | 'outcome';
    isPersonal: boolean;
    createdAt: string;
    category?: Category | null;
    client?: Contact | null;
}

export function Transactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [clients, setClients] = useState<Contact[]>([]);
    const [suppliers, setSuppliers] = useState<Contact[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Filtro Avançado por Tipo
    const [filterType, setFilterType] = useState<'all' | 'income' | 'outcome'>('all');

    // Form State
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState<number>(0);
    const [type, setType] = useState<'income' | 'outcome'>('outcome');
    const [categoryId, setCategoryId] = useState('');
    const [clientId, setClientId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [isPersonal, setIsPersonal] = useState(false);

    // Quick Modals
    const [showQuickCategory, setShowQuickCategory] = useState(false);
    const [showQuickPerson, setShowQuickPerson] = useState(false);

    const loadData = async (selectedType = filterType) => {
        const token = localStorage.getItem('token');
        try {
            let url = '/transactions';
            if (selectedType !== 'all') {
                url += `?type=${selectedType}`;
            }

            const [transRes, catRes, clientsRes, suppliersRes] = await Promise.all([
                api.get(url, { headers: { Authorization: `Bearer ${token}` } }),
                api.get('/categories', { headers: { Authorization: `Bearer ${token}` } }),
                api.get('/clients', { headers: { Authorization: `Bearer ${token}` } }),
                api.get('/suppliers', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setTransactions(transRes.data);
            setCategories(catRes.data);
            setClients(clientsRes.data);
            setSuppliers(suppliersRes.data);
        } catch (error) {
            alert('Erro ao carregar movimentações financeiras.');
        }
    };

    useEffect(() => {
        loadData(filterType);
    }, [filterType]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        try {
            await api.post('/transactions', {
                title,
                amount,
                type,
                categoryId: categoryId || null,
                clientId: clientId || null,
                paymentMethod,
                isPersonal,
                status: 'PAID'
            }, { headers: { Authorization: `Bearer ${token}` } });

            setIsModalOpen(false);
            setTitle('');
            setAmount(0);
            setType('outcome');
            setCategoryId('');
            setClientId('');
            setPaymentMethod('CASH');
            setIsPersonal(false);
            loadData();
        } catch (error) {
            alert('Erro ao registrar transação.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Tem certeza de que deseja excluir este lançamento?')) return;
        const token = localStorage.getItem('token');
        try {
            await api.delete(`/transactions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            loadData();
        } catch (error) {
            alert('Erro ao excluir transação.');
        }
    };

    const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR');

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-orange-50 p-3 rounded-2xl text-orange-600 border border-orange-100">
                    <Receipt size={24} />
                  </div>
                  <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Movimentações Financeiras</h1>
                    <p className="text-slate-500 text-sm font-medium mt-0.5">Gerencie despesas, receitas manuais e retiradas pessoais.</p>
                  </div>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-5 py-3 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 text-sm"
                >
                    <Plus size={18} />
                    Novo Lançamento
                </button>
            </div>

            {/* Barra de Filtros Rápidos */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 hover:shadow-md transition-all">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <Filter size={16} className="text-orange-500" />
                    <span>Filtrar por:</span>
                </div>
                
                <div className="flex gap-2 w-full sm:w-auto">
                    <button
                        onClick={() => setFilterType('all')}
                        className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                            filterType === 'all' ? 'bg-slate-950 border-slate-950 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        Todos
                    </button>
                    <button
                        onClick={() => setFilterType('income')}
                        className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                            filterType === 'income' ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'bg-white border-slate-200 text-emerald-600 hover:bg-emerald-50'
                        }`}
                    >
                        <ArrowUpCircle size={14} /> Entradas
                    </button>
                    <button
                        onClick={() => setFilterType('outcome')}
                        className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                            filterType === 'outcome' ? 'bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-600/10' : 'bg-white border-slate-200 text-rose-500 hover:bg-rose-50'
                        }`}
                    >
                        <ArrowDownCircle size={14} /> Saídas
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="p-4 sm:p-6">
                    {transactions.length === 0 ? (
                        <p className="text-center py-10 text-slate-400 font-semibold text-sm">Nenhuma transação registrada para o filtro selecionado.</p>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {transactions.map((t) => (
                                <div key={t.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-950/80 transition-colors gap-4 animate-slide-up">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full md:w-auto flex-1 min-w-0">
                                        {/* Data e Perfil */}
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl">
                                                {formatDate(t.createdAt)}
                                            </span>
                                            {t.isPersonal ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 bg-amber-50 border border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 px-2.5 py-1.5 rounded-lg uppercase tracking-wider"><UserIcon size={10} /> Pessoal</span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-black text-orange-700 bg-orange-50 border border-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20 px-2.5 py-1.5 rounded-lg uppercase tracking-wider"><Building size={10} /> Empresa</span>
                                            )}
                                        </div>

                                        {/* Título e Badges */}
                                        <div className="flex-1 min-w-0 space-y-1">
                                            <h4 className="font-extrabold text-slate-800 dark:text-slate-100 truncate text-sm sm:text-base" title={t.title}>
                                                {t.title}
                                            </h4>
                                            <div className="flex flex-wrap items-center gap-2">
                                                {t.client && (
                                                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded">
                                                        <Users size={10} className="text-slate-400 dark:text-slate-500" />
                                                        {t.client.name}
                                                    </span>
                                                )}
                                                {t.category && (
                                                    <span className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold">
                                                        {t.category.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Valor e Ações */}
                                    <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 pt-3 md:pt-0 border-t md:border-0 border-slate-100 dark:border-slate-800">
                                        <div className={`text-right ${t.type === 'income' ? 'text-green-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                            <span className="text-xs font-bold mr-0.5">{t.type === 'income' ? '+' : '-'}</span>
                                            <span className="font-black text-base">{formatCurrency(Number(t.amount))}</span>
                                        </div>
                                        <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-2 rounded-xl transition-all" title="Excluir">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md animate-scale-in border border-slate-100">
                        <h2 className="text-2xl font-black mb-6 text-slate-900 tracking-tight">Novo Lançamento</h2>
                        <form onSubmit={handleCreate} className="space-y-4">

                            <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
                                <button type="button" onClick={() => { setType('outcome'); setCategoryId(''); setClientId(''); }} className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all ${type === 'outcome' ? 'bg-white text-rose-600 shadow-sm font-extrabold' : 'text-slate-500 hover:text-slate-700'}`}>Despesa</button>
                                <button type="button" onClick={() => { setType('income'); setCategoryId(''); setClientId(''); }} className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all ${type === 'income' ? 'bg-white text-green-600 shadow-sm font-extrabold' : 'text-slate-500 hover:text-slate-700'}`}>Receita</button>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Descrição *</label>
                                <input type="text" placeholder="Ex: Pagamento de Energia" className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" value={title} onChange={(e) => setTitle(e.target.value)} required />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Valor (R$) *</label>
                                    <CurrencyInput className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" value={amount} onChange={(val) => setAmount(val)} placeholder="0,00" required />
                                </div>
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Categoria</label>
                                      <button type="button" onClick={() => setShowQuickCategory(true)} className="text-orange-500 bg-orange-50 hover:bg-orange-100 rounded p-0.5"><Plus size={14}/></button>
                                    </div>
                                    <select className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-700 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                                        <option value="">Nenhuma</option>
                                        {categories.filter(c => c.type === type).map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                                          {type === 'income' ? 'Cliente' : 'Fornecedor'}
                                      </label>
                                      <button type="button" onClick={() => setShowQuickPerson(true)} className="text-orange-500 bg-orange-50 hover:bg-orange-100 rounded p-0.5"><Plus size={14}/></button>
                                    </div>
                                    <select 
                                        className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-700 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm" 
                                        value={clientId} 
                                        onChange={(e) => setClientId(e.target.value)}
                                    >
                                        <option value="">Nenhum contato</option>
                                        {type === 'income' 
                                            ? clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                                            : suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                                        }
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Forma de Pagto</label>
                                    <select className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-700 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                                        <option value="CASH">Dinheiro (Caixa)</option>
                                        <option value="PIX">PIX</option>
                                        <option value="CREDIT">Cartão de Crédito</option>
                                        <option value="DEBIT">Cartão de Débito</option>
                                        <option value="TRANSFER">Transferência</option>
                                    </select>
                                </div>
                            </div>

                            <div className="p-4 border border-slate-200/60 rounded-2xl bg-slate-50/50 flex items-start gap-3">
                                <input type="checkbox" id="personal" checked={isPersonal} onChange={(e) => setIsPersonal(e.target.checked)} className="mt-1 w-4 h-4 text-orange-500 rounded focus:ring-orange-500/15 border-slate-350 cursor-pointer" />
                                <label htmlFor="personal" className="text-xs text-slate-600 cursor-pointer font-semibold select-none leading-relaxed">
                                    <strong className="block text-slate-900 font-extrabold mb-0.5">Transação Pessoal (Pró-labore)</strong>
                                    Marque se este dinheiro saiu/entrou para uso pessoal, não para a loja.
                                </label>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full bg-slate-100 text-slate-700 p-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm">Cancelar</button>
                                <button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-4 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm">Salvar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {showQuickCategory && (
              <QuickCategoryModal 
                type={type} 
                onClose={() => setShowQuickCategory(false)} 
                onSuccess={(newCat) => {
                  setCategories([...categories, newCat]);
                  setCategoryId(newCat.id);
                  setShowQuickCategory(false);
                }} 
              />
            )}

            {showQuickPerson && (
              <QuickPersonModal 
                type={type === 'income' ? 'client' : 'supplier'} 
                onClose={() => setShowQuickPerson(false)} 
                onSuccess={(newPerson) => {
                  if (type === 'income') setClients([...clients, newPerson]);
                  else setSuppliers([...suppliers, newPerson]);
                  setClientId(newPerson.id);
                  setShowQuickPerson(false);
                }} 
              />
            )}
        </div>
    );
}

export default Transactions;