import { useState } from 'react';
import axios from 'axios';
import { BrowserRouter, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { api } from './services/api';
import { Dashboard } from './Dashboard';
import { Layout } from './components/Layout';
import { Categories } from './Categories';
import { Products } from './Products';
import { Bills } from './Bills';
import { Fiados } from './Fiados';

import * as POSModule from './POS';
const POS = POSModule.POS || (POSModule as any).default;

import * as ServicesModule from './Services';
const Services = (ServicesModule as any).Services || (ServicesModule as any).default;

import * as TransactionsModule from './Transactions';
const Transactions = (TransactionsModule as any).Transactions || (TransactionsModule as any).default;

import { Register } from './Register';
import Contacts from './Contacts';
import { AdminDashboard } from './AdminDashboard';

import { ShoppingBag, Check, Sparkles } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await api.post('/login', { email, password });
      localStorage.setItem('token', response.data.token);
      navigate('/dashboard');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Erro ao fazer login. Verifique as credenciais.');
      } else {
        setError('Erro ao fazer login. Verifique as credenciais.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen font-sans bg-slate-50 relative overflow-hidden dark:bg-slate-950 transition-colors duration-500">
      
      {/* Background Animations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[60%] rounded-full bg-orange-400/20 dark:bg-orange-600/10 blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[50%] rounded-full bg-orange-500/15 dark:bg-orange-500/10 blur-[100px] animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-[20%] left-[60%] w-[30%] h-[30%] rounded-full bg-amber-400/10 dark:bg-amber-600/5 blur-[80px] animate-pulse" style={{ animationDuration: '12s' }} />
      </div>

      <div className="flex w-full z-10 relative">
        {/* Left Column: Showcase */}
        <div className="hidden lg:flex lg:w-1/2 p-16 flex-col justify-between">
          <div className="flex items-center gap-3 animate-fade-in">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-orange-500/30">
              <ShoppingBag size={24} />
            </div>
            <span className="font-black text-2xl tracking-wider text-slate-900 dark:text-white">TCHUKA <span className="text-orange-500">IMPORT'S</span></span>
          </div>

          <div className="space-y-8 max-w-xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="inline-flex items-center gap-2 bg-white/60 dark:bg-white/5 backdrop-blur-md border border-orange-500/20 text-orange-600 dark:text-orange-400 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
              <Sparkles size={14} /> Sistema ERP Inteligente
            </div>
            <h1 className="text-5xl xl:text-6xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
              Sua gestão <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">sem limites.</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed font-medium">
              Tenha o controle total da sua papelaria ou importadora com um PDV rápido, gestão de estoque inteligente e controle de fiados em tempo real.
            </p>

            <div className="space-y-5 pt-4">
              {[
                { title: "PDV Ultra Rápido", desc: "Venda e imprima recibos em segundos." },
                { title: "Gestão de Fiados", desc: "Acompanhe devedores e receba pagamentos parciais." },
                { title: "Métricas Avançadas", desc: "Margem de lucro e markup calculados automaticamente." }
              ].map((feat, idx) => (
                <div key={idx} className="flex gap-4 items-center group">
                  <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-500 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all duration-300 shadow-sm">
                    <Check size={16} strokeWidth={3} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">{feat.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-sm text-slate-500 font-medium animate-fade-in" style={{ animationDelay: '0.4s' }}>
            © {new Date().getFullYear()} Tchuka Import's. Transformando negócios.
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-16">
          <div className="w-full max-w-md animate-scale-in" style={{ animationDelay: '0.1s' }}>
            
            {/* Mobile Header */}
            <div className="flex flex-col items-center mb-10 lg:hidden">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-orange-500/30 mb-4">
                <ShoppingBag size={32} />
              </div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">TCHUKA <span className="text-orange-500">IMPORT'S</span></h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">Bem-vindo de volta ao seu painel.</p>
            </div>

            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/50 dark:border-slate-800/50 p-8 sm:p-10 rounded-[2rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600" />
              
              <div className="hidden lg:block mb-8">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Acesso</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Insira suas credenciais corporativas.</p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-bold flex items-center gap-3 animate-fade-in">
                  <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="group">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 ml-1 transition-colors group-focus-within:text-orange-500">
                    E-mail Corporativo
                  </label>
                  <input
                    type="email"
                    placeholder="contato@tchuka.com"
                    className="w-full bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="group">
                  <div className="flex justify-between items-center mb-2 ml-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors group-focus-within:text-orange-500">
                      Senha
                    </label>
                    <a href="#" className="text-xs font-bold text-orange-500 hover:text-orange-600 transition-colors">Esqueceu?</a>
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-70 disabled:cursor-not-allowed text-white font-black p-4 rounded-2xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all transform hover:-translate-y-1 active:translate-y-0 text-sm mt-4 flex justify-center items-center gap-2"
                >
                  {isSubmitting ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Entrar no Sistema'
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/50 text-center">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Primeiro acesso?{' '}
                  <Link to="/cadastro" className="text-orange-500 hover:text-orange-600 font-bold hover:underline transition-all">
                    Crie sua conta
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />

        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/categorias" element={<Layout><Categories /></Layout>} />
        <Route path="/estoque" element={<Layout><Products /></Layout>} />
        <Route path="/pdv" element={<Layout><POS /></Layout>} />
        <Route path="/servicos" element={<Layout><Services /></Layout>} />
        <Route path="/contatos" element={<Layout><Contacts /></Layout>} />
        <Route path="/transacoes" element={<Layout><Transactions /></Layout>} />
        <Route path="/contas" element={<Layout><Bills /></Layout>} />
        <Route path="/fiados" element={<Layout><Fiados /></Layout>} />
        <Route path="/admin" element={<Layout><AdminDashboard /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;