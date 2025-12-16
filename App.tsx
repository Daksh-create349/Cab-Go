import React, { useState, useEffect, useCallback, useRef } from 'react';
import LeafletMap from './components/Map';
import { Button } from './components/UI/Button';
import { AutocompleteInput } from './components/AutocompleteInput';
import CabList from './components/CabList';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthScreen } from './components/AuthScreen';
import { RideStatusPanel } from './components/RideStatusPanel';
import { IconArrowLeft, IconNavigation, IconMyLoc } from './components/Icons';
import { AppState, Coordinates, LocationError, BookingStep, RouteDetails, CabOption, DriverDetails, SimulatedVehicle } from './types';
import { reverseGeocode, getRoute, estimateFares } from './services';
import { useTrafficSimulation } from './hooks/useTrafficSimulation';

const App: React.FC = () => {
  // --- STATE ---
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [step, setStep] = useState<BookingStep>('SELECT_PICKUP');
  
  // Locations
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [mapCenter, setMapCenter] = useState<Coordinates>({ lat: 0, lng: 0 }); // Visual center
  
  const [pickup, setPickup] = useState<{coords: Coordinates, address: string} | null>(null);
  const [drop, setDrop] = useState<{coords: Coordinates, address: string} | null>(null);
  
  // Input text states
  const [pickupInput, setPickupInput] = useState("");
  const [dropInput, setDropInput] = useState("");

  // Routing & Cabs
  const [route, setRoute] = useState<RouteDetails | null>(null);
  const [cabOptions, setCabOptions] = useState<CabOption[]>([]);
  const [selectedCabId, setSelectedCabId] = useState<string | null>(null);
  
  // Booked Ride State
  const [bookedDriver, setBookedDriver] = useState<DriverDetails | null>(null);
  const [bookedVehicle, setBookedVehicle] = useState<SimulatedVehicle | null>(null);
  
  // UI Helpers
  const [error, setError] = useState<LocationError | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  // Traffic Simulation
  const nearbyVehicles = useTrafficSimulation(mapCenter, appState === AppState.ACTIVE && step !== 'ROUTE_PREVIEW' && step !== 'RIDE_CONFIRMED');
  const driverAnimationRef = useRef<number>(0);

  // --- ACTIONS ---

  // 1. Initialize & Get User Location
  const requestLocation = useCallback(() => {
    setAppState(AppState.LOCATING);
    if (!navigator.geolocation) {
      setError({ code: 0, message: "Geolocation is not supported." });
      setAppState(AppState.ERROR);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setMapCenter(coords);
        // Default pickup is user location
        setPickup({ coords, address: "Current Location" });
        setAppState(AppState.ACTIVE);
        
        // Fetch address for initial location
        reverseGeocode(coords.lat, coords.lng).then(addr => {
          setPickup({ coords, address: addr });
          setPickupInput(addr);
        });
      },
      (err) => {
        setError({ code: err.code, message: err.message || "Failed to locate." });
        setAppState(AppState.ERROR);
      },
      { enableHighAccuracy: true }
    );
  }, []);

  // 2. Handle Map Center Change (Debounced Address Fetch)
  useEffect(() => {
    // Only fetch address if we are actively selecting a point on the map and app is active
    if (appState !== AppState.ACTIVE) return;
    if (step === 'ROUTE_PREVIEW' || step === 'RIDE_CONFIRMED') return;
    
    if (isDragging) {
       if (step === 'SELECT_PICKUP') setPickupInput("Locating...");
       if (step === 'SELECT_DROP') setDropInput("Locating...");
       return;
    }

    const timer = setTimeout(async () => {
      setIsResolvingAddress(true);
      const address = await reverseGeocode(mapCenter.lat, mapCenter.lng);
      
      if (step === 'SELECT_PICKUP') {
        setPickupInput(address);
        setPickup({ coords: mapCenter, address });
      } else if (step === 'SELECT_DROP') {
        setDropInput(address);
        setDrop({ coords: mapCenter, address });
      }
      setIsResolvingAddress(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [mapCenter, isDragging, step, appState]);

  // 3. Confirm Selection Logic
  const handleConfirmPickup = () => {
    setStep('SELECT_DROP');
    setDropInput("");
    setDrop(null);
  };

  const handleConfirmDrop = async () => {
    if (!pickup || !drop) return;
    setStep('ROUTE_PREVIEW');
    
    // Calculate Route & Fares
    const routeDetails = await getRoute(pickup.coords, drop.coords);
    if (routeDetails) {
      setRoute(routeDetails);
      const options = estimateFares(routeDetails.distance, routeDetails.duration);
      setCabOptions(options);
      if (options.length > 0) setSelectedCabId(options[0].id);
    }
  };

  // 4. Booking Logic
  const handleBookRide = () => {
     if (!selectedCabId || !pickup) return;
     const selectedCab = cabOptions.find(c => c.id === selectedCabId);
     if(!selectedCab) return;

     // 1. Generate Mock Driver
     const mockDriver: DriverDetails = {
         id: "d-123",
         name: "Rajesh Kumar",
         rating: 4.8,
         carModel: selectedCab.name === "Auto" ? "Bajaj RE" : selectedCab.name === "Sedan" ? "Suzuki Dzire" : "Suzuki Swift",
         plateNumber: "KA 05 MN 4821",
         phoneNumber: "+91 98765 43210",
         otp: Math.floor(1000 + Math.random() * 9000).toString(),
         vehicleType: selectedCab.type
     };
     setBookedDriver(mockDriver);
     setStep('RIDE_CONFIRMED');

     // 2. Initialize Simulated Booked Vehicle (Start slightly away from pickup)
     const startLat = pickup.coords.lat - 0.002;
     const startLng = pickup.coords.lng - 0.002;
     
     setBookedVehicle({
         id: 'booked-1',
         type: selectedCab.type,
         lat: startLat,
         lng: startLng,
         heading: 45,
         speed: 0
     });
  };

  // 5. Simulate Driver Movement when RIDE_CONFIRMED
  useEffect(() => {
    if (step !== 'RIDE_CONFIRMED' || !pickup || !bookedVehicle) {
        if(driverAnimationRef.current) cancelAnimationFrame(driverAnimationRef.current);
        return;
    }

    const animateDriver = () => {
        setBookedVehicle(prev => {
            if(!prev || !pickup) return prev;

            // Simple easing towards pickup
            const targetLat = pickup.coords.lat;
            const targetLng = pickup.coords.lng;
            
            const latDiff = targetLat - prev.lat;
            const lngDiff = targetLng - prev.lng;
            const dist = Math.sqrt(latDiff*latDiff + lngDiff*lngDiff);
            
            if (dist < 0.0001) return prev; // Arrived

            const speed = 0.00004; // Movement speed per frame
            const moveRatio = speed / dist;
            
            const newLat = prev.lat + latDiff * moveRatio;
            const newLng = prev.lng + lngDiff * moveRatio;
            
            // Calculate heading
            const angle = Math.atan2(lngDiff, latDiff) * (180 / Math.PI);

            return {
                ...prev,
                lat: newLat,
                lng: newLng,
                heading: angle
            };
        });
        driverAnimationRef.current = requestAnimationFrame(animateDriver);
    };

    driverAnimationRef.current = requestAnimationFrame(animateDriver);
    return () => cancelAnimationFrame(driverAnimationRef.current);
  }, [step, pickup]);

  // 6. Cancel Ride
  const handleCancelRide = () => {
      setStep('ROUTE_PREVIEW');
      setBookedDriver(null);
      setBookedVehicle(null);
  };


  // 7. Handle Search Selection
  const handlePlaceSelect = (place: any, type: 'PICKUP' | 'DROP') => {
    const coords = { lat: place.lat, lng: place.lng };
    const addr = place.display_name;
    
    if (type === 'PICKUP') {
      setPickup({ coords, address: addr });
      setPickupInput(addr);
      setMapCenter(coords);
      setRecenterTrigger(prev => prev + 1);
    } else {
      setDrop({ coords, address: addr });
      setDropInput(addr);
      setMapCenter(coords);
      setRecenterTrigger(prev => prev + 1);
      setStep('SELECT_DROP'); 
    }
  };

  // 8. Back Button Logic
  const handleBack = () => {
    if (step === 'ROUTE_PREVIEW') {
      setStep('SELECT_DROP');
      setRoute(null);
      setCabOptions([]);
    } else if (step === 'SELECT_DROP') {
      setStep('SELECT_PICKUP');
      // Pan back to pickup
      if (pickup) {
        setMapCenter(pickup.coords);
        setRecenterTrigger(prev => prev + 1);
      }
    }
  };

  // --- RENDER HELPERS ---

  if (appState === AppState.WELCOME) {
    return <WelcomeScreen onStart={() => setAppState(AppState.AUTH)} />;
  }

  if (appState === AppState.AUTH) {
    return <AuthScreen onComplete={requestLocation} />;
  }

  if (appState === AppState.LOCATING || appState === AppState.IDLE) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50">
        <div className="animate-spin mb-4"><IconNavigation className="w-10 h-10 text-black" /></div>
        <p className="text-gray-500">Locating you...</p>
      </div>
    );
  }

  if (appState === AppState.ERROR) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <div className="bg-red-100 p-4 rounded-full mb-4"><IconNavigation className="w-8 h-8 text-red-500" /></div>
        <h2 className="text-xl font-bold mb-2">Location Access Needed</h2>
        <p className="text-gray-500 mb-6">{error?.message}</p>
        <Button onClick={requestLocation}>Try Again</Button>
      </div>
    );
  }

  // Determine Map Mode
  let mapMode: 'INTERACTIVE_PICK' | 'ROUTE_VIEW' | 'BOOKED_TRACKING' = 'INTERACTIVE_PICK';
  if (step === 'ROUTE_PREVIEW') mapMode = 'ROUTE_VIEW';
  if (step === 'RIDE_CONFIRMED') mapMode = 'BOOKED_TRACKING';

  return (
    <div className="h-screen w-full relative flex flex-col bg-gray-200 overflow-hidden">
      
      {/* --- TOP HEADER --- */}
      <div className="absolute top-0 left-0 right-0 z-30 p-4 pointer-events-none">
        <div className="flex items-center justify-between">
          {(step === 'SELECT_DROP' || step === 'ROUTE_PREVIEW') && (
             <button 
                onClick={handleBack}
                className="bg-white p-3 rounded-full shadow-md pointer-events-auto active:scale-95 transition-transform"
             >
               <IconArrowLeft className="w-6 h-6 text-gray-800" />
             </button>
          )}
        </div>
      </div>

      {/* --- MAP --- */}
      <div className="flex-1 relative">
        <LeafletMap
          className="w-full h-full"
          mode={mapMode}
          center={mapCenter}
          onCenterChange={setMapCenter}
          onMoveStart={() => setIsDragging(true)}
          onMoveEnd={() => setIsDragging(false)}
          pickupLocation={pickup?.coords}
          dropLocation={drop?.coords}
          routeCoordinates={route?.coordinates}
          triggerRecenter={recenterTrigger}
          nearbyVehicles={nearbyVehicles}
          bookedVehicle={bookedVehicle}
        />

        {/* Recenter Button (Hidden in Route Preview & Booked) */}
        {step !== 'ROUTE_PREVIEW' && step !== 'RIDE_CONFIRMED' && (
            <div className="absolute bottom-6 right-4 z-20">
                <button 
                onClick={() => {
                    if(userLocation) {
                        setMapCenter(userLocation);
                        setRecenterTrigger(prev => prev + 1);
                    }
                }}
                className="bg-white p-3 rounded-full shadow-lg text-gray-700 hover:text-black active:bg-gray-50 transition-colors"
                title="My Location"
                >
                <IconMyLoc className="w-6 h-6" />
                </button>
            </div>
        )}
      </div>

      {/* --- BOTTOM PANEL --- */}
      {/* Container logic switches based on Booking Step */}
      
      {step === 'RIDE_CONFIRMED' && bookedDriver ? (
          <div className="absolute bottom-0 left-0 right-0 z-40">
             <RideStatusPanel 
                driver={bookedDriver} 
                eta={2} 
                onCancel={handleCancelRide}
             />
          </div>
      ) : (
        <div className={`bg-white rounded-t-3xl shadow-[0_-5px_30px_-5px_rgba(0,0,0,0.1)] z-30 px-6 pt-6 pb-6 flex flex-col relative transition-all duration-300 ${step === 'ROUTE_PREVIEW' ? 'h-[60%] min-h-[400px]' : 'min-h-[300px]'}`}>
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 shrink-0" />

            {/* Inputs (Compact in Route Preview) */}
            <div className={`flex flex-col gap-4 mb-4 relative transition-all duration-300 ${step === 'ROUTE_PREVIEW' ? 'opacity-0 h-0 overflow-hidden mb-0' : 'opacity-100'}`}>
                <div className="absolute left-[1.15rem] top-4 bottom-4 w-0.5 bg-gray-200 -z-0"></div>
                <div className="flex items-center gap-3 relative z-10">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 mx-2 shadow-[0_0_0_4px_white]"></div>
                    <div className="flex-1">
                        <AutocompleteInput 
                            value={pickupInput}
                            onChange={setPickupInput}
                            onSelect={(p) => handlePlaceSelect(p, 'PICKUP')}
                            onFocus={() => { if(step !== 'SELECT_PICKUP') setStep('SELECT_PICKUP'); }}
                            userLat={userLocation?.lat}
                            userLng={userLocation?.lng}
                            placeholder="Current Location"
                            readOnly={step === 'ROUTE_PREVIEW'}
                        />
                    </div>
                </div>
                <div className="flex items-center gap-3 relative z-10">
                    <div className="w-2.5 h-2.5 rounded-sm bg-red-500 shrink-0 mx-2 shadow-[0_0_0_4px_white]"></div>
                    <div className="flex-1">
                        <AutocompleteInput 
                            value={dropInput}
                            onChange={setDropInput}
                            onSelect={(p) => handlePlaceSelect(p, 'DROP')}
                            onFocus={() => { if(step !== 'SELECT_DROP') setStep('SELECT_DROP'); }}
                            userLat={userLocation?.lat}
                            userLng={userLocation?.lng}
                            placeholder="Where to?"
                            readOnly={step === 'ROUTE_PREVIEW'}
                        />
                    </div>
                </div>
            </div>

            {/* Route Details Summary (Visible in Preview) */}
            {step === 'ROUTE_PREVIEW' && (
            <div className="mb-4 flex items-center justify-between border-b pb-4">
                <div>
                    <h3 className="text-lg font-bold">Suggested Rides</h3>
                    <p className="text-xs text-gray-500">{(route?.distance ? route.distance / 1000 : 0).toFixed(1)} km • ~{Math.round((route?.duration || 0) / 60)} min trip</p>
                </div>
            </div>
            )}

            {/* Dynamic Content Area */}
            <div className="flex-1 overflow-y-auto min-h-0 mb-4">
            {step === 'ROUTE_PREVIEW' && (
                <CabList 
                    options={cabOptions} 
                    selectedId={selectedCabId} 
                    onSelect={setSelectedCabId} 
                />
            )}
            </div>

            {/* Action Buttons */}
            <div className="mt-auto shrink-0">
            {step === 'SELECT_PICKUP' && (
                <Button fullWidth onClick={handleConfirmPickup} disabled={isDragging || isResolvingAddress}>
                {isDragging ? 'Adjusting Pin...' : 'Confirm Pickup'}
                </Button>
            )}

            {step === 'SELECT_DROP' && (
                <Button fullWidth onClick={handleConfirmDrop} disabled={!drop || isDragging || isResolvingAddress} variant={drop ? 'primary' : 'secondary'}>
                {isDragging ? 'Adjusting Pin...' : drop ? 'Confirm Drop Location' : 'Select Destination on Map'}
                </Button>
            )}

            {step === 'ROUTE_PREVIEW' && selectedCabId && (
                <Button fullWidth onClick={handleBookRide}>
                Book {cabOptions.find(c => c.id === selectedCabId)?.name}
                </Button>
            )}
            </div>
        </div>
      )}
    </div>
  );
};

export default App;