export function HomeBanners({ banners = [], slot = 0 }) {
  const item = banners.filter((banner) => banner.active !== false)[slot];
  if (!item) return null;
  const body = (
    <article className="ad-banner">
      {item.image ? <img src={item.image} alt="" /> : null}
      <div>
        {item.title ? <strong>{item.title}</strong> : null}
        {item.text ? <p>{item.text}</p> : null}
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
