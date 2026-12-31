import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import {
  Compass,
  Crosshair,
  Loader2,
  AlertCircle,
  X,
  Phone,
  Navigation,
  Radio,
  LocateFixed,
  LocateOff,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Business, Attraction } from '../types';
import { useTheme } from '../context/ThemeContext';

interface MeshginMapProps {
  businesses: Business[];
  attractions: Attraction[];
  focusedLocation: { lat: number; lng: number } | null;
  onSelectBusiness: (business: Business) => void;
}

// Haversine distance formula in kilometers
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters.toLocaleString('fa-IR')} متر`;
  }
  return `${distanceKm.toFixed(1).replace('.', '٫')} کیلومتر`;
}

export const MeshginMap: React.FC<MeshginMapProps> = ({
  businesses,
  attractions,
  focusedLocation,
  onSelectBusiness,
}) => {
  const { theme } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());

  // User GPS Tracking Refs
  const userMarkerRef = useRef<L.Marker | null>(null);
  const userCircleRef = useRef<L.Circle | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // States
  const [activeFilter, setActiveFilter] = useState<'all' | 'attractions' | 'businesses'>('all');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [showNearbyPanel, setShowNearbyPanel] = useState<boolean>(true);

  // Custom marker icon for businesses and attractions
  const createCustomIcon = (type: 'business' | 'attraction', label: string) => {
    const isAttraction = type === 'attraction';
    const bgColor = isAttraction ? '#FF8A00' : '#10264B';

    return L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="transform: translate(-50%, -100%); cursor: pointer;">
          <div style="background-color: ${bgColor}; color: white; padding: 4px 8px; border-radius: 10px; font-size: 11px; font-weight: bold; white-space: nowrap; box-shadow: 0 4px 14px rgba(0,0,0,0.3); border: 2px solid white; display: flex; align-items: center; gap: 4px;">
            <span>${label}</span>
          </div>
          <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid ${bgColor}; margin: 0 auto;"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
  };

  // Distinct pulsing blue beacon icon for the user's live position
  const createUserLocationIcon = () => {
    return L.divIcon({
      className: 'custom-user-gps-marker',
      html: `
        <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; transform: translate(-50%, -50%);">
          <div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background: rgba(37, 99, 235, 0.4); animation: gps-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: absolute; width: 22px; height: 22px; border-radius: 50%; background: rgba(59, 130, 246, 0.55);"></div>
          <div style="position: relative; width: 14px; height: 14px; border-radius: 50%; background: #2563EB; border: 2.5px solid #FFFFFF; box-shadow: 0 2px 10px rgba(0,0,0,0.4);"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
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

      // Standard OpenStreetMap with high density of Persian road labels
      // Dark mode filter is handled purely via CSS in .dark .leaflet-tile-pane
      const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const tileLayer = L.tileLayer(tileUrl, {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      tileLayerRef.current = tileLayer;

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      // Clear GPS watch on unmount
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers when filter, businesses, attractions, or userLocation change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();
    markerMapRef.current.clear();

    // 1. Add Attractions Markers
    if (activeFilter === 'all' || activeFilter === 'attractions') {
      attractions.forEach((attr) => {
        const marker = L.marker([attr.lat, attr.lng], {
          icon: createCustomIcon('attraction', attr.name.split(' ')[0] + ' ' + (attr.name.split(' ')[1] || '')),
        });

        const distanceText = userLocation
          ? `<div style="display: inline-flex; align-items: center; gap: 4px; background: #FFF7ED; color: #EA580C; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 6px; margin-bottom: 6px; border: 1px solid #FFEDD5;">
               📍 فاصله از شما: ${formatDistance(calculateDistanceKm(userLocation.lat, userLocation.lng, attr.lat, attr.lng))}
             </div>`
          : '';

        const popupContent = `
          <div style="text-align: right; direction: rtl; min-width: 210px; font-family: inherit;">
            <img src="${attr.image}" style="width: 100%; height: 105px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
            <h4 style="margin: 0 0 4px; font-weight: bold; font-size: 13px; color: #10264B;">${attr.name}</h4>
            ${distanceText}
            <p style="margin: 0 0 6px; font-size: 11px; color: #5E6C84; line-height: 1.4;">${attr.address}</p>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${attr.lat},${attr.lng}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; background: #FF8A00; color: white; padding: 6px 8px; border-radius: 6px; text-decoration: none; font-size: 11px; font-weight: bold;">
              مسیریابی هوشمند &larr;
            </a>
          </div>
        `;

        marker.bindPopup(popupContent);
        markersGroup.addLayer(marker);
        markerMapRef.current.set(`attr-${attr.id}`, marker);
      });
    }

    // 2. Add Businesses Markers
    if (activeFilter === 'all' || activeFilter === 'businesses') {
      businesses.forEach((biz) => {
        const marker = L.marker([biz.lat, biz.lng], {
          icon: createCustomIcon('business', biz.name.length > 16 ? biz.name.substring(0, 14) + '...' : biz.name),
        });

        const distanceText = userLocation
          ? `<div style="display: inline-flex; align-items: center; gap: 4px; background: #EFF6FF; color: #1D4ED8; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 6px; margin-bottom: 6px; border: 1px solid #DBEAFE;">
               📍 فاصله از شما: ${formatDistance(calculateDistanceKm(userLocation.lat, userLocation.lng, biz.lat, biz.lng))}
             </div>`
          : '';

        const popupContent = `
          <div style="text-align: right; direction: rtl; min-width: 200px; font-family: inherit;">
            <h4 style="margin: 0 0 4px; font-weight: bold; font-size: 13px; color: #10264B;">${biz.name}</h4>
            <p style="margin: 0 0 4px; font-size: 11px; color: #FF8A00; font-weight: bold;">${biz.categoryName}</p>
            ${distanceText}
            <p style="margin: 0 0 6px; font-size: 11px; color: #5E6C84;">${biz.address}</p>
            <div style="display: flex; gap: 5px;">
              <a href="tel:${biz.phone}" style="flex: 1; text-align: center; background: #10264B; color: white; padding: 6px 4px; border-radius: 6px; text-decoration: none; font-size: 11px; font-weight: bold;">
                تماس
              </a>
              <a href="https://www.google.com/maps/dir/?api=1&destination=${biz.lat},${biz.lng}" target="_blank" rel="noopener noreferrer" style="flex: 1; text-align: center; background: #FF8A00; color: white; padding: 6px 4px; border-radius: 6px; text-decoration: none; font-size: 11px; font-weight: bold;">
                مسیریابی
              </a>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
        markersGroup.addLayer(marker);
        markerMapRef.current.set(`biz-${biz.id}`, marker);
      });
    }
  }, [activeFilter, businesses, attractions, userLocation]);

  // Update or render user marker when userLocation changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }
      if (userCircleRef.current) {
        map.removeLayer(userCircleRef.current);
        userCircleRef.current = null;
      }
      return;
    }

    const { lat, lng, accuracy } = userLocation;

    // Accuracy Circle
    if (!userCircleRef.current) {
      const circle = L.circle([lat, lng], {
        radius: Math.max(accuracy || 25, 20),
        color: '#2563EB',
        fillColor: '#3B82F6',
        fillOpacity: 0.12,
        weight: 1.5,
        dashArray: '4, 4',
      }).addTo(map);
      userCircleRef.current = circle;
    } else {
      userCircleRef.current.setLatLng([lat, lng]);
      userCircleRef.current.setRadius(Math.max(accuracy || 25, 20));
    }

    // User Marker
    if (!userMarkerRef.current) {
      const marker = L.marker([lat, lng], {
        icon: createUserLocationIcon(),
        zIndexOffset: 1000,
      }).addTo(map);

      marker.bindPopup(`
        <div style="text-align: right; direction: rtl; font-family: inherit; padding: 2px;">
          <h4 style="margin: 0 0 4px; font-weight: bold; font-size: 12px; color: #1D4ED8;">موقعیت کنونی شما</h4>
          <p style="margin: 0; font-size: 10px; color: #4B5563;">دقت موقعیت‌یابی: ±${Math.round(accuracy || 15)} متر</p>
          <p style="margin: 2px 0 0; font-size: 10px; color: #16A34A; font-weight: bold;">● ردیابی زنده GPS فعال است</p>
        </div>
      `);

      userMarkerRef.current = marker;
    } else {
      userMarkerRef.current.setLatLng([lat, lng]);
    }
  }, [userLocation]);

  // Handle GPS Location Request
  const handleRequestLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoError('مرورگر شما از قابلیت موقعیت‌یابی جغرافیایی (GPS) پشتیبانی نمی‌کند.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const newCoords = { lat: latitude, lng: longitude, accuracy };
        setUserLocation(newCoords);
        setIsTracking(true);
        setGeoLoading(false);

        // Smoothly center map on user's location
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 15, { duration: 1.5 });
        }

        // Start continuous watchPosition tracking
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }

        const watchId = navigator.geolocation.watchPosition(
          (updatedPos) => {
            const { latitude: upLat, longitude: upLng, accuracy: upAcc } = updatedPos.coords;
            setUserLocation({ lat: upLat, lng: upLng, accuracy: upAcc });
          },
          (err) => {
            console.warn('[GPS Watch Warning]', err);
          },
          {
            enableHighAccuracy: true,
            maximumAge: 5000,
            timeout: 15000,
          }
        );

        watchIdRef.current = watchId;
      },
      (error) => {
        setGeoLoading(false);
        setIsTracking(false);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGeoError('مجوز دسترسی به موقعیت مکانی داده نشد. لطفاً در تنظیمات مرورگر اجازه دسترسی به موقعیت (Location) را فعال کنید.');
            break;
          case error.POSITION_UNAVAILABLE:
            setGeoError('اطلاعات موقعیت مکانی دستگاه در دسترس نیست. لطفاً بررسی کنید GPS دستگاه روشن باشد.');
            break;
          case error.TIMEOUT:
            setGeoError('زمان درخواست دریافت موقعیت مکانی به پایان رسید. لطفاً مجدداً تلاش کنید.');
            break;
          default:
            setGeoError(`خطا در دریافت موقعیت مکانی: ${error.message}`);
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  // Stop GPS Tracking
  const handleStopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setUserLocation(null);
    setGeoError(null);

    // Reset map view to Meshginshahr center
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([38.3986, 47.6744], 13, { duration: 1.2 });
    }
  };

  // Focus on user location if tracking is already active
  const handleFocusUserLocation = () => {
    if (userLocation && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([userLocation.lat, userLocation.lng], 16, { duration: 1.2 });
      if (userMarkerRef.current) {
        userMarkerRef.current.openPopup();
      }
    }
  };

  // Smooth Pan when external focusedLocation changes
  useEffect(() => {
    if (focusedLocation && mapInstanceRef.current) {
      mapInstanceRef.current.setView([focusedLocation.lat, focusedLocation.lng], 16, {
        animate: true,
        duration: 1.2,
      });
    }
  }, [focusedLocation]);

  // Calculate nearby places sorted by distance from user
  const nearbyPlaces = useMemo(() => {
    if (!userLocation) return [];

    const allItems = [
      ...businesses.map((biz) => ({
        id: `biz-${biz.id}`,
        name: biz.name,
        categoryName: biz.categoryName,
        address: biz.address,
        phone: biz.phone,
        lat: biz.lat,
        lng: biz.lng,
        type: 'business' as const,
        rawBusiness: biz,
        distanceKm: calculateDistanceKm(userLocation.lat, userLocation.lng, biz.lat, biz.lng),
      })),
      ...attractions.map((attr) => ({
        id: `attr-${attr.id}`,
        name: attr.name,
        categoryName: `گردشگری (${attr.category})`,
        address: attr.address,
        phone: undefined,
        lat: attr.lat,
        lng: attr.lng,
        type: 'attraction' as const,
        rawBusiness: undefined,
        distanceKm: calculateDistanceKm(userLocation.lat, userLocation.lng, attr.lat, attr.lng),
      })),
    ];

    return allItems.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [userLocation, businesses, attractions]);

  const handleSelectNearbyPlace = (place: { id: string; lat: number; lng: number; rawBusiness?: Business }) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([place.lat, place.lng], 16, { duration: 1 });
      const marker = markerMapRef.current.get(place.id);
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 800);
      }
    }
    if (place.rawBusiness) {
      onSelectBusiness(place.rawBusiness);
    }
  };

  return (
    <section id="map" className="py-10 sm:py-14 bg-white dark:bg-[#0B1220] border-t border-[#E5EAF2] dark:border-[#293B56] w-full max-w-full transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-6 pb-4 border-b border-[#E5EAF2] dark:border-[#293B56] gap-4 transition-colors">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#FF8A00] dark:text-[#FFAA35] mb-1">
              <Compass className="w-4 h-4" />
              <span>نقشه زنده و هوشمند مشگین‌شهر با مکان‌یابی GPS</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#10264B] dark:text-[#F1F5FC] tracking-tight transition-colors">
              کاوش مکانی و کشف خدمات و جاذبه‌های اطراف
            </h2>
          </div>

          {/* Action Buttons: GPS Location & Filter Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* GPS My Location Button */}
            {!isTracking ? (
              <button
                onClick={handleRequestLocation}
                disabled={geoLoading}
                className="inline-flex items-center gap-2 py-2 px-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/20 cursor-pointer active:scale-95"
                title="مکان‌یابی GPS و نمایش مکان‌های اطراف"
              >
                {geoLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>در حال اتصال به GPS...</span>
                  </>
                ) : (
                  <>
                    <Crosshair className="w-4 h-4" />
                    <span>موقعیت من</span>
                  </>
                )}
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 p-1 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl">
                <button
                  onClick={handleFocusUserLocation}
                  className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                  title="تمرکز نقشه بر موقعیت فعلی من"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>موقعیت من</span>
                </button>
                <button
                  onClick={handleStopTracking}
                  className="inline-flex items-center gap-1 py-1.5 px-2.5 bg-slate-200 hover:bg-rose-100 text-slate-700 hover:text-rose-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-950 dark:hover:text-rose-300 rounded-lg text-xs font-medium transition cursor-pointer"
                  title="توقف ردیابی زنده GPS"
                >
                  <LocateOff className="w-3.5 h-3.5" />
                  <span>توقف</span>
                </button>
              </div>
            )}

            {/* Interactive Responsive Map Filter Selector */}
            <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 bg-[#EDF1F7] dark:bg-[#172640] rounded-xl border border-[#E5EAF2] dark:border-[#293B56] text-[11px] sm:text-xs font-medium">
              <button
                onClick={() => setActiveFilter('all')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors truncate cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-white dark:bg-[#294568] text-[#10264B] dark:text-white shadow-2xs font-bold'
                    : 'text-[#718096] dark:text-[#A8B5C9] hover:text-[#17243A] dark:hover:text-white'
                }`}
              >
                همه ({businesses.length + attractions.length})
              </button>
              <button
                onClick={() => setActiveFilter('attractions')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors truncate cursor-pointer ${
                  activeFilter === 'attractions'
                    ? 'bg-[#FF8A00] text-white shadow-2xs font-bold'
                    : 'text-[#718096] dark:text-[#A8B5C9] hover:text-[#17243A] dark:hover:text-white'
                }`}
              >
                گردشگری ({attractions.length})
              </button>
              <button
                onClick={() => setActiveFilter('businesses')}
                className={`py-1.5 px-2.5 sm:px-3 rounded-lg text-center transition-colors truncate cursor-pointer ${
                  activeFilter === 'businesses'
                    ? 'bg-[#10264B] dark:bg-[#294568] text-white shadow-2xs font-bold'
                    : 'text-[#718096] dark:text-[#A8B5C9] hover:text-[#17243A] dark:hover:text-white'
                }`}
              >
                کسب‌وکارها ({businesses.length})
              </button>
            </div>

          </div>
        </div>

        {/* GPS Error Alert Banner */}
        {geoError && (
          <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-2xl flex items-center justify-between text-amber-800 dark:text-amber-200 text-xs shadow-xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{geoError}</span>
            </div>
            <button
              onClick={() => setGeoError(null)}
              className="p-1 hover:bg-amber-200/50 dark:hover:bg-amber-900/50 rounded-lg text-amber-700 dark:text-amber-300 transition"
              title="بستن پیام"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Map Viewport Container */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-[#E5EAF2] dark:border-[#293B56] h-[350px] sm:h-[480px] w-full bg-slate-100 dark:bg-[#172640]">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {/* Map Overlay Quick Legend & Tracking Status */}
          <div className="absolute bottom-3 right-3 z-10 bg-white/95 dark:bg-[#172640]/95 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-[#E5EAF2] dark:border-[#293B56] shadow-md text-[10px] sm:text-xs space-y-1.5 hidden sm:block">
            {isTracking && (
              <div className="flex items-center gap-1.5 pb-1 border-b border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 font-bold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                </span>
                <span>موقعیت مکانی شما روی نقشه</span>
              </div>
            )}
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

        {/* Nearby Places Section (Visible when GPS Location is active) */}
        {userLocation && nearbyPlaces.length > 0 && (
          <div className="mt-5 p-4 sm:p-5 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50/70 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-slate-900/40 rounded-2xl sm:rounded-3xl border border-blue-100 dark:border-blue-900/50 shadow-sm transition-all duration-300">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-600 text-white rounded-lg shadow-xs">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#10264B] dark:text-[#F1F5FC]">
                    مکان‌ها و خدمات نزدیک به شما
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    مرتب‌شده بر اساس نزدیک‌ترین فاصله به موقعیت فعلی‌تان در مشگین‌شهر
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowNearbyPanel(!showNearbyPanel)}
                className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
              >
                <span>{showNearbyPanel ? 'کوچک‌نمایی' : 'نمایش'}</span>
                {showNearbyPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {showNearbyPanel && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-in fade-in duration-300">
                {nearbyPlaces.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-white dark:bg-[#172640] rounded-xl border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-blue-500 shadow-2xs hover:shadow-md transition group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {item.name}
                        </h4>
                        <span className="text-[10px] font-medium text-[#FF8A00] dark:text-[#FFAA35]">
                          {item.categoryName}
                        </span>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 shrink-0">
                        {formatDistance(item.distanceKm)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mb-2.5">
                      {item.address}
                    </p>

                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                      <button
                        onClick={() => handleSelectNearbyPlace(item)}
                        className="flex-1 py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:hover:bg-blue-900/80 dark:text-blue-300 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Compass className="w-3 h-3" />
                        <span>نمایش در نقشه</span>
                      </button>

                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:hover:bg-amber-900/80 dark:text-amber-300 rounded-lg text-[11px] font-bold transition flex items-center gap-1"
                        title="مسیریابی با نقشه"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>مسیر</span>
                      </a>

                      {item.phone && (
                        <a
                          href={`tel:${item.phone}`}
                          className="py-1.5 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 dark:text-emerald-300 rounded-lg text-[11px] font-bold transition flex items-center"
                          title="تماس تلفنی"
                        >
                          <Phone className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
};
