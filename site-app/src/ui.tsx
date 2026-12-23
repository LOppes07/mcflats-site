import React, { useEffect, useRef, useState } from 'react';

/* ---------------------------------------------------------------- formatação */
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const fmt = (n: number) => 'R$ ' + Number(n).toLocaleString('pt-BR');
export const fmtDate = (s: string) => {
  const d = new Date(s + 'T00:00:00');
  if (isNaN(d.getTime())) return s;
  return d.getDate() + ' ' + MONTHS[d.getMonth()];
};
export const bdLabel = (bd: number) => (bd === 0 ? 'Studio' : bd + ' quarto' + (bd > 1 ? 's' : ''));
export const hoodLabel = (h: string) =>
  h === 'ipanema' ? 'Ipanema' : h === 'leblon' ? 'Leblon' : 'Ipanema & Leblon';
export const plural = (n: number, s: string, p = s + 's') => n + ' ' + (n === 1 ? s : p);

/** Máscara de telefone BR: (21) 98136-6864 / (21) 2523-5959. Números internacionais (+) ficam livres. */
export const maskPhone = (v: string) => {
  if (v.trim().startsWith('+')) return v.replace(/[^\d+\s()-]/g, '').slice(0, 20);
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? '(' + d : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

/* ---------------------------------------------------------------- ícones (traço 1.6, 24px) */
export const IC: Record<string, string> = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  arrowL: 'M19 12H5M11 6l-6 6 6 6',
  arrowUR: 'M7 17L17 7M8 7h9v9',
  chevL: 'M15 18l-6-6 6-6',
  chevR: 'M9 18l6-6-6-6',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  menu: 'M3 7h18M3 12h18M3 17h12',
  close: 'M18 6L6 18M6 6l12 12',
  star: 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.3l-5.6 2.9 1.1-6.3L2.9 9.5l6.3-.9z',
  share: 'M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  pin: 'M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  check: 'M20 6L9 17l-5-5',
  checkCircle: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
  shieldCheck: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  bed: 'M2 18V7M2 14h20v4M22 18v-5a3 3 0 0 0-3-3h-8v4M6 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  bath: 'M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 3.5-1.3M7 20l-1 2M17 20l1 2',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.4L22 18l-2.1.8L19 21l-.9-2.2L16 18l2.1-.6z',
  work: 'M4 5h16v11H4zM2 20h20M9 20v-4M15 20v-4',
  kitchen: 'M6 3v7a3 3 0 0 0 3 3v8M9 3v5M12 3v5M18 3c-1.5 0-2 2-2 5s.5 4 2 4v9',
  car: 'M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13v5h-2v-2H7v2H5zM7.5 16h.01M16.5 16h.01',
  pet: 'M4.5 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM9 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM15 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM19.5 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 21c3 0 5-1.7 5-3.8 0-1.7-1.4-2.7-2.6-3.6-.8-.6-1.5-1.4-2.4-1.4s-1.6.8-2.4 1.4C6.4 14.5 5 15.5 5 17.2 5 19.3 9 21 12 21z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  key: 'M15 7a4 4 0 1 0-3.9 5L8 15l-2 2 1 3 3-1 5-5A4 4 0 0 0 15 7z',
  wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0M12 20h.01',
  snow: 'M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1L19.1 4.9',
  tv: 'M3 6h18v12H3zM8 21h8',
  wave: 'M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  pool: 'M2 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0M8 9h8',
  gym: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
  washer: 'M4 2h16v20H4zM12 18a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8 5h.01',
  balcony: 'M3 21h18M5 21v-8h14v8M9 13v8M15 13v8M12 3v6M8 7l4-4 4 4',
  coffee: 'M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2v3M10 2v3M14 2v3',
  door: 'M4 21h16M6 21V3h12v18M14 12h.01',
  elevator: 'M5 3h14v18H5zM9 9l3-3 3 3M9 15l3 3 3-3',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8zM7 7h.01',
  percent: 'M19 5L5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  card: 'M2 5h20v14H2zM2 10h20M6 15h4',
  pix: 'M12 2l4.5 4.5L12 11 7.5 6.5zM12 13l4.5 4.5L12 22l-4.5-4.5zM2 12l4.5-4.5L11 12l-4.5 4.5zM13 12l4.5-4.5L22 12l-4.5 4.5z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  building: 'M4 21V5l8-3v19M12 21V9l8 3v9M2 21h20M8 9h.01M8 13h.01M8 17h.01M16 14h.01M16 18h.01',
  instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.4A4 4 0 1 1 12.6 8a4 4 0 0 1 3.4 3.4zM17.5 6.5h.01',
  facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
};

export function Icon({ n, s = 20, w = 1.6, fill = 'none', className }: { n: keyof typeof IC | string; s?: number; w?: number; fill?: string; className?: string }) {
  return (
    <svg className={className} width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={IC[n] || IC.sparkle} />
    </svg>
  );
}

export const Arrow = ({ s = 16 }: { s?: number }) => <Icon n="arrow" s={s} w={1.8} className="arr" />;

export const WaIcon = ({ s = 20 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.2 4.79 1.2h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.16c-.24.68-1.42 1.3-1.95 1.35-.5.05-.96.24-3.23-.67-2.73-1.08-4.46-3.87-4.6-4.05-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.98.95-2.25.24-.27.53-.34.7-.34.18 0 .35.01.5.01.16.01.38-.06.6.46.24.55.8 1.9.87 2.04.07.14.12.3.02.48-.1.18-.15.3-.3.46-.14.18-.3.4-.43.53-.14.14-.29.3-.12.58.17.28.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.35 1.46.28.14.45.12.6-.07.18-.2.7-.8.88-1.08.18-.28.36-.23.6-.14.24.09 1.55.73 1.82.86.27.14.45.2.5.32.06.11.06.66-.18 1.34z" />
  </svg>
);

/** Ícone sugerido para uma comodidade a partir do texto (painel envia texto livre). */
export function amenIcon(label: string): string {
  const l = label.toLowerCase();
  const map: [RegExp, string][] = [
    [/wi-?fi|internet/, 'wifi'], [/cozinha|micro|geladeira|fog[aã]o/, 'kitchen'], [/arruma|limpeza|enxoval|roupa de cama/, 'sparkle'],
    [/recep|portaria|24/, 'clock'], [/ar.?condicionado|climat/, 'snow'], [/vaga|garagem|estacion/, 'car'], [/trabalho|escrit|mesa/, 'work'],
    [/tv|netflix|streaming/, 'tv'], [/piscina/, 'pool'], [/academia|fitness/, 'gym'], [/pet/, 'pet'], [/vista|mar|praia/, 'wave'],
    [/varanda|sacada/, 'balcony'], [/lavar|lavanderia|secadora/, 'washer'], [/caf[eé]/, 'coffee'], [/elevador/, 'elevator'],
    [/cofre|seguran/, 'shield'],
  ];
  for (const [re, ic] of map) if (re.test(l)) return ic;
  return 'check';
}

/* ---------------------------------------------------------------- hooks */

/**
 * Revela (classe .in) os elementos .rv / .rv-img quando entram na tela. Roda após cada
 * render, então elementos recém-montados (troca de tela, dados da API) também entram.
 */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv:not(.in), .rv-img:not(.in)'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      // os que entram juntos (cards de uma linha, itens de lista) aparecem em cascata
      let k = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${Math.min(k, 5) * 0.08}s`);
        k++;
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
}

/**
 * Animação presa à rolagem (sem biblioteca, um rAF por quadro):
 *  --scroll no <html> (0..1, barra de progresso);
 *  --hp em [data-hero-fx] (0 no topo, 1 quando o hero saiu da tela);
 *  --px em [data-px] (-1 entrando por baixo, 0 no meio, 1 saindo por cima).
 * Quem pede menos movimento (prefers-reduced-motion) não recebe nada.
 */
export function useScrollFx() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      root.style.setProperty('--scroll', max > 0 ? Math.min(window.scrollY / max, 1).toFixed(4) : '0');
      document.querySelectorAll<HTMLElement>('[data-hero-fx]').forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--hp', Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1).toFixed(4));
      });
      document.querySelectorAll<HTMLElement>('[data-px]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        el.style.setProperty('--px', Math.max(-1, Math.min(1, -p)).toFixed(4));
        // entrada: 0 quando o topo encosta no pé da tela, 1 quando chega a 40% da altura
        el.style.setProperty('--pe', Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.6))).toFixed(4));
      });
      document.querySelectorAll<HTMLElement>('[data-hoods]').forEach((sec) => runHoods(sec, vh));
      document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--wp', Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (vh * 0.5))).toFixed(4));
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    // troca de tela e dados da API montam elementos novos: recalcula
    const mo = new MutationObserver(on);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); mo.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Bairros: cada foto começa ocupando a tela inteira e, com a rolagem, encolhe até o
 * lugar dela no card. A seção fica presa (sticky) enquanto isso acontece.
 * Celular: um card por vez (cada .hood-pin prende). Computador: a linha inteira prende
 * e as fotos vêm em sequência (a segunda sobe por cima, já em tela cheia, e encolhe).
 * A foto é posicionada em px dentro do container preso, então fica nítida (sem scale).
 */
function runHoods(sec: HTMLElement, vh: number) {
  sec.classList.add('hoods-fx');
  const mobile = window.innerWidth < 900;
  const flies = Array.from(sec.querySelectorAll<HTMLElement>('.hood__fly'));
  const pins = Array.from(sec.querySelectorAll<HTMLElement>('.hood-pin'));
  flies.forEach((fly, i) => {
    const box = fly.offsetParent as HTMLElement | null;
    const slot = fly.parentElement;
    if (!box || !slot) return;
    const pin = mobile ? pins[i] : sec;
    const r = pin.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) return;
    const br = box.getBoundingClientRect();
    const sr = slot.getBoundingClientRect();
    const p = clamp01(-r.top / Math.max(r.height - br.height, 1));
    const n = mobile ? 1 : flies.length;
    const idx = mobile ? 0 : i;
    const local = clamp01(p * n - idx);
    const ENTER = 0.3;
    const enter = idx === 0 ? 1 : easeInOut(clamp01(local / ENTER));
    const shrink = easeInOut(clamp01((local - ENTER) / (1 - ENTER - 0.08)));
    const full = { x: -br.left, y: (1 - enter) * br.height, w: window.innerWidth, h: br.height };
    const to = { x: sr.left - br.left, y: sr.top - br.top, w: sr.width, h: sr.height };
    const lerp = (a: number, b: number) => a + (b - a) * shrink;
    fly.style.left = lerp(full.x, to.x).toFixed(1) + 'px';
    fly.style.top = lerp(full.y, to.y).toFixed(1) + 'px';
    fly.style.width = lerp(full.w, to.w).toFixed(1) + 'px';
    fly.style.height = lerp(full.h, to.h).toFixed(1) + 'px';
    fly.style.borderRadius = (4 * shrink).toFixed(2) + 'px';
    fly.style.setProperty('--fo', clamp01(1 - shrink * 1.8).toFixed(3));
    fly.style.zIndex = String(3 + idx);
  });
}

/** Texto que acende palavra por palavra conforme a rolagem (usa --wp do useScrollFx). */
export function ScrollWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span data-words style={{ '--n': words.length } as React.CSSProperties}>
      {words.map((w, i) => <span key={i} className="sw" style={{ '--i': i } as React.CSSProperties}>{w} </span>)}
    </span>
  );
}

/** Número que conta até o valor final quando entra na tela (preserva sufixos como "+" e "h"). */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = /^([^\d]*)([\d.,]+)(.*)$/.exec(value || '');
  const [txt, setTxt] = useState(value);
  useEffect(() => {
    setTxt(value);
    if (!m || !ref.current) return;
    const raw = m[2];
    // "1.240" (milhar pt-BR) vs "4.9" (decimal): ponto seguido de 3 dígitos = milhar.
    const isThousands = /\.\d{3}(\D|$)/.test(raw);
    const num = parseFloat(isThousands ? raw.replace(/\./g, '') : raw.replace(',', '.'));
    if (!isFinite(num)) return;
    const dec = !isThousands && /[.,](\d+)/.exec(raw)?.[1].length || 0;
    const sep = raw.includes(',') ? ',' : '.';
    const render = (v: number) => {
      let s = isThousands ? Math.round(v).toLocaleString('pt-BR') : v.toFixed(dec);
      if (!isThousands && sep === ',') s = s.replace('.', ',');
      return m[1] + s + m[3];
    };
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min((t - t0) / 1400, 1);
        setTxt(render(num * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setTxt(render(0));
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref}>{txt}</span>;
}

/** Fecha com Esc e trava o scroll do body enquanto um modal está aberto. */
export function useModal(onClose: () => void) {
  const cb = useRef(onClose);
  cb.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') cb.current(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, []);
}

/** Erro ao carregar os apartamentos: diz o que houve e oferece o WhatsApp (nunca mostra dados de exemplo). */
export function LoadError({ onWa }: { onWa: () => void }) {
  return (
    <div className="empty">
      <div className="empty__ic"><Icon n="info" s={30} /></div>
      <h3>Não conseguimos carregar os apartamentos agora</h3>
      <p>Tente de novo em alguns minutos ou fale com a equipe pelo WhatsApp.</p>
      <button className="btn btn--primary" onClick={onWa}><WaIcon s={17} /> Falar no WhatsApp</button>
    </div>
  );
}
