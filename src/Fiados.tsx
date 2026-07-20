import { useCallback, useEffect, useState } from 'react';
import { api } from './services/api';
import { BookOpen, Search, DollarSign, Users, Clock, CheckCircle, X, ChevronRight, Phone, FileText } from 'lucide-react';

interface PendingTransaction {
  id: string;
  title: string;
  amount: number;
  createdAt: string;
}

interface Debtor {
  id: string;
  name: string;
  document?: string | null;
  phone?: string | null;
  totalDebt: number;
  transactions: PendingTransaction[];
}

export function Fiados() {
  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedDebtor, setSelectedDebtor] = useState<Debtor | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Cashback / Cash Register context
  const [cashRegister, setCashRegister] = useState<any>(null);
  const [partialAmount, setPartialAmount] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const [fiadosRes, cashRes] = await Promise.all([
        api.get('/fiados', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/cash-registers/current', { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: null }))
      ]);
      setDebtors(fiadosRes.data);
      setCashRegister(cashRes.data);

      setSelectedDebtor((current) => current ? fiadosRes.data.find((debtor: Debtor) => debtor.id === current.id) || null : null);
    } catch (error) {
      alert('Erro ao carregar os registros de fiado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePayOffAll = async (debtorId: string, name: string) => {
    if (!window.confirm(`Confirmar o recebimento total do fiado de ${name}?`)) return;
    const token = localStorage.getItem('token');
    try {
      await api.post(`/clients/${debtorId}/pay-fiado`, { paymentMethod: 'CASH', cashRegisterId: cashRegister?.id || null }, { headers: { Authorization: `Bearer ${token}` } });
      loadData();
    } catch (error) {
      alert('Erro ao dar baixa no fiado total.');
    }
  };

  const handlePayOffSingle = async (transactionId: string) => {
    if (!window.confirm('Confirmar o recebimento deste lançamento de fiado?')) return;
    const token = localStorage.getItem('token');
    try {
      await api.patch(`/transactions/${transactionId}/pay`, { paymentMethod: 'CASH', cashRegisterId: cashRegister?.id || null }, { headers: { Authorization: `Bearer ${token}` } });
      loadData();
    } catch (error) {
      alert('Erro ao dar baixa no lançamento de fiado.');
    }
  };

  const handlePayPartial = async () => {
    if (!selectedDebtor || !partialAmount) return;
    const amount = Number(partialAmount);
    if (amount <= 0) return;

    if (amount > selectedDebtor.totalDebt) {
      alert(`Valor informado (R$ ${amount.toFixed(2)}) é maior do que a dívida total do cliente (R$ ${selectedDebtor.totalDebt.toFixed(2)}).`);
      return;
    }

    const token = localStorage.getItem('token');
    try {
      await api.post(
        `/clients/${selectedDebtor.id}/pay-fiado-partial`,
        { amount, paymentMethod: 'CASH', cashRegisterId: cashRegister?.id || null },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPartialAmount('');
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao registrar pagamento parcial.');
    }
  };

  const handleOpenDetails = (debtor: Debtor) => {
    setSelectedDebtor(debtor);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setSelectedDebtor(null);
    setPartialAmount('');
    setShowModal(false);
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR');

  const filteredDebtors = debtors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.document && d.document.includes(search)) ||
    (d.phone && d.phone.includes(search))
  );

  const totalOutstanding = debtors.reduce((sum, d) => sum + d.totalDebt, 0);
  const debtorCount = debtors.length;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">

      {/* CABEÇALHO */}
      <div className="flex items-center gap-3">
        <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 border border-emerald-100">
          <BookOpen size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Controle de Fiados</h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Gerencie os débitos de clientes e dê baixa nos pagamentos.</p>
        </div>
      </div>

      {/* METRICAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Acumulado a Receber</span>
            <h3 className="text-2xl font-black text-rose-600 mt-1">{formatCurrency(totalOutstanding)}</h3>
          </div>
          <div className="bg-rose-50 p-3.5 rounded-2xl text-rose-600">
            <DollarSign size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Clientes Devedores</span>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{debtorCount} {debtorCount === 1 ? 'cliente' : 'clientes'}</h3>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-2xl text-slate-600">
            <Users size={24} />
          </div>
        </div>
      </div>

      {/* BARRA DE PESQUISA */}
      <div className="relative bg-white p-1 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3 hover:shadow-md transition-all">
        <Search size={18} className="absolute left-4 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar cliente por nome, telefone ou CPF..."
          className="w-full pl-10 pr-4 py-3 outline-none text-sm text-slate-800 font-semibold bg-transparent placeholder-slate-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABELA DE FIADOS */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
        {loading && debtors.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-semibold text-sm">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Carregando fiados...
          </div>
        ) : filteredDebtors.length === 0 ? (
          <div className="text-center py-16 text-slate-400 font-semibold">
            <Clock size={40} className="mx-auto mb-4 opacity-30 animate-pulse" />
            <p className="text-sm">Nenhum registro de fiado pendente.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="p-4 pl-6 font-bold">Cliente</th>
                <th className="p-4 font-bold">Documento</th>
                <th className="p-4 font-bold">Telefone</th>
                <th className="p-4 font-bold text-right">Valor em Débito</th>
                <th className="p-4 pr-6 font-bold text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredDebtors.map((d) => (
                <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 pl-6 font-bold text-slate-800 text-sm">{d.name}</td>
                  <td className="p-4 text-xs font-semibold text-slate-500">
                    {d.document ? (
                      <span className="flex items-center gap-1.5">
                        <FileText size={14} className="text-slate-400" />
                        {d.document}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">â€”</span>
                    )}
                  </td>
                  <td className="p-4 text-xs font-semibold text-slate-500">
                    {d.phone ? (
                      <span className="flex items-center gap-1.5">
                        <Phone size={14} className="text-slate-400" />
                        {d.phone}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">â€”</span>
                    )}
                  </td>
                  <td className="p-4 text-right font-black text-rose-600 text-sm">
                    {formatCurrency(Number(d.totalDebt))}
                  </td>
                  <td className="p-4 pr-6 text-center">
                    <div className="flex justify-center gap-2.5">
                      <button
                        onClick={() => handleOpenDetails(d)}
                        className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition-all border border-slate-200/50 flex items-center gap-1.5"
                      >
                        Ver Detalhes <ChevronRight size={14} />
                      </button>
                      <button
                        onClick={() => handlePayOffAll(d.id, d.name)}
                        className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white text-xs font-extrabold px-3 py-2 rounded-xl transition-all shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/25 flex items-center gap-1.5"
                      >
                        <CheckCircle size={14} /> Receber Tudo
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL DE DETALHES DO DEVEDOR */}
      {showModal && selectedDebtor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={handleCloseModal} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 animate-scale-in border border-slate-100 overflow-hidden max-h-[85vh] flex flex-col">

            {/* Header do modal */}
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-4 flex-shrink-0">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Extrato de Fiados</h3>
                <p className="text-sm font-bold text-rose-600 mt-0.5">{selectedDebtor.name} (Débito: {formatCurrency(selectedDebtor.totalDebt)})</p>
              </div>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-xl transition-all">
                <X size={20} />
              </button>
            </div>

            {/* Form de Pagamento Parcial */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-4 flex-shrink-0">
              <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Recebimento Parcial</h4>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Valor R$ (Ex: 20.00)"
                  className="w-full border border-slate-200 p-2.5 rounded-xl outline-none text-sm font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all bg-white"
                  value={partialAmount}
                  onChange={(e) => setPartialAmount(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handlePayPartial}
                  disabled={!partialAmount || Number(partialAmount) <= 0}
                  className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-emerald-500/15 hover:shadow-emerald-500/25 disabled:shadow-none shrink-0"
                >
                  Receber Parcial
                </button>
              </div>
              {!cashRegister && (
                <p className="text-[10px] text-amber-600 font-semibold mt-1.5">Aviso: O caixa está FECHADO. A transação será salva sem caixa vinculado.</p>
              )}
            </div>

            {/* Lista de compras pendentes */}
            <div className="overflow-y-auto flex-grow pr-1 space-y-3 py-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Lançamentos em aberto</h4>
              {selectedDebtor.transactions.length === 0 ? (
                <p className="text-center py-6 text-slate-400 text-sm font-semibold">Sem pendências registradas.</p>
              ) : (
                selectedDebtor.transactions.map((t) => (
                  <div key={t.id} className="flex justify-between items-center p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-950/80 transition-colors">
                    <div>
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{t.title}</p>
                      <p className="text-xs font-semibold text-slate-400 mt-0.5">Data: {formatDate(t.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-sm text-rose-600 dark:text-rose-400">{formatCurrency(Number(t.amount))}</span>
                      <button
                        onClick={() => handlePayOffSingle(t.id)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/20 p-2 rounded-xl border border-emerald-100 transition-all"
                        title="Marcar este item como pago"
                      >
                        <CheckCircle size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer do modal */}
            <div className="border-t border-slate-100 pt-4 mt-4 flex gap-4 flex-shrink-0">
              <button
                onClick={handleCloseModal}
                className="w-full bg-slate-100 text-slate-700 p-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm"
              >
                Fechar
              </button>
              <button
                onClick={() => handlePayOffAll(selectedDebtor.id, selectedDebtor.name)}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-extrabold p-4 rounded-2xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle size={18} /> Receber Valor Total
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Fiados;
