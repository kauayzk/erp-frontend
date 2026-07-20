import { useState, useEffect } from 'react';
import { api } from './services/api';
import { Users, DollarSign, Activity, Trash2, AlertTriangle, User as UserIcon, ExternalLink } from 'lucide-react';

interface SystemStats {
  totalUsers: number;
  totalOrganizations: number;
  totalSalesVolume: number;
  totalTransactionsVolume: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  organization?: { name: string; plan: string; subscriptionStatus: string } | null;
  _count: {
    products: number;
    clients: number;
    transactions: number;
    sales: number;
  };
}

export function AdminDashboard() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats', { headers }),
        api.get('/admin/users', { headers })
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error("Erro ao buscar dados do admin:", error);
      alert('Erro ao carregar dados do sistema. Você tem permissão de DEV?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (user: User) => {
    const warning = user.role === 'OWNER'
      ? `ATENÇÃO: excluir ${user.name} também excluirá definitivamente a empresa ${user.organization?.name || ''} e seus dados. Deseja continuar?`
      : `Remover o colaborador ${user.name}? O histórico financeiro será preservado e transferido ao responsável da empresa.`;
    if (!window.confirm(warning)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await api.delete(`/admin/users/${user.id}`, { headers: { Authorization: `Bearer ${token}` } });
      alert('Usuário apagado com sucesso.');
      fetchAdminData();
    } catch (error) {
      console.error(error);
      alert('Erro ao apagar usuário.');
    }
  };

  const handleImpersonate = async (id: string, name: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.post(`/admin/impersonate/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });

      // Save DEV token before overwriting
      localStorage.setItem('devToken', token as string);
      // Impersonate
      localStorage.setItem('token', response.data.token);

      alert(`Você agora está acessando a conta de "${name}".`);
      window.location.href = '/dashboard';
    } catch (error) {
      console.error(error);
      alert('Erro ao tentar acessar a loja.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-500/30">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Painel DEV Master</h1>
          <p className="text-slate-500 font-medium">Controle total da plataforma. Ações aqui são irreversíveis.</p>
        </div>
      </div>

      {/* METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Empresas / Usuários</p>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white">{stats?.totalOrganizations || 0} / {stats?.totalUsers || 0}</h3>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-500/10 text-blue-600 rounded-xl">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Volume de Vendas (PDV)</p>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats?.totalSalesVolume || 0)}
              </h3>
            </div>
            <div className="p-3 bg-green-50 dark:bg-green-500/10 text-green-600 rounded-xl">
              <DollarSign size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Transações (Extrato)</p>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats?.totalTransactionsVolume || 0)}
              </h3>
            </div>
            <div className="p-3 bg-purple-50 dark:bg-purple-500/10 text-purple-600 rounded-xl">
              <Activity size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Lojas Cadastradas no Sistema</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-6 py-4 font-bold">Empresa / E-mail</th>
                <th className="px-6 py-4 font-bold text-center">Produtos</th>
                <th className="px-6 py-4 font-bold text-center">Vendas</th>
                <th className="px-6 py-4 font-bold text-center">Data Registro</th>
                <th className="px-6 py-4 font-bold text-right">Ações de Risco</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                        <UserIcon size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{user.name}</p>
                        <p className="text-sm text-slate-500">{user.email}</p>
                        {user.organization && <p className="text-xs text-emerald-600 font-bold">{user.organization.name} · {user.organization.plan}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-600 dark:text-slate-300">
                    {user._count.products}
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-600 dark:text-slate-300">
                    {user._count.sales}
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-slate-500">
                    {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    {user.role !== 'DEV' && (
                      <>
                        <button
                          onClick={() => handleImpersonate(user.id, user.name)}
                          className="p-2 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
                          title="Acessar Loja como este Usuário"
                        >
                          <ExternalLink size={20} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Apagar Empresa"
                        >
                          <Trash2 size={20} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
