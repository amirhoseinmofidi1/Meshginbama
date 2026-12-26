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
    const props = { className: "w-3.5 h-3.5 shrink-0" };
    switch (iconName) {
      case 'Sun': return <Sun {...props} className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
      case 'SunMedium': return <SunMedium {...props} className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
      case 'CloudSun': return <CloudSun {...props} className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
      case 'Cloud': return <Cloud {...props} className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
      case 'CloudRain': return <CloudRain {...props} className="w-3.5 h-3.5 text-sky-400 shrink-0" />;
      case 'CloudSnow':
      case 'Snowflake': return <Snowflake {...props} className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
      default: return <Sun {...props} className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
    }
  };

  return (
    <section className="w-full max-w-full bg-[#EDF1F7]/80 dark:bg-[#172640]/95 backdrop-blur-sm border-b border-[#E5EAF2] dark:border-[#293B56] shadow-2xs py-1.5 sm:py-2 overflow-x-hidden transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Desktop Layout: Unified, Low-Height Horizontal Strip */}
        <div className="hidden lg:flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 h-7">
          
          {/* Item 1: Shamsi Date */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" />
            <span className="font-bold text-slate-900 dark:text-[#F1F5FC]">{persianDate.dayOfWeek} {persianDate.dayNumber} {persianDate.monthName} {persianDate.year}</span>
            {persianDate.occasion && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">({persianDate.occasion})</span>
            )}
          </div>

          <div className="h-3.5 w-px bg-slate-200 dark:bg-[#293B56] shrink-0" aria-hidden="true" />

          {/* Item 2: Live Clock */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">ساعت رسمی:</span>
            <span className="font-mono font-bold text-slate-900 dark:text-[#F1F5FC] tabular-nums">
              {currentTimeStr || 'در حال دریافت...'}
            </span>
          </div>

          <div className="h-3.5 w-px bg-slate-200 dark:bg-[#293B56] shrink-0" aria-hidden="true" />

          {/* Item 3: Weather */}
          <div className="flex items-center gap-1.5 shrink-0">
            {weather ? getWeatherIcon(weather.conditionIcon) : <Sun className="w-3.5 h-3.5 text-amber-500" />}
            <span className="font-bold text-slate-900 dark:text-[#F1F5FC]">مشگین‌شهر:</span>
            {loadingWeather ? (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <RefreshCw className="w-2.5 h-2.5 animate-spin text-[#FF8A00]" />
                دریافت هوا...
              </span>
            ) : weather ? (
              <div className="flex items-center gap-1 text-[11px]">
                <span className="font-bold text-slate-900 dark:text-[#F1F5FC] tabular-nums">{toPersianDigits(weather.temp)}°C</span>
                <span className="text-slate-600 dark:text-slate-300">{weather.conditionText}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
                  <Droplets className="w-2.5 h-2.5 text-sky-500" />
                  {toPersianDigits(weather.humidity)}٪
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
                  <Wind className="w-2.5 h-2.5 text-slate-400" />
                  {toPersianDigits(weather.windSpeed)} km/h
                </span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">اطلاعات در دسترس نیست</span>
            )}
          </div>

          <div className="h-3.5 w-px bg-slate-200 dark:bg-[#293B56] shrink-0" aria-hidden="true" />

          {/* Item 4: Prayer Times */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] text-[#FF8A00] font-bold">
              {prayerTimes.nextPrayerName} تا {prayerTimes.timeRemainingToNext}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-[11px] text-slate-600 dark:text-slate-300 font-mono">
              ظهر {prayerTimes.dhuhr} · مغرب {prayerTimes.maghrib}
            </span>
          </div>

        </div>

        {/* Mobile & Tablet Layout: Ultra-Compact 2-Row Strip (Zero Horizontal Overflow, No Big Vertical Cards) */}
        <div className="lg:hidden flex flex-col gap-1 w-full text-xs">
          
          {/* Row 1: Date on Right, Clock on Left */}
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1 min-w-0">
              <Calendar className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" />
              <span className="font-bold text-slate-900 dark:text-[#F1F5FC] text-xs truncate">
                {persianDate.dayOfWeek} {persianDate.dayNumber} {persianDate.monthName}
              </span>
              {persianDate.occasion && (
                <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
                  ({persianDate.occasion})
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 font-mono font-bold text-slate-900 dark:text-[#F1F5FC] bg-slate-100/80 dark:bg-[#20334F] px-2 py-0.5 rounded text-[11px] tabular-nums shrink-0">
              <Clock className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              <span>{currentTimeStr}</span>
            </div>
          </div>

          {/* Row 2: Weather on Right, Prayer Times on Left */}
          <div className="flex items-center justify-between w-full pt-1 border-t border-slate-100 dark:border-[#293B56] text-[11px]">
            {/* Weather */}
            <div className="flex items-center gap-1 min-w-0">
              {weather ? getWeatherIcon(weather.conditionIcon) : <Sun className="w-3 h-3 text-amber-500" />}
              <span className="text-slate-700 dark:text-slate-300 font-medium shrink-0">مشگین‌شهر:</span>
              {weather ? (
                <span className="font-bold text-slate-900 dark:text-[#F1F5FC] tabular-nums truncate">
                  {toPersianDigits(weather.temp)}°C {weather.conditionText.split(' ')[0]}
                </span>
              ) : (
                <span className="text-slate-400">در حال دریافت</span>
              )}
            </div>

            {/* Prayer Times */}
            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300 shrink-0 font-medium">
              <span className="text-[#FF8A00] font-bold">
                {prayerTimes.nextPrayerName}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                تا {prayerTimes.timeRemainingToNext}
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
