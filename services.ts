import { Place, RouteDetails, Coordinates, CabOption } from './types';

// Nominatim API for Search & Reverse Geocoding
const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org";

// OSRM Public Demo Server for Routing
const OSRM_API_URL = "https://router.project-osrm.org/route/v1/driving";

export const searchPlaces = async (query: string): Promise<Place[]> => {
  if (!query || query.length < 3) return [];

  // Using Nominatim Search API
  const url = `${NOMINATIM_BASE_URL}/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    
    // Nominatim returns lat/lon as strings
    return data.map((item: any) => ({
      display_name: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      type: item.type
    }));
  } catch (e) {
    console.error("Search failed", e);
    return [];
  }
};

export const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
  try {
    const res = await fetch(`${NOMINATIM_BASE_URL}/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
    const data = await res.json();
    
    // Construct a simpler address
    const addr = data.address;
    if (!addr) return data.display_name || "Pinned Location";

    const parts = [
        addr.road || addr.pedestrian || addr.suburb,
        addr.city || addr.town || addr.village || addr.county
    ].filter(Boolean);
    
    return parts.join(', ') || data.display_name?.split(',')[0] || "Pinned Location";
  } catch (e) {
    console.error("Reverse geocode failed", e);
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
};

export const getRoute = async (start: Coordinates, end: Coordinates): Promise<RouteDetails | null> => {
  try {
    // OSRM expects: lon,lat;lon,lat
    const url = `${OSRM_API_URL}/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data.routes || data.routes.length === 0) return null;

    const route = data.routes[0];
    
    // OSRM returns [lon, lat], Leaflet needs [lat, lon]
    const coordinates = route.geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);

    return {
      coordinates,
      distance: route.distance,
      duration: route.duration
    };
  } catch (e) {
    console.error("Routing failed", e);
    return null;
  }
};

export const estimateFares = (distanceMeters: number, durationSeconds: number): CabOption[] => {
  const distanceKm = distanceMeters / 1000;

  // Pricing configuration
  const vehicleConfig = [
    { type: 'auto', name: 'Auto', base: 30, perKm: 12, capacity: 3, desc: 'Pocket friendly' },
    { type: 'mini', name: 'Mini', base: 50, perKm: 15, capacity: 4, desc: 'Comfy hatchbacks' },
    { type: 'sedan', name: 'Sedan', base: 80, perKm: 18, capacity: 4, desc: 'Spacious sedans' },
  ] as const;

  return vehicleConfig.map((v) => {
    // Calculate price: Base + (Rate * Distance)
    let price = v.base + (distanceKm * v.perKm);
    
    // Ensure minimum fare is at least the base fare
    price = Math.max(price, v.base); 
    price = Math.round(price);

    // Simulate ETA (random nearby availability)
    const eta = Math.floor(Math.random() * 5) + 2; // 2 to 7 mins

    return {
      id: v.type,
      type: v.type as 'auto' | 'mini' | 'sedan',
      name: v.name,
      price,
      eta,
      capacity: v.capacity,
      description: v.desc
    };
  });
};
