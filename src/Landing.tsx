import { ArrowRight, BarChart3, Check, CheckCircle2, Landmark, Menu, PackageCheck, ShieldCheck, Sparkles, TrendingUp, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const plans = [
  { id: 'STARTER', name: 'Essencial', price: '49,90', text: 'Para profissionais e pequenos negócios.', features: ['Fluxo de caixa', 'Contas a pagar e receber', 'Clientes e fornecedores', 'Até 2 usuários'] },
  { id: 'PROFESSIONAL', name: 'Profissional', price: '99,90', text: 'Para empresas que querem crescer com controle.', featured: true, features: ['Tudo do Essencial', 'Estoque e vendas', 'Indicadores avançados', 'Até 8 usuários'] },
  { id: 'BUSINESS', name: 'Empresarial', price: '199,90', text: 'Para operações maiores e equipes completas.', features: ['Tudo do Profissional', 'Usuários ilimitados', 'Permissões avançadas', 'Suporte prioritário'] },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <Link to="/" className="brand"><span className="brand-mark"><BarChart3 size={21} /></span><span>GESTOR <b>SOLUTIONS</b></span></Link>
        <button className="nav-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Abrir menu">{menuOpen ? <X /> : <Menu />}</button>
        <div className={menuOpen ? 'nav-links is-open' : 'nav-links'}>
          <a href="#recursos">Recursos</a><a href="#planos">Planos</a><a href="#resultados">Resultados</a>
          <Link to="/login" className="nav-login">Entrar</Link><Link to="/cadastro" className="nav-cta">Começar grátis <ArrowRight size={16} /></Link>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={15} /> 14 dias grátis. Sem cartão.</span>
          <h1>A gestão financeira que transforma dados em <em>decisões.</em></h1>
          <p>Controle caixa, contas, vendas, estoque, clientes e fornecedores em um só lugar — seja qual for o segmento da sua empresa.</p>
          <div className="hero-actions"><Link to="/cadastro" className="hero-primary">Organizar minha empresa <ArrowRight size={19} /></Link><a href="#recursos" className="hero-secondary">Conhecer a plataforma</a></div>
          <div className="hero-trust"><span><CheckCircle2 />Configuração rápida</span><span><CheckCircle2 />Dados protegidos</span><span><CheckCircle2 />Cancele quando quiser</span></div>
        </div>
        <div className="hero-visual" aria-label="Prévia do painel financeiro">
          <div className="dashboard-preview">
            <div className="preview-top"><div className="preview-logo"><BarChart3 size={18} />GS</div><div><i /><i /><i /></div></div>
            <div className="preview-heading"><span>Visão geral</span><b>Bom dia, sua empresa está no controle.</b></div>
            <div className="preview-metrics"><article><span>Saldo atual</span><strong>R$ 42.680</strong><small>+18,4% este mês</small></article><article><span>Receitas</span><strong>R$ 78.240</strong><small>Meta em 86%</small></article><article><span>Despesas</span><strong>R$ 35.560</strong><small>Dentro do previsto</small></article></div>
            <div className="preview-chart"><div><span>Fluxo financeiro</span><b>Últimos 6 meses</b></div><svg viewBox="0 0 500 150" role="img"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity=".35"/><stop offset="1" stopColor="#10b981" stopOpacity="0"/></linearGradient></defs><path d="M0 125 C45 112 58 72 105 92 S180 115 215 65 S300 82 335 45 S420 73 500 18 L500 150 L0 150Z" fill="url(#area)"/><path d="M0 125 C45 112 58 72 105 92 S180 115 215 65 S300 82 335 45 S420 73 500 18" fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round"/></svg></div>
          </div>
          <div className="floating-card float-positive"><TrendingUp size={20}/><span><b>+24%</b>Crescimento</span></div>
          <div className="floating-card float-safe"><ShieldCheck size={20}/><span><b>Ambiente seguro</b>Dados por empresa</span></div>
        </div>
      </section>

      <section className="proof-bar" id="resultados"><span>Uma visão completa para</span><b>Comércio</b><b>Serviços</b><b>Distribuição</b><b>Escritórios</b><b>Pequenas indústrias</b></section>

      <section className="section-block" id="recursos">
        <div className="section-title"><span className="eyebrow">Controle de ponta a ponta</span><h2>Menos planilhas. Mais clareza para crescer.</h2><p>Rotinas financeiras e operacionais conectadas, com uma experiência simples para você e sua equipe.</p></div>
        <div className="feature-grid">
          <article><span><Landmark /></span><h3>Financeiro confiável</h3><p>Fluxo de caixa, receitas, despesas, vencimentos e conciliação em uma visão consistente.</p><a href="#planos">Ver planos <ArrowRight /></a></article>
          <article><span><PackageCheck /></span><h3>Estoque e vendas</h3><p>Venda com preço validado, baixa automática e indicadores dos produtos que mais movimentam o negócio.</p><a href="#planos">Ver planos <ArrowRight /></a></article>
          <article><span><Users /></span><h3>Relacionamentos</h3><p>Clientes, fornecedores, limites de crédito e recebimentos organizados sem perder o histórico.</p><a href="#planos">Ver planos <ArrowRight /></a></article>
        </div>
      </section>

      <section className="dark-value-section"><div><span className="eyebrow">Feito para a rotina real</span><h2>Seu negócio muda. O sistema acompanha.</h2><p>A GESTOR SOLUTIONS não prende sua empresa a um segmento. A plataforma combina finanças, operação e informação para apoiar cada próxima decisão.</p><Link to="/cadastro">Começar agora <ArrowRight /></Link></div><div className="value-list">{['Dados isolados para cada empresa', 'Preços e estoque validados com segurança', 'Tema claro e escuro para trabalhar melhor', 'Planos para diferentes estágios do negócio'].map((item, index) => <div key={item}><span>0{index + 1}</span><p>{item}</p><Check /></div>)}</div></section>

      <section className="section-block pricing-section" id="planos">
        <div className="section-title"><span className="eyebrow">Planos transparentes</span><h2>Comece leve. Evolua sem trocar de sistema.</h2><p>Todos os planos incluem 14 dias de avaliação gratuita.</p></div>
        <div className="pricing-grid">{plans.map((plan) => <article key={plan.id} className={plan.featured ? 'featured' : ''}>{plan.featured && <span className="popular">Mais escolhido</span>}<h3>{plan.name}</h3><p>{plan.text}</p><div className="price"><span>R$</span><b>{plan.price}</b><small>/mês</small></div><Link to={`/cadastro?plano=${plan.id}`}>Testar grátis <ArrowRight /></Link><ul>{plan.features.map((feature) => <li key={feature}><Check />{feature}</li>)}</ul></article>)}</div>
      </section>

      <section className="final-cta"><span className="eyebrow">Sua próxima decisão começa aqui</span><h2>Tenha controle hoje para crescer com confiança amanhã.</h2><p>Crie sua conta em poucos minutos e experimente todos os recursos do plano Profissional.</p><Link to="/cadastro">Começar meus 14 dias grátis <ArrowRight /></Link></section>
      <footer><Link to="/" className="brand"><span className="brand-mark"><BarChart3 size={20}/></span><span>GESTOR <b>SOLUTIONS</b></span></Link><p>Gestão financeira inteligente para empresas de verdade.</p><span>© {new Date().getFullYear()} GESTOR SOLUTIONS</span></footer>
    </main>
  );
}
