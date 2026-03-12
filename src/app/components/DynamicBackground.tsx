import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCity } from '../context/CityContext';
import { cityBackgrounds } from '../lib/cityBackgrounds';
import { cityWeatherMap, WeatherType } from '../lib/weatherEffects';

const WeatherOverlay = ({ type }: { type: WeatherType }) => {
  switch (type) {
    case 'rain':
      return <div className="weather-rain" />;
    case 'fog':
      return <div className="weather-fog" />;
    case 'smog':
      return <div className="weather-smog" />;
    case 'cloudy':
      return <div className="weather-cloudy" />;
    case 'clear':
      return <div className="weather-clear" />;
    default:
      return null;
  }
};

export const DynamicBackground = () => {
  const { city } = useCity();
  const bgUrl = cityBackgrounds[city] || cityBackgrounds['Delhi'];
  const weatherType = cityWeatherMap[city] || 'clear';

  const [currentBg, setCurrentBg] = useState(bgUrl);

  // Preload image before changing completely to avoid flashing
  useEffect(() => {
    const img = new Image();
    img.src = bgUrl;
    img.onload = () => {
      setCurrentBg(bgUrl);
    };
  }, [bgUrl]);

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden bg-[#0f172a]">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentBg}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 0.6, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-city-drift"
            style={{ backgroundImage: `url(${currentBg})` }}
          />
        </motion.div>
      </AnimatePresence>
      
      {/* Dark gradient overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a]/80 via-[#0f172a]/60 to-[#0f172a]/90 mix-blend-multiply" />
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]" />

      <WeatherOverlay type={weatherType} />
    </div>
  );
};
