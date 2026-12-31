/** Local logo used when WordPress has no logo_url. A WordPress logo always wins. */
const LOCAL_BRAND_LOGOS = {
  "aston-martin": "/brand-logos/aston-martin.svg",
  audi: "/brand-logos/audi.svg",
  bentley: "/brand-logos/bentley.svg",
  bmw: "/brand-logos/bmw.svg",
  byd: "/brand-logos/byd.svg",
  citroen: "/brand-logos/citroen.svg",
  ferrari: "/brand-logos/ferrari.svg",
  honda: "/brand-logos/honda.svg",
  hyundai: "/brand-logos/hyundai.svg",
  isuzu: "/brand-logos/isuzu.png",
  jaguar: "/brand-logos/jaguar.svg",
  jeep: "/brand-logos/jeep.svg",
  kia: "/brand-logos/kia.svg",
  lamborghini: "/brand-logos/lamborghini.svg",
  "land-rover": "/brand-logos/land-rover.svg",
  lexus: "/brand-logos/lexus.svg",
  mahindra: "/brand-logos/mahindra.svg",
  "maruti-suzuki": "/brand-logos/maruti-suzuki.svg",
  maserati: "/brand-logos/maserati.svg",
  mclaren: "/brand-logos/mclaren.svg",
  "mercedes-benz": "/brand-logos/mercedes-benz.svg",
  "mg-motor": "/brand-logos/mg-motor.svg",
  mini: "/brand-logos/mini.svg",
  nissan: "/brand-logos/nissan.svg",
  porsche: "/brand-logos/porsche.svg",
  renault: "/brand-logos/renault.svg",
  "rolls-royce": "/brand-logos/rolls-royce.svg",
  skoda: "/brand-logos/skoda.svg",
  "tata-motors": "/brand-logos/tata-motors.svg",
  volkswagen: "/brand-logos/volkswagen.svg",
};

export function withBrandLogo(brand) {
  if (!brand || brand.logo) return brand;
  const logo = LOCAL_BRAND_LOGOS[brand.slug];
  return logo ? { ...brand, logo } : brand;
}
