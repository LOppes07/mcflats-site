import type { CardModel } from './state';
import { Icon, hoodLabel } from './ui';

/** Card de apartamento (destaques, vitrine e "você também pode gostar"). */
export function AptCard({ m, delay = 0 }: { m: CardModel; delay?: number }) {
  return (
    <a
      className="card rv"
      style={{ '--d': `${delay}s` } as React.CSSProperties}
      href={m.href}
      onClick={(e) => { e.preventDefault(); m.open(); }}
      aria-label={`${m.name}, ${hoodLabel(m.hood)}`}
    >
      <div className="card__media">
        <img src={m.cover} alt={`${m.name}, apartamento em ${hoodLabel(m.hood)}`} loading="lazy" decoding="async" />
        {m.alt && <img className="alt" src={m.alt} alt="" loading="lazy" decoding="async" aria-hidden />}
        {m.tag ? <span className="card__tag">{m.tag}</span> : null}
        <button
          type="button"
          className={'fav-btn' + (m.isFav ? ' is-on' : '')}
          onClick={(e) => m.toggleFav(e)}
          aria-label={m.isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          aria-pressed={m.isFav}
        >
          <Icon n="heart" s={18} w={1.8} fill={m.isFav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="card__body">
        <div className="card__top">
          <div>
            <span className="card__over">{m.building ? `${m.building} · ${hoodLabel(m.hood)}` : hoodLabel(m.hood)}</span>
            <div className="card__name">{m.unit}</div>
          </div>
          {m.reviews > 0 && (
            <span className="card__rate"><Icon n="star" s={13} fill="currentColor" w={0} /> {m.ratingFmt} <small>({m.reviews})</small></span>
          )}
        </div>
        <div className="card__meta">{m.meta}</div>
        <div className="card__price">
          <span>
            {m.hasPrice && <small>a partir de </small>}
            <b>{m.priceFmt}</b>
            {m.hasPrice && <small> /noite</small>}
          </span>
          <span className="see">Ver <Icon n="arrow" s={14} w={1.8} /></span>
        </div>
      </div>
    </a>
  );
}

export function CardSkeleton() {
  return (
    <div>
      <div className="skel" style={{ aspectRatio: '4 / 3.2' }} />
      <div className="skel" style={{ height: 22, width: '70%', marginTop: 18, borderRadius: 8 }} />
      <div className="skel" style={{ height: 14, width: '50%', marginTop: 12, borderRadius: 8 }} />
    </div>
  );
}
