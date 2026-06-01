export interface TennisCity {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  courtType: 'Grass' | 'Clay' | 'Hard';
  famousTournament: string;
}

export const PRESET_CITIES: TennisCity[] = [
  {
    name: 'Wimbledon (London)',
    country: 'United Kingdom',
    latitude: 51.4343,
    longitude: -0.2145,
    courtType: 'Grass',
    famousTournament: 'The Championships, Wimbledon',
  },
  {
    name: 'Paris',
    country: 'France',
    latitude: 48.8566,
    longitude: 2.3522,
    courtType: 'Clay',
    famousTournament: 'Roland Garros (French Open)',
  },
  {
    name: 'Melbourne',
    country: 'Australia',
    latitude: -37.8136,
    longitude: 144.9631,
    courtType: 'Hard',
    famousTournament: 'Australian Open',
  },
  {
    name: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.0060,
    courtType: 'Hard',
    famousTournament: 'US Open',
  },
  {
    name: 'Indian Wells',
    country: 'United States',
    latitude: 33.7175,
    longitude: -116.3408,
    courtType: 'Hard',
    famousTournament: 'BNP Paribas Open',
  },
  {
    name: 'Rome',
    country: 'Italy',
    latitude: 41.9028,
    longitude: 12.4964,
    courtType: 'Clay',
    famousTournament: 'Internazionali BNL d\'Italia',
  },
  {
    name: 'Monte Carlo',
    country: 'Monaco',
    latitude: 43.7384,
    longitude: 7.4246,
    courtType: 'Clay',
    famousTournament: 'Monte-Carlo Masters',
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    courtType: 'Hard',
    famousTournament: 'Japan Open',
  },
];
