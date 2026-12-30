"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { WishlistButton } from "./WishlistButton";

export function HeroSlider({ cars = [] }) {
  const [index, setIndex] = useState(0);
  if (!cars.length) return null;
  const car = cars[index % cars.length];
  const count = cars.length;

  return (
    <div className="hero-slider">
      <article key={car.slug} className="hero__feature is-swap">
        <span className="hero__feature-tag">{count > 1 ? `${index + 1} / ${count}` : "From the list"}</span>
        <Link href={`/cars/${car.slug}`} className="hero__feature-media">
          {car.image ? (
            <Image src={car.image} alt="" fill sizes="(min-width: 1024px) 520px, 100vw" className="car-card__img" />
          ) : null}
        </Link>
        <div className="hero__feature-body">
          <Link href={`/cars/${car.slug}`} className="hero__feature-title">{car.title}</Link>
          <span className="hero__feature-price">{car.priceLabel ?? "Price unavailable"}</span>
        </div>
        <WishlistButton car={car} className="wish-btn--icon hero-slider__wish" />
      </article>
      {count > 1 ? (
        <>
          <button type="button" className="hero-slider__arrow hero-slider__arrow--prev" onClick={() => setIndex((i) => (i - 1 + count) % count)} aria-label="Previous car">‹</button>
          <button type="button" className="hero-slider__arrow hero-slider__arrow--next" onClick={() => setIndex((i) => (i + 1) % count)} aria-label="Next car">›</button>
          <div className="hero-slider__dots">
            {cars.map((item, i) => (
              <button key={item.slug} type="button" className={i === index ? "is-active" : ""} aria-label={item.title} onClick={() => setIndex(i)} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
