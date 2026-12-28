"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CarCard } from "./CarCard";
import { Icon } from "./Icon";
import "./car-carousel.css";

/**
 * One-row carousel: 4 cards on desktop, swipe + always-visible side arrows.
 */
export function CarCarousel({ cars, ariaLabel = "Cars" }) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(max > 8 && el.scrollLeft < max - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    // Wait a frame so layout widths settle before measuring
    const id = requestAnimationFrame(() => updateArrows());
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateArrows) : null;
    ro?.observe(el);
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      cancelAnimationFrame(id);
      ro?.disconnect();
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [cars, updateArrows]);

  function scrollByPage(direction) {
    const el = trackRef.current;
    if (!el) return;
    // Scroll by exactly one “page” of visible slides
    const first = el.querySelector(".car-carousel__slide");
    const gap = 16;
    const slideW = first ? first.getBoundingClientRect().width + gap : el.clientWidth * 0.9;
    // Move ~4 cards on desktop
    const page = slideW * Math.max(1, Math.floor(el.clientWidth / slideW));
    el.scrollBy({ left: direction * page, behavior: "smooth" });
  }

  if (!cars?.length) return null;

  return (
    <div className="car-carousel">
      <button
        type="button"
        className="car-carousel__nav car-carousel__nav--prev"
        aria-label="Previous cars"
        disabled={!canPrev}
        onClick={() => scrollByPage(-1)}
      >
        <Icon name="chevronRight" size={22} className="car-carousel__icon--flip" />
      </button>

      <ul ref={trackRef} className="car-carousel__track" aria-label={ariaLabel}>
        {cars.map((car) => (
          <li key={car.id || car.slug} className="car-carousel__slide">
            <CarCard car={car} compact />
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="car-carousel__nav car-carousel__nav--next"
        aria-label="Next cars"
        disabled={!canNext}
        onClick={() => scrollByPage(1)}
      >
        <Icon name="chevronRight" size={22} />
      </button>
    </div>
  );
}
