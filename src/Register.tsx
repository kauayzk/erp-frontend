import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { api } from './services/api';
import { UserPlus, Mail, Lock, User as UserIcon, ArrowLeft } from 'lucide-react';

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    try {
      await api.post('/register', { name, email, password });
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Erro ao criar conta. Verifique os dados.');
      } else {
        setError('Erro interno no servidor.');
      }
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 overflow-hidden text-slate-200">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-orange-600/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-orange-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }} />

      {/* Back Button */}
      <Link 
        to="/" 
        className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 transition-all font-semibold text-sm group"
      >
        <ArrowLeft size={18} className="transform group-hover:-translate-x-1 transition-transform" />
        Voltar para o Login
      </Link>

      <div className="relative w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl space-y-6 animate-scale-in">
        
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
            <UserPlus size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">CRIAR <span className="text-orange-500">CONTA</span></h1>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mt-1">Acesso ao Painel TCHUKA IMPORT'S</p>
          </div>
        </div>

        {error && (
          <p className="text-rose-500 text-xs font-bold text-center bg-rose-500/10 border border-rose-500/20 p-3 rounded-2xl animate-fade-in">
            {error}
          </p>
        )}
        {success && (
          <p className="text-emerald-500 text-xs font-bold text-center bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl animate-fade-in">
            Conta criada com sucesso! Redirecionando...
          </p>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
              <UserIcon size={14} className="text-slate-500" />
              Nome Completo
            </label>
            <input
              type="text"
              placeholder="Ex: João Silva"
              className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold text-white placeholder-slate-650"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Mail size={14} className="text-slate-500" />
              E-mail corporativo
            </label>
            <input
              type="email"
              placeholder="seuemail@tchuka.com"
              className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold text-white placeholder-slate-650"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Lock size={14} className="text-slate-500" />
              Senha de acesso
            </label>
            <input
              type="password"
              placeholder="••••••••••••"
              className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all text-sm font-semibold text-white placeholder-slate-650"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1.5 ml-1">Mínimo de 6 caracteres</p>
          </div>

          <button 
            type="submit" 
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold p-4 rounded-2xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 tracking-wide text-sm mt-2"
          >
            Finalizar Cadastro
          </button>
        </form>

        <p className="text-center text-xs font-bold text-slate-500">
          Já tem uma conta?{' '}
          <Link to="/" className="text-orange-500 hover:text-orange-600 hover:underline">
            Faça Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;