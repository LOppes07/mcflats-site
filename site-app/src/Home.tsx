import { useState } from 'react';
import type { Apt } from './data';
import type { PublicSettings } from './apiData';
import { hashFor, type AppState, type Hood, type LoadState } from './state';
import { DateRangeField } from './calendar';
import { AptCard, CardSkeleton } from './cards';
import { Icon, Arrow, WaIcon, LoadError, ScrollWords } from './ui';

import heroImg from './images/hero.webp';
// Fotos reais dos bairros (Wikimedia Commons, créditos no rodapé) até o painel receber fotos próprias.
import ipanemaImg from './images/ipanema.webp';
import leblonImg from './images/leblon.webp';

export type Dif = { icon: string; title: string; desc: string };
export type Depo = { name: string; city: string; text: string };
export type Faq = { q: string; a: string };

/** Um apartamento por prédio (com foto e preço primeiro), intercalando os bairros. */
function pickVaried(apts: Apt[], n: number): Apt[] {
  const score = (a: Apt) => (a.imgs.length ? 2 : 0) + (a.price > 0 ? 1 : 0);
  const byBuilding = new Map<string, Apt>();
  for (const a of [...apts].sort((x, y) => score(y) - score(x))) {
    const b = a.name.split(' · ')[0];
    if (!byBuilding.has(b)) byBuilding.set(b, a);
  }
  const ip = [...byBuilding.values()].filter((a) => a.hood === 'ipanema');
  const le = [...byBuilding.values()].filter((a) => a.hood === 'leblon');
  const out: Apt[] = [];
  while (out.length < n && (ip.length || le.length)) {
    if (ip.length) out.push(ip.shift()!);
    if (out.length < n && le.length) out.push(le.shift()!);
  }
  // poucos prédios: completa com outras unidades
  for (const a of apts) { if (out.length >= n) break; if (!out.includes(a)) out.push(a); }
  return out;
}

/* ---------------------------------------------------------------- busca */
export function SearchBar({ A, settings, compact = false }: { A: AppState; settings: PublicSettings; compact?: boolean }) {
  const submit = () => A.go(hashFor.search(A.searchHood, A.checkin, A.checkout, A.guests));
  return (
    <form className={'search' + (compact ? ' search--compact' : '')} onSubmit={(e) => { e.preventDefault(); submit(); }} role="search">
      <label className="search__field">
        <span className="search__label">Destino</span>
        <span className="search__value search__select">
          <select value={A.searchHood} onChange={(e) => A.setSearchHood(e.target.value as Hood)} aria-label="Bairro">
            <option value="all">Ipanema e Leblon</option>
            <option value="ipanema">Ipanema</option>
            <option value="leblon">Leblon</option>
          </select>
        </span>
      </label>
      <DateRangeField
        checkin={A.checkin}
        checkout={A.checkout}
        onSelect={(ci, co) => { A.setCheckin(ci); A.setCheckout(co); }}
        minAdvanceDays={Number(settings.min_advance_days) || 1}
      />
      <div className="search__field" style={{ cursor: 'default' }}>
        <span className="search__label">Hóspedes</span>
        <span className="search__value stepper">
          <button type="button" onClick={() => A.setGuests(Math.max(1, A.guests - 1))} disabled={A.guests <= 1} aria-label="Menos hóspedes">−</button>
          <span aria-live="polite">{A.guests}</span>
          <button type="button" onClick={() => A.setGuests(Math.min(12, A.guests + 1))} disabled={A.guests >= 12} aria-label="Mais hóspedes">+</button>
        </span>
      </div>
      <button type="submit" className="search__go"><Icon n="search" s={18} w={2} /> Buscar</button>
    </form>
  );
}

/* ---------------------------------------------------------------- entrada */
function Hero({ A, settings }: { A: AppState; settings: PublicSettings }) {
  return (
    <header className="hero" data-clear-hdr data-hero-fx>
      <div className="hero__media">
        <img src={settings.hero_image || heroImg} alt="Vista aérea da Lagoa, Ipanema e Leblon" {...{ fetchpriority: 'high' }} />
      </div>
      <div className="hero__shade" />
      <div className="hero__inner">
        <h1 className="display hero__title">{settings.hero_title}</h1>
        <p className="hero__sub">{settings.hero_subtitle}</p>
      </div>
      <SearchBar A={A} settings={settings} />
    </header>
  );
}

/* ---------------------------------------------------------------- FAQ */
function FaqItem({ q, a }: Faq) {
  const [open, setOpen] = useState(false);
  return (
    <div className={'faq__item' + (open ? ' is-open' : '')}>
      <button className="faq__q" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>{q}</span><span className="faq__pm" aria-hidden />
      </button>
      <div className="faq__a"><div><p>{a}</p></div></div>
    </div>
  );
}

/* ---------------------------------------------------------------- página inicial */
export function Home({ A, settings, apts, loadState, diferenciais, depoimentos, faqs, onWa }: {
  A: AppState;
  settings: PublicSettings;
  apts: Apt[];
  loadState: LoadState;
  diferenciais: Dif[];
  depoimentos: Depo[];
  faqs: Faq[];
  onWa: (text?: string) => void;
}) {
  // Destaques: os marcados no painel; senão, um por prédio, alternando Ipanema e Leblon
  // (evita mostrar seis unidades do mesmo prédio em sequência).
  const marked = apts.filter((a) => a.featured);
  const feat = (marked.length ? marked.slice(0, 6) : pickVaried(apts, 6)).map(A.mapApt);
  const nIp = apts.filter((a) => a.hood === 'ipanema').length;
  const nLe = apts.filter((a) => a.hood === 'leblon').length;
  const go = (h: string) => (e: React.MouseEvent) => { e.preventDefault(); A.go(h); };

  return (
    <main>
      <Hero A={A} settings={settings} />

      {/* apresentação */}
      <section className="section intro">
        <div className="wrap intro__grid">
          <div className="rv">
            <h2 className="h-sec intro__big"><ScrollWords text="Hospedagem e administração de imóveis na Zona Sul do Rio." /></h2>
          </div>
          <div className="rv">
            <p className="lead">{settings.institutional_about}</p>
            {/* Nota só aparece com fonte declarada no painel (ex.: "4,9 no Airbnb"). Sem números soltos. */}
            {settings.stat_rating && settings.stat_rating_source && (
              <p className="lead" style={{ fontSize: 15 }}>
                Nota {settings.stat_rating.replace('.', ',')} no {settings.stat_rating_source}{settings.stat_reviews ? `, em ${settings.stat_reviews} avaliações` : ''}.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* bairros */}
      <section className="section section--flush-top hoods-pin" id="bairros" data-hoods>
        <div className="hoods-pin__sticky">
        <div className="wrap hoods">
          {([
            ['ipanema', 'Ipanema', 'Perto da praia, do metrô e dos restaurantes da Zona Sul.', settings.image_ipanema || ipanemaImg, nIp],
            ['leblon', 'Leblon', 'Ruas arborizadas e tranquilas, perto da praia e da Dias Ferreira.', settings.image_leblon || leblonImg, nLe],
          ] as const).map(([k, name, txt, img, n]) => (
            <div className="hood-pin" key={k}><div className="hood-pin__sticky">
            <a className="hood" href={hashFor.results(k)} onClick={go(hashFor.results(k))}>
              {/* a foto começa na tela inteira e assenta no card conforme a rolagem (useScrollFx) */}
              <div className="hood__img"><div className="hood__fly"><img src={img} alt={`Praia de ${name}, Rio de Janeiro`} loading="lazy" /><span className="hood__fly-name" aria-hidden>{name}</span></div></div>
              <div className="hood__body">
                <div>
                  <h3 className="hood__name">{name}</h3>
                  <p className="hood__txt">{txt}</p>
                </div>
                <span className="hood__count">{n > 0 ? `${n} ${n === 1 ? 'apartamento' : 'apartamentos'}` : 'Ver apartamentos'} <Icon n="arrow" s={15} w={1.8} /></span>
              </div>
            </a>
            </div></div>
          ))}
        </div>
        </div>
      </section>

      {/* apartamentos */}
      <section className="section bg-ivory" id="destaques">
        <div className="wrap">
          <div className="sec-head sec-head--split rv">
            <h2 className="h-sec">Apartamentos</h2>
            <a className="link-arrow" href={hashFor.results()} onClick={go(hashFor.results())}>{apts.length > 1 ? `Ver todos os ${apts.length}` : 'Ver apartamentos'} <Icon n="arrow" s={15} w={1.8} /></a>
          </div>
          {loadState === 'error' ? <LoadError onWa={() => onWa()} /> : (
            <div className="grid">
              {loadState === 'loading' && [0, 1, 2].map((i) => <CardSkeleton key={i} />)}
              {feat.map((c) => <AptCard key={c.id} m={c} />)}
            </div>
          )}
        </div>
      </section>

      {/* serviços */}
      <section className="section" id="experiencia">
        <div className="wrap split">
          <div className="split__head rv">
            <h2 className="h-sec">{settings.dif_title}</h2>
          </div>
          <ul className="list">
            {diferenciais.map((it, i) => (
              <li className="rv" key={it.title + i}><h3>{it.title}</h3><p>{it.desc}</p></li>
            ))}
          </ul>
        </div>
      </section>

      {/* depoimentos — só aparecem se houver depoimentos reais cadastrados no painel */}
      {depoimentos.length > 0 && <section className="section bg-ivory" id="depoimentos">
        <div className="wrap">
          <div className="sec-head sec-head--left rv">
            <h2 className="h-sec">{settings.depo_title}</h2>
          </div>
          <div className="quotes">
            {depoimentos.map((dp, i) => (
              <figure className="quote rv" key={dp.name + i}>
                <blockquote>{dp.text}</blockquote>
                <figcaption><b>{dp.name}</b> · {dp.city}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>}

      {/* proprietários e investidores */}
      <section className="section" id="proprietarios">
        <div className="wrap owners">
          <div className="owners__col rv">
            <h2 className="h-card">{settings.owner_title}</h2>
            <p>{settings.owner_text}</p>
            <button className="btn btn--primary" onClick={() => onWa('Olá! Tenho um imóvel na Zona Sul e gostaria de saber como funciona a administração da MC Flats.')}>{settings.owner_cta} <Arrow /></button>
          </div>
          <div className="owners__col rv" id="investir">
            <h2 className="h-card">{settings.invest_title}</h2>
            <p>{settings.invest_subtitle}</p>
            <button className="btn btn--ghost" onClick={() => onWa('Olá! Tenho interesse em investir em apart hotel em Ipanema/Leblon. Podemos conversar?')}>{settings.invest_cta} <Arrow /></button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-ivory" id="faq">
        <div className="wrap faq">
          <div className="faq__aside rv">
            <h2 className="h-sec">Perguntas frequentes</h2>
            <p className="lead" style={{ fontSize: 15.5 }}>Não encontrou sua resposta? A equipe responde pelo WhatsApp.</p>
            <button className="btn btn--ghost" onClick={() => onWa()}><WaIcon s={17} /> Falar no WhatsApp</button>
          </div>
          <div className="rv">
            {faqs.map((fq, i) => <FaqItem key={fq.q + i} q={fq.q} a={fq.a} />)}
          </div>
        </div>
      </section>

      {/* contato */}
      <section className="section" id="contato">
        <div className="wrap contact">
          <div className="contact__txt rv">
            <h2 className="h-sec">Contato</h2>
            <div className="contact__list">
              <div><span><small>Endereço</small><span>Av. Presidente Antônio Carlos, 54, Sala 1102, Centro, Rio de Janeiro/RJ</span></span></div>
              <a href={'mailto:' + settings.contact_email}><span><small>E-mail</small><span>{settings.contact_email}</span></span></a>
              <a href={'tel:' + settings.contact_phone.replace(/[^\d+]/g, '')}><span><small>Telefone</small><span>{settings.contact_phone}</span></span></a>
            </div>
            <div className="contact__actions">
              <button className="btn btn--primary" onClick={() => onWa()}><WaIcon s={17} /> WhatsApp</button>
              {settings.instagram_url && <a className="btn btn--ghost" href={settings.instagram_url} target="_blank" rel="noopener noreferrer"><Icon n="instagram" s={17} /> Instagram</a>}
            </div>
          </div>
          <div className="contact__map rv">
            <iframe title="Mapa MC Flats" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Av.+Presidente+Antonio+Carlos+54+Centro+Rio+de+Janeiro&output=embed" />
          </div>
        </div>
      </section>
    </main>
  );
}
