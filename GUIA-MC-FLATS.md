# Guia do site MC Flats

Para a equipe da MC Flats mexer no site sem depender de ninguém.
Última atualização: dezembro de 2026.

---

## 1. Como o site funciona

O site tem três partes:

| Parte | Endereço | O que faz |
|---|---|---|
| **Site (vitrine)** | `mcflats.com.br` | Mostra os apartamentos, fotos, bairros e preços "a partir de". É este projeto (`site-app/`). |
| **Painel** | o endereço do painel administrativo | Onde a equipe muda textos, fotos e regras, e sincroniza os apartamentos com a Stays (`painel-admin/`). |
| **Sistema de reservas (Stays)** | hoje `www.mcflats.com.br`; depois da troca, `reservas.mcflats.com.br` | Onde o hóspede conclui a reserva e paga. É o motor de reservas da Stays, que vocês já usam. |

**Caminho do hóspede:** escolhe o apartamento no site → clica em **Reservar agora** → cai na página
daquele apartamento no sistema de reservas, já com as datas e o número de hóspedes preenchidos.
Se não quiser seguir por ali, tem sempre o botão **Reservar pelo WhatsApp**.

Os apartamentos, fotos e preços vêm da Stays. O site não guarda cartão, CPF nem senha de hóspede.

---

## 2. O que dá para mudar pelo painel (sem código)

Entre no painel → **Configurações**. Mude o que precisar e clique em **Salvar configurações**.
O site atualiza na hora.

| Aba | O que muda |
|---|---|
| **Contato** | WhatsApp (só números, com 55 na frente), telefone, e-mail, Instagram e Facebook. |
| **Textos** | Título do topo, texto abaixo dele, apresentação da MC Flats, títulos e textos de Proprietários e Investidores. |
| **Reservas** | Endereço do sistema de reservas, horários de check-in e check-out, estadia mínima, antecedência mínima, política de cancelamento e regras da casa. |
| **Números** | A nota média só aparece se a **fonte** estiver preenchida (ex.: "4,9" + "Airbnb"). |
| **Imagens** | Foto do topo e fotos dos cards de Ipanema e Leblon. |

**Dicas de foto**
- Foto do topo: horizontal, de preferência 2400×1350 ou maior.
- Cards de Ipanema e Leblon: horizontal 4:3, ideal 1600×1200, JPG de até ~500 KB. Deixe o assunto no centro.
- Use só fotos **reais** (de vocês ou com licença). Ao trocar as fotos dos bairros, o crédito do
  Wikimedia some sozinho do rodapé.

**Dica de texto:** escreva como você falaria com um hóspede. Evite "premium", "experiência única",
"conforto de casa com serviço de hotel" e números sem fonte: é isso que dá cara de site feito por IA.

---

## 3. Apartamentos

Os apartamentos entram pela Stays. Painel → **Integrações**:

- **Importar imóveis do Stays**: traz apartamentos novos e atualiza nome, descrição, fotos e o
  código Stays (usado no botão "Reservar").
- **Sincronizar disponibilidade**: atualiza o calendário (datas ocupadas).
- **Publicar importados e ocultar demos**: coloca no ar os ativos na Stays e esconde os inativos.

Apartamento desativado na Stays sai do site na próxima importação.

No painel → **Imóveis** dá para marcar um apartamento como **destaque** (aparece na página
inicial), ajustar o preço "a partir de" e trocar a ordem.

> Se um apartamento aparecer no site mas o botão "Reservar" abrir o WhatsApp em vez do sistema
> de reservas, é porque ele ainda não tem o código Stays. Rode **Importar imóveis do Stays** de novo.

---

## 4. Mudar o código do site

Para mudanças que o painel não cobre (layout, novas seções).

- **Código:** repositório `mcflats-reservas`, pasta `site-app/`.
- **Antes de mexer no visual:** leia `site-app/DESIGN.md`. Lá estão as cores, a fonte, os espaçamentos e o
  que **não** fazer para o site não ficar com cara de template.
- **Para testar no computador:** `cd site-app && npm install && npm run dev`.
- **Publicar:** o site está hospedado no Vercel (projeto `mcflats-redesign-preview`). Cada
  publicação gera um link de prévia; quando estiver bom, publica em produção.

Usando o Claude (Claude Code) para mudar o site: abra o repositório e peça a mudança em português,
por exemplo "troque o texto do botão Reservar por Ver disponibilidade". Peça para ele **ler o
`site-app/DESIGN.md` antes** e para mostrar a prévia antes de publicar.

---

## 5. Checklist da troca de domínio

Fazer **no mesmo dia**, nesta ordem:

1. **Stays:** criar o subdomínio `reservas.mcflats.com.br` para o sistema de reservas e confirmar:
   - que a reserva fica no modo **solicitação** (a equipe aceita ou recusa no painel da Stays);
   - por quanto tempo a solicitação segura as datas;
   - quais meios de pagamento estão ativos (ex.: Cielo).
2. **Personalização da Stays:** mandar logo e cores (seção 6) para a página de reservas ficar
   parecida com o site.
3. **Domínio (DNS):** apontar `mcflats.com.br` e `www.mcflats.com.br` para o site novo no Vercel, e
   `reservas.mcflats.com.br` para a Stays (eles passam o valor certo).
4. **Painel → Configurações → Reservas:** trocar o endereço do sistema de reservas para
   `https://reservas.mcflats.com.br` e salvar.
5. **Liberar o Google:** remover o bloqueio de indexação, que hoje fica ligado para a prévia não
   aparecer na busca:
   - em `site-app/vercel.json`, apagar o bloco `headers` (`X-Robots-Tag: noindex`);
   - publicar o build sem a variável `VITE_NOINDEX`.
6. **Links antigos:** já estão prontos em `site-app/vercel.json`. Quem abrir um link antigo de
   apartamento (`/pt/apartment/BK01H`) cai na mesma página, já no subdomínio de reservas.
7. **Cielo:** atualizar o site cadastrado na conta para `reservas.mcflats.com.br` (com o Flávio).
8. **Anúncios:** conferir se o Pixel do Facebook e o Google Ads estão no site novo **e** na página de
   reservas da Stays, para continuar medindo as reservas.
9. **Teste final:** abrir o site no celular, escolher um apartamento, clicar em Reservar e conferir
   se cai no apartamento certo, com as datas certas. Testar também o botão do WhatsApp.

---

## 6. Identidade visual (para a Stays)

| | |
|---|---|
| Fonte | **Manrope** (Google Fonts), pesos 400 a 800 |
| Azul principal (botões) | `#12305A` |
| Azul escuro (rodapé) | `#0F2A50` |
| Texto | `#13294B` |
| Dourado (detalhes pequenos) | `#C9A45C` |
| Fundo claro alternado | `#FBF9F5` |
| Verde WhatsApp | `#25D366` |
| Cantos | 6 px em botões e cartões |

Logos (pasta `site-app/src/images/`):
- `logo.png`: colorido, para fundo claro.
- `logo-light.png`: branco, para fundo escuro ou sobre foto.
- `logo-white.png`: selo "30 anos".

---

## 7. Pendências conhecidas

- **Faltam no site novo:** Ipanema Beach Star 106A, 106B e 404; Leblon Inn 303 e 704; Top Leblon 801;
  The Claridge 306. Resolve com **Importar imóveis do Stays** no painel.
- **Leblon Ocean 902 e Next Residence 121B:** estão no site novo, mas não aparecem no sistema de
  reservas atual. Confirmar se ainda estão ativos na Stays.
- **Servidor do painel (`mcflats.bkon.com.br`):** precisa receber a versão mais nova deste
  repositório, que traz:
  - a limpeza dos dados de cartão antigos;
  - o código Stays de cada apartamento;
  - as abas Textos e Reservas do painel.
