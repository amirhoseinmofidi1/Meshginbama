import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, Eye, Layers, Compass } from 'lucide-react';
import { Business, Attraction } from '../types';
import { useTheme } from '../context/ThemeContext';

interface MeshginMapProps {
  businesses: Business[];
  attractions: Attraction[];
  focusedLocation: { lat: number; lng: number } | null;
  onSelectBusiness: (business: Business) => void;
}

export const MeshginMap: React.FC<MeshginMapProps> = ({
  businesses,
  attractions,
  focusedLocation,
  onSelectBusiness
}) => {
  const { theme } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeFilter, setActiveFilter] = useState<'all' | 'attractions' | 'businesses'>('all');

  // Custom marker icons using Leaflet DivIcon
  const createCustomIcon = (type: 'business' | 'attraction', label: string) => {
    const isAttraction = type === 'attraction';

    return L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="transform: translate(-50%, -100%);">
          <div style="background-color: ${isAttraction ? '#FF8A00' : '#0A1F44'}; color: white; padding: 4px 8px; border-radius: 10px; font-size: 11px; font-weight: bold; white-space: nowrap; box-shadow: 0 4px 12px rgba(0,0,0,0.25); border: 2px solid white; display: flex; align-items: center; gap: 4px;">
            <span>${label}</span>
          </div>
          <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid ${isAttraction ? '#FF8A00' : '#0A1F44'}; margin: 0 auto;"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [38.3986, 47.6744], // Meshginshahr Center
        zoom: 13,
        zoomControl: true,
        scrollWheelZoom: false,
      });

      const tileUrl = theme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const tileLayer = L.tileLayer(tileUrl, {
        attribution: theme === 'dark' ? '&copy; CARTO' : '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      tileLayerRef.current = tileLayer;

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update tile layer when theme changes
  useEffect(() => {
    const tileLayer = tileLayerRef.current;
    if (tileLayer) {
      const tileUrl = theme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      tileLayer.setUrl(tileUrl);
    }
  }, [theme]);

  // Update Markers when filter, businesses, or attractions change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // Add Attractions Markers
    if (activeFilter === 'all' || activeFilter === 'attractions') {
      attractions.forEach((attr) => {
        const marker = L.marker([attr.lat, attr.lng], {
          icon: createCustomIcon('attraction', attr.name.split(' ')[0] + ' ' + (attr.name.split(' ')[1] || ''))
        });

        const popupContent = `
          <div style="text-align: right; direction: rtl; min-width: 200px; font-family: inherit;">
            <img src="${attr.image}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
            <h4 style="margin: 0 0 4px; font-weight: bold; font-size: 12px; color: #0A1F44;">${attr.name}</h4>
            <p style="margin: 0 0 6px; font-size: 10px; color: #5E6C84; line-height: 1.4;">${attr.address}</p>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${attr.lat},${attr.lng}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; background: #FF8A00; color: white; padding: 5px 8px; border-radius: 6px; text-decoration: none; font-size: 11px; font-weight: bold;">
              مسیریابی در نقشه &larr;
            </a>
          </div>
        `;

        marker.bindPopup(popupContent);
        markersGroup.addLayer(marker);
      });
    }

    // Add Businesses Markers
    if (activeFilter === 'all' || activeFilter === 'businesses') {
      businesses.forEach((biz) => {
        const marker = L.marker([biz.lat, biz.lng], {
          icon: createCustomIcon('business', biz.name.length > 16 ? biz.name.substring(0, 14) + '...' : biz.name)
        });

        const popupContent = `
          <div style="text-align: right; direction: rtl; min-width: 190px; font-family: inherit;">
            <h4 style="margin: 0 0 4px; font-weight: bold; font-size: 12px; color: #0A1F44;">${biz.name}</h4>
            <p style="margin: 0 0 2px; font-size: 10px; color: #FF8A00; font-weight: bold;">${biz.categoryName}</p>
            <p style="margin: 0 0 6px; font-size: 10px; color: #5E6C84;">${biz.address}</p>
            <div style="display: flex; gap: 4px;">
              <a href="tel:${biz.phone}" style="flex: 1; text-align: center; background: #0A1F44; color: white; padding: 5px 4px; border-radius: 6px; text-decoration: none; font-size: 10px; font-weight: bold;">
                تماس
              </a>
              <a href="https://www.google.com/maps/dir/?api=1&destination=${biz.lat},${biz.lng}" target="_blank" rel="noopener noreferrer" style="flex: 1; text-align: center; background: #FF8A00; color: white; padding: 5px 4px; border-radius: 6px; text-decoration: none; font-size: 10px; font-weight: bold;">
                مسیریابی
              </a>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
        markersGroup.addLayer(marker);
      });
    }
  }, [activeFilter, businesses, attractions]);

  // Smooth Pan when a business or attraction is selected
  useEffect(() => {
    if (focusedLocation && mapInstanceRef.current) {
      mapInstanceRef.current.setView([focusedLocation.lat, focusedLocation.lng], 16, {
        animate: true,
        duration: 1.2
      });
    }
  }, [focusedLocation]);

  return (
    <section id="map" className="py-10 sm:py-14 bg-white dark:bg-[#0B1220] border-t border-[#E5EAF2] dark:border-[#293B56] w-full max-w-full transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-[#E5EAF2] dark:border-[#293B56] gap-3 transition-colors">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>نقشه زنده و تعاملی شهرستان مشگین‌شهر</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#10264B] dark:text-[#F1F5FC] tracking-tight transition-colors">
              کاوش مکانی مراکز تفریحی و تجاری شهر
            </h2>
          </div>

          {/* Interactive Responsive Map Filter Selector */}
          <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 p-1 bg-[#EDF1F7] dark:bg-[#172640] rounded-xl border border-[#E5EAF2] dark:border-[#293B56] text-[11px] sm:text-xs font-medium">
            <button
              onClick={() => setActiveFilter('all')}
              className={`py-1.5 px-2 sm:px-3 rounded-lg text-center transition-colors truncate cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-white dark:bg-[#294568] text-[#10264B] dark:text-white shadow-2xs font-bold'
                  : 'text-[#718096] dark:text-[#A8B5C9] hover:text-[#17243A] dark:hover:text-white'
              }`}
            >
              همه نشانگرها
            </button>
            <button
              onClick={() => setActiveFilter('attractions')}
              className={`py-1.5 px-2 sm:px-3 rounded-lg text-center transition-colors truncate cursor-pointer ${
                activeFilter === 'attractions'
                  ? 'bg-[#FF8A00] text-white shadow-2xs font-bold'
                  : 'text-[#718096] dark:text-[#A8B5C9] hover:text-[#17243A] dark:hover:text-white'
              }`}
            >
              گردشگری
            </button>
            <button
              onClick={() => setActiveFilter('businesses')}
              className={`py-1.5 px-2 sm:px-3 rounded-lg text-center transition-colors truncate cursor-pointer ${
                activeFilter === 'businesses'
                  ? 'bg-[#10264B] dark:bg-[#294568] text-white shadow-2xs font-bold'
                  : 'text-[#718096] dark:text-[#A8B5C9] hover:text-[#17243A] dark:hover:text-white'
              }`}
            >
              کسب‌وکارها
            </button>
          </div>
        </div>

        {/* Map Viewport Container */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-[#E5EAF2] dark:border-[#293B56] h-[320px] sm:h-[450px] w-full bg-slate-100 dark:bg-[#172640]">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {/* Map Overlay Quick Legend */}
          <div className="absolute bottom-3 right-3 z-10 bg-white/95 dark:bg-[#172640]/95 backdrop-blur-md p-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#293B56] shadow-md text-[10px] sm:text-xs space-y-1 hidden sm:block">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF8A00] inline-block" />
              <span className="font-medium text-[#17243A] dark:text-slate-200">مکان‌های توریستی و آبگرم</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10264B] dark:bg-[#294568] inline-block" />
              <span className="font-medium text-[#17243A] dark:text-slate-200">مشاغل و خدمات شهری</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
