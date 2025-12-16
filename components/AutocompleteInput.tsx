import React, { useState, useEffect, useRef } from 'react';
import { IconSearch, IconCrosshair } from './Icons';
import { searchPlaces } from '../services';
import { Place } from '../types';

interface Props {
  placeholder?: string;
  value: string;
  onChange: (val: string) => void;
  onSelect: (place: Place) => void;
  onFocus?: () => void;
  userLat?: number;
  userLng?: number;
  className?: string;
  readOnly?: boolean;
}

export const AutocompleteInput: React.FC<Props> = ({
  placeholder,
  value,
  onChange,
  onSelect,
  onFocus,
  userLat,
  userLng,
  className,
  readOnly
}) => {
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Close suggestions on click outside
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(async () => {
      if (value.length > 2 && showSuggestions && !readOnly) {
        setLoading(true);
        // Pass user location if available to bias search (Nominatim supports viewbox/proximity but we use global search for simplicity in this demo)
        const results = await searchPlaces(value);
        setSuggestions(results);
        setHasSearched(true);
        setLoading(false);
      } else {
        setSuggestions([]);
        setHasSearched(false);
      }
    }, 600); // 600ms debounce to be polite to Nominatim API

    return () => clearTimeout(timer);
  }, [value, showSuggestions, readOnly]);

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      <div className="relative flex items-center">
        <div className="absolute left-3 text-gray-400">
            <IconSearch className="w-5 h-5" />
        </div>
        <input
          type="text"
          className="w-full bg-gray-100 text-gray-900 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-black transition-all disabled:bg-gray-50 disabled:text-gray-500"
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
              onChange(e.target.value);
              setShowSuggestions(true);
              setHasSearched(false);
          }}
          onFocus={() => {
              onFocus?.();
              if(value.length > 2) setShowSuggestions(true);
          }}
          readOnly={readOnly}
          disabled={readOnly}
        />
        {loading && (
            <div className="absolute right-3 animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-black"></div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <ul className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-lg shadow-xl max-h-60 overflow-y-auto border border-gray-100">
          {!loading && suggestions.length === 0 && hasSearched && (
            <li className="px-4 py-3 text-sm text-gray-500 text-center">
              No results found
            </li>
          )}
          
          {suggestions.map((place, idx) => (
            <li
              key={idx}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 border-gray-100 flex items-center group"
              onClick={() => {
                onSelect(place);
                setShowSuggestions(false);
              }}
            >
              <div className="bg-gray-100 p-2 rounded-full mr-3 group-hover:bg-gray-200 transition-colors">
                 <IconCrosshair className="w-4 h-4 text-gray-500" />
              </div>
              <div className="overflow-hidden">
                  <div className="text-sm font-medium text-gray-800 truncate">
                    {place.display_name.split(',')[0]}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {place.display_name}
                  </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
