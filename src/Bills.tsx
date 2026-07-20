import { useEffect, useState } from 'react';
import { api } from './services/api';
import { Calendar, CheckCircle, ArrowUpCircle, ArrowDownCircle, Clock } from 'lucide-react';

interface Transaction {
    id: string;
    title: string;
    amount: number;
    type: 'income' | 'outcome';
    status: 'PAID' | 'PENDING';
    dueDate: string | null;
}

export function Bills() {
    const [bills, setBills] = useState<Transaction[]>([]);

    const loadBills = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await api.get('/transactions', { headers: { Authorization: `Bearer ${token}` } });
            const pendingBills = res.data.filter((t: Transaction) => t.status === 'PENDING');
            setBills(pendingBills);
        } catch (error) {
            alert('Erro ao carregar contas apagar/receber.');
        }
    };

    useEffect(() => {
        loadBills();
    }, []);

    const handleMarkAsPaid = async (id: string) => {
        if (!window.confirm('Confirmar o recebimento/pagamento desta conta agora?')) return;
        const token = localStorage.getItem('token');

        try {
            await api.patch(`/transactions/${id}/pay`, {}, { headers: { Authorization: `Bearer ${token}` } });
            loadBills();
        } catch (error) {
            alert('Erro ao dar baixa na conta.');
        }
    };

    const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
    const formatDate = (dateString: string | null) => dateString ? new Date(dateString).toLocaleDateString('pt-BR') : 'Sem data';

    const isOverdue = (dateString: string | null) => {
        if (!dateString) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(dateString) < today;
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 border border-emerald-100">
                <Calendar size={24} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Contas a Pagar e Receber</h1>
                <p className="text-slate-500 text-sm font-medium mt-0.5">Monitore seus compromissos futuros e dê baixa com um clique.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="p-4 sm:p-6">
                    {bills.length === 0 ? (
                        <div className="text-center py-16 text-slate-400 font-semibold">
                            <Clock size={40} className="mx-auto mb-4 opacity-30 animate-pulse" />
                            <p className="text-sm">Nenhuma conta pendente para os próximos dias.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {bills.map((bill) => {
                                const overdue = isOverdue(bill.dueDate);
                                return (
                                    <div key={bill.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-950/80 transition-colors gap-4 animate-slide-up">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full sm:w-auto flex-1 min-w-0">
                                            {/* Vencimento e Fluxo */}
                                            <div className="flex items-center gap-3 shrink-0">
                                                <span className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                                                    overdue
                                                        ? 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 animate-pulse'
                                                        : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                                                }`}>
                                                    {formatDate(bill.dueDate)} {overdue && '(Atrasada)'}
                                                </span>
                                                {bill.type === 'income' ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 px-2.5 py-1.5 rounded-lg uppercase tracking-wider"><ArrowUpCircle size={12} /> A Receber</span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 px-2.5 py-1.5 rounded-lg uppercase tracking-wider"><ArrowDownCircle size={12} /> A Pagar</span>
                                                )}
                                            </div>

                                            {/* Título */}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-extrabold text-slate-800 dark:text-slate-100 truncate text-sm sm:text-base" title={bill.title}>
                                                    {bill.title}
                                                </h4>
                                            </div>
                                        </div>

                                        {/* Valor e Ações */}
                                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100 dark:border-slate-800">
                                            <div className={`text-right ${bill.type === 'income' ? 'text-green-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                                <span className="font-black text-base">{formatCurrency(Number(bill.amount))}</span>
                                            </div>
                                            <button
                                                onClick={() => handleMarkAsPaid(bill.id)}
                                                className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/25 flex items-center gap-1.5 shrink-0"
                                            >
                                                <CheckCircle size={14} /> Dar Baixa
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Bills;
