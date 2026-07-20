# GESTOR SOLUTIONS — Frontend

Experiência web responsiva da plataforma multiempresa de gestão financeira. Inclui
landing page, avaliação gratuita, painel, caixa e vendas, estoque, contatos,
recebimentos, assinatura e configurações da empresa.

## Desenvolvimento

```bash
cp .env.example .env
npm install
npm run dev
```

## Validação

```bash
npm run lint
npm run build
```

Defina `VITE_API_URL` para apontar ao backend correspondente. Se não for informado,
o frontend usa a URL pública atualmente configurada como fallback.
