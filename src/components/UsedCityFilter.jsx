"use client";

import { useState } from "react";
import { CitySelect } from "./CitySelect";

export function UsedCityFilter({ defaultValue = "" }) {
  const [city, setCity] = useState(defaultValue);
  return (
    <>
      <input type="hidden" name="city" value={city} />
      <CitySelect value={city} onChange={setCity} placeholder="City" />
    </>
  );
}
