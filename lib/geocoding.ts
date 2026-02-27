export interface GeoLocation {
  city: string;
  country: string;
  countryCode: string;
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeoLocation> {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`;

  const response = await fetch(url, {
    headers: { "User-Agent": "IslamicCompanionPWA/1.0" },
  });

  if (!response.ok) throw new Error("Nominatim request failed");

  const data = await response.json();
  const addr = data.address || {};

  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.county ||
    addr.state ||
    "Unknown";

  const country = addr.country || "Unknown";
  const countryCode = (addr.country_code || "").toUpperCase();

  return { city, country, countryCode };
}

export async function getIPLocation(): Promise<
  GeoLocation & { lat: number; lng: number }
> {
  const response = await fetch("https://ipapi.co/json/");
  if (!response.ok) throw new Error("ipapi request failed");

  const data = await response.json();
  return {
    city: data.city || "Unknown",
    country: data.country_name || "Unknown",
    countryCode: (data.country_code || "").toUpperCase(),
    lat: parseFloat(data.latitude) || 21.4225,
    lng: parseFloat(data.longitude) || 39.8262,
  };
}

export async function searchCity(query: string): Promise<
  Array<GeoLocation & { lat: number; lng: number; displayName: string }>
> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&accept-language=en`;
  const response = await fetch(url, {
    headers: { "User-Agent": "IslamicCompanionPWA/1.0" },
  });
  if (!response.ok) return [];
  const results = await response.json();

  return results.map((r: Record<string, string>) => ({
    displayName: r.display_name,
    city: r.display_name.split(",")[0],
    country: r.display_name.split(",").at(-1)?.trim() || "",
    countryCode: "",
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
  }));
}
