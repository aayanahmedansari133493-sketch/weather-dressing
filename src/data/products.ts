import type { Product } from "../context/CartContext";

// ─── Temp → tag mapper ─────────────────────────────────────────────────────────
export const getProductsForWeather = (temp: number, weatherMain: string, allProducts: Product[]): Product[] => {
  const isRaining = ["Rain", "Drizzle", "Thunderstorm"].includes(weatherMain);
  const isSnowing = weatherMain === "Snow";

  let tags: string[] = [];

  if (isRaining) tags.push("rain");
  if (isSnowing) tags.push("cold", "freezing", "snow");

  if (temp < 0) tags.push("freezing", "cold");
  else if (temp < 10) tags.push("cold", "winter");
  else if (temp < 18) tags.push("cool", "mild");
  else if (temp < 27) tags.push("warm");
  else tags.push("hot", "warm");

  // Deduplicate and match
  const uniqueTags = [...new Set(tags)];
  return allProducts.filter(p => p.tags.some(tag => uniqueTags.includes(tag)));
};
