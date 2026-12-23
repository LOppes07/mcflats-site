import { useEffect, useRef, useState } from 'react';
import type { Apt } from './data';
import { guestApi, type PublicSettings } from './apiData';
import { hashFor, type AppState } from './state';
import { PriceCalendar } from './calendar';
import { Lightbox } from './lightbox';
import { AptCard } from './cards';
import { imgU } from './photos';
import { Icon, WaIcon, fmt, fmtDate, bdLabel, hoodLabel, plural, amenIcon } from './ui';

export type DetailModel = {
  nights: number;
  total: number;
  totalFmt: string;
  minNights: number;
};

export function detailModel(A: AppState, act: Apt | null, settings: PublicSettings): DetailModel | null {
  if (!act) return null;
  const n = A.nights();
  const total = A.livePrice != null ? A.livePrice : act.price * n;
  return {
    nights: n,
    total,
    totalFmt: total > 0 ? fmt(total) : 'Sob consulta',
    minNights: Math.max(act.min_nights || 1, Number(settings.min_nights_global) || 1),
  };
}

const pct = (v?: string) => { const n = Number(v); return isFinite(n) && n > 0 ? n : 0; };

export function Detail({ A, act, apts, settings, model, onReserve, viaStays }: {
  A: AppState;
  act: Apt;
  apts: Apt[];
  settings: PublicSettings;
  model: DetailModel;
  onReserve: () => void;
  viaStays: boolean; // true = "Reservar" leva ao motor de reservas (Stays)
}) {
  const [lb, setLb] = useState<number | null>(null);
  const [avail, setAvail] = useState<{ start: string; end: string }[]>([]);
  const [allAmen, setAllAmen] = useState(false);
  const [slide, setSlide] = useState(0);
  const bookRef = useRef<HTMLDivElement>(null);
  const [barHidden, setBarHidden] = useState(false);
  const imgs = act.imgs.map(imgU);
  const isFav = A.favs.includes(act.id);
  // Só as comodidades do próprio imóvel (nada de lista genérica que pode não ser verdade).
  const amenities = act.amenities || [];
  const desc = act.description?.trim()
    ? act.description
    : 'Apartamento a poucos passos da praia ' + (act.hood === 'ipanema' ? 'de Ipanema' : 'do Leblon') +
      ', com sala arejada, cozinha completa e arrumação diária. Tem recepção 24 horas e internet rápida, ótimo tanto para férias quanto para estadias mais longas na Zona Sul do Rio.';
  const hasPrice = act.price > 0;
  const live = A.livePrice != null;
  const overCap = A.guests > act.guests;
  const save = pct(settings.ota_savings), wk = pct(settings.weekly_discount), mo = pct(settings.monthly_discount);

  /* disponibilidade (datas bloqueadas/reservadas) */
  useEffect(() => {
    let alive = true;
    guestApi.availability(act.id)
      .then((r) => { if (alive) setAvail(r); })
      .catch(() => { if (alive) setAvail([]); });
    return () => { alive = false; };
  }, [act.id]);

  /* barra fixa (mobile) some quando o card de reserva aparece */
  useEffect(() => {
    const el = bookRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setBarHidden(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const share = async () => {
    const url = location.href;
    try {
      if (navigator.share) { await navigator.share({ title: act.name + ' · MC Flats', url }); return; }
      await navigator.clipboard.writeText(url);
      A.flash('Link copiado');
    } catch { /* cancelado */ }
  };

  const similar = apts
    .filter((a) => a.id !== act.id)
    .sort((a, b) => (b.hood === act.hood ? 1 : 0) - (a.hood === act.hood ? 1 : 0) || b.rating - a.rating)
    .slice(0, 3)
    .map(A.mapApt);

  const galClass = 'gal' + (imgs.length >= 5 ? '' : imgs.length >= 3 ? ' gal--3' : imgs.length === 2 ? ' gal--2' : ' gal--1');
  const galImgs = imgs.length >= 5 ? imgs.slice(0, 5) : imgs.length >= 3 ? imgs.slice(0, 3) : imgs;

  const perks: [string, string, string][] = [
    ['clock', 'Check-in e check-out', `Entrada ${settings.house_checkin || 'a partir das 15h'} e saída ${settings.house_checkout || 'até as 11h'}. Recepção 24h para chegadas noturnas.`],
  ];
  if (settings.cancel_policy) perks.push(['shieldCheck', 'Cancelamento', settings.cancel_policy]);
  if (wk || mo) perks.push(['percent', 'Estadias longas', [wk && `${wk}% off a partir de 7 noites`, mo && `${mo}% off a partir de 28 noites`].filter(Boolean).join(' · ') + '. Consulte a equipe.']);
  if (settings.house_rules) perks.push(['info', 'Regras da casa', settings.house_rules]);

  return (
    <main className="page">
      <div className="wrap det">
        <nav className="crumbs" aria-label="Você está em">
          <a href="#/" onClick={(e) => { e.preventDefault(); A.go(hashFor.home()); }}>Início</a><i>/</i>
          <a href={hashFor.results(act.hood)} onClick={(e) => { e.preventDefault(); A.go(hashFor.results(act.hood)); }}>{hoodLabel(act.hood)}</a><i>/</i>
          <span>{act.name}</span>
        </nav>

        <div className="det__head">
          <div>
            <h1>{act.name}</h1>
            <div className="det__sub">
              {act.reviews > 0 && <><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--ink)' }}><Icon n="star" s={14} fill="currentColor" w={0} /> {act.rating.toFixed(1)}</span><span>{plural(act.reviews, 'avaliação', 'avaliações')}</span><span className="dot" /></>}
              <span>{hoodLabel(act.hood)}, Rio de Janeiro</span>
              {act.tag && <><span className="dot" /><span style={{ color: 'var(--gold-3)' }}>{act.tag}</span></>}
            </div>
          </div>
          <div className="det__acts">
            <button className="pill-btn" onClick={share}><Icon n="share" s={16} /> Compartilhar</button>
            <button className={'pill-btn' + (isFav ? ' is-on' : '')} onClick={(e) => A.toggleFav(act.id, e)} aria-pressed={isFav}><Icon n="heart" s={16} fill={isFav ? 'currentColor' : 'none'} /> {isFav ? 'Salvo' : 'Salvar'}</button>
          </div>
        </div>

        {/* galeria */}
        <div className={galClass + ' gal-desk'}>
          {galImgs.map((u, i) => (
            <button key={i} className="gal__cell" onClick={() => setLb(i)} aria-label={`Ampliar foto ${i + 1}`}>
              <img src={u} alt={`${act.name}, apartamento em ${hoodLabel(act.hood)}, foto ${i + 1} de ${imgs.length}`} loading={i === 0 ? 'eager' : 'lazy'} />
            </button>
          ))}
          {imgs.length > 1 && <button className="btn btn--light btn--sm gal__all" onClick={() => setLb(0)}><Icon n="grid" s={15} /> Ver as {imgs.length} fotos</button>}
        </div>
        <div className="gal-m">
          <div className="gal-m__track" onScroll={(e) => { const t = e.currentTarget; setSlide(Math.round(t.scrollLeft / t.clientWidth)); }}>
            {imgs.map((u, i) => <img key={i} src={u} alt={`${act.name}, apartamento em ${hoodLabel(act.hood)}, foto ${i + 1} de ${imgs.length}`} loading={i === 0 ? 'eager' : 'lazy'} onClick={() => setLb(i)} />)}
          </div>
          <span className="gal-m__n">{slide + 1} / {imgs.length}</span>
        </div>
        {lb != null && <Lightbox images={imgs} altBase={`${act.name}, apartamento em ${hoodLabel(act.hood)}`} index={lb} onClose={() => setLb(null)} onIndex={setLb} />}

        <div className="det__grid">
          <div className="det__main">
            <section>
              <div className="hl">
                <div><Icon n="bed" s={24} /><span><b>{bdLabel(act.bd)}</b><small>{act.bd === 0 ? 'ambiente integrado' : 'com roupa de cama'}</small></span></div>
                <div><Icon n="bath" s={24} /><span><b>{plural(act.ba, 'banheiro')}</b><small>com toalhas</small></span></div>
                <div><Icon n="users" s={24} /><span><b>Até {plural(act.guests, 'hóspede')}</b><small>capacidade</small></span></div>
                <div><Icon n="pin" s={24} /><span><b>{hoodLabel(act.hood)}</b><small>Zona Sul do Rio</small></span></div>
              </div>
            </section>

            <section>
              <h2>Sobre o espaço</h2>
              <p className="desc">{desc}</p>
            </section>

            {amenities.length > 0 && <section>
              <h2>O que o apartamento oferece</h2>
              <div className="amen">
                {(allAmen ? amenities : amenities.slice(0, 10)).map((am) => (
                  <div key={am}><Icon n={amenIcon(am)} s={22} /> {am}</div>
                ))}
              </div>
              {amenities.length > 10 && (
                <button className="btn btn--ghost btn--sm" style={{ marginTop: 26 }} onClick={() => setAllAmen((v) => !v)}>
                  {allAmen ? 'Mostrar menos' : `Mostrar as ${amenities.length} comodidades`}
                </button>
              )}
            </section>}

            <section>
              <h2>Bom saber</h2>
              <div className="perks">
                {perks.map(([ic, t, d]) => (
                  <div className="perk" key={t}><Icon n={ic} s={22} /><div><b>{t}</b><span>{d}</span></div></div>
                ))}
              </div>
            </section>

            <section>
              <h2>Localização</h2>
              <div className="det__map">
                {act.lat && act.lng ? (
                  <iframe title="Localização do imóvel" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${act.lat},${act.lng}&z=16&hl=pt-BR&output=embed`} />
                ) : (
                  <iframe title="Localização do bairro" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${act.hood === 'ipanema' ? 'Ipanema' : 'Leblon'},+Rio+de+Janeiro&z=14&hl=pt-BR&output=embed`} />
                )}
                <div className="det__map-label">{hoodLabel(act.hood)} · Zona Sul, Rio de Janeiro</div>
              </div>
              <p className="desc" style={{ marginTop: 16, fontSize: 14 }}>O endereço exato é enviado após a confirmação da reserva.</p>
            </section>
          </div>

          {/* card de reserva */}
          <aside className="book" ref={bookRef} id="reservar">
            <div className="book__price">
              {hasPrice ? <><small>a partir de</small><b>{fmt(act.price)}</b><small>/noite</small></> : <b>Sob consulta</b>}
            </div>
            {save > 0 && <div className="book__save"><Icon n="tag" s={16} w={1.8} /> Reservando direto você economiza até {save}% em relação às plataformas.</div>}
            {!save && <div style={{ height: 14 }} />}

            <div className="book__box">
              <div className="book__dates">
                <div><span className="book__lbl">Check-in</span><span className="book__val">{fmtDate(A.checkin)}</span></div>
                <div><span className="book__lbl">Check-out</span><span className="book__val">{fmtDate(A.checkout)}</span></div>
              </div>
              <div className="book__guests">
                <div><span className="book__lbl">Hóspedes</span><span className="book__val">{plural(A.guests, 'pessoa')}</span></div>
                <div className="stepper">
                  <button type="button" onClick={() => A.setGuests(Math.max(1, A.guests - 1))} disabled={A.guests <= 1} aria-label="Menos hóspedes">−</button>
                  <button type="button" onClick={() => A.setGuests(Math.min(act.guests, A.guests + 1))} disabled={A.guests >= act.guests} aria-label="Mais hóspedes">+</button>
                </div>
              </div>
            </div>
            {overCap && <div className="alert" style={{ fontSize: 12.5 }}>Este apartamento acomoda até {plural(act.guests, 'hóspede')}. Ajuste o número de hóspedes ou fale com a equipe.</div>}

            <div style={{ marginBottom: 16 }}>
              <PriceCalendar
                price={act.price}
                occupied={avail}
                minNights={model.minNights}
                minAdvanceDays={Number(settings.min_advance_days) || 1}
                checkin={A.checkin}
                checkout={A.checkout}
                onSelect={(ci, co) => { A.setCheckin(ci); A.setCheckout(co); }}
              />
            </div>

            <button className="btn btn--primary btn--block" onClick={onReserve} disabled={overCap}>Reservar agora</button>
            <button className="btn btn--wa-outline btn--block" style={{ marginTop: 10 }} onClick={() => A.whats(act)}><span style={{ color: '#1ea952', display: 'inline-flex' }}><WaIcon s={18} /></span> Reservar pelo WhatsApp</button>
            <p className="book__note">{viaStays
              ? 'Na próxima etapa você confere o valor final e conclui o pedido no sistema de reservas da MC Flats.'
              : 'Você ainda não será cobrado. A equipe confirma tudo com você pelo WhatsApp.'}</p>

            {(hasPrice || live) && (
              <div className="book__sum">
                <div>
                  <span>{live ? `${plural(model.nights, 'noite')} (com taxas)` : `${fmt(act.price)} × ${plural(model.nights, 'noite')}`}</span>
                  <span>{model.totalFmt}</span>
                </div>
                <div className="tot"><span>Total</span><span>{model.totalFmt}</span></div>
              </div>
            )}
            {model.minNights > 1 && <p className="book__note">Estadia mínima de {model.minNights} noites</p>}
            <div className="book__trust">
              <span><Icon n="lock" s={14} /> Dados protegidos</span>
              <span><Icon n="clock" s={14} /> Resposta rápida</span>
            </div>
          </aside>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="similar">
          <div className="wrap">
            <div className="sec-head sec-head--split rv">
              <div>
                <h2 className="h-sec" style={{ fontSize: 'clamp(30px, 3.6vw, 46px)' }}>Você também pode gostar</h2>
              </div>
              <a className="link-arrow" href={hashFor.results()} onClick={(e) => { e.preventDefault(); A.go(hashFor.results()); }}>Ver todos <Icon n="arrow" s={15} w={1.8} /></a>
            </div>
            <div className="grid">{similar.map((c, i) => <AptCard key={c.id} m={c} delay={i * 0.08} />)}</div>
          </div>
        </section>
      )}

      {/* barra fixa de reserva (mobile) */}
      <div className={'mbar' + (barHidden ? ' is-hidden' : '')}>
        <div>
          <b>{live || hasPrice ? model.totalFmt : 'Sob consulta'}</b>
          <small>{fmtDate(A.checkin)} – {fmtDate(A.checkout)} · {plural(model.nights, 'noite')}</small>
        </div>
        <button className="btn btn--primary" onClick={() => bookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Reservar</button>
      </div>
    </main>
  );
}
