import { useState } from 'react';
import axios from 'axios';
import { ArrowRight, BarChart3, CheckCircle2, LockKeyhole, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/login', { email, password });
      localStorage.setItem('token', data.token);
      navigate(data.user?.role === 'DEV' ? '/admin' : '/dashboard');
    } catch (requestError) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.error || 'Não foi possível entrar.' : 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link to="/" className="brand auth-brand"><span className="brand-mark"><BarChart3 size={22} /></span><span>GESTOR <b>SOLUTIONS</b></span></Link>
      <section className="auth-pitch">
        <span className="eyebrow">Gestão que acompanha seu crescimento</span>
        <h1>Decisões mais seguras começam com números claros.</h1>
        <p>Centralize caixa, contas, vendas, estoque e relacionamentos em uma plataforma criada para empresas reais.</p>
        <div className="auth-points">
          {['Visão financeira em tempo real', 'Dados separados e protegidos por empresa', 'Operação simples para toda a equipe'].map((text) => <span key={text}><CheckCircle2 size={18} />{text}</span>)}
        </div>
      </section>
      <section className="auth-card-wrap">
        <form onSubmit={handleSubmit} className="auth-card">
          <div><span className="eyebrow">Área do cliente</span><h2>Bem-vindo de volta</h2><p>Acesse o painel da sua empresa.</p></div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <label><span>E-mail corporativo</span><div className="input-with-icon"><Mail size={18} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@empresa.com" autoComplete="email" required /></div></label>
          <label><span>Senha</span><div className="input-with-icon"><LockKeyhole size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" autoComplete="current-password" required /></div></label>
          <button className="primary-button" disabled={loading}>{loading ? 'Entrando…' : <>Entrar no painel <ArrowRight size={18} /></>}</button>
          <p className="auth-switch">Ainda não tem conta? <Link to="/cadastro">Teste grátis por 14 dias</Link></p>
        </form>
      </section>
    </main>
  );
}
