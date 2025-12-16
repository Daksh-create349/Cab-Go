# CabGo - Ride Booking Application

CabGo is a high-fidelity frontend simulation of a modern ride-hailing application (similar to Uber/Ola). It features a complete user flow from onboarding to live ride tracking, utilizing open-source mapping technologies.

## 🚀 Key Features

### 1. Onboarding & Authentication
*   **Welcome Screen:** immersive entrance animation with floating vehicle assets.
*   **Authentication UI:** Simulated Sign In / Sign Up flow with social login placeholders (Google/Apple).
*   **Smooth Transitions:** Form toggling animations and backdrop blur effects.

### 2. Map & Geolocation
*   **Interactive Map:** Built with Leaflet.js using OpenStreetMap tiles.
*   **Geolocation:** automatically requests and fetches the user's real-time browser location.
*   **Traffic Simulation:** Ambient vehicles (Autos, Minis, Sedans) randomly drive around the user's location to create a "live" feel.

### 3. Booking Flow
*   **Pickup Selection:** 
    *   Draggable/Interactive map centering.
    *   Reverse geocoding (converts coordinates to address) using Nominatim API.
    *   Autocomplete search bar for finding specific locations.
*   **Drop-off Selection:** 
    *   Distinct UI state for destination selection.
    *   Pin drop animation.
*   **Route Preview:**
    *   Visualizes the path from Pickup to Drop using OSRM (Open Source Routing Machine) API.
    *   Auto-adjusts map bounds to fit the entire route.

### 4. Vehicle Selection & Fares
*   **Dynamic Pricing:** Calculates estimated fares based on the route distance retrieved from OSRM.
*   **Categories:** Supports three tiers:
    *   **Auto:** Budget-friendly, 3 seats.
    *   **Mini:** Standard hatchback, 4 seats.
    *   **Sedan:** Premium comfort, 4 seats.
*   **ETA Calculation:** Simulates arrival times for each category.

### 5. Live Ride Experience
*   **Booking Confirmation:** Generates a mock driver profile (Name, Rating, Car Details).
*   **OTP Generation:** specific 4-digit One-Time Password for the ride.
*   **Live Driver Tracking:** 
    *   Spawns a specific "Assigned Vehicle" on the map.
    *   Simulates the driver moving from a nearby location to the user's pickup point in real-time.
    *   Vehicle icon rotates to match the heading/direction of movement.
*   **Ride Status Panel:** Slide-up panel displaying driver info, call/message actions, and cancellation options.

## 🛠 Technical Stack

*   **Core:** React 18, TypeScript.
*   **Styling:** Tailwind CSS (for responsive design and animations).
*   **Mapping:** 
    *   `leaflet`: Core map rendering.
    *   `react-leaflet` (Manual implementation via Refs for performance).
*   **State Management:** React `useState` / `useRef` for managing complex flows (App State, Booking Steps).

## 📡 External APIs

The application relies on free, open-source APIs (no API keys required for demo):

1.  **Tiles:** `OpenStreetMap` (Visual map layer).
2.  **Geocoding:** `Nominatim` (Search and Reverse Geocoding).
3.  **Routing:** `OSRM` (Project OSRM public demo server for polyline and distance data).

## 📂 Project Structure

*   `App.tsx`: Main controller handling the state machine (Welcome -> Auth -> Map -> Booking).
*   `components/Map.tsx`: Encapsulated Leaflet logic, handling markers, routes, and vehicle animations.
*   `components/RideStatusPanel.tsx`: The UI for the confirmed ride state (Driver info & OTP).
*   `hooks/useTrafficSimulation.ts`: Math logic for moving ambient vehicles on the map.
*   `services.ts`: Abstraction layer for API calls (Search, Route, Estimate).
*   `types.ts`: TypeScript definitions for consistency across the app.

## ⚠️ Known Limitations
*   **API Limits:** The free Nominatim and OSRM servers may rate-limit requests if used heavily.
*   **Persistence:** This is a frontend-only demo; simulation data (user session, booking history) is reset on refresh.
