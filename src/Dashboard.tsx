import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './services/api';
import { ArrowUpCircle, ArrowDownCircle, DollarSign, Plus, Trash2, Calendar, PieChart as PieChartIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Category {
  id: string;
  name: string;
  type: 'income' | 'outcome';
}

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'outcome';
  createdAt: string;
  category?: Category | null;
  status: 'PAID' | 'PENDING';
  dueDate?: string | null;
  cashRegisterId?: string | null;
}

export function Dashboard() {
  const navigate = useNavigate();

  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(String(currentDate.getMonth() + 1).padStart(2, '0'));
  const [selectedYear, setSelectedYear] = useState(String(currentDate.getFullYear()));

  const [balance, setBalance] = useState({ income: 0, outcome: 0, total: 0 });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cashRegister, setCashRegister] = useState<any>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'income' | 'outcome'>('outcome');
  const [newCategoryId, setNewCategoryId] = useState('');
  const [newStatus, setNewStatus] = useState<'PAID' | 'PENDING'>('PAID');
  const [newDueDate, setNewDueDate] = useState('');

  const loadData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    try {
      const [balanceRes, transactionsRes, categoriesRes, cashRes] = await Promise.all([
        api.get(`/balance?month=${selectedMonth}&year=${selectedYear}`, { headers: { Authorization: `Bearer ${token}` } }),
        api.get(`/transactions?month=${selectedMonth}&year=${selectedYear}`, { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/categories', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/cash-registers/current', { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: null })),
      ]);
      setBalance(balanceRes.data);
      setTransactions(transactionsRes.data);
      setCategories(categoriesRes.data);
      setCashRegister(cashRes.data);
    } catch (error) {
      alert('Sessão expirada. Faça login novamente.');
      localStorage.removeItem('token');
      navigate('/');
    }
  };

  useEffect(() => {
    loadData();
  }, [navigate, selectedMonth, selectedYear]);

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm('Tem certeza que deseja apagar?');
    if (!confirmDelete) return;
    const token = localStorage.getItem('token');
    try {
      await api.delete(`/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await loadData();
    } catch (error) {
      alert('Erro ao apagar a transação.');
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      await api.post(
        '/transactions',
        {
          title: newTitle,
          amount: Number(newAmount),
          type: newType,
          categoryId: newCategoryId || undefined,
          status: newStatus,
          dueDate: newDueDate || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNewTitle('');
      setNewAmount('');
      setNewType('outcome');
      setNewCategoryId('');
      setNewStatus('PAID');
      setNewDueDate('');
      setIsModalOpen(false);

      await loadData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao criar transação.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Date(date.getTime() + date.getTimezoneOffset() * 60000).toLocaleDateString('pt-BR');
  };

  // Cálculos do Caixa Aberto
  const registerTransactions = cashRegister
    ? transactions.filter(t => t.cashRegisterId === cashRegister.id)
    : [];

  const registerIncome = registerTransactions
    .filter(t => t.type === 'income' && t.status === 'PAID')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const registerOutcome = registerTransactions
    .filter(t => t.type === 'outcome' && t.status === 'PAID')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const currentRegisterBalance = cashRegister
    ? Number(cashRegister.initialBalance) + registerIncome - registerOutcome
    : 0;

  const barChartData = [
    { name: 'Fluxo Geral', Entradas: balance.income, Saídas: balance.outcome }
  ];

  const expensesByCategory = transactions
    .filter(t => t.type === 'outcome')
    .reduce((acc, transaction) => {
      const catName = transaction.category?.name || 'Sem Categoria';
      acc[catName] = (acc[catName] || 0) + Number(transaction.amount);
      return acc;
    }, {} as Record<string, number>);

  const pieChartData = Object.keys(expensesByCategory)
    .map(key => ({ name: key, value: expensesByCategory[key] }))
    .sort((a, b) => b.value - a.value);

  const PIE_COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#f43f5e', '#ec4899', '#64748b'];

  const filteredCategories = categories.filter(c => c.type === newType);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 animate-fade-in">
          {label && <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">{label}</p>}
          <div className="space-y-2">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.payload.fill }} />
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">{entry.name}</span>
                </div>
                <span className="text-sm font-black text-slate-900 dark:text-white">{formatCurrency(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">

      {/* CABEÇALHO */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Visão Geral</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Acompanhe a saúde financeira da sua loja</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-1">
            <select
              className="p-2.5 bg-transparent outline-none font-bold text-slate-700 text-sm cursor-pointer hover:bg-slate-50 rounded-xl transition-all"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="01">Janeiro</option>
              <option value="02">Fevereiro</option>
              <option value="03">Março</option>
              <option value="04">Abril</option>
              <option value="05">Maio</option>
              <option value="06">Junho</option>
              <option value="07">Julho</option>
              <option value="08">Agosto</option>
              <option value="09">Setembro</option>
              <option value="10">Outubro</option>
              <option value="11">Novembro</option>
              <option value="12">Dezembro</option>
            </select>
            <div className="w-px bg-slate-200 my-2" />
            <select
              className="p-2.5 bg-transparent outline-none font-bold text-slate-700 text-sm cursor-pointer hover:bg-slate-50 rounded-xl transition-all"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-5 py-3 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 text-sm"
          >
            <Plus size={18} />
            Nova Transação
          </button>
        </div>
      </div>

      {/* CARDS FINANCEIROS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* CARD CAIXA GAVETA */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Gaveta de Caixa (PDV)</span>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2.5 h-2.5 rounded-full ${cashRegister ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
              <span className={`text-sm font-bold ${cashRegister ? 'text-emerald-600' : 'text-slate-500'}`}>
                {cashRegister ? 'Caixa Aberto' : 'Caixa Fechado'}
              </span>
            </div>
            {cashRegister ? (
              <h3 className="text-lg font-black text-slate-800 mt-0.5">{formatCurrency(currentRegisterBalance)}</h3>
            ) : (
              <p className="text-xs text-slate-400 font-semibold mt-1">Sem caixa aberto.</p>
            )}
          </div>
          <div className={`p-3 rounded-2xl ${cashRegister ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
            <DollarSign size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Entradas</p>
            <p className="text-2xl font-black text-green-600 mt-1">{formatCurrency(balance.income)}</p>
          </div>
          <div className="bg-green-50 p-3 rounded-2xl"><ArrowUpCircle className="text-green-600" size={24} /></div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Saídas</p>
            <p className="text-2xl font-black text-red-600 mt-1">{formatCurrency(balance.outcome)}</p>
          </div>
          <div className="bg-red-50 p-3 rounded-2xl"><ArrowDownCircle className="text-red-600" size={24} /></div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-2xl shadow-lg shadow-orange-500/20 flex items-center justify-between text-white hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-100">Saldo Geral</p>
            <p className="text-2xl font-black mt-1">{formatCurrency(balance.total)}</p>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm"><DollarSign className="text-white" size={24} /></div>
        </div>
      </div>

      {/* ÁREA DOS GRÁFICOS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* GRÁFICO DE BARRAS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 hover:shadow-md transition-all">
          <h2 className="text-lg font-bold text-slate-950 mb-6">Balanço do Mês</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={60}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid, #f1f5f9)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `R$ ${v}`} />
                <Tooltip cursor={{ fill: 'transparent' }} content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="Entradas" fill="#22c55e" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Saídas" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRÁFICO DE PIZZA */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-6">
            <PieChartIcon className="text-slate-400" size={20} />
            <h2 className="text-lg font-bold text-slate-950">Despesas por Categoria</h2>
          </div>

          {pieChartData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-slate-400 text-sm font-semibold">
              Sem despesas neste mês.
            </div>
          ) : (
            <div className="h-72 w-full flex flex-col justify-between">
              {/* h-48 fixed height to prevent Recharts layout warnings inside flex wrappers */}
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {/* Legenda Customizada */}
              <div className="mt-4 flex flex-col gap-1.5 max-h-24 overflow-y-auto pr-1">
                {pieChartData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></div>
                      <span className="text-slate-600 truncate font-semibold" title={entry.name}>{entry.name}</span>
                    </div>
                    <span className="font-extrabold text-slate-800 shrink-0">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SEÇÃO INFERIOR: EXTRATO RECENTE (Responsivo sem scroll horizontal) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-950">Extrato Recente</h2>
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg uppercase tracking-wide">Transações do Período</span>
        </div>

        <div className="p-4 sm:p-6">
          {transactions.length === 0 ? (
            <p className="text-slate-400 text-center py-10 font-semibold text-sm">Nenhuma transação para este período.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-950/80 transition-colors gap-4">
                  <div className="flex items-start gap-4 w-full sm:w-auto">
                    <div className="mt-0.5 shrink-0">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider w-20 ${transaction.status === 'PAID'
                          ? 'bg-green-100/50 text-green-700 border border-green-200/50 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-amber-100/50 text-amber-700 border border-amber-200/50 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        }`}>
                        {transaction.status === 'PAID' ? 'Pago' : 'Pendente'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-bold text-slate-800 truncate text-sm sm:text-base" title={transaction.title}>{transaction.title}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {transaction.category ? (
                          <span className="bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold">{transaction.category.name}</span>
                        ) : (
                          <span className="text-slate-400 text-[10px] uppercase font-bold">Sem Categoria</span>
                        )}
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <div className="flex items-center gap-1 font-semibold text-slate-500">
                          <Calendar size={12} className="text-slate-400" />
                          {formatDate(transaction.dueDate || transaction.createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100 dark:border-slate-800">
                    <div className={`text-right ${transaction.type === 'income' ? 'text-green-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      <span className="text-xs font-bold mr-0.5">{transaction.type === 'income' ? '+' : '-'}</span>
                      <span className="font-black text-base">{formatCurrency(Math.abs(transaction.amount))}</span>
                    </div>
                    <button onClick={() => handleDelete(transaction.id)} className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-2 rounded-xl transition-all" title="Excluir">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE NOVA TRANSAÇÃO */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md transform transition-all animate-scale-in border border-slate-100">
            <h2 className="text-2xl font-black mb-6 text-slate-900 tracking-tight">Novo Lançamento</h2>

            <form onSubmit={handleCreateTransaction} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => { setNewType('income'); setNewCategoryId(''); }}
                  className={`p-3.5 rounded-2xl font-bold border-2 transition-all text-sm ${newType === 'income' ? 'border-green-500 bg-green-50/50 text-green-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                >
                  Receita
                </button>
                <button
                  type="button"
                  onClick={() => { setNewType('outcome'); setNewCategoryId(''); }}
                  className={`p-3.5 rounded-2xl font-bold border-2 transition-all text-sm ${newType === 'outcome' ? 'border-red-500 bg-red-50/50 text-red-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                >
                  Despesa
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Descrição</label>
                <input
                  type="text"
                  placeholder="Ex: Pagamento de Cliente"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Valor (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Vencimento</label>
                  <input
                    type="date"
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold text-slate-600"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Categoria</label>
                  <select
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-bold bg-white text-slate-700"
                    value={newCategoryId}
                    onChange={(e) => setNewCategoryId(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    {filteredCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Status</label>
                  <select
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-bold bg-white text-slate-700"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as 'PAID' | 'PENDING')}
                  >
                    <option value="PAID" className="text-green-600 font-bold">Pago / Recebido</option>
                    <option value="PENDING" className="text-amber-600 font-bold">Pendente</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full bg-slate-100 text-slate-700 p-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-4 rounded-2xl font-extrabold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
                >
                  Salvar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}