export interface TennisWeatherMetrics {
  temperature: number; // in Fahrenheit
  humidity: number; // percentage
  windSpeed: number; // in mph
  windGusts: number; // in mph
  cloudCover: number; // percentage
  precipitation: number; // mm
  precipitationProbability: number; // percentage
  isDay: boolean;
  weatherCode: number;
}

export interface ScoreBreakdown {
  baseScore: number;
  tempPenalty: number;
  windPenalty: number;
  humidityPenalty: number;
  cloudPenalty: number;
  precipPenalty: number;
  nightPenalty: number;
  finalScore: number;
  rating: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Unplayable';
  description: string;
}

export const WMO_WEATHER_CODES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: 'Sun' },
  1: { label: 'Mainly clear', icon: 'SunDim' },
  2: { label: 'Partly cloudy', icon: 'CloudSun' },
  3: { label: 'Overcast', icon: 'Cloud' },
  45: { label: 'Fog', icon: 'CloudFog' },
  48: { label: 'Depositing rime fog', icon: 'CloudFog' },
  51: { label: 'Light drizzle', icon: 'CloudDrizzle' },
  53: { label: 'Moderate drizzle', icon: 'CloudDrizzle' },
  55: { label: 'Dense drizzle', icon: 'CloudDrizzle' },
  56: { label: 'Light freezing drizzle', icon: 'CloudSnow' },
  57: { label: 'Dense freezing drizzle', icon: 'CloudSnow' },
  61: { label: 'Slight rain', icon: 'CloudRain' },
  63: { label: 'Moderate rain', icon: 'CloudRain' },
  65: { label: 'Heavy rain', icon: 'CloudRain' },
  66: { label: 'Light freezing rain', icon: 'CloudSnow' },
  67: { label: 'Heavy freezing rain', icon: 'CloudSnow' },
  71: { label: 'Slight snow fall', icon: 'Snowflake' },
  73: { label: 'Moderate snow fall', icon: 'Snowflake' },
  75: { label: 'Heavy snow fall', icon: 'Snowflake' },
  77: { label: 'Snow grains', icon: 'Snowflake' },
  80: { label: 'Slight rain showers', icon: 'CloudRainWind' },
  81: { label: 'Moderate rain showers', icon: 'CloudRainWind' },
  82: { label: 'Violent rain showers', icon: 'CloudRainWind' },
  85: { label: 'Slight snow showers', icon: 'CloudSnow' },
  86: { label: 'Heavy snow showers', icon: 'CloudSnow' },
  95: { label: 'Thunderstorm', icon: 'CloudLightning' },
  96: { label: 'Thunderstorm with slight hail', icon: 'CloudLightning' },
  99: { label: 'Thunderstorm with heavy hail', icon: 'CloudLightning' },
};

/**
 * Calculates a Tennis Score from 0 to 100 based on weather metrics.
 * 
 * Logic:
 * - Start with 100 points.
 * - Deduct points for unfavorable conditions.
 * - Night: -50 points (unless indoor courts are assumed, but we assume standard outdoor play).
 * - Precipitation: If raining (> 0.1mm) or probability is high (> 30%), deduct heavily up to 80 points.
 * - Wind: Ideal is < 5 mph. 5-10 mph is minor. > 10 mph is moderate penalty. > 20 mph is severe.
 * - Temperature: Ideal is 60°F - 78°F. Penalty grows as it gets colder (< 55°F) or hotter (> 85°F).
 * - Humidity: Ideal is 30% - 60%. High humidity (> 70%) makes it feel muggy/heavy. Low humidity (< 20%) is dry.
 * - Cloud Cover: High cloud cover is actually slightly good for tennis (reduces sun glare!), but overcast (100%) might feel a bit gloomy. Minor adjustment.
 */
export function calculateTennisScore(metrics: TennisWeatherMetrics): ScoreBreakdown {
  let tempPenalty = 0;
  let windPenalty = 0;
  let humidityPenalty = 0;
  let cloudPenalty = 0;
  let precipPenalty = 0;
  let nightPenalty = 0;

  const {
    temperature,
    humidity,
    windSpeed,
    windGusts,
    cloudCover,
    precipitation,
    precipitationProbability,
    isDay,
    weatherCode,
  } = metrics;

  // 1. Temperature Penalty (Ideal: 60 - 78 F)
  if (temperature < 60) {
    // Cold penalty
    const diff = 60 - temperature;
    tempPenalty = Math.min(45, Math.round(diff * 1.5));
  } else if (temperature > 78) {
    // Heat penalty
    const diff = temperature - 78;
    tempPenalty = Math.min(45, Math.round(diff * 1.8)); // Heat is slightly more punishing
  }

  // 2. Wind Penalty (Ideal: < 8 mph)
  // Combine wind speed and gusts (gusts matter a lot for tennis ball flight)
  const effectiveWind = windSpeed + (windGusts > windSpeed ? (windGusts - windSpeed) * 0.5 : 0);
  if (effectiveWind > 8) {
    const diff = effectiveWind - 8;
    if (effectiveWind > 20) {
      windPenalty = Math.min(50, Math.round(12 + diff * 2.5)); // Heavy wind ruins ball flight
    } else {
      windPenalty = Math.min(30, Math.round(diff * 1.5));
    }
  }

  // 3. Humidity Penalty (Ideal: 35% - 60%)
  if (humidity > 60) {
    const diff = humidity - 60;
    humidityPenalty = Math.min(20, Math.round(diff * 0.4)); // Muggy air and heavy sweat
  } else if (humidity < 35) {
    const diff = 35 - humidity;
    humidityPenalty = Math.min(10, Math.round(diff * 0.25)); // Dry air
  }

  // 4. Cloud Cover (Tennis glare benefit vs Gloominess)
  // Partially cloudy (30-60%) is actually optimal because it blocks harsh sun glare!
  // Completely clear (0%) is great but has sun glare.
  // Overcast (100%) has low visibility/gloom.
  if (cloudCover > 85) {
    cloudPenalty = 5; // Slight penalty for gloominess
  } else if (cloudCover === 0) {
    cloudPenalty = 2; // Tiny penalty for direct sun glare
  }

  // 5. Precipitation Penalty (Major showstopper for outdoor courts)
  if (precipitation > 0 || [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(weatherCode)) {
    precipPenalty = 85; // Practically unplayable on wet courts
  } else if (precipitationProbability > 20) {
    // Risk of rain penalty
    precipPenalty = Math.min(60, Math.round((precipitationProbability - 20) * 0.8));
  }

  // 6. Night Penalty
  if (!isDay) {
    nightPenalty = 40; // Harder to play without specialized lighting
  }

  // Calculate final score
  const baseScore = 100;
  const totalDeductions = tempPenalty + windPenalty + humidityPenalty + cloudPenalty + precipPenalty + nightPenalty;
  const finalScore = Math.max(0, baseScore - totalDeductions);

  // Determine Rating
  let rating: ScoreBreakdown['rating'] = 'Fair';
  let description = '';

  if (finalScore >= 85) {
    rating = 'Excellent';
    description = 'Perfect tennis conditions! Grab your racket and hit the court immediately.';
  } else if (finalScore >= 70) {
    rating = 'Good';
    description = 'Great conditions for tennis. Very minor wind, temperature, or humidity issues.';
  } else if (finalScore >= 50) {
    rating = 'Fair';
    description = 'Playable, but not perfect. Watch out for some wind, heat, or mild dampness.';
  } else if (finalScore >= 25) {
    rating = 'Poor';
    description = 'Suboptimal conditions. High winds, extreme temperatures, or rain risk will affect play.';
  } else {
    rating = 'Unplayable';
    description = 'Do not play. Court is likely wet, or weather is too extreme for safe outdoor tennis.';
  }

  // Refine description based on specific severe factors
  if (precipPenalty >= 80) {
    description = 'Unplayable: Active precipitation or wet courts. Danger of slipping!';
  } else if (windPenalty >= 35) {
    description = 'High winds will severely affect ball flight. Indoor courts recommended.';
  } else if (tempPenalty >= 35 && temperature > 85) {
    description = 'Extreme heat! High risk of dehydration. Play indoors or stay hydrated.';
  } else if (tempPenalty >= 35 && temperature < 50) {
    description = 'Very cold. Ball bounce will be deadened and muscles stiff. Warm up well!';
  } else if (nightPenalty > 0 && finalScore > 40) {
    description = 'Sun has set. Playable if your local courts have good floodlights!';
  }

  return {
    baseScore,
    tempPenalty,
    windPenalty,
    humidityPenalty,
    cloudPenalty,
    precipPenalty,
    nightPenalty,
    finalScore,
    rating,
    description,
  };
}


// Compatibility constants for web-static scaffolding
export const COOKIE_NAME = 'tennis_weather_cookie';
export const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
