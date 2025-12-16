import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Coordinates, SimulatedVehicle } from '../types';
import { IconPin } from './Icons';
import { getVehicleHtml } from './VehicleAssets';

interface MapProps {
  // Mode determines if we are picking a point (fixed pin) or viewing a route (static markers)
  mode: 'INTERACTIVE_PICK' | 'ROUTE_VIEW' | 'BOOKED_TRACKING';
  
  center: Coordinates;
  onCenterChange: (center: Coordinates) => void;
  onMoveStart?: () => void;
  onMoveEnd?: () => void;
  
  // Data
  pickupLocation?: Coordinates | null;
  dropLocation?: Coordinates | null;
  routeCoordinates?: [number, number][] | null;
  
  // Traffic
  nearbyVehicles?: SimulatedVehicle[];
  bookedVehicle?: SimulatedVehicle | null;

  // Triggers
  triggerRecenter?: number;
  className?: string;
}

const LeafletMap: React.FC<MapProps> = ({ 
  mode,
  center, 
  onCenterChange, 
  onMoveStart, 
  onMoveEnd, 
  pickupLocation,
  dropLocation,
  routeCoordinates,
  nearbyVehicles = [],
  bookedVehicle,
  className,
  triggerRecenter
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const isProgrammaticMove = useRef(false);
  
  // Layers
  const pickupMarkerRef = useRef<L.CircleMarker | null>(null);
  const dropMarkerRef = useRef<L.Marker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const vehicleMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const bookedVehicleMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    map.on('movestart', () => {
      if (!isProgrammaticMove.current) {
        onMoveStart?.();
      }
    });
    
    map.on('moveend', () => {
      // Always reset the flag on moveend to be safe
      isProgrammaticMove.current = false;
      
      const c = map.getCenter();
      onCenterChange({ lat: c.lat, lng: c.lng });
      onMoveEnd?.();
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update Ambient Vehicle Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    
    // If we have a booked vehicle, we generally hide ambient traffic to reduce clutter, 
    // or we could keep them. Let's hide them for focus.
    const vehiclesToShow = mode === 'BOOKED_TRACKING' ? [] : nearbyVehicles;

    const currentIds = new Set(vehiclesToShow.map(v => v.id));
    const markers = vehicleMarkersRef.current;

    // Remove old markers
    for (const [id, marker] of markers.entries()) {
      if (!currentIds.has(id)) {
        marker.remove();
        markers.delete(id);
      }
    }

    // Add or Update markers
    vehiclesToShow.forEach(vehicle => {
      if (markers.has(vehicle.id)) {
        // Update position
        const marker = markers.get(vehicle.id)!;
        marker.setLatLng([vehicle.lat, vehicle.lng]);
        
        // Update icon content (for rotation flip)
        const iconHtml = getVehicleHtml(vehicle.type, vehicle.heading);
        marker.setIcon(L.divIcon({
          className: 'bg-transparent',
          html: iconHtml,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        }));

      } else {
        // Create new
        const icon = L.divIcon({
          className: 'bg-transparent',
          html: getVehicleHtml(vehicle.type, vehicle.heading),
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });
        const marker = L.marker([vehicle.lat, vehicle.lng], { icon }).addTo(map);
        markers.set(vehicle.id, marker);
      }
    });

  }, [nearbyVehicles, mode]);


  // Update Booked Vehicle Marker (Special Highlighting)
  useEffect(() => {
      const map = mapInstanceRef.current;
      if (!map) return;

      if (!bookedVehicle) {
          if (bookedVehicleMarkerRef.current) {
              bookedVehicleMarkerRef.current.remove();
              bookedVehicleMarkerRef.current = null;
          }
          return;
      }

      const iconHtml = getVehicleHtml(bookedVehicle.type, bookedVehicle.heading);
      // Make it slightly larger or add a badge
      const icon = L.divIcon({
          className: 'bg-transparent z-50', // high z-index
          html: `
            <div class="relative w-full h-full">
                ${iconHtml}
                <div class="absolute -top-3 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-1.5 rounded font-bold shadow-md whitespace-nowrap">
                   Your Ride
                </div>
            </div>
          `,
          iconSize: [50, 50],
          iconAnchor: [25, 25],
      });

      if (bookedVehicleMarkerRef.current) {
          bookedVehicleMarkerRef.current.setLatLng([bookedVehicle.lat, bookedVehicle.lng]);
          bookedVehicleMarkerRef.current.setIcon(icon);
      } else {
          bookedVehicleMarkerRef.current = L.marker([bookedVehicle.lat, bookedVehicle.lng], { icon, zIndexOffset: 1000 }).addTo(map);
      }

  }, [bookedVehicle]);


  // Handle Mode Changes & Visuals
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing layers
    if (pickupMarkerRef.current) pickupMarkerRef.current.remove();
    if (dropMarkerRef.current) dropMarkerRef.current.remove();
    if (routePolylineRef.current) routePolylineRef.current.remove();

    // ROUTE VIEW or BOOKED MODE
    if (mode === 'ROUTE_VIEW' || mode === 'BOOKED_TRACKING') {
      
      // Draw Pickup Marker (Green Dot)
      if (pickupLocation) {
        pickupMarkerRef.current = L.circleMarker([pickupLocation.lat, pickupLocation.lng], {
          radius: 8,
          fillColor: '#10b981', // green-500
          fillOpacity: 1,
          color: '#fff',
          weight: 3,
        }).addTo(map);
      }

      // Draw Drop Marker (Red Pin)
      if (dropLocation) {
        const dropIcon = L.divIcon({
          className: 'bg-transparent',
          html: `<svg viewBox="0 0 24 24" fill="#ef4444" stroke="white" stroke-width="2" class="w-8 h-8 drop-shadow-md"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });
        dropMarkerRef.current = L.marker([dropLocation.lat, dropLocation.lng], { icon: dropIcon }).addTo(map);
      }

      // Draw Route Polyline
      if (routeCoordinates && routeCoordinates.length > 0) {
        routePolylineRef.current = L.polyline(routeCoordinates, {
          color: '#000',
          weight: 4,
          opacity: 0.7,
          lineJoin: 'round'
        }).addTo(map);

        // Fit bounds usually only initially for route view, not constantly for tracking
        if (mode === 'ROUTE_VIEW') {
            map.fitBounds(L.latLngBounds(routeCoordinates), { 
                padding: [50, 50],
                animate: true
            });
        }
      }
    } 
    
    // INTERACTIVE PICK MODE
    else {
      if (pickupLocation && !dropLocation) {
          pickupMarkerRef.current = L.circleMarker([pickupLocation.lat, pickupLocation.lng], {
          radius: 6,
          fillColor: '#10b981',
          fillOpacity: 1,
          color: '#fff',
          weight: 2,
        }).addTo(map);
      }
    }
  }, [mode, pickupLocation, dropLocation, routeCoordinates]);

  // Handle FlyTo trigger (Manual recenter)
  useEffect(() => {
    if (mapInstanceRef.current && triggerRecenter && triggerRecenter > 0 && center) {
      // Only fly to center if NOT in route view (unless forced)
      if (mode !== 'ROUTE_VIEW') {
        isProgrammaticMove.current = true;
        mapInstanceRef.current.flyTo([center.lat, center.lng], 16, { animate: true });
      }
    }
  }, [triggerRecenter, center, mode]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* Fixed Center Pin (Only visible in Selection Mode) */}
      {mode === 'INTERACTIVE_PICK' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full z-10 pointer-events-none pb-1">
          <div className="relative">
             <div className={`drop-shadow-md transition-colors duration-300 ${dropLocation ? 'text-red-500' : 'text-black'}`}>
                <IconPin className="w-10 h-10 fill-current mb-0.5" />
             </div>
             <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-1 bg-black/30 rounded-full blur-[1px]" />
          </div>
        </div>
      )}

      {/* Attribution */}
      <div className="absolute bottom-1 right-1 text-[10px] text-gray-400 z-10 pointer-events-none px-1 bg-white/50 rounded">
        © OpenStreetMap
      </div>
    </div>
  );
};

export default LeafletMap;