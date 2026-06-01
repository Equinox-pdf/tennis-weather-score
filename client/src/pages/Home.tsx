import { useState } from 'react';
import { useTennisWeather } from '@/hooks/useTennisWeather';
import { PRESET_CITIES, TennisCity } from '@/lib/cities';
import CitySearch from '@/components/CitySearch';
import { 
  Sun, 
  SunDim, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudRainWind, 
  Snowflake, 
  CloudLightning, 
  Wind, 
  Droplets, 
  Thermometer, 
  Cloudy, 
  Sparkles, 
  Moon,
  Info,
  Calendar,
  Compass,
  Award
} from 'lucide-react';
import { WMO_WEATHER_CODES } from '@shared/const';

// Dynamic icon selector helper
function getWeatherIcon(iconName: string, size = 24, className = "") {
  const icons: Record<string, React.ComponentType<any>> = {
    Sun,
    SunDim,
    CloudSun,
    Cloud,
    CloudFog,
    CloudDrizzle,
    CloudRain,
    CloudRainWind,
    Snowflake,
    CloudLightning,
  };
  const IconComponent = icons[iconName] || Cloud;
  return <IconComponent size={size} className={className} />;
}

export default function Home() {
  const [selectedCity, setSelectedCity] = useState<{ name: string; latitude: number; longitude: number }>({
    name: 'Wimbledon (London)',
    latitude: 51.4343,
    longitude: -0.2145,
  });

  const { data, loading, error } = useTennisWeather(
    selectedCity.latitude,
    selectedCity.longitude,
    selectedCity.name
  );

  // Quick preset selection
  const handlePresetSelect = (city: TennisCity) => {
    setSelectedCity({
      name: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
    });
  };

  // Custom city search selection
  const handleCitySelect = (city: { name: string; latitude: number; longitude: number }) => {
    setSelectedCity(city);
  };

  // Score color classes for Neo-Brutalist styling
  const getScoreColorClass = (score: number) => {
    if (score >= 85) return 'bg-[#ccff00] text-black'; // Bright Tennis Yellow
    if (score >= 70) return 'bg-emerald-400 text-black';
    if (score >= 50) return 'bg-amber-300 text-black';
    if (score >= 25) return 'bg-orange-400 text-black';
    return 'bg-rose-400 text-black'; // Clay Orange / Rose
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-black font-sans pb-16">
      {/* Top Banner / Hero Image */}
      <div className="relative w-full h-48 sm:h-64 border-b-4 border-black overflow-hidden bg-emerald-950">
        <img 
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663718718813/DLV7SPaEft9rta7hmVdLnY/tennis_hero_brutalist-ZqNL5uoNLMjAiVvVieoa93.webp" 
          alt="Tennis Court Neo-Brutalist Poster" 
          className="w-full h-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 sm:left-8 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-[#ccff00] text-black font-display font-bold text-xs border-2 border-black uppercase tracking-wider mb-2">
              Match Day Analytics
            </span>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white uppercase tracking-tight drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
              Tennis Weather Score
            </h1>
          </div>
          <p className="text-white/90 font-medium text-xs sm:text-sm max-w-xs drop-shadow-[1px_1px_0px_rgba(0,0,0,0.8)]">
            Know exactly when to play. Taking wind, humidity, sun glare, and temperature into account.
          </p>
        </div>
      </div>

      <div className="container max-w-6xl mt-8 px-4">
        {/* Search and Quick Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 flex flex-col justify-center">
            <h2 className="text-lg font-display font-bold uppercase tracking-wide mb-3 flex items-center gap-2">
              <Compass className="h-5 w-5 text-primary" /> Select Your Court Location
            </h2>
            <CitySearch onCitySelect={handleCitySelect} />
          </div>

          <div>
            <h2 className="text-lg font-display font-bold uppercase tracking-wide mb-3 flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" /> Famous Grand Slams
            </h2>
            <div className="flex flex-wrap gap-2">
              {PRESET_CITIES.slice(0, 4).map((city) => (
                <button
                  key={city.name}
                  onClick={() => handlePresetSelect(city)}
                  className={`px-3 py-2 border-4 border-black font-display font-bold text-xs uppercase transition-all cursor-pointer ${
                    selectedCity.name === city.name
                      ? 'bg-[#ccff00] text-black translate-x-[2px] translate-y-[2px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-white text-black hover:bg-neutral-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                  }`}
                >
                  {city.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <div className="relative w-16 h-16 animate-spin mb-4">
              <div className="absolute inset-0 border-4 border-black border-t-[#ccff00] rounded-full"></div>
            </div>
            <p className="font-display font-bold text-xl uppercase tracking-wider">Analyzing Atmosphere...</p>
            <p className="text-neutral-500 text-sm mt-1">Retrieving wind vectors and temperature gradients</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-6 border-4 border-black bg-rose-200 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-black">
            <h3 className="font-display font-bold text-xl uppercase mb-2">Service Fault Detected</h3>
            <p className="font-medium mb-4">{error}</p>
            <button 
              onClick={() => setSelectedCity({ name: 'Wimbledon (London)', latitude: 51.4343, longitude: -0.2145 })}
              className="px-4 py-2 border-4 border-black bg-white font-display font-bold text-xs uppercase hover:bg-neutral-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              Reset to Wimbledon
            </button>
          </div>
        )}

        {/* Main Dashboard Content */}
        {data && !loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* LEFT COLUMN: Main Tennis Score Scoreboard */}
            <div className="lg:col-span-1 flex flex-col gap-6">
              <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 relative overflow-hidden">
                {/* Court markings background detail */}
                <div className="absolute inset-x-0 top-1/2 h-1 border-t-2 border-dashed border-neutral-200 -z-0" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-display font-bold text-2xl uppercase tracking-tight leading-none">
                        {data.cityName}
                      </h3>
                      <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mt-1">
                        Current Court Rating
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-black text-white font-display font-bold text-2xs uppercase">
                      LIVE FEED
                    </span>
                  </div>

                  {/* Big Circular Score Dial */}
                  <div className="flex flex-col items-center justify-center my-8">
                    <div className={`w-48 h-48 border-8 border-black flex flex-col items-center justify-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative ${getScoreColorClass(data.scoreBreakdown.finalScore)}`}>
                      <span className="font-display font-bold text-7xl tracking-tighter leading-none">
                        {data.scoreBreakdown.finalScore}
                      </span>
                      <span className="font-display font-bold text-sm uppercase tracking-wider border-t-4 border-black pt-1 px-4 mt-2">
                        {data.scoreBreakdown.rating}
                      </span>
                    </div>
                  </div>

                  {/* Summary Description */}
                  <div className="border-4 border-black bg-[#faf8f5] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <p className="font-sans font-bold text-sm leading-relaxed text-black">
                      {data.scoreBreakdown.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Score Deductions Panel */}
              <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
                <h4 className="font-display font-bold text-lg uppercase tracking-wider mb-4 border-b-4 border-black pb-2">
                  Deduction Breakdown
                </h4>
                <div className="space-y-3 font-sans font-bold text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-600 uppercase text-xs">Base Potential</span>
                    <span className="text-neutral-500">100 pts</span>
                  </div>
                  
                  {data.scoreBreakdown.tempPenalty > 0 && (
                    <div className="flex justify-between items-center text-rose-600">
                      <span className="uppercase text-xs">Temperature Penalty</span>
                      <span>-{data.scoreBreakdown.tempPenalty} pts</span>
                    </div>
                  )}

                  {data.scoreBreakdown.windPenalty > 0 && (
                    <div className="flex justify-between items-center text-rose-600">
                      <span className="uppercase text-xs">Wind Penalty</span>
                      <span>-{data.scoreBreakdown.windPenalty} pts</span>
                    </div>
                  )}

                  {data.scoreBreakdown.humidityPenalty > 0 && (
                    <div className="flex justify-between items-center text-rose-600">
                      <span className="uppercase text-xs">Humidity Penalty</span>
                      <span>-{data.scoreBreakdown.humidityPenalty} pts</span>
                    </div>
                  )}

                  {data.scoreBreakdown.cloudPenalty > 0 && (
                    <div className="flex justify-between items-center text-rose-600">
                      <span className="uppercase text-xs">Glare/Gloom Penalty</span>
                      <span>-{data.scoreBreakdown.cloudPenalty} pts</span>
                    </div>
                  )}

                  {data.scoreBreakdown.precipPenalty > 0 && (
                    <div className="flex justify-between items-center text-rose-600">
                      <span className="uppercase text-xs">Precipitation Penalty</span>
                      <span>-{data.scoreBreakdown.precipPenalty} pts</span>
                    </div>
                  )}

                  {data.scoreBreakdown.nightPenalty > 0 && (
                    <div className="flex justify-between items-center text-rose-600">
                      <span className="uppercase text-xs">Night/Sun Set Penalty</span>
                      <span>-{data.scoreBreakdown.nightPenalty} pts</span>
                    </div>
                  )}

                  {Object.values(data.scoreBreakdown).reduce((a, b) => (typeof b === 'number' ? a + b : a), 0) - 100 - data.scoreBreakdown.finalScore === 0 && (
                    <div className="text-emerald-600 text-xs uppercase tracking-wider py-2 border-t-2 border-dashed border-neutral-200">
                      ✓ No severe penalties active. Optimal conditions!
                    </div>
                  )}

                  <div className="border-t-4 border-black pt-3 flex justify-between items-center text-base">
                    <span className="font-display uppercase">Final Tennis Score</span>
                    <span className="font-display text-2xl font-bold">{data.scoreBreakdown.finalScore}/100</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Weather Details and Hourly Forecast */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Current Detailed Conditions Grid */}
              <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
                <h4 className="font-display font-bold text-lg uppercase tracking-wider mb-6 border-b-4 border-black pb-2">
                  Tennis Court Atmospheric Feed
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  
                  {/* Temperature */}
                  <div className="border-4 border-black p-4 bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-display font-bold text-xs uppercase text-neutral-500">Temp</span>
                      <Thermometer className="h-5 w-5 text-black" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-3xl leading-none">
                        {Math.round(data.metrics.temperature)}°F
                      </p>
                      <p className="text-2xs font-bold uppercase text-neutral-500 mt-1">
                        Ideal: 60°F - 78°F
                      </p>
                    </div>
                  </div>

                  {/* Wind Speed & Gusts */}
                  <div className="border-4 border-black p-4 bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-display font-bold text-xs uppercase text-neutral-500">Wind</span>
                      <Wind className="h-5 w-5 text-black" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-2xl leading-none">
                        {Math.round(data.metrics.windSpeed)} <span className="text-xs">mph</span>
                      </p>
                      <p className="text-2xs font-bold uppercase text-neutral-500 mt-1">
                        Gusts: {Math.round(data.metrics.windGusts)} mph
                      </p>
                    </div>
                  </div>

                  {/* Humidity */}
                  <div className="border-4 border-black p-4 bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-display font-bold text-xs uppercase text-neutral-500">Humidity</span>
                      <Droplets className="h-5 w-5 text-black" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-3xl leading-none">
                        {data.metrics.humidity}%
                      </p>
                      <p className="text-2xs font-bold uppercase text-neutral-500 mt-1">
                        Ideal: 35% - 60%
                      </p>
                    </div>
                  </div>

                  {/* Cloud Cover */}
                  <div className="border-4 border-black p-4 bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-display font-bold text-xs uppercase text-neutral-500">Clouds</span>
                      <Cloudy className="h-5 w-5 text-black" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-3xl leading-none">
                        {data.metrics.cloudCover}%
                      </p>
                      <p className="text-2xs font-bold uppercase text-neutral-500 mt-1">
                        Glare Protection: {data.metrics.cloudCover > 30 && data.metrics.cloudCover < 70 ? 'High' : 'None'}
                      </p>
                    </div>
                  </div>

                  {/* Rain / Precip Probability */}
                  <div className="border-4 border-black p-4 bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-display font-bold text-xs uppercase text-neutral-500">Rain Risk</span>
                      <CloudRain className="h-5 w-5 text-black" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-3xl leading-none">
                        {data.metrics.precipitationProbability}%
                      </p>
                      <p className="text-2xs font-bold uppercase text-neutral-500 mt-1">
                        Precip: {data.metrics.precipitation} mm
                      </p>
                    </div>
                  </div>

                  {/* General Status */}
                  <div className="border-4 border-black p-4 bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between col-span-2 sm:col-span-1">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-display font-bold text-xs uppercase text-neutral-500">Sky Condition</span>
                      {data.metrics.isDay ? <Sun className="h-5 w-5 text-black" /> : <Moon className="h-5 w-5 text-black" />}
                    </div>
                    <div>
                      <p className="font-display font-bold text-lg leading-tight uppercase truncate">
                        {WMO_WEATHER_CODES[data.metrics.weatherCode]?.label || 'Unknown'}
                      </p>
                      <p className="text-2xs font-bold uppercase text-neutral-500 mt-1">
                        {data.metrics.isDay ? 'Daylight Active' : 'Floodlights Needed'}
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Hourly Score Forecast (Next 12 hours) */}
              <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6">
                <div className="flex justify-between items-center mb-6 border-b-4 border-black pb-2">
                  <h4 className="font-display font-bold text-lg uppercase tracking-wider">
                    Hourly Playability Forecast
                  </h4>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 uppercase">
                    <Calendar className="h-4 w-4" /> Next 12h
                  </span>
                </div>

                <div className="space-y-4">
                  {data.hourlyForecast.map((hour, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-3 border-4 border-black bg-[#faf8f5] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-100"
                    >
                      {/* Time and Temp */}
                      <div className="flex items-center gap-4">
                        <span className="font-display font-bold text-sm w-20 uppercase">
                          {hour.time}
                        </span>
                        <div className="flex items-center gap-1.5 font-bold text-sm">
                          <Thermometer className="h-4 w-4 text-neutral-500" />
                          <span>{Math.round(hour.temperature)}°F</span>
                        </div>
                      </div>

                      {/* Wind and Rain Risk */}
                      <div className="hidden sm:flex items-center gap-6 text-neutral-600 font-bold text-xs uppercase">
                        <div className="flex items-center gap-1">
                          <Wind className="h-3.5 w-3.5" />
                          <span>{Math.round(hour.windSpeed)} mph</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CloudRain className="h-3.5 w-3.5" />
                          <span>{hour.precipitationProbability}% Rain</span>
                        </div>
                      </div>

                      {/* Score Badge */}
                      <div className="flex items-center gap-3">
                        <span className="text-2xs font-bold uppercase text-neutral-500 hidden xs:inline">
                          Tennis Score:
                        </span>
                        <span className={`w-12 py-1 border-2 border-black font-display font-bold text-center text-sm ${getScoreColorClass(hour.score)}`}>
                          {hour.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Informational Footer explaining tennis factors */}
        <div className="mt-12 border-4 border-black bg-[#ccff00]/10 p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
          <div className="absolute right-4 top-4 opacity-10">
            <Sparkles size={120} className="text-black" />
          </div>
          
          <h3 className="font-display font-bold text-xl uppercase mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" /> Why These Weather Factors Matter for Tennis
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans text-sm font-semibold text-neutral-800">
            <div>
              <h4 className="font-display font-bold text-sm uppercase text-black mb-1">
                1. Wind Speed & Gusts
              </h4>
              <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                Tennis balls are extremely lightweight. Any wind over 10 mph will noticeably alter the ball flight trajectory, and gusts over 20 mph make accurate shot placement nearly impossible.
              </p>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm uppercase text-black mb-1">
                2. Humidity & Air Density
              </h4>
              <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                High humidity makes the air denser, slowing down the ball. It also prevents sweat from evaporating, causing players to fatigue rapidly and rackets to slip in damp hands.
              </p>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm uppercase text-black mb-1">
                3. Glare Protection
              </h4>
              <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                Direct, overhead sunlight causes blinding glare during serves and overhead smashes. Partial cloud cover (30-60%) is actually the most optimal lighting for competitive outdoor play!
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
