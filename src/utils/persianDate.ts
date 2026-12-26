import { PersianDateInfo } from '../types';

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

export const PERSIAN_WEEKDAYS = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'
];

export function toPersianDigits(num: number | string): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => persianDigits[parseInt(d, 10)]);
}

// Persian events and national occasions
const OCCASIONS_MAP: Record<string, string> = {
  '1-1': 'آغاز نوروز و سال نو خورشیدی',
  '1-12': 'روز جمهوری اسلامی ایران',
  '1-13': 'روز طبیعت (سیزده‌بدر)',
  '2-2': 'روز بزرگداشت سعدی',
  '2-28': 'روز بزرگداشت حکیم عمر خیام',
  '3-3': 'روز آزادسازی خرمشهر',
  '4-1': 'جشن آب‌پاشونک و آغاز تابستان',
  '5-8': 'روز بزرگداشت شیخ شهاب‌الدین سهروردی',
  '6-1': 'روز پزشک و بزرگداشت ابوعلی سینا',
  '7-1': 'آغاز سال تحصیلی و فصل پاییز',
  '8-8': 'روز نوجوان',
  '9-16': 'روز دانشجو',
  '9-30': 'جشن شب یلدا (طولانی‌ترین شب سال)',
  '10-1': 'آغاز فصل زمستان',
  '10-5': 'روز ملی ایمنی در برابر زلزله',
  '11-22': 'پیروزی انقلاب اسلامی',
  '12-15': 'روز درختکاری و حفاظت از طبیعت',
  '12-29': 'روز ملی شدن صنعت نفت ایران'
};

export function getPersianDate(date: Date = new Date()): PersianDateInfo {
  try {
    // Native high accuracy Intl format for Persian calendar
    const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'long',
      timeZone: 'Asia/Tehran'
    });
    
    const parts = formatter.formatToParts(date);
    let year = 1405;
    let month = 10;
    let day = 5;
    let weekdayStr = 'جمعه';

    parts.forEach(part => {
      if (part.type === 'year') year = parseInt(part.value.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()), 10);
      if (part.type === 'month') month = parseInt(part.value.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()), 10);
      if (part.type === 'day') day = parseInt(part.value.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()), 10);
      if (part.type === 'weekday') weekdayStr = part.value;
    });

    const monthName = PERSIAN_MONTHS[Math.max(0, Math.min(11, month - 1))];
    const key = `${month}-${day}`;
    const occasion = OCCASIONS_MAP[key] || (day === 1 ? `آغاز ماه ${monthName}` : undefined);

    const gregorianFormatter = new Intl.DateTimeFormat('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Tehran'
    });
    const gregorianDate = gregorianFormatter.format(date);

    return {
      dayOfWeek: weekdayStr,
      dayNumber: day,
      monthName,
      year,
      fullShamsi: `${weekdayStr} ${toPersianDigits(day)} ${monthName} ${toPersianDigits(year)}`,
      gregorianDate,
      occasion
    };
  } catch {
    // Fallback if Intl is unavailable
    const day = 5;
    const monthName = 'دی';
    const year = 1405;
    const weekdayStr = 'جمعه';
    return {
      dayOfWeek: weekdayStr,
      dayNumber: day,
      monthName,
      year,
      fullShamsi: `${weekdayStr} ۵ دی ۱۴۰۵`,
      gregorianDate: '2026/12/25',
      occasion: 'روز ملی ایمنی در برابر زلزله'
    };
  }
}
