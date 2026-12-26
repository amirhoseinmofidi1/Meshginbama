import { WeatherData } from '../types';

export const MESHGIN_COORDS = {
  lat: 38.3986,
  lng: 47.6744,
  name: 'مشگین‌شهر، استان اردبیل'
};

const WEATHER_CODE_MAP: Record<number, { text: string; icon: string }> = {
  0: { text: 'آسمان صاف و آفتابی', icon: 'Sun' },
  1: { text: 'عمدتاً صاف و ملایم', icon: 'SunMedium' },
  2: { text: 'نیمه ابری', icon: 'CloudSun' },
  3: { text: 'ابری و مهتابی', icon: 'Cloud' },
  45: { text: 'مه‌آلود در دامنه‌های سبلان', icon: 'CloudFog' },
  48: { text: 'مه یخ‌زده کوهستانی', icon: 'CloudFog' },
  51: { text: 'باران ملایم و پراکنده', icon: 'CloudDrizzle' },
  53: { text: 'باران معتدل', icon: 'CloudDrizzle' },
  55: { text: 'باران ریز متناوب', icon: 'CloudDrizzle' },
  61: { text: 'بارش باران', icon: 'CloudRain' },
  63: { text: 'بارش مداوم باران', icon: 'CloudRain' },
  65: { text: 'بارش باران شدید', icon: 'CloudRainWind' },
  71: { text: 'بارش ملایم برف', icon: 'CloudSnow' },
  73: { text: 'بارش برف کوهپایه‌ای', icon: 'CloudSnow' },
  75: { text: 'بارش سنگین برف سبلان', icon: 'Snowflake' },
  77: { text: 'دانه‌های ریز برف', icon: 'Snowflake' },
  80: { text: 'رگبار باران کوتاه', icon: 'CloudRain' },
  81: { text: 'رگبار شدید', icon: 'CloudRainWind' },
  82: { text: 'رگبار سنگین و تند', icon: 'CloudLightning' },
  85: { text: 'کولاک و رگبار برف', icon: 'Snowflake' },
  86: { text: 'بارش برف سنگین', icon: 'Snowflake' },
  95: { text: 'رعد و برق کوهستانی', icon: 'CloudLightning' },
  96: { text: 'رعد و برق همراه با تگرگ', icon: 'CloudHail' },
  99: { text: 'رعد و برق شدید و تگرگ', icon: 'CloudHail' }
};

const DAY_NAMES_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];

export async function fetchMeshginWeather(): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${MESHGIN_COORDS.lat}&longitude=${MESHGIN_COORDS.lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTehran`;

  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`Weather API error: ${res.status}`);
    }
    const data = await res.json();

    const currentCode = data.current?.weather_code ?? 0;
    const condition = WEATHER_CODE_MAP[currentCode] || { text: 'هوای کوهستانی سبلان', icon: 'Sun' };

    const dailyCodes = data.daily?.weather_code || [];
    const dailyMax = data.daily?.temperature_2m_max || [];
    const dailyMin = data.daily?.temperature_2m_min || [];
    const dailyTimes = data.daily?.time || [];

    const forecast = dailyTimes.slice(1, 5).map((timeStr: string, idx: number) => {
      const d = new Date(timeStr);
      const code = dailyCodes[idx + 1] ?? 0;
      return {
        day: DAY_NAMES_FA[d.getDay()],
        max: Math.round(dailyMax[idx + 1] ?? 12),
        min: Math.round(dailyMin[idx + 1] ?? 2),
        conditionText: WEATHER_CODE_MAP[code]?.text.split(' ')[0] || 'صاف'
      };
    });

    return {
      temp: Math.round(data.current?.temperature_2m ?? 8),
      humidity: Math.round(data.current?.relative_humidity_2m ?? 55),
      windSpeed: Math.round(data.current?.wind_speed_10m ?? 12),
      conditionText: condition.text,
      conditionIcon: condition.icon,
      maxTemp: Math.round(dailyMax[0] ?? 10),
      minTemp: Math.round(dailyMin[0] ?? 0),
      forecast,
      isLive: true,
      updatedAt: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran' })
    };
  } catch (err) {
    console.warn('Real-time weather fetch fallback:', err);
    // Graceful offline fallback with typical Meshginshahr mountain climate
    return {
      temp: 9,
      humidity: 58,
      windSpeed: 14,
      conditionText: 'آسمان نیمه‌ابری و هوای خنک سبلان',
      conditionIcon: 'CloudSun',
      maxTemp: 13,
      minTemp: 2,
      forecast: [
        { day: 'شنبه', max: 12, min: 3, conditionText: 'صاف' },
        { day: 'یکشنبه', max: 14, min: 4, conditionText: 'نیمه‌ابری' },
        { day: 'دوشنبه', max: 11, min: 1, conditionText: 'ابری' },
        { day: 'سه‌شنبه', max: 10, min: 0, conditionText: 'بارانی' }
      ],
      isLive: false,
      updatedAt: 'اتصال آفلاین'
    };
  }
}
