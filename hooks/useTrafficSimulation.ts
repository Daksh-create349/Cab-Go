import { useState, useEffect, useRef } from 'react';
import { Coordinates, SimulatedVehicle } from '../types';

const SPAWN_RADIUS = 0.005; // approx 500m
const VEHICLE_COUNT = 6;
const TYPES: ('auto' | 'mini' | 'sedan')[] = ['auto', 'auto', 'auto', 'mini', 'mini', 'sedan'];

export const useTrafficSimulation = (center: Coordinates, active: boolean) => {
  const [vehicles, setVehicles] = useState<SimulatedVehicle[]>([]);
  const frameRef = useRef<number>(0);

  // Initialize vehicles
  useEffect(() => {
    if (!active) {
      setVehicles([]);
      return;
    }

    const initialVehicles: SimulatedVehicle[] = Array.from({ length: VEHICLE_COUNT }).map((_, i) => {
      return {
        id: `v-${i}`,
        type: TYPES[i % TYPES.length],
        lat: center.lat + (Math.random() - 0.5) * SPAWN_RADIUS * 2,
        lng: center.lng + (Math.random() - 0.5) * SPAWN_RADIUS * 2,
        heading: Math.random() * 360,
        speed: 0.00003 + Math.random() * 0.00002, // Random speed
      };
    });
    setVehicles(initialVehicles);
  }, [active, center.lat, center.lng]); // Re-spawn if center jumps significantly? No, just initial

  // Animation Loop
  useEffect(() => {
    if (!active) {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
        return;
    }

    const animate = () => {
      setVehicles(prev => prev.map(v => {
        let { lat, lng, heading, speed } = v;

        // Move vehicle
        const rad = (heading * Math.PI) / 180;
        lat += Math.cos(rad) * speed;
        lng += Math.sin(rad) * speed;

        // Randomly turn
        if (Math.random() < 0.02) {
          heading += (Math.random() - 0.5) * 90;
        }

        // Boundary check (respawn if too far)
        const distLat = Math.abs(lat - center.lat);
        const distLng = Math.abs(lng - center.lng);
        
        if (distLat > SPAWN_RADIUS * 1.5 || distLng > SPAWN_RADIUS * 1.5) {
           // Respawn on the opposite side or random edge
           lat = center.lat + (Math.random() - 0.5) * SPAWN_RADIUS;
           lng = center.lng + (Math.random() - 0.5) * SPAWN_RADIUS;
           heading = Math.random() * 360;
        }

        return { ...v, lat, lng, heading: heading % 360 };
      }));

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [active, center]);

  return vehicles;
};