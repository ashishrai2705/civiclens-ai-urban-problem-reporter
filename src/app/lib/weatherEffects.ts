export type WeatherType = 'clear' | 'fog' | 'rain' | 'cloudy' | 'smog';

export const cityWeatherMap: Record<string, WeatherType> = {
  'Delhi': 'smog',
  'Mumbai': 'rain',
  'Bangalore': 'clear',
  'Chennai': 'clear',
  'Kolkata': 'cloudy',
  'Hyderabad': 'cloudy',
  'Pune': 'clear',
  'Ahmedabad': 'clear',
  'Jaipur': 'clear',
  'Surat': 'cloudy'
};
