import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Building2, CheckCircle2, Save, Trash2, UserPlus, Users } from 'lucide-react';
import { api } from './services/api';

interface OrganizationForm { name: string; document: string; industry: string; phone: string; email: string }
interface Member { id: string; name: string; email: string; role: string }
const emptyForm: OrganizationForm = { name: '', document: '', industry: '', phone: '', email: '' };
const roleNames: Record<string, string> = { OWNER: 'Responsável', MANAGER: 'Gestor', FINANCE: 'Financeiro', CASHIER: 'Caixa', ATTENDANT: 'Atendimento', VIEWER: 'Consulta' };

export default function Organization() {
  const [form, setForm] = useState(emptyForm);
  const [members, setMembers] = useState<Member[]>([]);
  const [currentRole, setCurrentRole] = useState('');
  const [newMember, setNewMember] = useState({ name: '', email: '', password: '', role: 'VIEWER' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [{ data: organization }, { data: profile }] = await Promise.all([api.get('/organization'), api.get('/perfil')]);
      setForm({ name: organization.name || '', document: organization.document || '', industry: organization.industry || '', phone: organization.phone || '', email: organization.email || '' });
      setCurrentRole(profile.role);
      if (profile.role === 'OWNER' || profile.role === 'MANAGER') setMembers((await api.get('/users')).data);
    } catch { setError('Não foi possível carregar os dados da empresa.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const failure = (value: unknown, fallback: string) => axios.isAxiosError(value) ? value.response?.data?.error || fallback : fallback;
  function update(field: keyof OrganizationForm, value: string) { setForm((current) => ({ ...current, [field]: value })); }
  async function save(event: React.FormEvent) { event.preventDefault(); setMessage(''); setError(''); try { await api.put('/organization', form); setMessage('Dados atualizados com sucesso.'); } catch (request) { setError(failure(request, 'Não foi possível salvar.')); } }
  async function createMember(event: React.FormEvent) { event.preventDefault(); setMessage(''); setError(''); try { await api.post('/users', newMember); setNewMember({ name: '', email: '', password: '', role: 'VIEWER' }); setMembers((await api.get('/users')).data); setMessage('Colaborador adicionado com sucesso.'); } catch (request) { setError(failure(request, 'Não foi possível adicionar o colaborador.')); } }
  async function updateRole(id: string, role: string) { try { await api.patch(`/users/${id}`, { role }); setMembers((current) => current.map((member) => member.id === id ? { ...member, role } : member)); } catch (request) { setError(failure(request, 'Não foi possível alterar a permissão.')); } }
  async function removeMember(member: Member) { if (!window.confirm(`Remover ${member.name} da equipe? O histórico será preservado.`)) return; try { await api.delete(`/users/${member.id}`); setMembers((current) => current.filter((item) => item.id !== member.id)); } catch (request) { setError(failure(request, 'Não foi possível remover o colaborador.')); } }

  if (loading) return <div className="page-container">Carregando…</div>;
  return <div className="page-container organization-page">
    <div className="page-heading"><span className="page-icon"><Building2/></span><div><span className="eyebrow">Configurações</span><h1>Minha empresa</h1><p>Identidade da operação, equipe e permissões em um só lugar.</p></div></div>
    {error && <div className="form-error">{error}</div>}{message && <div className="form-success"><CheckCircle2/>{message}</div>}
    <form className="settings-card" onSubmit={save}><h2>Dados da empresa</h2><div className="form-grid"><label><span>Nome da empresa</span><input value={form.name} onChange={(e) => update('name', e.target.value)} required/></label><label><span>CNPJ / documento</span><input value={form.document} onChange={(e) => update('document', e.target.value)}/></label><label><span>Segmento</span><input value={form.industry} onChange={(e) => update('industry', e.target.value)}/></label><label><span>Telefone</span><input value={form.phone} onChange={(e) => update('phone', e.target.value)}/></label></div><label><span>E-mail da empresa</span><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)}/></label><button className="primary-button"><Save/>Salvar alterações</button></form>
    {(currentRole === 'OWNER' || currentRole === 'MANAGER') && <section className="settings-card team-card"><div className="team-heading"><div><span className="eyebrow"><Users/>Equipe</span><h2>Colaboradores e acessos</h2></div><span>{members.length} usuário(s)</span></div><div className="member-list">{members.map((member) => <article key={member.id}><span className="member-avatar">{member.name.slice(0, 2).toUpperCase()}</span><div><b>{member.name}</b><small>{member.email}</small></div>{member.role === 'OWNER' || currentRole !== 'OWNER' ? <span className="role-badge">{roleNames[member.role] || member.role}</span> : <><select value={member.role} onChange={(e) => updateRole(member.id, e.target.value)}><option value="MANAGER">Gestor</option><option value="FINANCE">Financeiro</option><option value="CASHIER">Caixa</option><option value="ATTENDANT">Atendimento</option><option value="VIEWER">Consulta</option></select><button className="delete-member" onClick={() => removeMember(member)} aria-label={`Remover ${member.name}`}><Trash2/></button></>}</article>)}</div>
      {currentRole === 'OWNER' && <form className="member-form" onSubmit={createMember}><h3><UserPlus/>Adicionar colaborador</h3><div className="form-grid"><label><span>Nome</span><input value={newMember.name} onChange={(e) => setNewMember((current) => ({ ...current, name: e.target.value }))} required/></label><label><span>E-mail</span><input type="email" value={newMember.email} onChange={(e) => setNewMember((current) => ({ ...current, email: e.target.value }))} required/></label><label><span>Senha inicial</span><input type="password" minLength={8} value={newMember.password} onChange={(e) => setNewMember((current) => ({ ...current, password: e.target.value }))} required/></label><label><span>Permissão</span><select value={newMember.role} onChange={(e) => setNewMember((current) => ({ ...current, role: e.target.value }))}><option value="MANAGER">Gestor</option><option value="FINANCE">Financeiro</option><option value="CASHIER">Caixa</option><option value="ATTENDANT">Atendimento</option><option value="VIEWER">Consulta</option></select></label></div><button className="primary-button"><UserPlus/>Adicionar à equipe</button></form>}
    </section>}
  </div>;
}
