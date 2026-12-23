import { useEffect, useState } from 'react';
import { type Apt } from './data';
import { loadSiteData, DEFAULT_SETTINGS, parseList, bookingUrl, type PublicSettings } from './apiData';
import { PrivacyModal, TermsModal } from './guest';
import { useApp, hashFor, type LoadState } from './state';
import { Home, type Dif, type Depo, type Faq } from './Home';
import { Results } from './Results';
import { Detail, detailModel } from './Detail';
import { Icon, WaIcon, useReveal, useScrollFx, hoodLabel } from './ui';

import logo from './images/logo.png';
import logoLight from './images/logo-light.png';
import logoSeal from './images/logo-white.png';

const DIFERENCIAIS: Dif[] = [
  { icon: 'sparkle', title: 'Serviço de arrumação', desc: 'Limpeza do apartamento durante a estadia.' },
  { icon: 'work', title: 'Espaço para trabalho', desc: 'Wi-Fi e mesa de trabalho em todas as unidades.' },
  { icon: 'kitchen', title: 'Cozinha completa', desc: 'Cozinha equipada com utensílios para o dia a dia.' },
  { icon: 'car', title: 'Vaga de garagem', desc: 'Unidades com vaga para quem chega de carro. Veja na página de cada apartamento.' },
  { icon: 'clock', title: 'Recepção 24 horas', desc: 'Recepção no prédio a qualquer hora, inclusive para chegadas de madrugada.' },
  { icon: 'pet', title: 'Pet friendly', desc: 'Algumas unidades aceitam animais. Pergunte antes de reservar.' },
];

// Depoimentos só entram pelo painel, e só reais (com autorização do hóspede). Sem nenhum, a seção some.
const DEPOIMENTOS: Depo[] = [];

const FAQS: Faq[] = [
  { q: 'Como faço uma reserva?', a: 'Escolha o apartamento, as datas e o número de hóspedes e clique em Reservar. Você finaliza pelo WhatsApp com a nossa equipe, que confirma a disponibilidade antes de qualquer pagamento.' },
  { q: 'Qual o horário de check-in e check-out?', a: 'Check-in a partir das 15h e check-out até as 11h. Como temos recepção 24 horas, conseguimos receber chegadas noturnas com aviso prévio.' },
  { q: 'Os apartamentos têm Wi-Fi e espaço para trabalhar?', a: 'Sim. Todas as unidades têm internet rápida e uma estação de trabalho, ótimas para uma viagem de lazer ou para trabalhar de casa por mais tempo.' },
  { q: 'Aceitam animais de estimação?', a: 'Algumas unidades são pet friendly. Fale com a gente pelo WhatsApp antes de reservar que indicamos os apartamentos disponíveis para o seu pet.' },
  { q: 'Vocês administram imóveis de proprietários?', a: 'Sim. Cuidamos da divulgação, das reservas, da hospedagem e do repasse do seu imóvel, com mais de 30 anos de bairro na Zona Sul do Rio.' },
  { q: 'Como funciona a compra e venda de apart hotel?', a: 'Assessoramos investidores na compra e venda de unidades de apart hotel no Rio, com ótimo potencial de rentabilidade por temporada. Fale com a nossa equipe para as oportunidades atuais.' },
];

export default function App() {
  // Dados vêm do painel/API. Nada de apartamento de exemplo: enquanto carrega mostra esqueleto;
  // se a API falhar, mostra aviso com WhatsApp (nunca fotos/notas que não são da MC Flats).
  const [site, setSite] = useState<{ apts: Apt[]; settings: PublicSettings }>({ apts: [], settings: DEFAULT_SETTINGS });
  const [loadState, setLoadState] = useState<LoadState>('loading');
  useEffect(() => {
    loadSiteData().then((d) => {
      if (!d) { setLoadState('error'); return; }
      setSite(d); setLoadState('ok');
    });
  }, []);
  const { settings, apts } = site;
  const diferenciais = parseList<Dif>(settings.diferenciais_json, DIFERENCIAIS);
  const depoimentos = parseList<Depo>(settings.depoimentos_json, DEPOIMENTOS);
  const faqs = parseList<Faq>(settings.faqs_json, FAQS);

  const A = useApp(apts, settings);
  const { screen } = A;
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useReveal();
  useScrollFx();

  const act = screen === 'detail' ? apts.find((a) => a.id === A.activeId) || null : null;
  const model = detailModel(A, act, settings);

  /* header: transparente sobre o hero; sombra ao rolar */
  const [hdrClear, setHdrClear] = useState(screen === 'home');
  const [scrolled, setScrolled] = useState(false);
  const [waHidden, setWaHidden] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      const hh = window.innerWidth < 900 ? 64 : 76;
      let clear = false;
      document.querySelectorAll<HTMLElement>('[data-clear-hdr]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 1 && r.bottom > Math.max(hh, window.innerHeight * 0.45)) clear = true;
      });
      setHdrClear(clear);
      // WhatsApp flutuante some perto do rodapé (que já tem WhatsApp) e na página do imóvel no celular
      setWaHidden(y + window.innerHeight >= document.documentElement.scrollHeight - 260 || (window.innerWidth < 900 && (screen === 'detail' || clear)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, [screen, A.activeId, A.route]);

  /* título da aba por página */
  useEffect(() => {
    const brand = 'MC Flats';
    document.title = screen === 'detail' && act ? `${act.name} · ${hoodLabel(act.hood)} | ${brand}`
      : screen === 'results' ? (A.favView ? `Favoritos | ${brand}` : `Apartamentos em ${hoodLabel(A.hood)} | ${brand}`)
      : `${brand} | Apartamentos em Ipanema e Leblon`;
  }, [screen, act, A.favView, A.hood]);

  useEffect(() => { setMenu(false); }, [A.route]);
  useEffect(() => {
    if (!menu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [menu]);

  const onWa = (text?: string) => A.openWa(text);
  const goSection = (id: string) => {
    if (screen === 'home') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else A.go('#/secao/' + id);
    setMenu(false);
  };
  const link = (hash: string, label: string, extra?: string) => (
    <a href={hash} className={extra} onClick={(e) => { e.preventDefault(); A.go(hash); setMenu(false); }}>{label}</a>
  );
  // Reserva acontece no motor da Stays (pagamento, calendário único, aceite da equipe).
  // Sem endereço do motor ou sem código do apartamento → WhatsApp com o pedido pronto.
  const reserveUrl = act ? bookingUrl(settings.booking_base_url, act.stays_code, A.checkin, A.checkout, A.guests) : null;
  const reserve = () => {
    if (!act) return;
    if (reserveUrl) window.location.assign(reserveUrl);
    else A.whats(act);
  };
  const clear = hdrClear && !menu;
  const year = new Date().getFullYear();

  return (
    <>
      <div className="scrollbar" aria-hidden />

      {/* ============ HEADER ============ */}
      <div className={'hdr' + (clear ? ' hdr--clear' : '') + (scrolled ? ' is-scrolled' : '')}>
        <a className="hdr__logo" href="#/" onClick={(e) => { e.preventDefault(); A.go(hashFor.home()); }} aria-label="MC Flats, página inicial">
          <img className="lg-dark" src={logo} alt="MC Flats" />
          <img className="lg-light" src={logoLight} alt="" aria-hidden />
        </a>
        <nav className="hdr__nav" aria-label="Principal">
          {link(hashFor.results('ipanema'), 'Ipanema', screen === 'results' && A.hood === 'ipanema' && !A.favView ? 'is-active' : '')}
          {link(hashFor.results('leblon'), 'Leblon', screen === 'results' && A.hood === 'leblon' && !A.favView ? 'is-active' : '')}
          {link(hashFor.results(), 'Apartamentos', screen === 'results' && A.hood === 'all' && !A.favView ? 'is-active' : '')}
          <a href="#/secao/proprietarios" onClick={(e) => { e.preventDefault(); goSection('proprietarios'); }}>Proprietários</a>
          <a href="#/secao/faq" onClick={(e) => { e.preventDefault(); goSection('faq'); }}>Dúvidas</a>
          <a href="#/secao/contato" onClick={(e) => { e.preventDefault(); goSection('contato'); }}>Contato</a>
        </nav>
        <div className="hdr__actions">
          <button className="icon-btn" onClick={() => A.go(hashFor.favs())} aria-label={`Favoritos (${A.favs.length})`} title="Favoritos">
            <Icon n="heart" s={19} w={1.8} fill={A.favs.length ? 'currentColor' : 'none'} />
            {A.favs.length > 0 && <span className="icon-btn__badge">{A.favs.length}</span>}
          </button>
          <button className="btn btn--primary hdr__cta" onClick={() => A.go(hashFor.results())}>Reservar</button>
          <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Abrir menu" aria-expanded={menu}><Icon n="menu" s={20} w={1.8} /></button>
        </div>
      </div>

      {menu && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="drawer__top">
            <img src={logoLight} alt="MC Flats" />
            <button className="icon-btn" style={{ borderColor: 'rgba(255,255,255,.3)' }} onClick={() => setMenu(false)} aria-label="Fechar menu"><Icon n="close" s={20} /></button>
          </div>
          <nav className="drawer__nav">
            {([
              [hashFor.results('ipanema'), 'Ipanema', `${apts.filter((a) => a.hood === 'ipanema').length} aptos`],
              [hashFor.results('leblon'), 'Leblon', `${apts.filter((a) => a.hood === 'leblon').length} aptos`],
              [hashFor.results(), 'Todos os apartamentos', ''],
              [hashFor.favs(), 'Favoritos', A.favs.length ? String(A.favs.length) : ''],
            ] as const).map(([h, l, s], i) => (
              <a key={h} href={h} style={{ animationDelay: `${i * 0.05}s` }} onClick={(e) => { e.preventDefault(); A.go(h); setMenu(false); }}>{l}<span>{s}</span></a>
            ))}
            {([['proprietarios', 'Proprietários'], ['faq', 'Dúvidas'], ['contato', 'Contato']] as const).map(([id, l], i) => (
              <a key={id} href={'#/secao/' + id} style={{ animationDelay: `${(i + 4) * 0.05}s` }} onClick={(e) => { e.preventDefault(); goSection(id); }}>{l}<span /></a>
            ))}
          </nav>
          <div className="drawer__foot">
            <button className="btn btn--wa btn--block" onClick={() => onWa()}><WaIcon s={18} /> Falar no WhatsApp</button>
            <small>{settings.contact_phone} · {settings.contact_email}</small>
          </div>
        </div>
      )}

      {/* ============ PÁGINAS ============ */}
      {screen === 'home' && (
        <Home A={A} settings={settings} apts={apts} loadState={loadState} diferenciais={diferenciais} depoimentos={depoimentos} faqs={faqs} onWa={onWa} />
      )}
      {screen === 'results' && <Results A={A} settings={settings} apts={apts} loadState={loadState} />}
      {screen === 'detail' && act && model && (
        <Detail A={A} act={act} apts={apts} settings={settings} model={model} onReserve={reserve} viaStays={!!reserveUrl} />
      )}
      {screen === 'detail' && !act && loadState === 'loading' && <main className="page"><div className="wrap empty"><p>Carregando…</p></div></main>}
      {screen === 'detail' && !act && loadState !== 'loading' && (
        <main className="page">
          <div className="wrap empty">
            <div className="empty__ic"><Icon n="search" s={30} /></div>
            <h3>Apartamento não encontrado</h3>
            <p>Este link pode ter expirado ou o apartamento não está mais disponível.</p>
            <button className="btn btn--primary" onClick={() => A.go(hashFor.results())}>Ver apartamentos disponíveis</button>
          </div>
        </main>
      )}

      {/* ============ FOOTER ============ */}
      <footer className="ftr">
        <div className="wrap">
          <div className="ftr__top">
            <div className="ftr__brand">
              <img src={logoSeal} alt="MC Flats, 30 anos" loading="lazy" />
              <p>Aluguel por temporada, hospedagem e administração de imóveis em Ipanema e Leblon, desde 1992.</p>
              <div className="ftr__social">
                {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram da MC Flats"><Icon n="instagram" s={18} /></a>}
                {settings.facebook_url && <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Facebook da MC Flats"><Icon n="facebook" s={18} /></a>}
                <button style={{ width: 42, height: 42, borderRadius: '50%', border: '1px solid rgba(255,255,255,.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => onWa()} aria-label="Falar com a MC Flats no WhatsApp"><WaIcon s={18} /></button>
              </div>
            </div>
            <div>
              <h4>Apartamentos</h4>
              <div className="ftr__links">
                {link(hashFor.results('ipanema'), 'Ipanema')}
                {link(hashFor.results('leblon'), 'Leblon')}
                {link(hashFor.results(), 'Ver todos')}
                {link(hashFor.favs(), 'Favoritos')}
              </div>
            </div>
            <div>
              <h4>Institucional</h4>
              <div className="ftr__links">
                <a href="#/secao/sobre" onClick={(e) => { e.preventDefault(); goSection('sobre'); }}>Quem somos</a>
                <a href="#/secao/proprietarios" onClick={(e) => { e.preventDefault(); goSection('proprietarios'); }}>Administração de imóveis</a>
                <a href="#/secao/investir" onClick={(e) => { e.preventDefault(); goSection('investir'); }}>Investir em apart hotel</a>
                <a href="#" onClick={(e) => { e.preventDefault(); onWa('Olá! Gostaria de informações sobre reservas corporativas.'); }}>Reservas corporativas</a>
                <a href="#/secao/faq" onClick={(e) => { e.preventDefault(); goSection('faq'); }}>Perguntas frequentes</a>
              </div>
            </div>
            <div>
              <h4>Contato</h4>
              <div className="ftr__links">
                <a href={'mailto:' + settings.contact_email}>{settings.contact_email}</a>
                <a href={'tel:' + settings.contact_phone.replace(/[^\d+]/g, '')}>{settings.contact_phone}</a>
                <span style={{ cursor: 'default' }}>Av. Presidente Antônio Carlos, 54<br />Sala 1102, Centro, Rio de Janeiro</span>
              </div>
              <button className="btn btn--wa btn--sm" style={{ marginTop: 20 }} onClick={() => onWa()}><WaIcon s={16} /> WhatsApp</button>
            </div>
          </div>
          <div className="ftr__bottom">
            <span>
              © {year} MC Flats · M C Empreendimentos Imobiliários e Turismo Ltda · CNPJ 68.688.837/0001-09
              {(!settings.image_ipanema || !settings.image_leblon) && (
                <small className="ftr__credits">
                  Fotos dos bairros via Wikimedia Commons:
                  {!settings.image_ipanema && <> Ipanema por <a href="https://commons.wikimedia.org/wiki/File:Praia_de_Ipanema_e_Leblon_e_Morro_Dois_Irm%C3%A3os_vista_da_Pedra_do_Arpoador.jpg" target="_blank" rel="noopener noreferrer">Rafaelkatz</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>)</>}
                  {!settings.image_ipanema && !settings.image_leblon && ';'}
                  {!settings.image_leblon && <> Leblon por <a href="https://commons.wikimedia.org/wiki/File:View_on_Leblon_and_Ipanema_from_Parque_Natural_Municipal_Penhasco_Dois_Irm%C3%A3os.jpg" target="_blank" rel="noopener noreferrer">Marie.V.Gr</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>)</>}
                  . Imagens redimensionadas, recortadas e com cor tratada.
                </small>
              )}
            </span>
            <span className="ftr__legal">
              <button onClick={() => setTermsOpen(true)}>Termos de Uso</button>
              <button onClick={() => setPrivacyOpen(true)}>Política de Privacidade</button>
            </span>
          </div>
        </div>
      </footer>

      {privacyOpen && <PrivacyModal email={settings.contact_email} onClose={() => setPrivacyOpen(false)} />}
      {termsOpen && <TermsModal settings={settings} onClose={() => setTermsOpen(false)} />}

      {A.toast && <div className="toast" role="status">{/favorit/i.test(A.toast) ? <Icon n="heart" s={16} fill="currentColor" w={0} /> : <Icon n="check" s={16} w={2} />} {A.toast}</div>}

      <button className={'wa-float' + (waHidden ? ' is-hidden' : '')} onClick={() => onWa()} aria-label="Falar no WhatsApp">
        <span style={{ color: '#fff', display: 'inline-flex' }}><WaIcon s={30} /></span>
        <span className="wa-float__tip">Fale com a gente</span>
      </button>
    </>
  );
}
