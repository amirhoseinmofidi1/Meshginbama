import React, { useState, useEffect } from 'react';
import { 
  Sun, SunMedium, CloudSun, Cloud, CloudRain, 
  CloudSnow, Snowflake, Calendar, Clock,
  Wind, Droplets, RefreshCw
} from 'lucide-react';
import { WeatherData, PrayerTimes, PersianDateInfo } from '../types';
import { fetchMeshginWeather } from '../utils/weatherApi';
import { getPersianDate, toPersianDigits } from '../utils/persianDate';
import { calculateMeshginPrayerTimes } from '../utils/prayerTimes';

export const CityLiveBar: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [persianDate, setPersianDate] = useState<PersianDateInfo>(getPersianDate());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes>(calculateMeshginPrayerTimes());
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');

  useEffect(() => {
    let mounted = true;

    async function loadWeather() {
      setLoadingWeather(true);
      try {
        const data = await fetchMeshginWeather();
        if (mounted) setWeather(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoadingWeather(false);
      }
    }

    loadWeather();
    const weatherInterval = setInterval(loadWeather, 15 * 60 * 1000); // 15 mins

    // Clock and prayers ticker
    const timer = setInterval(() => {
      const now = new Date();
      setPersianDate(getPersianDate(now));
      setPrayerTimes(calculateMeshginPrayerTimes(now));
      setCurrentTimeStr(
        now.toLocaleTimeString('fa-IR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'Asia/Tehran'
        })
      );
    }, 1000);

    return () => {
      mounted = false;
      clearInterval(weatherInterval);
      clearInterval(timer);
    };
  }, []);

  const getWeatherIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return <Sun className="w-5 h-5 text-amber-500" />;
      case 'SunMedium': return <SunMedium className="w-5 h-5 text-amber-500" />;
      case 'CloudSun': return <CloudSun className="w-5 h-5 text-amber-400" />;
      case 'Cloud': return <Cloud className="w-5 h-5 text-slate-400" />;
      case 'CloudRain': return <CloudRain className="w-5 h-5 text-sky-400" />;
      case 'CloudSnow':
      case 'Snowflake': return <Snowflake className="w-5 h-5 text-sky-200" />;
      default: return <Sun className="w-5 h-5 text-amber-500" />;
    }
  };

  return (
    <section className="bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-slate-100 text-sm">
          
          {/* 1. Date & Time Bar */}
          <div className="flex items-center justify-between md:justify-start gap-4">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-4 h-4 text-[#FF8A00] shrink-0" />
              <div className="flex flex-col">
                <span className="font-semibold text-slate-900 leading-tight">
                  {persianDate.fullShamsi}
                </span>
                <span className="text-[11px] text-slate-500">
                  {persianDate.occasion || `برابر با ${persianDate.gregorianDate}`}
                </span>
              </div>
            </div>
            {currentTimeStr && (
              <div className="mr-auto font-mono text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 px-2 py-1 rounded-md tabular-nums">
                {currentTimeStr}
              </div>
            )}
          </div>

          {/* 2. Real-Time Meshginshahr Weather */}
          <div className="flex items-center justify-between md:justify-center gap-3 pt-2 md:pt-0 px-0 md:px-4">
            {loadingWeather ? (
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FF8A00]" />
                <span>دریافت آب‌وهوای مشگین‌شهر...</span>
              </div>
            ) : weather ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {getWeatherIcon(weather.conditionIcon)}
                  <span className="font-black text-base text-slate-900 tabular-nums">
                    {toPersianDigits(weather.temp)}°C
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-medium text-slate-800 text-xs leading-tight">
                    {weather.conditionText}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-0.5">
                      <Droplets className="w-3 h-3 text-sky-500" />
                      {toPersianDigits(weather.humidity)}٪
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-0.5">
                      <Wind className="w-3 h-3 text-slate-400" />
                      {toPersianDigits(weather.windSpeed)} km/h
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <span className="text-xs text-slate-400">اطلاعات هواشناسی موقتاً در دسترس نیست</span>
            )}
          </div>

          {/* 3. Prayer Times & Next Prayer Indicator */}
          <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 pr-0 md:pr-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FF8A00] shrink-0" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 text-xs text-slate-700">
                  <span className="font-medium">اذان ظهر:</span>
                  <span className="font-bold text-slate-900 font-mono">{prayerTimes.dhuhr}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-medium">مغرب:</span>
                  <span className="font-bold text-slate-900 font-mono">{prayerTimes.maghrib}</span>
                </div>
                <span className="text-[11px] text-[#0A1F44] font-medium">
                  {prayerTimes.nextPrayerName} تا {prayerTimes.timeRemainingToNext} دیگر
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
