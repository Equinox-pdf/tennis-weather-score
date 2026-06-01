import { useState, useEffect } from 'react';
import axios from 'axios';
import { calculateTennisScore, TennisWeatherMetrics, ScoreBreakdown } from '@shared/const';

export interface WeatherData {
  metrics: TennisWeatherMetrics;
  scoreBreakdown: ScoreBreakdown;
  cityName: string;
  hourlyForecast: {
    time: string;
    temperature: number;
    windSpeed: number;
    precipitationProbability: number;
    score: number;
  }[];
}

export function useTennisWeather(latitude: number, longitude: number, cityName: string) {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        // Open-Meteo endpoint requesting Fahrenheit for temperature and mph for wind speed
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude,
            longitude,
            current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,cloud_cover,precipitation,weather_code,is_day',
            hourly: 'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,cloud_cover,precipitation,precipitation_probability,weather_code,is_day',
            temperature_unit: 'fahrenheit',
            wind_speed_unit: 'mph',
            precipitation_unit: 'mm',
            timezone: 'auto',
            forecast_days: 1, // We only need today's forecast for the dashboard
          },
        });

        if (!isMounted) return;

        const current = response.data.current;
        const hourly = response.data.hourly;

        if (!current || !hourly) {
          throw new Error('Incomplete weather data received from API');
        }

        // 1. Parse current metrics
        const currentMetrics: TennisWeatherMetrics = {
          temperature: current.temperature_2m,
          humidity: current.relative_humidity_2m,
          windSpeed: current.wind_speed_10m,
          windGusts: current.wind_gusts_10m,
          cloudCover: current.cloud_cover,
          precipitation: current.precipitation,
          precipitationProbability: hourly.precipitation_probability ? hourly.precipitation_probability[0] : 0,
          isDay: current.is_day === 1,
          weatherCode: current.weather_code,
        };

        const scoreBreakdown = calculateTennisScore(currentMetrics);

        // 2. Parse hourly forecast (next 12 hours)
        const hourlyForecast: WeatherData['hourlyForecast'] = [];
        const currentHourIndex = new Date().getHours();
        
        for (let i = currentHourIndex; i < Math.min(currentHourIndex + 12, hourly.time.length); i++) {
          const hourMetrics: TennisWeatherMetrics = {
            temperature: hourly.temperature_2m[i],
            humidity: hourly.relative_humidity_2m[i],
            windSpeed: hourly.wind_speed_10m[i],
            windGusts: hourly.wind_gusts_10m[i],
            cloudCover: hourly.cloud_cover[i],
            precipitation: hourly.precipitation[i],
            precipitationProbability: hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0,
            isDay: hourly.is_day[i] === 1,
            weatherCode: hourly.weather_code[i],
          };

          const hourScore = calculateTennisScore(hourMetrics).finalScore;

          hourlyForecast.push({
            time: new Date(hourly.time[i]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            temperature: hourly.temperature_2m[i],
            windSpeed: hourly.wind_speed_10m[i],
            precipitationProbability: hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0,
            score: hourScore,
          });
        }

        setData({
          metrics: currentMetrics,
          scoreBreakdown,
          cityName,
          hourlyForecast,
        });
      } catch (err: any) {
        console.error('Weather fetch error:', err);
        if (isMounted) {
          setError(err.message || 'Failed to fetch weather data. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWeather();

    return () => {
      isMounted = false;
    };
  }, [latitude, longitude, cityName]);

  return { data, loading, error };
}
