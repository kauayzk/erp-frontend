import { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowRight, Check, CreditCard, ExternalLink, ShieldCheck } from 'lucide-react';
import { api } from './services/api';

interface Plan { name: string; monthlyPrice: number; description: string; features: string[] }
interface Organization { name: string; plan: string; subscriptionStatus: string; trialEndsAt: string | null; stripeCustomerId: string | null }

export default function Billing() {
  const [plans, setPlans] = useState<Record<string, Plan>>({});
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [loading, setLoading] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { api.get('/billing/status').then(({ data }) => { setPlans(data.plans); setOrganization(data.organization); setStripeConfigured(data.stripeConfigured); }).catch(() => setMessage('Não foi possível consultar sua assinatura.')); }, []);
  async function redirect(endpoint: string, body = {}) { setLoading(endpoint); setMessage(''); try { const { data } = await api.post(endpoint, body); if (data.url) window.location.assign(data.url); } catch (error) { setMessage(axios.isAxiosError(error) ? error.response?.data?.error || 'Não foi possível continuar.' : 'Não foi possível continuar.'); } finally { setLoading(''); } }
  const statusLabel: Record<string, string> = { TRIALING: 'Período de teste', ACTIVE: 'Ativa', PAST_DUE: 'Pagamento pendente', CANCELED: 'Cancelada', INCOMPLETE: 'Incompleta' };

  return <div className="page-container billing-page"><div className="page-heading"><span className="page-icon"><CreditCard/></span><div><span className="eyebrow">Cobrança transparente</span><h1>Plano e assinatura</h1><p>Escolha a estrutura certa para a fase atual da sua empresa.</p></div></div>
    {message && <div className="form-error" role="alert">{message}</div>}
    {organization && <section className="current-plan-card"><div><span>PLANO ATUAL</span><h2>{plans[organization.plan]?.name || organization.plan}</h2><p>{organization.name} · {statusLabel[organization.subscriptionStatus] || organization.subscriptionStatus}</p>{organization.trialEndsAt && organization.subscriptionStatus === 'TRIALING' && <small>Teste disponível até {new Date(organization.trialEndsAt).toLocaleDateString('pt-BR')}.</small>}</div><div><ShieldCheck/><span>Ambiente protegido</span>{organization.stripeCustomerId && <button onClick={() => redirect('/billing/portal')} disabled={Boolean(loading)}>Gerenciar cobrança <ExternalLink/></button>}</div></section>}
    {!stripeConfigured && <div className="billing-notice">O administrador ainda precisa configurar as chaves e preços Stripe no backend. Os recursos do período de teste continuam disponíveis.</div>}
    <div className="billing-grid">{Object.entries(plans).map(([id, plan]) => <article key={id} className={organization?.plan === id ? 'selected' : ''}><span>{organization?.plan === id ? 'Seu plano' : 'Plano mensal'}</span><h3>{plan.name}</h3><p>{plan.description}</p><div className="billing-price"><small>R$</small><b>{plan.monthlyPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</b><span>/mês</span></div><ul>{plan.features.map((feature) => <li key={feature}><Check/>{feature}</li>)}</ul><button onClick={() => redirect('/billing/checkout', { plan: id })} disabled={!stripeConfigured || Boolean(loading)}>{loading === '/billing/checkout' ? 'Abrindo…' : <>Assinar {plan.name}<ArrowRight/></>}</button></article>)}</div>
  </div>;
}
