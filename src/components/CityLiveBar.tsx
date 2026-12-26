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

    // Live Clock and Prayers calculation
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
    const props = { className: "w-4 h-4 sm:w-5 sm:h-5 shrink-0" };
    switch (iconName) {
      case 'Sun': return <Sun {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />;
      case 'SunMedium': return <SunMedium {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />;
      case 'CloudSun': return <CloudSun {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />;
      case 'Cloud': return <Cloud {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0" />;
      case 'CloudRain': return <CloudRain {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400 shrink-0" />;
      case 'CloudSnow':
      case 'Snowflake': return <Snowflake {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-sky-300 shrink-0" />;
      default: return <Sun {...props} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />;
    }
  };

  return (
    <section className="w-full max-w-full bg-[#F5F7FA] border-b border-slate-200/80 py-2 sm:py-2.5">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* 3 Low-Height Clean Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 w-full">
          
          {/* Card 1: Live Persian Date & Exact Time */}
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3 flex items-center justify-between shadow-2xs min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-orange-50 text-[#FF8A00] flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {persianDate.fullShamsi}
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                  {persianDate.occasion || `برابر با ${persianDate.gregorianDate}`}
                </span>
              </div>
            </div>

            {currentTimeStr && (
              <div className="font-mono text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 px-2 py-1 rounded-md tabular-nums shrink-0 ml-1">
                {currentTimeStr}
              </div>
            )}
          </div>

          {/* Card 2: Real-Time Meshginshahr Weather */}
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3 flex items-center justify-between shadow-2xs min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                {weather ? getWeatherIcon(weather.conditionIcon) : <Sun className="w-4 h-4 text-amber-500" />}
              </div>
              
              {loadingWeather ? (
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <RefreshCw className="w-3 h-3 animate-spin text-[#FF8A00]" />
                  <span>دریافت آب‌وهوا...</span>
                </div>
              ) : weather ? (
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-black text-xs sm:text-sm text-slate-900 tabular-nums shrink-0">
                      {toPersianDigits(weather.temp)}°C
                    </span>
                    <span className="text-xs text-slate-700 truncate font-medium">
                      {weather.conditionText}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-slate-500">
                    <span className="flex items-center gap-0.5">
                      <Droplets className="w-2.5 h-2.5 text-sky-500" />
                      {toPersianDigits(weather.humidity)}٪ رطوبت
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-0.5">
                      <Wind className="w-2.5 h-2.5 text-slate-400" />
                      {toPersianDigits(weather.windSpeed)} km/h
                    </span>
                  </div>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400">اطلاعات در دسترس نیست</span>
              )}
            </div>

            <span className="text-[10px] text-slate-500 font-medium shrink-0 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 hidden xs:inline">
              مشگین‌شهر
            </span>
          </div>

          {/* Card 3: Accurate Meshginshahr Prayer Times */}
          <div className="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3 flex items-center justify-between shadow-2xs min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 text-[#FF8A00] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-800">
                  <span className="font-bold text-slate-900 truncate">
                    {prayerTimes.nextPrayerName}
                  </span>
                  <span className="text-[11px] text-[#FF8A00] font-medium truncate">
                    تا {prayerTimes.timeRemainingToNext}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                  <span>ظهر: {prayerTimes.dhuhr}</span>
                  <span aria-hidden="true">·</span>
                  <span>مغرب: {prayerTimes.maghrib}</span>
                </div>
              </div>
            </div>

            <span className="text-[10px] text-slate-500 font-medium shrink-0 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
              اوقات شرعی
            </span>
          </div>

        </div>

      </div>
    </section>
  );
};
