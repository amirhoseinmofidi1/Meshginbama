import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { X, MapPin, Check, Navigation, Search } from 'lucide-react';
import { toPersianDigits } from '../../utils/persianDate';

interface LocationPickerModalProps {
  isOpen: boolean;
  initialLat: number;
  initialLng: number;
  title: string;
  onConfirm: (lat: number, lng: number) => void;
  onClose: () => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  initialLat,
  initialLng,
  title,
  onConfirm,
  onClose,
}) => {
  const [lat, setLat] = useState(initialLat || 38.3986);
  const [lng, setLng] = useState(initialLng || 47.6744);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLat(initialLat || 38.3986);
      setLng(initialLng || 47.6744);
    }
  }, [isOpen, initialLat, initialLng]);

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    // Small delay to ensure modal container has rendered
    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [lat, lng],
          zoom: 15,
          zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap',
        }).addTo(map);

        const customIcon = L.divIcon({
          className: 'custom-admin-pin',
          html: `
            <div style="background-color: #FF8A00; color: white; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(255,138,0,0.5); border: 2px solid white;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
          `,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        });

        const marker = L.marker([lat, lng], {
          draggable: true,
          icon: customIcon,
        }).addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          setLat(Number(pos.lat.toFixed(6)));
          setLng(Number(pos.lng.toFixed(6)));
        });

        map.on('click', (e) => {
          marker.setLatLng(e.latlng);
          setLat(Number(e.latlng.lat.toFixed(6)));
          setLng(Number(e.latlng.lng.toFixed(6)));
        });

        markerRef.current = marker;
        mapInstanceRef.current = map;
      } else {
        mapInstanceRef.current.invalidateSize();
        mapInstanceRef.current.setView([lat, lng], 15);
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [isOpen]);

  // Clean up on unmount or close
  useEffect(() => {
    if (!isOpen && mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectPreset = (pLat: number, pLng: number) => {
    setLat(pLat);
    setLng(pLng);
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.setView([pLat, pLng], 16);
      markerRef.current.setLatLng([pLat, pLng]);
    }
  };

  const handleSave = () => {
    onConfirm(lat, lng);
    onClose();
  };

  const presets = [
    { name: 'میدان امام (مرکز شهر)', lat: 38.3986, lng: 47.6744 },
    { name: 'پل معلق و خیاوچای', lat: 38.3812, lng: 47.6534 },
    { name: 'خیابان باهنر و بقعه شیخ حیدر', lat: 38.3995, lng: 47.6820 },
    { name: 'مجتمع آبگرم قینرجه', lat: 38.3325, lng: 47.6180 },
    { name: 'روستای موئیل و اکوکمپ دورنا', lat: 38.3245, lng: 47.6015 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-3xl bg-white dark:bg-[#172640] rounded-3xl border border-[#E5EAF2] dark:border-[#293B56] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5EAF2] dark:border-[#293B56] flex items-center justify-between bg-[#F5F7FC] dark:bg-[#111D32]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF8A00] text-white flex items-center justify-center shadow-xs">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-[#10264B] dark:text-white">
                ثبت موقعیت دقیق روی نقشه: {title}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                مارکر نارنجی را روی نقشه حرکت دهید یا روی نقطه مورد نظر کلیک فرمایید
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Presets Bar */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#20334F] border-b border-[#E5EAF2] dark:border-[#293B56] flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-[11px] font-bold text-slate-500 shrink-0">نقاط پرکاربرد:</span>
          {presets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectPreset(preset.lat, preset.lng)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#172640] border border-[#E5EAF2] dark:border-[#293B56] text-slate-700 dark:text-slate-300 hover:border-[#FF8A00] shrink-0 font-medium transition-colors cursor-pointer"
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Map Container */}
        <div className="relative flex-1 min-h-[380px] w-full bg-slate-100">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-10" />
        </div>

        {/* Footer with Coordinates and Confirm */}
        <div className="p-4 bg-[#F5F7FC] dark:bg-[#111D32] border-t border-[#E5EAF2] dark:border-[#293B56] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs font-mono direction-ltr">
            <span className="bg-white dark:bg-[#20334F] px-3 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56] text-slate-800 dark:text-slate-200">
              عرض (Lat): <strong>{lat}</strong>
            </span>
            <span className="bg-white dark:bg-[#20334F] px-3 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56] text-slate-800 dark:text-slate-200">
              طول (Lng): <strong>{lng}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-6 py-2 rounded-xl text-xs font-bold text-white bg-[#FF8A00] hover:bg-[#e67a00] shadow-md shadow-[#FF8A00]/25 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>تأیید موقعیت مکانی</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
