import { useEffect, useState } from 'react';
import { api } from './services/api';
import {
  Users, Building2, Plus, Trash2, Search,
  Phone, Mail, FileText, MapPin, X, UserPlus, Briefcase, Pencil
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  document?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
  creditLimit?: number | null;
  createdAt?: string;
}

const emptyForm = {
  name: '',
  document: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
  creditLimit: '500.00',
};

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
}

export default function Contacts() {
  const [activeTab, setActiveTab] = useState<'clients' | 'suppliers'>('clients');
  const [clients, setClients] = useState<Contact[]>([]);
  const [suppliers, setSuppliers] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [clientsRes, suppliersRes] = await Promise.all([
        api.get('/clients', { headers: getAuthHeaders() }),
        api.get('/suppliers', { headers: getAuthHeaders() }),
      ]);
      setClients(clientsRes.data);
      setSuppliers(suppliersRes.data);
    } catch (err) {
      console.error('Erro ao carregar contatos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (contact: Contact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      document: contact.document || '',
      phone: contact.phone || '',
      email: contact.email || '',
      address: contact.address || '',
      notes: contact.notes || '',
      creditLimit: String(contact.creditLimit ?? '500.00'),
    });
    setError('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name: form.name,
      document: form.document || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      ...(activeTab === 'clients' ? {
        notes: form.notes || null,
        creditLimit: Number(form.creditLimit || 0)
      } : {}),
    };

    try {
      if (editingId) {
        const endpoint = activeTab === 'clients' ? `/clients/${editingId}` : `/suppliers/${editingId}`;
        await api.put(endpoint, payload, { headers: getAuthHeaders() });
      } else {
        const endpoint = activeTab === 'clients' ? '/clients' : '/suppliers';
        await api.post(endpoint, payload, { headers: getAuthHeaders() });
      }
      handleCloseModal();
      loadData();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erro ao salvar. Verifique os dados.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, type: 'clients' | 'suppliers') => {
    const label = type === 'clients' ? 'este cliente' : 'este fornecedor';
    if (!window.confirm(`Tem certeza que deseja excluir ${label}?`)) return;

    const endpoint = type === 'clients' ? `/clients/${id}` : `/suppliers/${id}`;
    try {
      await api.delete(endpoint, { headers: getAuthHeaders() });
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Erro ao excluir. Pode haver registros vinculados.');
    }
  };

  const currentList = activeTab === 'clients' ? clients : suppliers;
  const filtered = currentList.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
    (c.document && c.document.includes(search)) ||
    (c.phone && c.phone.includes(search))
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">

      {/* CABEÇALHO */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 border border-emerald-100">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Contatos</h1>
            <p className="text-slate-500 text-sm font-medium mt-0.5">Gerencie clientes e fornecedores</p>
          </div>
        </div>
        <button
          onClick={handleOpenModal}
          className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-5 py-3 rounded-2xl font-extrabold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 text-sm"
        >
          <UserPlus size={18} />
          {activeTab === 'clients' ? 'Novo Cliente' : 'Novo Fornecedor'}
        </button>
      </div>

      {/* ABAS */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        <button
          onClick={() => { setActiveTab('clients'); setSearch(''); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'clients'
            ? 'bg-white text-emerald-600 shadow-sm font-extrabold'
            : 'text-slate-500 hover:text-slate-700'
            }`}
        >
          <Users size={16} />
          Clientes
          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold tracking-wider ${activeTab === 'clients' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-200 text-slate-500'
            }`}>
            {clients.length}
          </span>
        </button>
        <button
          onClick={() => { setActiveTab('suppliers'); setSearch(''); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'suppliers'
            ? 'bg-white text-emerald-600 shadow-sm font-extrabold'
            : 'text-slate-500 hover:text-slate-700'
            }`}
        >
          <Building2 size={16} />
          Fornecedores
          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold tracking-wider ${activeTab === 'suppliers' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-200 text-slate-500'
            }`}>
            {suppliers.length}
          </span>
        </button>
      </div>

      {/* BARRA DE BUSCA */}
      <div className="relative bg-white p-1 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3 hover:shadow-md transition-all">
        <Search size={18} className="absolute left-4 text-slate-400" />
        <input
          type="text"
          placeholder={`Buscar ${activeTab === 'clients' ? 'clientes' : 'fornecedores'} por nome, e-mail, documento...`}
          className="w-full pl-10 pr-4 py-3 outline-none text-sm text-slate-800 font-semibold bg-transparent placeholder-slate-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABELA */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-semibold text-sm">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Carregando...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            {activeTab === 'clients'
              ? <Users size={48} className="text-slate-200 mx-auto mb-3" />
              : <Building2 size={48} className="text-slate-200 mx-auto mb-3" />
            }
            <p className="text-slate-500 font-bold">
              {search
                ? 'Nenhum resultado encontrado para sua busca.'
                : `Nenhum ${activeTab === 'clients' ? 'cliente' : 'fornecedor'} cadastrado ainda.`}
            </p>
            {!search && (
              <button
                onClick={handleOpenModal}
                className="mt-3 text-emerald-500 font-extrabold text-sm hover:underline"
              >
                Cadastrar o primeiro â†’
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="p-4 pl-6 font-bold">Nome</th>
                {activeTab === 'clients' && <th className="p-4 font-bold">Limite Fiado</th>}
                <th className="p-4 font-bold">Documento</th>
                <th className="p-4 font-bold">Telefone</th>
                <th className="p-4 font-bold">E-mail</th>
                <th className="p-4 font-bold">Endereço</th>
                <th className="p-4 pr-6 font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((contact) => (
                <tr
                  key={contact.id}
                  className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-2xl flex items-center justify-center font-black text-xs flex-shrink-0 border ${
                        activeTab === 'clients'
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {contact.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{contact.name}</p>
                        {activeTab === 'clients' && contact.notes && (
                          <p className="text-xs text-slate-400 font-semibold truncate max-w-[180px]" title={contact.notes}>{contact.notes}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  {activeTab === 'clients' && (
                    <td className="p-4">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-lg">
                        R$ {Number(contact.creditLimit ?? 0).toFixed(2)}
                      </span>
                    </td>
                  )}
                  <td className="p-4">
                    {contact.document ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <FileText size={14} className="text-slate-400" />
                        {contact.document}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">â€”</span>
                    )}
                  </td>
                  <td className="p-4">
                    {contact.phone ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <Phone size={14} className="text-slate-400" />
                        {contact.phone}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">â€”</span>
                    )}
                  </td>
                  <td className="p-4">
                    {contact.email ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <Mail size={14} className="text-slate-400" />
                        {contact.email}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">â€”</span>
                    )}
                  </td>
                  <td className="p-4">
                    {contact.address ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <MapPin size={14} className="text-slate-400 flex-shrink-0" />
                        <span className="truncate max-w-[150px]" title={contact.address}>{contact.address}</span>
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">â€”</span>
                    )}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => handleOpenEditModal(contact)}
                        className="text-slate-400 hover:text-emerald-500 p-2 rounded-xl transition-all"
                        title="Editar"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(contact.id, activeTab)}
                        className="text-slate-400 hover:text-rose-600 p-2 rounded-xl transition-all"
                        title="Excluir"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL REUTILIZÁVEL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={handleCloseModal}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 animate-scale-in border border-slate-100">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl border ${
                  activeTab === 'clients' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                }`}>
                  {activeTab === 'clients'
                    ? <UserPlus size={20} />
                    : <Briefcase size={20} />
                  }
                </div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {editingId
                    ? (activeTab === 'clients' ? 'Editar Cliente' : 'Editar Fornecedor')
                    : (activeTab === 'clients' ? 'Novo Cliente' : 'Novo Fornecedor')
                  }
                </h2>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nome <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                  placeholder={activeTab === 'clients' ? 'Nome do cliente' : 'Razão social / Nome'}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    CPF / CNPJ
                  </label>
                  <input
                    type="text"
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                    placeholder="000.000.000-00"
                    value={form.document}
                    onChange={(e) => setForm({ ...form, document: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Telefone
                  </label>
                  <input
                    type="text"
                    className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                    placeholder="(00) 90000-0000"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                  placeholder="contato@exemplo.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Endereço
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                  placeholder="Rua, número, bairro..."
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>

              {activeTab === 'clients' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Limite de Fiado (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                      placeholder="Ex: 500.00"
                      value={form.creditLimit}
                      onChange={(e) => setForm({ ...form, creditLimit: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Observações
                    </label>
                    <input
                      type="text"
                      className="w-full border border-slate-200 p-3.5 rounded-2xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all text-sm font-semibold"
                      placeholder="Obs. do cliente"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* Botões */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="w-full bg-slate-100 text-slate-700 p-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white p-4 rounded-2xl font-extrabold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-60 text-sm"
                >
                  {saving ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    editingId ? <Pencil size={16} /> : <Plus size={16} />
                  )}
                  {saving ? 'Salvando...' : (editingId ? 'Salvar Alterações' : 'Cadastrar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
