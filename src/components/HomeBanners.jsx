export function HomeBanners({ banners = [], slot = 0 }) {
  const item = banners.filter((banner) => banner.active !== false)[slot];
  if (!item) return null;
  const body = (
    <article className="ad-banner" style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}>
      <div className="ad-banner__copy">
        <span className="ad-banner__mark">FindUrWheeler</span>
        {item.title ? <strong>{item.title}</strong> : null}
        {item.text ? <p>{item.text}</p> : null}
        <span className="ad-banner__cta">Explore</span>
      </div>
    </article>
  );
  return (
    <section className="ad-slot" aria-label="Promotion">
      <div className="container">
        {item.href ? <a href={item.href}>{body}</a> : body}
      </div>
    </section>
  );
}
