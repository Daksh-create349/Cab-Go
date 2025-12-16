import React from 'react';

// SVG Content Strings for Leaflet DivIcons
const SVG_AUTO = `
<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
  <ellipse cx="32" cy="44" rx="24" ry="4" fill="black" fill-opacity="0.15"/>
  <path d="M14 22H50V38C50 40.2 48.2 42 46 42H18C15.8 42 14 40.2 14 38V22Z" fill="#FACC15"/>
  <path d="M14 22L20 10H44L50 22H14Z" fill="#FEF08A"/>
  <path d="M18 10H46L48 12H16L18 10Z" fill="#1F2937"/>
  <path d="M22 14H42L44 22H20L22 14Z" fill="#E5E7EB" fill-opacity="0.8"/>
  <rect x="22" y="28" width="20" height="8" rx="1" fill="#CA8A04" fill-opacity="0.3"/>
  <circle cx="18" cy="40" r="5" fill="#1F2937"/>
  <circle cx="46" cy="40" r="5" fill="#1F2937"/>
  <circle cx="18" cy="40" r="2" fill="#555"/>
  <circle cx="46" cy="40" r="2" fill="#555"/>
</svg>`;

const SVG_MINI = `
<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
  <ellipse cx="32" cy="44" rx="26" ry="4" fill="black" fill-opacity="0.15"/>
  <path d="M8 26H56V36C56 39.3 53.3 42 50 42H14C10.7 42 8 39.3 8 36V26Z" fill="#9CA3AF"/>
  <path d="M12 26L18 14H46L52 26H12Z" fill="#D1D5DB"/>
  <path d="M20 16H44L48 24H16L20 16Z" fill="#60A5FA" fill-opacity="0.4"/>
  <path d="M10 28H14V32H10V28Z" fill="#FCD34D"/>
  <path d="M50 28H54V32H50V28Z" fill="#FCD34D"/>
  <circle cx="18" cy="40" r="5" fill="#1F2937"/>
  <circle cx="46" cy="40" r="5" fill="#1F2937"/>
  <circle cx="18" cy="40" r="2" fill="#E5E7EB"/>
  <circle cx="46" cy="40" r="2" fill="#E5E7EB"/>
</svg>`;

const SVG_SEDAN = `
<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
  <ellipse cx="32" cy="44" rx="28" ry="4" fill="black" fill-opacity="0.15"/>
  <path d="M4 28H60V37C60 39.7 57.8 42 55 42H9C6.2 42 4 39.7 4 37V28Z" fill="#374151"/>
  <path d="M12 28L20 16H44L52 28H12Z" fill="#4B5563"/>
  <path d="M22 18H42L48 26H16L22 18Z" fill="#93C5FD" fill-opacity="0.3"/>
  <path d="M6 30H10V34H6V30Z" fill="#FCD34D"/>
  <path d="M54 30H58V34H54V30Z" fill="#FCD34D"/>
  <circle cx="16" cy="40" r="5" fill="#111827"/>
  <circle cx="48" cy="40" r="5" fill="#111827"/>
  <circle cx="16" cy="40" r="2" fill="#6B7280"/>
  <circle cx="48" cy="40" r="2" fill="#6B7280"/>
</svg>`;

export const getVehicleHtml = (type: 'auto' | 'mini' | 'sedan', heading: number = 0) => {
  let svg = '';
  switch (type) {
    case 'auto': svg = SVG_AUTO; break;
    case 'mini': svg = SVG_MINI; break;
    case 'sedan': svg = SVG_SEDAN; break;
  }
  
  // Flip if moving left (90 to 270 degrees)
  const isMovingLeft = heading > 90 && heading < 270;
  const transform = isMovingLeft ? 'scaleX(-1)' : '';

  return `<div style="transform: ${transform}; width: 100%; height: 100%; transition: transform 0.3s;">${svg}</div>`;
};


// React Components for UI
export const ImgAuto = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Shadow */}
    <ellipse cx="32" cy="44" rx="24" ry="4" fill="black" fillOpacity="0.15"/>
    {/* Main Body */}
    <path d="M14 22H50V38C50 40.2 48.2 42 46 42H18C15.8 42 14 40.2 14 38V22Z" fill="#FACC15"/>
    <path d="M14 22L20 10H44L50 22H14Z" fill="#FEF08A"/>
    {/* Roof */}
    <path d="M18 10H46L48 12H16L18 10Z" fill="#1F2937"/>
    {/* Windshield */}
    <path d="M22 14H42L44 22H20L22 14Z" fill="#E5E7EB" fillOpacity="0.8"/>
    {/* Side Detail */}
    <rect x="22" y="28" width="20" height="8" rx="1" fill="#CA8A04" fillOpacity="0.3"/>
    {/* Wheels */}
    <circle cx="18" cy="40" r="5" fill="#1F2937"/>
    <circle cx="46" cy="40" r="5" fill="#1F2937"/>
    <circle cx="18" cy="40" r="2" fill="#555"/>
    <circle cx="46" cy="40" r="2" fill="#555"/>
  </svg>
);

export const ImgMini = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Shadow */}
    <ellipse cx="32" cy="44" rx="26" ry="4" fill="black" fillOpacity="0.15"/>
    {/* Body Bottom */}
    <path d="M8 26H56V36C56 39.3 53.3 42 50 42H14C10.7 42 8 39.3 8 36V26Z" fill="#9CA3AF"/>
    {/* Body Top */}
    <path d="M12 26L18 14H46L52 26H12Z" fill="#D1D5DB"/>
    {/* Windows */}
    <path d="M20 16H44L48 24H16L20 16Z" fill="#60A5FA" fillOpacity="0.4"/>
    {/* Headlights */}
    <path d="M10 28H14V32H10V28Z" fill="#FCD34D"/>
    <path d="M50 28H54V32H50V28Z" fill="#FCD34D"/>
    {/* Wheels */}
    <circle cx="18" cy="40" r="5" fill="#1F2937"/>
    <circle cx="46" cy="40" r="5" fill="#1F2937"/>
    <circle cx="18" cy="40" r="2" fill="#E5E7EB"/>
    <circle cx="46" cy="40" r="2" fill="#E5E7EB"/>
  </svg>
);

export const ImgSedan = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Shadow */}
    <ellipse cx="32" cy="44" rx="28" ry="4" fill="black" fillOpacity="0.15"/>
    {/* Body Bottom */}
    <path d="M4 28H60V37C60 39.7 57.8 42 55 42H9C6.2 42 4 39.7 4 37V28Z" fill="#374151"/>
    {/* Body Top */}
    <path d="M12 28L20 16H44L52 28H12Z" fill="#4B5563"/>
    {/* Windows */}
    <path d="M22 18H42L48 26H16L22 18Z" fill="#93C5FD" fillOpacity="0.3"/>
    {/* Headlights */}
    <path d="M6 30H10V34H6V30Z" fill="#FCD34D"/>
    <path d="M54 30H58V34H54V30Z" fill="#FCD34D"/>
    {/* Wheels */}
    <circle cx="16" cy="40" r="5" fill="#111827"/>
    <circle cx="48" cy="40" r="5" fill="#111827"/>
    <circle cx="16" cy="40" r="2" fill="#6B7280"/>
    <circle cx="48" cy="40" r="2" fill="#6B7280"/>
  </svg>
);