import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, ArrowRight, BarChart3, Building2, CheckCircle2, LockKeyhole, Mail, User } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from './services/api';

const validPlans = ['STARTER', 'PROFESSIONAL', 'BUSINESS'] as const;

export default function Register() {
  const [params] = useSearchParams();
  const requestedPlan = params.get('plano');
  const [form, setForm] = useState({ name: '', companyName: '', industry: '', email: '', password: '', plan: validPlans.includes(requestedPlan as typeof validPlans[number]) ? requestedPlan! : 'PROFESSIONAL' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field: keyof typeof form, value: string) { setForm((current) => ({ ...current, [field]: value })); }
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await api.post('/register', form);
      localStorage.setItem('token', data.token);
      navigate('/dashboard');
    } catch (requestError) {
      setError(axios.isAxiosError(requestError) ? requestError.response?.data?.error || 'Não foi possível criar a conta.' : 'Não foi possível criar a conta.');
    } finally { setLoading(false); }
  }

  return <main className="register-shell">
    <Link to="/" className="back-link"><ArrowLeft size={17}/> Voltar ao site</Link>
    <section className="register-intro"><Link to="/" className="brand"><span className="brand-mark"><BarChart3 size={22}/></span><span>GESTOR <b>SOLUTIONS</b></span></Link><div><span className="eyebrow">14 dias grátis</span><h1>Coloque sua gestão no controle.</h1><p>Crie o ambiente seguro da sua empresa e comece hoje. Você não precisa cadastrar cartão.</p>{['Plano Profissional liberado no período de teste', 'Seus dados separados dos demais clientes', 'Cancele ou escolha outro plano quando quiser'].map((item) => <span className="register-benefit" key={item}><CheckCircle2/>{item}</span>)}</div></section>
    <section className="register-card-wrap"><form onSubmit={handleSubmit} className="register-card"><div><span className="eyebrow">Crie sua conta</span><h2>Conte um pouco sobre você</h2></div>{error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-grid"><label><span>Seu nome</span><div className="input-with-icon"><User/><input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Nome completo" required/></div></label><label><span>Nome da empresa</span><div className="input-with-icon"><Building2/><input value={form.companyName} onChange={(e) => update('companyName', e.target.value)} placeholder="Minha empresa" required/></div></label></div>
      <label><span>Segmento</span><select value={form.industry} onChange={(e) => update('industry', e.target.value)}><option value="">Selecione (opcional)</option><option>Comércio</option><option>Serviços</option><option>Distribuição</option><option>Escritório</option><option>Indústria</option><option>Outro</option></select></label>
      <label><span>E-mail corporativo</span><div className="input-with-icon"><Mail/><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="voce@empresa.com" required/></div></label>
      <label><span>Senha</span><div className="input-with-icon"><LockKeyhole/><input type="password" minLength={8} value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Mínimo de 8 caracteres" required/></div></label>
      <label><span>Plano após o teste</span><select value={form.plan} onChange={(e) => update('plan', e.target.value)}><option value="STARTER">Essencial — R$ 49,90/mês</option><option value="PROFESSIONAL">Profissional — R$ 99,90/mês</option><option value="BUSINESS">Empresarial — R$ 199,90/mês</option></select></label>
      <button className="primary-button" disabled={loading}>{loading ? 'Criando ambiente…' : <>Criar conta e começar <ArrowRight/></>}</button><small>Ao continuar, você concorda com o uso responsável da plataforma.</small><p className="auth-switch">Já possui uma conta? <Link to="/login">Entrar</Link></p>
    </form></section>
  </main>;
}
