import React, { useEffect, useState } from 'react';
import { DriverDetails } from '../types';
import { Button } from './UI/Button';
import { IconPhone, IconMessage, IconStar, IconUser } from './Icons';
import { ImgAuto, ImgMini, ImgSedan } from './VehicleAssets';

interface Props {
  driver: DriverDetails;
  eta: number; // minutes
  onCancel: () => void;
}

export const RideStatusPanel: React.FC<Props> = ({ driver, eta, onCancel }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
  }, []);

  const getCarImage = () => {
    switch (driver.vehicleType) {
      case 'auto': return <ImgAuto className="w-24 h-auto" />;
      case 'mini': return <ImgMini className="w-24 h-auto" />;
      case 'sedan': return <ImgSedan className="w-24 h-auto" />;
      default: return null;
    }
  };

  return (
    <div className={`bg-white rounded-t-3xl shadow-[0_-5px_40px_-5px_rgba(0,0,0,0.15)] p-6 transition-all duration-500 transform ${show ? 'translate-y-0' : 'translate-y-full'}`}>
      
      {/* Handle */}
      <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6"></div>

      {/* Header: Status & OTP */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 mb-1">Arriving in {eta} min</h2>
          <p className="text-sm text-gray-500 font-medium">Please meet at pickup point</p>
        </div>
        <div className="bg-yellow-400 text-black px-4 py-2 rounded-xl text-center shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider block mb-0.5">OTP</span>
          <span className="text-xl font-black">{driver.otp}</span>
        </div>
      </div>

      {/* Driver & Car Card */}
      <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
        
        {/* Driver Photo */}
        <div className="relative shrink-0">
          <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
             {driver.photoUrl ? (
                <img src={driver.photoUrl} alt={driver.name} className="w-full h-full object-cover" />
             ) : (
                <IconUser className="w-8 h-8 text-gray-400" />
             )}
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white rounded-full px-1.5 py-0.5 flex items-center shadow-sm border border-gray-100">
             <IconStar className="w-3 h-3 text-yellow-500 mr-0.5" />
             <span className="text-[10px] font-bold">{driver.rating}</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 truncate">{driver.name}</h3>
          <p className="text-xs text-gray-500 truncate">{driver.carModel}</p>
          <div className="inline-block bg-gray-200 rounded px-1.5 py-0.5 mt-1">
             <p className="text-[10px] font-bold text-gray-700 tracking-wide uppercase">{driver.plateNumber}</p>
          </div>
        </div>

        {/* Car Image */}
        <div className="shrink-0 -mr-2">
           {getCarImage()}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-4 gap-3 mb-6">
         <button className="col-span-3 bg-emerald-50 text-emerald-700 font-bold py-3 rounded-xl hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2">
            <IconMessage className="w-5 h-5" />
            Message Driver
         </button>
         <button className="col-span-1 bg-gray-100 text-gray-800 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center">
            <IconPhone className="w-5 h-5" />
         </button>
      </div>

      {/* Cancel */}
      <button 
        onClick={onCancel}
        className="w-full text-center text-red-500 font-semibold text-sm hover:text-red-600 py-2"
      >
        Cancel Ride
      </button>

    </div>
  );
};