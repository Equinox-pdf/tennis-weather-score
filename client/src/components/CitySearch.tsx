import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CitySearchProps {
  onCitySelect: (city: { name: string; latitude: number; longitude: number }) => void;
}

export default function CitySearch({ onCitySelect }: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<google.maps.GeocoderResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSuggestions([]);

    try {
      // Check if google maps script is loaded
      if (typeof google === 'undefined' || !google.maps) {
        // Fallback: Geocode using public open-source Nominatim API if Google is loading
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (data && data.length > 0) {
          const first = data[0];
          onCitySelect({
            name: first.display_name.split(',')[0],
            latitude: parseFloat(first.lat),
            longitude: parseFloat(first.lon),
          });
          setShowDropdown(false);
        } else {
          setError('City not found. Try a different name.');
        }
        setLoading(false);
        return;
      }

      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: query }, (results, status) => {
        setLoading(false);
        if (status === 'OK' && results && results.length > 0) {
          setSuggestions(results);
          setShowDropdown(true);
        } else {
          setError('Could not find that location. Try adding a country name.');
        }
      });
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('An error occurred during search.');
      setLoading(false);
    }
  };

  const handleSelectSuggestion = (result: google.maps.GeocoderResult) => {
    const lat = result.geometry.location.lat();
    const lng = result.geometry.location.lng();
    
    // Extract a cleaner name
    let cityName = result.formatted_address;
    const parts = cityName.split(',');
    if (parts.length > 0) {
      cityName = parts[0] + (parts[1] ? `, ${parts[1].trim()}` : '');
    }

    onCitySelect({
      name: cityName,
      latitude: lat,
      longitude: lng,
    });
    setQuery(cityName);
    setShowDropdown(false);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          if (typeof google !== 'undefined' && google.maps) {
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {
              setLoading(false);
              if (status === 'OK' && results && results[0]) {
                let name = results[0].formatted_address;
                const parts = name.split(',');
                if (parts.length > 0) {
                  name = parts[0] + (parts[1] ? `, ${parts[1].trim()}` : '');
                }
                onCitySelect({ name, latitude, longitude });
              } else {
                onCitySelect({ name: 'Your Location', latitude, longitude });
              }
            });
          } else {
            // OpenStreetMap reverse fallback
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            const name = data.address?.city || data.address?.town || 'Your Location';
            onCitySelect({ name, latitude, longitude });
            setLoading(false);
          }
        } catch (err) {
          onCitySelect({ name: 'Your Location', latitude, longitude });
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);
        setError('Could not retrieve your location. Please type a city name.');
        console.warn('Geolocation error:', err);
      }
    );
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <form onSubmit={handleSearch} className="flex gap-2 w-full">
        <div className="relative flex-1">
          <Input
            type="text"
            placeholder="Search city (e.g. London, Miami)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-12 px-4 pr-10 font-sans text-base bg-white border-4 border-black rounded-none focus-visible:ring-0 focus-visible:border-black placeholder:text-neutral-500"
          />
          <Search className="absolute right-3 top-3.5 h-5 w-5 text-neutral-500" />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="h-12 px-6 font-display font-bold text-black bg-secondary border-4 border-black rounded-none hover:bg-secondary/90 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all duration-100"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'SEARCH'}
        </Button>
        <Button
          type="button"
          onClick={handleUseMyLocation}
          variant="outline"
          className="h-12 px-4 border-4 border-black rounded-none bg-white hover:bg-neutral-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all duration-100"
          title="Use current location"
        >
          <MapPin className="h-5 w-5 text-black" />
        </Button>
      </form>

      {error && (
        <div className="absolute z-10 w-full mt-2 p-3 bg-destructive border-4 border-black text-black font-sans text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <strong>Error:</strong> {error}
        </div>
      )}

      {showDropdown && suggestions.length > 0 && (
        <div className="absolute z-20 w-full mt-2 bg-white border-4 border-black rounded-none shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] max-h-60 overflow-y-auto divide-y-2 divide-black">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelectSuggestion(suggestion)}
              className="w-full text-left px-4 py-3 hover:bg-secondary/20 font-sans text-sm font-medium transition-colors text-black"
            >
              {suggestion.formatted_address}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
