export function PageBanner({ eyebrow, title, text }) {
  return (
    <section className="page-banner" aria-labelledby="page-banner-title">
      <div className="container page-banner__inner">
        {eyebrow ? <p className="page-banner__eyebrow">{eyebrow}</p> : null}
        <h1 id="page-banner-title" className="page-banner__title">
          {title}
        </h1>
        {text ? <p className="page-banner__text">{text}</p> : null}
      </div>
    </section>
  );
}
