import { useEffect, useRef, useState } from 'react';
import type { Apt } from './data';
import { guestApi, type PublicSettings } from './apiData';
import { imgU } from './photos';
import { fmt, fmtDate, bdLabel, hoodLabel, plural } from './ui';

export const WA_NUMBER = '5521981366864';

export type Screen = 'home' | 'results' | 'detail';
export type LoadState = 'loading' | 'ok' | 'error';
export type Hood = 'all' | 'ipanema' | 'leblon';

/* ---------------------------------------------------------------- rotas (hash) */
/**
 * Rotas em hash (funcionam em qualquer host estático, sem configurar rewrites):
 *   #/                         início
 *   #/apartamentos[/ipanema]   vitrine (sem datas: mostra tudo, inclusive "sob consulta")
 *   #/favoritos                favoritos
 *   #/busca?bairro=&in=&out=&hospedes=   busca com datas (disponibilidade real)
 *   #/apartamento/<id>         página do imóvel (link compartilhável)
 * O botão "voltar" do navegador e o compartilhamento de links passam a funcionar.
 */
export type Route = {
  screen: Screen;
  hood: Hood;
  fav: boolean;
  id: string | null;
  q: { ci: string; co: string; g: number } | null;
  section?: string;
};

const isIso = (s: string | null) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
const asHood = (s: string | null | undefined): Hood => (s === 'ipanema' || s === 'leblon' ? s : 'all');

export function parseHash(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  const [path, qs = ''] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const p = new URLSearchParams(qs);
  const base: Route = { screen: 'home', hood: 'all', fav: false, id: null, q: null };
  if (parts[0] === 'apartamentos') return { ...base, screen: 'results', hood: asHood(parts[1]) };
  if (parts[0] === 'favoritos') return { ...base, screen: 'results', fav: true };
  if (parts[0] === 'busca') {
    const ci = p.get('in'), co = p.get('out');
    const g = Math.min(12, Math.max(1, Number(p.get('hospedes')) || 2));
    return { ...base, screen: 'results', hood: asHood(p.get('bairro')), q: isIso(ci) && isIso(co) ? { ci: ci!, co: co!, g } : null };
  }
  if (parts[0] === 'apartamento' && parts[1]) return { ...base, screen: 'detail', id: parts[1] };
  // âncoras antigas (#faq, #contato…) e #/secao/<id> → início rolando até a seção
  const section = parts[0] === 'secao' ? parts[1] : (parts.length === 1 && !h.startsWith('/') ? parts[0] : undefined);
  return { ...base, section };
}

export const hashFor = {
  home: () => '#/',
  results: (hood: Hood = 'all') => (hood === 'all' ? '#/apartamentos' : '#/apartamentos/' + hood),
  favs: () => '#/favoritos',
  search: (hood: Hood, ci: string, co: string, g: number) =>
    `#/busca?${hood !== 'all' ? 'bairro=' + hood + '&' : ''}in=${ci}&out=${co}&hospedes=${g}`,
  apt: (id: string) => '#/apartamento/' + encodeURIComponent(id),
};

/* ---------------------------------------------------------------- utilidades */
const isoDate = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const DEFAULT_CHECKIN = isoDate(7);
const DEFAULT_CHECKOUT = isoDate(13);

/** Código de reserva estável derivado do id (string) do imóvel. */
export const bookingCode = (id: string | null) => {
  const seed = id ? Array.from(id).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) : 0;
  return 'MC' + (1000 + (seed % 9000));
};

/** Máscara e validação de CPF. */
export const maskCpf = (v: string) => v.replace(/\D/g, '').slice(0, 11)
  .replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
export const isValidCpf = (v: string) => {
  const c = v.replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (n: number) => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +c[9] && dv(10) === +c[10];
};

/** Favoritos persistem via localStorage. */
const FAVS_KEY = 'mcflats:favs';
const loadFavs = (): string[] => {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(FAVS_KEY) : null;
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return [];
  }
};

// Filtros de comodidade (rótulo → palavra-chave casada contra as comodidades do imóvel).
export const AMEN_FILTERS: [string, string][] = [
  ['Vista mar', 'vista mar'], ['Varanda', 'varanda'], ['Piscina', 'piscina'], ['Academia', 'academia'],
  ['Pet friendly', 'pet'], ['Ar-condicionado', 'ar-condicionado'], ['Vaga privativa', 'vaga'], ['Máquina de lavar', 'lavar'],
];

export type Sort = 'rel' | 'low' | 'high' | 'rate';
export type CardModel = ReturnType<ReturnType<typeof useApp>['mapApt']>;

/* ---------------------------------------------------------------- estado do site */
export function useApp(apts: Apt[], settings: PublicSettings) {
  const waNumber = settings.contact_whatsapp || WA_NUMBER;
  const [route, setRoute] = useState<Route>(() => parseHash(typeof location !== 'undefined' ? location.hash : ''));
  const [sort, setSort] = useState<Sort>('rel');
  const [amenF, setAmenF] = useState<string[]>([]);
  const [minBd, setMinBd] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [favs, setFavs] = useState<string[]>(loadFavs);
  const [gi, setGi] = useState(0);
  const [checkin, setCheckin] = useState(route.q?.ci || DEFAULT_CHECKIN);
  const [checkout, setCheckout] = useState(route.q?.co || DEFAULT_CHECKOUT);
  const [guests, setGuests] = useState(route.q?.g || 2);
  const [searchHood, setSearchHood] = useState<Hood>(route.hood);
  const [availIds, setAvailIds] = useState<string[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [livePrice, setLivePrice] = useState<number | null>(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();
  const scrollMemo = useRef<Record<string, number>>({});

  const { screen, hood, fav: favView, id: activeId } = route;
  const dateSearch = !!route.q;

  /* navegação: muda o hash; o listener aplica a rota */
  useEffect(() => {
    const on = (e: HashChangeEvent) => {
      try { scrollMemo.current[new URL(e.oldURL).hash || '#/'] = window.scrollY; } catch { /* noop */ }
      setRoute(parseHash(location.hash));
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  // Após trocar de rota: restaura a rolagem (voltar) ou vai ao topo / à seção pedida.
  const routeKey = (typeof location !== 'undefined' ? location.hash : '') || '#/';
  useEffect(() => {
    if (route.section) {
      const t = setTimeout(() => document.getElementById(route.section!)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      return () => clearTimeout(t);
    }
    const y = scrollMemo.current[routeKey];
    if (y != null) requestAnimationFrame(() => window.scrollTo(0, y));
    else window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey, route.section]);

  const go = (hash: string) => {
    delete scrollMemo.current[hash];
    if (location.hash === hash) { setRoute(parseHash(hash)); window.scrollTo(0, 0); }
    else location.hash = hash;
  };

  // Busca com datas: aplica datas/hóspedes da URL e consulta a disponibilidade real.
  const qKey = route.q ? `${route.q.ci}|${route.q.co}|${route.q.g}` : '';
  useEffect(() => {
    if (!route.q) { setAvailIds(null); return; }
    const { ci, co, g } = route.q;
    setCheckin(ci); setCheckout(co); setGuests(g); setSearchHood(route.hood);
    let alive = true;
    setSearching(true); setAvailIds(null);
    guestApi.search(ci, co, g)
      .then((r) => { if (alive) setAvailIds(r.map((x) => String(x.id))); })
      .catch(() => { if (alive) setAvailIds(null); })
      .finally(() => { if (alive) setSearching(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qKey]);

  useEffect(() => { if (screen === 'detail') setGi(0); }, [activeId, screen]);

  useEffect(() => {
    try { localStorage.setItem(FAVS_KEY, JSON.stringify(favs)); } catch { /* noop */ }
  }, [favs]);

  // Busca o TOTAL real do Stays sempre que o imóvel aberto ou as datas mudam (fonte da verdade do preço).
  useEffect(() => {
    if (screen !== 'detail' || !activeId || !(checkin < checkout)) { setLivePrice(null); return; }
    let alive = true;
    guestApi.price(activeId, checkin, checkout, guests)
      .then((r) => { if (alive) setLivePrice(r && r.total > 0 ? r.total : null); })
      .catch(() => { if (alive) setLivePrice(null); });
    return () => { alive = false; };
  }, [screen, activeId, checkin, checkout, guests]);

  const nights = () => {
    const a = new Date(checkin), b = new Date(checkout);
    const n = Math.round((b.getTime() - a.getTime()) / 86400000);
    return n > 0 ? n : 6;
  };

  const flash = (msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  };

  const toggleFav = (id: string, e?: React.MouseEvent) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const has = favs.includes(id);
    setFavs(has ? favs.filter((x) => x !== id) : [...favs, id]);
    flash(has ? 'Removido dos favoritos' : 'Salvo nos favoritos');
  };

  const mapApt = (a: Apt) => ({
    id: a.id, name: a.name, hood: a.hood, reviews: a.reviews, tag: a.tag,
    // "Ipanema Beach Star · Apartamento 101" → prédio em cima, unidade em destaque
    building: a.name.includes(' · ') ? a.name.split(' · ')[0] : '',
    unit: a.name.includes(' · ') ? a.name.split(' · ').slice(1).join(' · ') : a.name,
    cover: imgU(a.imgs[0]),
    alt: a.imgs[1] ? imgU(a.imgs[1]) : '',
    priceFmt: a.price > 0 ? fmt(a.price) : 'Sob consulta',
    hasPrice: a.price > 0,
    ratingFmt: a.rating.toFixed(1),
    meta: bdLabel(a.bd) + ' · ' + plural(a.ba, 'banheiro') + ' · até ' + plural(a.guests, 'hóspede'),
    isFav: favs.includes(a.id),
    href: hashFor.apt(a.id),
    open: () => go(hashFor.apt(a.id)),
    toggleFav: (e?: React.MouseEvent) => toggleFav(a.id, e),
  });

  const toggleAmen = (kw: string) => setAmenF((s) => (s.includes(kw) ? s.filter((x) => x !== kw) : [...s, kw]));
  const clearFilters = () => { setAmenF([]); setMinBd(0); setMaxPrice(0); };

  const filtered = () => {
    let l = apts.slice();
    if (favView) l = l.filter((a) => favs.includes(a.id));
    else if (hood !== 'all') l = l.filter((a) => a.hood === hood);
    // Busca com datas: só disponíveis no período (availIds), capacidade >= e com preço
    // (sem "sob consulta"). Navegação por bairro (sem datas) mostra tudo, inclusive sob consulta.
    if (dateSearch) {
      if (availIds) l = l.filter((a) => availIds.includes(a.id) && a.price > 0);
      else l = l.filter((a) => a.guests >= guests && a.price > 0);
    }
    if (amenF.length) l = l.filter((a) => amenF.every((kw) => (a.amenities || []).some((am) => am.toLowerCase().includes(kw))));
    if (minBd) l = l.filter((a) => a.bd >= minBd);
    if (maxPrice) l = l.filter((a) => a.price > 0 && a.price <= maxPrice);
    if (sort === 'low') l.sort((a, b) => (a.price || 1e9) - (b.price || 1e9));
    else if (sort === 'high') l.sort((a, b) => b.price - a.price);
    else if (sort === 'rate') l.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    return l;
  };

  const openWa = (text?: string) => {
    try { window.open('https://wa.me/' + waNumber + (text ? '?text=' + encodeURIComponent(text) : ''), '_blank', 'noopener'); } catch { /* noop */ }
  };

  const whats = (a: Apt) => openWa(
    'Olá! Tenho interesse no ' + a.name + ' (' + hoodLabel(a.hood) + ') de ' +
    fmtDate(checkin) + ' a ' + fmtDate(checkout) + ', ' + plural(guests, 'hóspede') +
    '. Pode confirmar a disponibilidade?',
  );

  // Entrega o pedido completo (dados + datas + total + código + método de pagamento) ao
  // WhatsApp da MC Flats — a equipe confirma manualmente. A reserva NUNCA é
  // confirmada automaticamente no site.
  const sendLead = (a: Apt, form: { nome: string; email: string; tel: string; cpf: string }, payMethod?: 'pix' | 'cartao', codeArg?: string) => {
    const n = nights();
    const total = livePrice != null ? fmt(livePrice) : (a.price > 0 ? fmt(a.price * n) : 'Sob consulta');
    const code = codeArg || bookingCode(a.id);
    const metodo = payMethod === 'pix' ? 'Pix' : payMethod === 'cartao' ? 'Cartão de crédito (link de pagamento)' : 'A combinar';
    openWa([
      'Olá! Quero solicitar uma reserva na MC Flats.',
      '',
      'Apartamento: ' + a.name + ' (' + hoodLabel(a.hood) + ')',
      'Check-in: ' + fmtDate(checkin),
      'Check-out: ' + fmtDate(checkout),
      'Noites: ' + n,
      'Hóspedes: ' + guests,
      'Total estimado: ' + total,
      'Código: ' + code,
      '',
      'Meus dados',
      'Nome: ' + form.nome,
      'CPF: ' + form.cpf,
      'E-mail: ' + form.email,
      'Telefone: ' + form.tel,
      '',
      'Método de pagamento: ' + metodo,
    ].join('\n'));
  };

  return {
    route, go, screen, hood, favView, activeId, dateSearch, searching, availIds,
    sort, setSort, favs, gi, setGi, checkin, setCheckin, checkout, setCheckout,
    guests, setGuests, searchHood, setSearchHood, livePrice, toast, flash, nights, toggleFav, mapApt,
    filtered, whats, sendLead, openWa, waNumber,
    amenF, toggleAmen, minBd, setMinBd, maxPrice, setMaxPrice, clearFilters,
  };
}

export type AppState = ReturnType<typeof useApp>;
