# DESIGN.md — MC Flats (site público)

Leia antes de mexer em qualquer tela. Use os tokens de `src/index.css`; não invente cor, raio ou sombra nova.

## Direção
Hotel tradicional da Zona Sul, não "landing page de startup". Sóbrio, editorial, fotográfico.
Fotos reais em destaque, texto em blocos alinhados à esquerda, linhas finas em vez de cartões e sombras.

## Proibido (deixa o site com "cara de IA")
- Vídeo ou imagem gerada por IA. Só fotos/vídeos reais dos imóveis e do bairro.
- Palavra em itálico/dourado no meio do título.
- Rótulo com tracinhos (— TEXTO —) em cima de toda seção; títulos centralizados por padrão.
- Números que contam sozinhos, contadores 01/02, texto vertical "role", barra de progresso.
- Selos/pílulas de vidro sobre foto, brilho/gradiente decorativo, grade de fundo, botão pulsando.
- Estatísticas repetidas em várias seções (aparecem uma vez, na apresentação).

## Cor
- Fundo: `#fff` / marfim `--ivory #fbf9f5` para alternar seções.
- Texto: `--ink #13294b`, secundário `--ink-2 #4f5f74`, apoio `--muted #8692a3`.
- Marca: marinho `--navy-800 #12305a` (botão principal). Dourado `--gold-2` só em detalhes pequenos (estrela, etiqueta).
- Linhas: `--line #e9edf2`, `--line-cream #e7dfd1`.
- WhatsApp verde apenas no botão flutuante e onde o WhatsApp é a ação.

## Tipografia
- Títulos: Cormorant Garamond 500, numerais alinhados. Seção: `.h-sec` (30–44px). Entrada: `.display` (38–72px).
- Texto/interface: Manrope 400–700. Corpo 15–17px, linha 1.6–1.75, máx. ~66 caracteres.
- Rótulo: `.eyebrow` 12px, maiúsculas, `--muted`, sem enfeite.

## Espaço, raio, sombra
- Seções: 112px (desktop) / 64px (celular). Container 1320px, margem 56px / 20px.
- Raio: 6px (botões, cartões, campos), 3–4px (fotos e etiquetas). Pílula só em filtros.
- Sombra só em elementos flutuantes (busca, modal, popover). Resto usa linha de 1px.

## Movimento
- Entrada de seção: fade + 12px, 0.6s, uma vez. Hover: 0.2–0.3s. Nada em loop.
- Respeitar `prefers-reduced-motion`.

## Estados obrigatórios
Vazio (com próxima ação), carregando (esqueleto), erro (o que houve + como resolver), hover, foco visível, desabilitado.
