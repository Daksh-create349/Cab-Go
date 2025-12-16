import React from 'react';
import { CabOption } from '../types';
import { ImgAuto, ImgMini, ImgSedan } from './VehicleAssets';
import { IconCar } from './Icons';

interface CabListProps {
  options: CabOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const CabList: React.FC<CabListProps> = ({ options, selectedId, onSelect }) => {
  const getImage = (type: string) => {
    switch (type) {
      case 'auto': return <ImgAuto className="w-full h-full object-contain drop-shadow-sm" />;
      case 'mini': return <ImgMini className="w-full h-full object-contain drop-shadow-sm scale-110" />;
      case 'sedan': return <ImgSedan className="w-full h-full object-contain drop-shadow-sm scale-110" />;
      default: return <IconCar className="w-full h-full text-gray-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full pb-4">
      {options.map((option) => {
        const isSelected = selectedId === option.id;
        return (
          <div
            key={option.id}
            onClick={() => onSelect(option.id)}
            className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
              isSelected 
                ? 'border-black bg-gray-50 ring-1 ring-black/5' 
                : 'border-transparent hover:bg-gray-50'
            }`}
          >
            {/* Left: Image & Info */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-12 flex-shrink-0 relative">
                 {/* Image Container */}
                 {getImage(option.type)}
              </div>
              
              <div>
                <h3 className="font-bold text-gray-900 text-base">{option.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                   <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">{option.eta} min</span>
                   <span className="text-xs text-gray-400">•</span>
                   <span className="text-xs text-gray-500">{option.capacity} seats</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{option.description}</p>
              </div>
            </div>

            {/* Right: Price */}
            <div className="text-right flex flex-col items-end">
              <span className="block font-bold text-lg text-gray-900">₹{option.price}</span>
              {isSelected && <span className="text-[10px] text-emerald-600 font-medium">Best Value</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CabList;
