import { useEffect, useState } from 'react';
import { api } from './services/api';
import { ShoppingCart, Plus, Trash2, CheckCircle, Lock, Unlock, DollarSign, CreditCard, Package, BookOpen, Printer, X } from 'lucide-react';
import { CurrencyInput } from './components/CurrencyInput';
import { QuickPersonModal } from './components/QuickPersonModal';

interface Product {
  id: string;
  name: string;
  barcode?: string | null;
  salePrice: number;
  stockQuantity: number;
}

interface CartItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

interface CashRegister {
  id: string;
  initialBalance: number;
  status: string;
}

export function POS() {
  const [cashRegister, setCashRegister] = useState<CashRegister | null>(null);
  const [initialBalance, setInitialBalance] = useState<number>(0);
  const [finalBalance, setFinalBalance] = useState<number>(0);
  const [isClosingModal, setIsClosingModal] = useState(false);
  const [isSangriaModalOpen, setIsSangriaModalOpen] = useState(false);
  const [sangriaAmount, setSangriaAmount] = useState<number>(0);
  const [sangriaReason, setSangriaReason] = useState('');
  const [isThirdPartyModalOpen, setIsThirdPartyModalOpen] = useState(false);
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState<number>(0);
  const [feeAmount, setFeeAmount] = useState<number>(2);

  // Produtos e Carrinho
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('PIX');

  // Clientes e Limite
  const [clients, setClients] = useState<any[]>([]);
  const [fiados, setFiados] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [showQuickClient, setShowQuickClient] = useState(false);

  // Melhorias POS
  const [discountType, setDiscountType] = useState<'PERCENT' | 'VALUE'>('VALUE');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [customerCash, setCustomerCash] = useState<number>(0);

  // Cupom Recibo Modal
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  // Feedback
  const [successMsg, setSuccessMsg] = useState('');

  const loadInitialData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [cashRes, prodRes, clientsRes, fiadosRes] = await Promise.all([
        api.get('/cash-registers/current', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/products', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/clients', { headers: { Authorization: `Bearer ${token}` } }),
        api.get('/fiados', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setCashRegister(cashRes.data);
      setProducts(prodRes.data);
      setClients(clientsRes.data);
      setFiados(fiadosRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleSangria = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashRegister) return;
    const token = localStorage.getItem('token');

    try {
      await api.post(
        `/cash-registers/${cashRegister.id}/sangria`,
        { amount: sangriaAmount, reason: sangriaReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccessMsg('Sangria realizada com sucesso!');
      setIsSangriaModalOpen(false);
      setSangriaAmount(0);
      setSangriaReason('');
      loadInitialData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao realizar sangria.');
    }
  };

  const handleThirdPartyBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashRegister) return;
    const token = localStorage.getItem('token');

    try {
      await api.post(
        `/cash-registers/${cashRegister.id}/third-party-bill`,
        { billTitle, billAmount, feeAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccessMsg('Recebimento de conta registrado com sucesso!');
      setIsThirdPartyModalOpen(false);
      setBillTitle('');
      setBillAmount(0);
      setFeeAmount(2);
      loadInitialData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao registrar pagamento.');
    }
  };

  const handleOpenRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await api.post(
        '/cash-registers',
        { initialBalance },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCashRegister(res.data);
      setInitialBalance(0);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao abrir caixa.');
    }
  };

  const handleCloseRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashRegister) return;
    const token = localStorage.getItem('token');
    try {
      await api.put(
        `/cash-registers/${cashRegister.id}/close`,
        { finalBalance },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCashRegister(null);
      setIsClosingModal(false);
      setFinalBalance(0);
      setCart([]);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao fechar caixa.');
    }
  };

  const handleAddToCart = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;
    const q = Number(quantity);

    if (prod.stockQuantity < q) {
      alert(`Estoque insuficiente! Restam apenas ${prod.stockQuantity} unidades.`);
      return;
    }

    const itemIndex = cart.findIndex((item) => item.productId === prod.id);

    if (itemIndex > -1) {
      const updated = [...cart];
      const newQ = updated[itemIndex].quantity + q;
      if (prod.stockQuantity < newQ) {
        alert(`Estoque insuficiente para vender ${newQ} unidades.`);
        return;
      }
      updated[itemIndex].quantity = newQ;
      updated[itemIndex].totalPrice = newQ * prod.salePrice;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          productId: prod.id,
          name: prod.name,
          unitPrice: Number(prod.salePrice),
          quantity: q,
          totalPrice: q * Number(prod.salePrice),
        },
      ]);
    }

    setSelectedProductId('');
    setQuantity('1');
  };

  const handleRemoveItem = (id: string) => {
    setCart(cart.filter((i) => i.productId !== id));
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || !cashRegister) return;

    if (paymentMethod === 'FIADO') {
      if (!selectedClientId) {
        alert('Selecione um cliente para finalizar a venda fiada.');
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

    try {
      const response = await api.post(
        '/sales',
        {
          cashRegisterId: cashRegister.id,
          paymentMethod,
          clientId: selectedClientId || null,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
          discount: discountAmount,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Prepara os dados do cupom
      setReceiptData({
        saleId: response.data.id || '---',
        clientName: clients.find(c => c.id === selectedClientId)?.name || 'Consumidor Geral',
        items: [...cart],
        subtotal: cartTotal,
        discount: discountAmount,
        total: finalTotal,
        paymentMethod,
        customerCash: paymentMethod === 'CASH' ? Number(customerCash) : 0,
        change: changeAmount,
        date: new Date().toLocaleString('pt-BR'),
      });

      setSuccessMsg('Venda concluída e baixada no estoque!');
      setCart([]);
      setSelectedClientId('');
      setPaymentMethod('PIX');
      setDiscountValue(0);
      setCustomerCash(0);
      setIsReceiptModalOpen(true);
      loadInitialData();
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao finalizar a venda.');
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const cartTotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);

  // Cálculos de desconto e troco
  const discountAmount = discountType === 'PERCENT'
    ? cartTotal * ((discountValue || 0) / 100)
    : (discountValue || 0);

  const finalTotal = Math.max(0, cartTotal - discountAmount);

  const changeAmount = paymentMethod === 'CASH' && (customerCash || 0) > 0
    ? Math.max(0, (customerCash || 0) - finalTotal)
    : 0;

  // Imprimir Cupom
  const handlePrint = () => {
    window.print();
  };

  // ==========================================
  // ESTADO 1: CAIXA FECHADO
  // ==========================================
  if (!cashRegister) {
    return (
      <div className="max-w-md mx-auto mt-16 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center animate-scale-in">
        <div className="bg-orange-50 p-5 rounded-3xl inline-flex mb-4 text-orange-500 shadow-inner">
          <Lock size={36} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Caixa Fechado</h2>
        <p className="text-slate-500 text-sm mt-2 mb-6 font-medium">
          Para iniciar as vendas do dia, informe o valor do troco inicial disponível na gaveta.
        </p>

        <form onSubmit={handleOpenRegister} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Troco Inicial (R$)</label>
            <CurrencyInput
              placeholder="0,00"
              className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold"
              value={initialBalance}
              onChange={setInitialBalance}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold p-4 rounded-2xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 text-sm"
          >
            <Unlock size={18} />
            Abrir Caixa Agora
          </button>
        </form>
      </div>
    );
  }

  // ==========================================
  // ESTADO 2: PDV / CAIXA ABERTO
  // ==========================================
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in print:hidden">
      {/* Barra superior do Caixa */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 hover:shadow-md transition-all">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-xl text-emerald-700 dark:text-emerald-400 font-extrabold text-xs flex items-center gap-2 border border-emerald-100 dark:border-emerald-500/20">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            CAIXA ABERTO
          </div>
          <span className="text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
            Troco: <span className="text-slate-800 dark:text-white font-extrabold">{formatCurrency(Number(cashRegister.initialBalance))}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
          <button
            onClick={() => setIsThirdPartyModalOpen(true)}
            className="text-xs font-bold bg-orange-50 dark:bg-orange-500/10 hover:bg-orange-100 dark:hover:bg-orange-500/20 text-orange-700 dark:text-orange-400 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 border border-orange-200/50 dark:border-orange-500/20"
          >
            <CreditCard size={14} />
            <span>Receber Conta</span>
          </button>

          <button
            onClick={() => setIsSangriaModalOpen(true)}
            className="text-xs font-bold bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 border border-amber-200/50 dark:border-amber-500/20"
          >
            <DollarSign size={14} />
            <span>Fazer Sangria</span>
          </button>

          <button
            onClick={() => setIsClosingModal(true)}
            className="text-xs font-bold bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 border border-slate-100 dark:border-slate-700 hover:border-rose-100 dark:hover:border-rose-900/50"
          >
            <Lock size={14} /> Fechar Caixa
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-4 rounded-2xl font-bold text-center flex items-center justify-center gap-2 shadow-lg animate-bounce">
          <CheckCircle size={20} /> {successMsg}
        </div>
      )}

      {/* Grid Principal do PDV */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* COLUNA ESQUERDA: Lançamento de Itens */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-5 self-start hover:shadow-md transition-all">
          <h3 className="font-extrabold text-lg text-slate-800 flex items-center gap-2">
            <Package className="text-orange-500" size={20} /> Bipar / Buscar Produto
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Selecione o Produto *</label>
              <select
                className="w-full border border-slate-200 p-3.5 rounded-2xl bg-white text-slate-800 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="">-- Digite ou selecione --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stockQuantity === 0}>
                    {p.name} (Estoque: {p.stockQuantity}) - R$ {Number(p.salePrice).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Quantidade</label>
                <input
                  type="number"
                  min="1"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none text-center font-black text-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!selectedProductId}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-slate-100 disabled:to-slate-100 disabled:text-slate-400 text-white font-extrabold p-3.5 rounded-2xl transition-all shadow-lg shadow-orange-500/10 hover:shadow-orange-500/25 disabled:shadow-none flex items-center justify-center gap-2 h-[54px] text-sm"
                >
                  <Plus size={18} /> Lançar Item
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA: Cupom / Carrinho */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div>
            <h3 className="font-extrabold text-lg text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShoppingCart className="text-orange-500" size={20} /> Cupom da Venda
            </h3>

            {cart.length === 0 ? (
              <div className="text-center py-12 text-slate-400 space-y-2">
                <ShoppingCart size={40} className="mx-auto opacity-30 animate-pulse" />
                <p className="text-sm font-semibold">Nenhum item adicionado à venda.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.productId} className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 animate-slide-up">
                    <div>
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{item.name}</p>
                      <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-0.5">
                        {item.quantity}x {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-sm text-orange-500 dark:text-orange-400">{formatCurrency(item.totalPrice)}</span>
                      <button onClick={() => handleRemoveItem(item.productId)} className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors p-1 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rodapé do Cupom (Pagamento e Finalização) */}
          <div className="border-t border-slate-100 pt-4 mt-6 space-y-4">
            {/* Seleção do Cliente */}
            <div>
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
                className="w-full border border-slate-200 p-3 rounded-2xl bg-white text-slate-800 font-bold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-xs"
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

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Forma de Pagamento</label>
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
              type="button"
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 disabled:from-slate-100 disabled:to-slate-100 disabled:text-slate-400 text-white font-extrabold p-4 rounded-2xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/25 disabled:shadow-none transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm tracking-wider uppercase font-black"
            >
              CONCLUIR VENDA
            </button>
          </div>
        </div>

      </div>

      {/* MODAL DE FECHAR CAIXA */}
      {isClosingModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full animate-scale-in border border-slate-100">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1">Encerrar o Caixa</h3>
            <p className="text-xs font-semibold text-slate-400 mb-4">Conte o dinheiro na gaveta e digite o montante total encontrado.</p>

            <form onSubmit={handleCloseRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Total em Gaveta (R$)</label>
                <CurrencyInput
                  placeholder="0,00"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none font-black text-lg focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15 transition-all mt-1"
                  value={finalBalance}
                  onChange={setFinalBalance}
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsClosingModal(false)} className="w-full bg-slate-100 font-bold p-3.5 rounded-2xl text-slate-700 text-xs transition-colors hover:bg-slate-200">Cancelar</button>
                <button type="submit" className="w-full bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-extrabold p-3.5 rounded-2xl shadow-lg shadow-rose-500/25 transition-all text-xs">Encerrar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SANGRIA */}
      {isSangriaModalOpen && (
        <div className="fixed inset-0 bg-slate-955/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full animate-scale-in border border-slate-100">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1">Sangria de Caixa</h3>
            <p className="text-xs font-semibold text-slate-400 mb-4">Retira dinheiro do caixa para segurança ou pagamentos avulsos.</p>

            <form onSubmit={handleSangria} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Valor da Retirada (R$) *</label>
                <CurrencyInput
                  placeholder="0,00"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none font-black text-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all mt-1"
                  value={sangriaAmount}
                  onChange={setSangriaAmount}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Motivo / Destino</label>
                <input
                  type="text"
                  placeholder="Ex: Sangria de segurança ou Água"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none text-sm font-semibold focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all mt-1"
                  value={sangriaReason}
                  onChange={(e) => setSangriaReason(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsSangriaModalOpen(false)} className="w-full bg-slate-100 font-bold p-3.5 rounded-2xl text-slate-700 text-xs transition-colors hover:bg-slate-200">Cancelar</button>
                <button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold p-3.5 rounded-2xl shadow-lg shadow-amber-500/25 transition-all text-xs">Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE RECEBIMENTO DE CONTAS */}
      {isThirdPartyModalOpen && (
        <div className="fixed inset-0 bg-slate-955/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full animate-scale-in border border-slate-100">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1">Recebimento de Contas</h3>
            <p className="text-xs font-semibold text-slate-400 mb-4">Registre o pagamento de boletos de clientes com acréscimo de taxa da loja.</p>

            <form onSubmit={handleThirdPartyBill} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase">Descrição da Conta *</label>
                <input
                  type="text"
                  placeholder="Ex: Conta de Luz - João"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none text-sm font-semibold focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all mt-1"
                  value={billTitle}
                  onChange={(e) => setBillTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Valor do Boleto (R$) *</label>
                  <CurrencyInput
                    placeholder="0,00"
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none font-bold text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all mt-1"
                    value={billAmount}
                    onChange={setBillAmount}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase">Taxa de Serviço (R$)</label>
                  <CurrencyInput
                    placeholder="2,00"
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none font-bold text-emerald-600 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all mt-1"
                    value={feeAmount}
                    onChange={setFeeAmount}
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-dashed border-slate-200 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Total a Cobrar:</span>
                <span className="font-black text-slate-900 text-lg">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                    (Number(billAmount) || 0) + (Number(feeAmount) || 0)
                  )}
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsThirdPartyModalOpen(false)} className="w-full bg-slate-100 font-bold p-3.5 rounded-2xl text-slate-700 text-xs transition-colors hover:bg-slate-200">Cancelar</button>
                <button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold p-3.5 rounded-2xl shadow-lg shadow-orange-500/25 transition-all text-xs">Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: RECIBO CUPOM TÉRMICO (MELHORIA)
         ========================================== */}
      {isReceiptModalOpen && receiptData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in print:bg-white print:p-0 print:static">
          <div className="bg-white p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-100 flex flex-col print:border-none print:shadow-none print:max-w-full print:p-0 animate-scale-in">
            
            {/* Header / Ações */}
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-dashed border-slate-200 print:hidden">
              <span className="font-black text-xs text-slate-400 uppercase tracking-wider">Cupom de Venda</span>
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
                  <span>Item</span>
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
                Nova Venda
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL DE QUICK PERSON */}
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

export default POS;