import { PrayerTimes } from '../types';
import { toPersianDigits } from './persianDate';

// Meshginshahr Geolocation Constants
const MESHGIN_LAT = 38.3986;
const MESHGIN_LNG = 47.6744;
const TIMEZONE_OFFSET = 3.5; // Asia/Tehran UTC+3:30

function d2r(d: number) {
  return (d * Math.PI) / 180.0;
}

function r2d(r: number) {
  return (r * 180.0) / Math.PI;
}

function formatHoursMinutes(hoursDecimal: number): string {
  let normalized = (hoursDecimal + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.floor((normalized - h) * 60);
  const padH = h.toString().padStart(2, '0');
  const padM = m.toString().padStart(2, '0');
  return `${toPersianDigits(padH)}:${toPersianDigits(padM)}`;
}

function getMinutesFromTimeStr(timeStr: string): number {
  // Convert Persian digits back to English
  const enStr = timeStr.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
  const [h, m] = enStr.split(':').map(Number);
  return h * 60 + m;
}

export function calculateMeshginPrayerTimes(date: Date = new Date()): PrayerTimes {
  // Day of year
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

  // Solar declination approx & equation of time
  const b = (2 * Math.PI * (dayOfYear - 81)) / 365;
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // minutes
  const declination = 23.45 * Math.sin(d2r((360 / 365) * (dayOfYear - 81))); // degrees

  // Solar noon in hours decimal (Tehran time)
  // Local Solar Noon = 12 + (Timezone * 15 - Longitude) / 15 - EqTime / 60
  const solarNoon = 12 + (TIMEZONE_OFFSET * 15 - MESHGIN_LNG) / 15 - equationOfTime / 60;

  // Hour angles
  const latR = d2r(MESHGIN_LAT);
  const decR = d2r(declination);

  // Sunrise/Sunset angle (-0.833 standard refraction/diameter + elevation adjustment)
  const sunAngle = -0.833 - 0.0347 * Math.sqrt(1400); // 1400m elevation
  const cosSunrise = (Math.sin(d2r(sunAngle)) - Math.sin(latR) * Math.sin(decR)) / (Math.cos(latR) * Math.cos(decR));
  const clampedCosSunrise = Math.max(-1, Math.min(1, cosSunrise));
  const sunriseHourAngle = r2d(Math.acos(clampedCosSunrise)) / 15;

  const sunrise = solarNoon - sunriseHourAngle;
  const sunset = solarNoon + sunriseHourAngle;

  // Fajr: University of Tehran uses -17.7 degrees
  const fajrAngle = -17.7;
  const cosFajr = (Math.sin(d2r(fajrAngle)) - Math.sin(latR) * Math.sin(decR)) / (Math.cos(latR) * Math.cos(decR));
  const clampedCosFajr = Math.max(-1, Math.min(1, cosFajr));
  const fajrHourAngle = r2d(Math.acos(clampedCosFajr)) / 15;
  const fajr = solarNoon - fajrHourAngle;

  // Maghrib: University of Tehran uses -4.5 degrees depression after sunset
  const maghribAngle = -4.5;
  const cosMaghrib = (Math.sin(d2r(maghribAngle)) - Math.sin(latR) * Math.sin(decR)) / (Math.cos(latR) * Math.cos(decR));
  const clampedCosMaghrib = Math.max(-1, Math.min(1, cosMaghrib));
  const maghribHourAngle = r2d(Math.acos(clampedCosMaghrib)) / 15;
  const maghrib = solarNoon + maghribHourAngle;

  // Midnight (Shia / Tehran method: midway between Maghrib and Fajr of next day)
  const nextFajr = fajr + 24;
  const midnight = (maghrib + nextFajr) / 2;

  const fajrStr = formatHoursMinutes(fajr);
  const sunriseStr = formatHoursMinutes(sunrise);
  const dhuhrStr = formatHoursMinutes(solarNoon);
  const sunsetStr = formatHoursMinutes(sunset);
  const maghribStr = formatHoursMinutes(maghrib);
  const midnightStr = formatHoursMinutes(midnight);

  // Determine current next upcoming prayer
  const now = new Date();
  // Get current minutes in Tehran timezone
  const tehranDateStr = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Tehran', hour12: false });
  const [currentH, currentM] = tehranDateStr.split(':').map(Number);
  const nowMinutes = currentH * 60 + currentM;

  const prayers = [
    { name: 'اذان صبح', mins: getMinutesFromTimeStr(fajrStr) },
    { name: 'طلوع آفتاب', mins: getMinutesFromTimeStr(sunriseStr) },
    { name: 'اذان ظهر', mins: getMinutesFromTimeStr(dhuhrStr) },
    { name: 'غروب آفتاب', mins: getMinutesFromTimeStr(sunsetStr) },
    { name: 'اذان مغرب', mins: getMinutesFromTimeStr(maghribStr) },
    { name: 'نیمه‌شب شرعی', mins: getMinutesFromTimeStr(midnightStr) },
  ];

  let nextPrayer = prayers[0];
  let timeRemaining = '';

  for (const p of prayers) {
    if (p.mins > nowMinutes) {
      nextPrayer = p;
      const diffMins = p.mins - nowMinutes;
      const hRem = Math.floor(diffMins / 60);
      const mRem = diffMins % 60;
      timeRemaining = hRem > 0 
        ? `${toPersianDigits(hRem)} ساعت و ${toPersianDigits(mRem)} دقیقه`
        : `${toPersianDigits(mRem)} دقیقه`;
      break;
    }
  }

  // If after midnight, next is tomorrow's Fajr
  if (!timeRemaining) {
    nextPrayer = prayers[0];
    const diffMins = (24 * 60 - nowMinutes) + prayers[0].mins;
    const hRem = Math.floor(diffMins / 60);
    const mRem = diffMins % 60;
    timeRemaining = `${toPersianDigits(hRem)} ساعت و ${toPersianDigits(mRem)} دقیقه`;
  }

  return {
    fajr: fajrStr,
    sunrise: sunriseStr,
    dhuhr: dhuhrStr,
    sunset: sunsetStr,
    maghrib: maghribStr,
    midnight: midnightStr,
    nextPrayerName: nextPrayer.name,
    timeRemainingToNext: timeRemaining
  };
}
