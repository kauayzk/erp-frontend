import { type ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, BookOpen, Building2, CalendarClock, ChevronLeft, CreditCard, LayoutDashboard, LogOut, Menu, Moon, Package, Receipt, ShieldAlert, ShoppingCart, Sun, Tags, Users, X } from 'lucide-react';
import { api } from '../services/api';

interface Profile { name: string; role: string; organization?: { name: string; subscriptionStatus: string; plan: string } }

export function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    api.get('/perfil').then(({ data }) => { if (active) setProfile(data); }).catch(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('devToken');
      navigate('/login');
    });
    return () => { active = false; };
  }, [navigate]);

  function logout() { localStorage.removeItem('token'); localStorage.removeItem('devToken'); navigate('/login'); }
  function restoreDevSession() { const token = localStorage.getItem('devToken'); if (token) { localStorage.setItem('token', token); localStorage.removeItem('devToken'); window.location.assign('/admin'); } }

  const menuItems = [
    { title: 'Visão geral', icon: LayoutDashboard, path: '/dashboard' },
    { title: 'Movimentações', icon: Receipt, path: '/transacoes' },
    { title: 'Contas e vencimentos', icon: CalendarClock, path: '/contas' },
    { title: 'Recebimentos', icon: BookOpen, path: '/fiados' },
    { title: 'Categorias', icon: Tags, path: '/categorias' },
    { title: 'Produtos e estoque', icon: Package, path: '/estoque' },
    { title: 'Caixa e vendas', icon: ShoppingCart, path: '/pdv' },
    { title: 'Contatos', icon: Users, path: '/contatos' },
    { title: 'Minha empresa', icon: Building2, path: '/empresa' },
    { title: 'Plano e assinatura', icon: CreditCard, path: '/assinatura' },
  ];
  if (profile?.role === 'DEV') menuItems.push({ title: 'Administração', icon: ShieldAlert, path: '/admin' });
  const isImpersonating = Boolean(localStorage.getItem('devToken'));

  return <div className="app-shell">
    {menuOpen && <button className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />}
    <aside className={menuOpen ? 'app-sidebar is-open' : 'app-sidebar'}>
      <div className="sidebar-brand"><Link to="/dashboard" className="brand"><span className="brand-mark"><BarChart3 size={20}/></span><span>GESTOR <b>SOLUTIONS</b></span></Link><button onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X/></button></div>
      <div className="workspace-card"><span>AMBIENTE</span><b>{profile?.organization?.name || (profile?.role === 'DEV' ? 'Plataforma' : 'Carregando…')}</b><small>{profile?.organization ? `${profile.organization.plan} · ${profile.organization.subscriptionStatus}` : 'Acesso administrativo'}</small></div>
      <nav><span className="nav-section-label">NAVEGAÇÃO</span>{menuItems.map((item) => { const Icon = item.icon; const active = location.pathname === item.path; return <Link key={item.path} to={item.path} className={active ? 'active' : ''} onClick={() => setMenuOpen(false)}><Icon size={18}/><span>{item.title}</span>{active && <i/>}</Link>; })}</nav>
      <div className="sidebar-footer"><button onClick={logout}><LogOut size={18}/>Sair da conta</button><small>GESTOR SOLUTIONS · v2.0</small></div>
    </aside>
    <div className="app-main">
      {isImpersonating && <div className="support-banner"><span><ShieldAlert size={17}/>Sessão de suporte na empresa de {profile?.name}.</span><button onClick={restoreDevSession}><ChevronLeft size={15}/>Voltar ao admin</button></div>}
      <header className="app-header"><button className="mobile-menu-button" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Menu/></button><div className="header-context"><span>Área de trabalho</span><b>{menuItems.find((item) => item.path === location.pathname)?.title || 'GESTOR SOLUTIONS'}</b></div><div className="header-actions"><button className="theme-button" onClick={() => setDarkMode((dark) => !dark)} aria-label="Alternar tema">{darkMode ? <Sun size={17}/> : <Moon size={17}/>}</button><div className="user-avatar">{profile?.name?.slice(0, 2).toUpperCase() || 'GS'}</div><div className="user-meta"><b>{profile?.name || 'Carregando…'}</b><span>{profile?.role || 'Usuário'}</span></div></div></header>
      <main className="app-content">{children}</main>
    </div>
  </div>;
}
