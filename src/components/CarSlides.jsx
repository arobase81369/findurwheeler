"use client";

import Image from "next/image";
import { useState } from "react";

export function CarSlides({ images, title }) {
  const slides = images.filter(Boolean);
  const [index, setIndex] = useState(0);
  const count = slides.length;
  const current = slides[index] || null;

  if (!current) {
    return <span className="car-card__placeholder">Image not available</span>;
  }

  function go(step) {
    setIndex((value) => (value + step + count) % count);
  }

  return (
    <div className="detail-slides">
      <div className="detail__media">
        <Image src={current} alt={title} fill sizes="(min-width: 1024px) 60vw, 100vw" className="detail__img" priority />
        {count > 1 ? (
          <>
            <button type="button" className="detail-slides__arrow detail-slides__arrow--prev" onClick={() => go(-1)} aria-label="Previous image">
              ‹
            </button>
            <button type="button" className="detail-slides__arrow detail-slides__arrow--next" onClick={() => go(1)} aria-label="Next image">
              ›
            </button>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <ul className="detail-slides__thumbs">
          {slides.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className={`detail-slides__thumb${i === index ? " is-active" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`Image ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
              >
                <Image src={src} alt="" fill sizes="72px" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
