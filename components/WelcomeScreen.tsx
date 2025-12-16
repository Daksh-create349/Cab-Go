import React, { useEffect, useState } from 'react';
import { ImgAuto, ImgMini, ImgSedan } from './VehicleAssets';
import { Button } from './UI/Button';

interface WelcomeScreenProps {
  onStart: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Trigger entrance animations on mount
    setShow(true);
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 z-50 flex flex-col items-center justify-between p-8 overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      </div>

      {/* Header Section */}
      <div className={`mt-12 text-center transition-all duration-1000 ease-out transform ${show ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
        <h1 className="text-5xl font-black text-white mb-2 drop-shadow-md tracking-tight">
          CabGo
        </h1>
        <p className="text-white/90 text-lg font-medium">Your ride, anywhere, anytime.</p>
      </div>

      {/* Hero Animation Area */}
      <div className="relative w-full h-64 flex items-center justify-center">
        {/* Road */}
        <div className="absolute bottom-4 left-[-50%] right-[-50%] h-32 bg-white/20 -skew-x-12 transform scale-y-50 blur-sm rounded-full"></div>
        
        {/* Cars Driving In */}
        <div className={`absolute bottom-6 transition-all duration-1000 delay-300 ease-out transform ${show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
           <ImgAuto className="w-32 h-auto drop-shadow-xl animate-bounce-slow" />
        </div>
        
        <div className={`absolute bottom-8 left-4 transition-all duration-1000 delay-500 ease-out transform ${show ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
           <ImgMini className="w-24 h-auto drop-shadow-lg opacity-80" />
        </div>

         <div className={`absolute bottom-12 right-4 transition-all duration-1000 delay-700 ease-out transform ${show ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
           <ImgSedan className="w-20 h-auto drop-shadow-lg opacity-60" />
        </div>
      </div>

      {/* Action Section */}
      <div className={`w-full max-w-sm mb-8 transition-all duration-1000 delay-700 ease-out transform ${show ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30 shadow-2xl">
          <p className="text-white text-center mb-6 font-medium">
            Fast, reliable, and affordable rides at your fingertips.
          </p>
          <Button 
            onClick={onStart}
            fullWidth 
            className="bg-black text-white hover:bg-gray-900 border-none py-4 text-lg font-bold shadow-xl active:scale-95 transition-transform"
          >
            Find Your Ride
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};