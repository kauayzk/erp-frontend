import { useEffect, useState } from 'react';
import { api } from './services/api';
import { Copy, Printer, FileText, Book, CreditCard, Trash2, CheckCircle, Lock, MonitorPlay, BookOpen, DollarSign, X, Plus } from 'lucide-react';
import { CurrencyInput } from './components/CurrencyInput';
import { QuickPersonModal } from './components/QuickPersonModal';

interface CashRegister {
  id: string;
  status: string;
}

interface ServiceItem {
  id: string;
  name: string;
  price: number;
  icon: any;
}

const PREDEFINED_SERVICES: ServiceItem[] = [
  { id: '1', name: 'Xerox P/B', price: 0.50, icon: Copy },
  { id: '2', name: 'Impressão P/B', price: 1.00, icon: Printer },
  { id: '3', name: 'Impressão Color.', price: 2.50, icon: Printer },
  { id: '4', name: 'Plastificação', price: 5.00, icon: FileText },
  { id: '5', name: 'Encadernação', price: 15.00, icon: Book },
];

export function Services() {
  const [cashRegister, setCashRegister] = useState<CashRegister | null>(null);
  const [cart, setCart] = useState<(ServiceItem & { quantity: number })[]>([]);
  
  // Custom Service
  const [customTitle, setCustomTitle] = useState('');
  const [customAmount, setCustomAmount] = useState<number>(0);

  // Clientes e Pagamento
  const [clients, setClients] = useState<any[]>([]);
  const [fiados, setFiados] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [showQuickClient, setShowQuickClient] = useState(false);

  // Melhorias Services
  const [discountType, setDiscountType] = useState<'PERCENT' | 'VALUE'>('VALUE');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [customerCash, setCustomerCash] = useState<number>(0);

  // Cupom Recibo Modal
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [cashRes, clientsRes, fiadosRes] = await Promise.all([
        api.get('/cash-registers/current', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/clients', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/fiados', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setCashRegister(cashRes.data);
      setClients(clientsRes.data);
      setFiados(fiadosRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddPredefined = (service: ServiceItem) => {
    const existing = cart.find(item => item.id === service.id);
    if (existing) {
      setCart(cart.map(item => item.id === service.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...service, quantity: 1 }]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle || !customAmount) return;
    
    setCart([...cart, { 
      id: Date.now().toString(), 
      name: customTitle, 
      price: customAmount, 
      icon: CreditCard, 
      quantity: 1 
    }]);
    
    setCustomTitle('');
    setCustomAmount(0);
  };

  const handleRemove = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  // Cálculos de desconto e troco
  const discountAmount = discountType === 'PERCENT'
    ? cartTotal * ((discountValue || 0) / 100)
    : (discountValue || 0);

  const finalTotal = Math.max(0, cartTotal - discountAmount);

  const changeAmount = paymentMethod === 'CASH' && (customerCash || 0) > 0
    ? Math.max(0, (customerCash || 0) - finalTotal)
    : 0;

  const handleCheckout = async () => {
    if (cart.length === 0 || !cashRegister) return;
    
    if (paymentMethod === 'FIADO') {
      if (!selectedClientId) {
        alert('Selecione um cliente para finalizar a venda fiada dos serviços.');
        return;
      }

      // Validação local de limite de crédito
      const client = clients.find(c => c.id === selectedClientId);
      const fiadoRecord = fiados.find(f => f.id === selectedClientId);
      const currentDebt = fiadoRecord ? Number(fiadoRecord.totalDebt) : 0;
      const limit = client ? Number(client.creditLimit) : 500;

      if (currentDebt + finalTotal > limit) {
        alert(`Erro: Limite de fiado excedido! O limite do cliente é R$ ${limit.toFixed(2)}, débito atual é R$ ${currentDebt.toFixed(2)}. Limite disponível: R$ ${(limit - currentDebt).toFixed(2)}. Nova compra: R$ ${finalTotal.toFixed(2)}.`);
        return;
      }
    }

    const token = localStorage.getItem('token');
    const titleNames = cart.map(i => `${i.quantity}x ${i.name}`).join(', ');

    try {
      const response = await api.post('/transactions', {
        title: `Serviços: ${titleNames}${paymentMethod === 'FIADO' ? ' (Fiado)' : ''}`.substring(0, 100),
        amount: finalTotal,
        type: 'income',
        status: paymentMethod === 'FIADO' ? 'PENDING' : 'PAID',
        cashRegisterId: cashRegister.id,
        clientId: selectedClientId || null,
      }, { headers: { Authorization: `Bearer ${token}` } });

      // Prepara os dados do cupom
      setReceiptData({
        saleId: response.data.id || '---',
        clientName: clients.find(c => c.id === selectedClientId)?.name || 'Consumidor Geral',
        items: cart.map(i => ({ name: i.name, quantity: i.quantity, totalPrice: i.price * i.quantity })),
        subtotal: cartTotal,
        discount: discountAmount,
        total: finalTotal,
        paymentMethod,
        customerCash: paymentMethod === 'CASH' ? Number(customerCash) : 0,
        change: changeAmount,
        date: new Date().toLocaleString('pt-BR'),
      });

      setSuccessMsg('Serviços registrados com sucesso!');
      setCart([]);
      setSelectedClientId('');
      setPaymentMethod('PIX');
      setDiscountValue(0);
      setCustomerCash(0);
      setIsReceiptModalOpen(true);
      loadData();
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao registrar os serviços.');
    }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  // Imprimir Cupom
  const handlePrint = () => {
    window.print();
  };

  if (!cashRegister) {
    return (
      <div className="max-w-md mx-auto mt-16 bg-white p-8 rounded-3xl shadow-xl text-center border border-slate-100 animate-scale-in">
        <div className="bg-orange-50 p-5 rounded-3xl inline-flex mb-4 text-orange-500 shadow-inner">
          <Lock size={36} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Caixa Fechado</h2>
        <p className="text-slate-500 text-sm mt-2 font-medium">Você precisa abrir o caixa no painel de PDV antes de lançar serviços avulsos.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in print:hidden">
      <div className="flex items-center gap-3">
        <div className="bg-orange-50 p-3 rounded-2xl text-orange-600 border border-orange-100">
          <MonitorPlay size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Serviços Rápidos</h1>
          <p className="text-slate-500 text-sm font-medium mt-0.5">Xerox, impressões e serviços sem controle de estoque físico.</p>
        </div>
      </div>

      {successMsg && (
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-4 rounded-2xl font-bold text-center flex items-center justify-center gap-2 shadow-lg animate-bounce">
          <CheckCircle size={20} /> {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* COLUNA ESQUERDA: Botões e Customizado */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
            <h3 className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-4">Toque para adicionar</h3>
            <div className="grid grid-cols-2 gap-3">
              {PREDEFINED_SERVICES.map(service => {
                const Icon = service.icon;
                return (
                  <button
                    key={service.id}
                    onClick={() => handleAddPredefined(service)}
                    className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 border-slate-100 hover:border-orange-500 hover:bg-orange-50/50 transition-all text-slate-700 group active:scale-95"
                  >
                    <Icon size={24} className="text-slate-400 group-hover:text-orange-500 transition-colors" />
                    <span className="font-extrabold text-sm text-slate-800">{service.name}</span>
                    <span className="text-xs text-orange-600 font-black">{formatCurrency(service.price)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <form onSubmit={handleAddCustom} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all space-y-4">
             <h3 className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Outro Serviço / Boleto</h3>
             <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" 
                  placeholder="Descrição" 
                  className="w-full border border-slate-200 p-3 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                  value={customTitle} 
                  onChange={e => setCustomTitle(e.target.value)} 
                  required
                />
                <CurrencyInput 
                  className="w-full border border-slate-200 p-3 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold" 
                  value={customAmount} 
                  onChange={setCustomAmount} 
                  placeholder="0,00"
                  required
                />
             </div>
             <button 
               type="submit" 
               className="w-full bg-slate-950 text-white font-extrabold p-3.5 rounded-2xl hover:bg-slate-900 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm shadow-md"
             >
               Adicionar Serviço Extra
             </button>
          </form>
        </div>

        {/* COLUNA DIREITA: Resumo */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between space-y-6 hover:shadow-md transition-all">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-100 pb-3">Resumo do Cliente</h3>
            {cart.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-10 font-semibold">Nenhum serviço selecionado.</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 animate-slide-up">
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{item.quantity}x {item.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-sm text-orange-500 dark:text-orange-400">{formatCurrency(item.price * item.quantity)}</span>
                      <button onClick={() => handleRemove(item.id)} className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            {/* Seleção de Cliente */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                  <span>Cliente da Venda</span>
                  {paymentMethod === 'FIADO' ? (
                    <span className="text-rose-600 font-extrabold text-[9px] uppercase tracking-wider bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100">Obrigatório</span>
                  ) : (
                    <span className="text-slate-400 font-semibold text-[10px]">(Opcional)</span>
                  )}
                </label>
                <button type="button" onClick={() => setShowQuickClient(true)} className="text-orange-500 bg-orange-50 hover:bg-orange-100 rounded p-0.5"><Plus size={14}/></button>
              </div>
              <select
                className="w-full border border-slate-200 p-2.5 rounded-2xl bg-white text-slate-800 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-xs"
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
              >
                <option value="">-- Selecione o Cliente --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Limite: R$ {Number(c.creditLimit).toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            {/* SEÇÃO DE DESCONTO */}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tipo Desc.</label>
                <select 
                  className="w-full border border-slate-200 p-2 rounded-xl bg-white text-slate-700 text-xs font-bold outline-none focus:border-orange-500"
                  value={discountType}
                  onChange={(e) => { setDiscountType(e.target.value as any); setDiscountValue(0); }}
                >
                  <option value="VALUE">R$ Fixo</option>
                  <option value="PERCENT">% Desc</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Valor Desconto</label>
                {discountType === 'PERCENT' ? (
                  <input 
                    type="number"
                    placeholder="0"
                    className="w-full border border-slate-200 p-2 rounded-xl text-xs font-bold outline-none focus:border-orange-500 text-slate-700"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                  />
                ) : (
                  <CurrencyInput 
                    className="w-full border border-slate-200 p-2 rounded-xl text-xs font-bold outline-none focus:border-orange-500 text-slate-700"
                    value={discountValue}
                    onChange={setDiscountValue}
                    placeholder="0,00"
                  />
                )}
              </div>
            </div>

            {/* Forma de Pagamento */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-500 uppercase">Forma de Pagamento</label>
              <div className="grid grid-cols-2 gap-2">
                {['PIX', 'CASH', 'CREDIT', 'DEBIT', 'FIADO'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`p-3 rounded-2xl font-bold text-xs border flex items-center justify-center gap-1.5 transition-all ${
                      paymentMethod === method
                        ? 'bg-orange-50 border-orange-500 text-orange-600 shadow-sm font-extrabold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    } ${method === 'FIADO' ? 'col-span-2' : ''}`}
                  >
                    {method === 'PIX' || method === 'CASH' ? <DollarSign size={13} /> : method === 'FIADO' ? <BookOpen size={13} /> : <CreditCard size={13} />}
                    {method === 'CASH' ? 'Dinheiro' : method === 'CREDIT' ? 'Crédito' : method === 'DEBIT' ? 'Débito' : method === 'FIADO' ? 'Fiado' : method}
                  </button>
                ))}
              </div>
            </div>

            {/* SEÇÃO DE CÁLCULO DE TROCO (DINHEIRO) */}
            {paymentMethod === 'CASH' && (
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 animate-slide-up">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Valor Recebido (R$)</label>
                  <CurrencyInput 
                    className="w-full border border-slate-200 p-2 rounded-xl text-sm font-black outline-none focus:border-orange-500 text-slate-700 bg-white"
                    value={customerCash}
                    onChange={setCustomerCash}
                    placeholder="0,00"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Troco a Devolver</label>
                  <div className="p-2 text-sm font-black text-emerald-600">{formatCurrency(changeAmount)}</div>
                </div>
              </div>
            )}

            <div className="bg-slate-950 text-white p-4 rounded-2xl flex flex-col gap-1.5 shadow-lg border border-slate-900">
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-900 pb-1.5">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(cartTotal)}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-xs text-rose-400 border-b border-slate-900 pb-1.5">
                  <span>Desconto:</span>
                  <span>- {formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Total Final:</span>
                <span className="text-2xl font-black text-orange-400">{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 disabled:from-slate-100 disabled:to-slate-100 disabled:text-slate-400 text-white font-extrabold p-4 rounded-2xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/25 disabled:shadow-none transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm tracking-wider uppercase font-black"
            >
              RECEBER E FINALIZAR
            </button>
          </div>
        </div>
      </div>

      {/* ==========================================
          MODAL: RECIBO CUPOM TÉRMICO (MELHORIA)
         ========================================== */}
      {isReceiptModalOpen && receiptData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in print:bg-white print:p-0 print:static">
          <div className="bg-white p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-100 flex flex-col print:border-none print:shadow-none print:max-w-full print:p-0 animate-scale-in">
            
            {/* Header / Ações */}
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-dashed border-slate-200 print:hidden">
              <span className="font-black text-xs text-slate-400 uppercase tracking-wider">Cupom de Serviços</span>
              <button 
                onClick={() => setIsReceiptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-150 p-1 rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Corpo do Cupom Térmico (Simulado) */}
            <div className="font-mono text-xs text-slate-800 space-y-4 print:text-black">
              {/* Cabeçalho da Empresa */}
              <div className="text-center space-y-1">
                <h4 className="font-black text-sm tracking-widest uppercase">TCHUKA IMPORT'S</h4>
                <p className="text-[10px] text-slate-500">CNPJ: 12.345.678/0001-99</p>
                <p className="text-[10px] text-slate-500">Rua Principal, 123 - Centro</p>
                <div className="border-b border-dashed border-slate-300 my-2" />
              </div>

              {/* Informações da Venda */}
              <div className="space-y-0.5 text-[10px]">
                <p><strong>CUPOM Nº:</strong> {receiptData.saleId.toUpperCase().substring(0, 8)}</p>
                <p><strong>DATA:</strong> {receiptData.date}</p>
                <p><strong>CLIENTE:</strong> {receiptData.clientName}</p>
                <div className="border-b border-dashed border-slate-300 my-2" />
              </div>

              {/* Itens do Cupom */}
              <div className="space-y-1">
                <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase">
                  <span>Serviço</span>
                  <div className="flex gap-4">
                    <span>Qtd</span>
                    <span>Total</span>
                  </div>
                </div>
                {receiptData.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-[11px] leading-tight">
                    <span className="truncate max-w-[150px]">{item.name}</span>
                    <div className="flex gap-4 shrink-0">
                      <span>{item.quantity}</span>
                      <span>{formatCurrency(item.totalPrice)}</span>
                    </div>
                  </div>
                ))}
                <div className="border-b border-dashed border-slate-300 my-2" />
              </div>

              {/* Valores Totais */}
              <div className="space-y-1 text-right">
                <div className="flex justify-between text-[10px]">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(receiptData.subtotal)}</span>
                </div>
                {receiptData.discount > 0 && (
                  <div className="flex justify-between text-[10px] text-rose-600 font-bold">
                    <span>Desconto:</span>
                    <span>- {formatCurrency(receiptData.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-black text-slate-900 pt-1 border-t border-dashed border-slate-200">
                  <span>TOTAL A PAGAR:</span>
                  <span>{formatCurrency(receiptData.total)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                  <span>PAGAMENTO:</span>
                  <span>{receiptData.paymentMethod === 'CASH' ? 'DINHEIRO' : receiptData.paymentMethod}</span>
                </div>
                {receiptData.paymentMethod === 'CASH' && (
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>VALOR RECEBIDO:</span>
                    <span>{formatCurrency(receiptData.customerCash)}</span>
                  </div>
                )}
                {receiptData.paymentMethod === 'CASH' && receiptData.change > 0 && (
                  <div className="flex justify-between text-[10px] text-emerald-600 font-bold">
                    <span>TROCO:</span>
                    <span>{formatCurrency(receiptData.change)}</span>
                  </div>
                )}
              </div>

              {/* Mensagem de Rodapé */}
              <div className="text-center text-[10px] text-slate-400 pt-4 space-y-1">
                <p>Obrigado pela preferência!</p>
                <p>Volte Sempre.</p>
              </div>

            </div>

            {/* Rodapé do Modal (Ações) */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100 print:hidden flex-shrink-0">
              <button 
                onClick={handlePrint}
                className="w-full bg-slate-950 hover:bg-slate-900 text-white font-extrabold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md"
              >
                <Printer size={15} /> Imprimir Recibo
              </button>
              <button 
                onClick={() => setIsReceiptModalOpen(false)}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold py-3.5 rounded-2xl text-xs shadow-md"
              >
                Novo Serviço
              </button>
            </div>

          </div>
        </div>
      )}

      {showQuickClient && (
        <QuickPersonModal 
          type="client" 
          onClose={() => setShowQuickClient(false)} 
          onSuccess={(newClient) => {
            setClients([...clients, newClient]);
            setSelectedClientId(newClient.id);
            setShowQuickClient(false);
          }} 
        />
      )}
    </div>
  );
}

export default Services;