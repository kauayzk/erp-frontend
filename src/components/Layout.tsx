import { type ReactNode, useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Receipt, Tags, LogOut, User as UserIcon, Package, ShoppingCart, Smartphone, MonitorPlay, Users, Calendar, BookOpen, Sun, Moon, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');

  // Dark Mode state
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Busca o nome do usuário logado
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/perfil', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          setUserName(res.data.name);
          setUserRole(res.data.role);
        })
        .catch(() => handleLogout());
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('devToken');
    navigate('/');
  };

  const isImpersonating = !!localStorage.getItem('devToken');

  const restoreDevSession = () => {
    const devToken = localStorage.getItem('devToken');
    if (devToken) {
      localStorage.setItem('token', devToken);
      localStorage.removeItem('devToken');
      window.location.href = '/admin';
    }
  };

  // Array de menus corrigido (sem repetições)
  const menuItems = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { title: 'Transações', icon: Receipt, path: '/transacoes' },
    { title: 'Contas Pagar/Receber', icon: Calendar, path: '/contas' },
    { title: 'Controle de Fiados', icon: BookOpen, path: '/fiados' },
    { title: 'Categorias', icon: Tags, path: '/categorias' },
    { title: 'Estoque', icon: Package, path: '/estoque' },
    { title: 'Caixa / PDV', icon: ShoppingCart, path: '/pdv' },
    { title: 'Serviços Rápidos', icon: MonitorPlay, path: '/servicos' },
    { title: 'Clientes e Fornecedores', icon: Users, path: '/contatos' },
  ];

  if (userRole === 'DEV') {
    menuItems.push({ title: 'Painel Admin', icon: ShieldAlert, path: '/admin' });
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 font-sans text-gray-900 dark:text-slate-100 transition-colors duration-200">

      {/* SIDEBAR (Menu Lateral) */}
      <aside className="w-64 bg-slate-950 text-white flex flex-col border-r border-slate-900">
        <div className="p-6 border-b border-slate-900">
          <h1 className="text-lg font-black text-white tracking-wider flex items-center gap-2">
            <span className="bg-gradient-to-br from-orange-400 to-orange-600 p-1.5 rounded-lg text-white shadow-md shadow-orange-500/30">
              <Smartphone size={16} />
            </span>
            <span>TCHUKA <span className="text-orange-500">IMPORT'S</span></span>
          </h1>
        </div>

        <nav className="flex-1 mt-6 overflow-y-auto">
          <ul className="space-y-1.5 px-4">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                     to={item.path}
                     className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                       isActive 
                         ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/20 font-bold' 
                         : 'text-slate-400 hover:bg-slate-900 hover:text-white font-semibold'
                     }`}
                  >
                    {Icon && <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />}
                    <span className="text-sm">{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-rose-400 hover:bg-slate-900 hover:text-rose-300 rounded-xl transition-all font-bold text-sm"
          >
            <LogOut size={18} />
            <span>Sair do Sistema</span>
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL (Header + Conteúdo) */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {isImpersonating && (
          <div className="bg-gradient-to-r from-rose-500 to-red-600 text-white px-8 py-3 flex justify-between items-center z-20 shadow-md animate-slide-down">
            <div className="flex items-center gap-2 font-bold text-sm">
              <ShieldAlert size={18} className="animate-pulse" />
              <span>Acesso de Suporte: Você está na conta do cliente "{userName}".</span>
            </div>
            <button onClick={restoreDevSession} className="bg-white text-rose-600 px-4 py-1.5 rounded-lg text-xs font-black shadow-sm hover:bg-rose-50 transition-colors">
              Encerrar Acesso e Voltar
            </button>
          </div>
        )}

        {/* HEADER */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-end px-8 shadow-sm z-10 transition-colors duration-200">
          
          {/* Botão de Dark Mode */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="mr-6 p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all flex items-center gap-2 font-extrabold text-xs shadow-inner"
            title="Alternar Tema"
          >
            {darkMode ? (
              <>
                <Sun size={14} className="text-amber-500" />
                <span>Modo Claro</span>
              </>
            ) : (
              <>
                <Moon size={14} className="text-slate-500" />
                <span>Modo Escuro</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-3 border-l pl-6 border-gray-200 dark:border-slate-800">
            <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-full">
              <UserIcon size={20} className="text-slate-600 dark:text-slate-300" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-800 dark:text-slate-100">{userName || 'Carregando...'}</span>
              <span className="text-xs text-green-600 font-semibold">Online</span>
            </div>
          </div>
        </header>

        {/* CONTEÚDO */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50 dark:bg-slate-950 transition-colors duration-200">
          {children}
        </div>
      </main>

    </div>
  );
}