# MC Flats — Site

Site da MC Flats (apartamentos premium em Ipanema e Leblon) reconstruído como projeto **React + Vite + TypeScript**, a partir do HTML exportado original.

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build de produção

```bash
npm run build    # gera ./dist (estático)
npm run preview  # serve o build localmente
```

Deploy: a pasta `dist/` é estática — sobe direto na Vercel, Netlify ou qualquer host.
Na Vercel: framework **Vite**, build `npm run build`, output `dist`.

## Estrutura

```
src/
  App.tsx      → casca do site: header (transparente sobre o hero), menu mobile, rodapé, modais
  state.ts     → estado + rotas em hash (#/apartamentos, #/apartamento/<id>, #/busca?…)
  Home.tsx     → início: foto de entrada, busca, bairros, destaques, serviços,
                 depoimentos (só se houver reais), proprietários, FAQ, contato
  Results.tsx  → vitrine com busca, filtros fixos no topo e estados vazios
  Detail.tsx   → página do imóvel: galeria mosaico, comodidades, "bom saber", mapa,
                 card de reserva com calendário de preços e barra fixa no celular
  Booking.tsx  → reserva em 3 etapas (dados → pagamento → WhatsApp)
  cards.tsx    → card de apartamento
  ui.tsx       → ícones, formatação, animações de entrada (reveal) e contadores
  calendar.tsx → calendário de disponibilidade/preço
  guest.tsx    → login, conta do hóspede e política de privacidade
  index.css    → sistema de design (tokens, tipografia, componentes, responsivo)
  data.ts      → tipo Apt (os apartamentos vêm sempre da API: painel/Stays)
  photos.ts    → URL da foto ou placeholder "Fotos em breve"
  images/      → logos, hero e bairros (fotos reais em WebP; créditos no rodapé)
```

## Funcionalidades

- Entrada com foto real e busca por bairro, datas e hóspedes
- Rotas com link compartilhável e botão "voltar" do navegador funcionando
- Vitrine com filtros (bairro, comodidades, quartos, preço), ordenação e favoritos
- Página do imóvel com galeria, lightbox, comodidades com ícones, políticas e mapa
- Preço real do Stays nas datas, calendário com datas ocupadas e estadia mínima
- Fluxo de reserva em etapas que termina no WhatsApp (a equipe confirma manualmente)
- Textos, imagens e listas editáveis pelo painel (com fallback embutido)
- Respeita `prefers-reduced-motion`
- Sem cartão no site: pagamento por Pix ou link de pagamento enviado pela equipe

## Notas técnicas

- Fontes **Cormorant Garamond** (títulos), **Manrope** (texto) e **Montserrat** (rótulos) via Google Fonts.
- Sem dependências além de React: animações com IntersectionObserver e CSS.

## Prévia no Vercel

`vercel.json` encaminha `/api` e `/uploads` para a API do protótipo (`mcflats.bkon.com.br`), então a
prévia mostra os apartamentos reais do Stays. Ela também manda `X-Robots-Tag: noindex`.
**No domínio oficial, remova o header de noindex** (ou não use este `vercel.json`).
