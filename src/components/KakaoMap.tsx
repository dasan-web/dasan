'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { MapPin, Navigation, ExternalLink, Settings } from 'lucide-react';

interface KakaoMapProps {
  latitude?: number;
  longitude?: number;
  placeName?: string;
  address?: string;
  useGoogleMap?: boolean;
}

declare global {
  interface Window {
    kakao: any;
  }
}

export default function KakaoMap({
  latitude = 37.5186,
  longitude = 126.8906,
  placeName = '다산제약 서울 사무실',
  address = '서울특별시 영등포구 선유로 70 우리벤처타운 II 1302호',
  useGoogleMap = false,
}: KakaoMapProps) {
  const pathname = usePathname();
  const isEnglish = pathname?.startsWith('/en');
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const resizeHandlerRef = useRef<(() => void) | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_KAKAO_MAP_API_KEY;

  useEffect(() => {
    if (!scriptLoaded || !apiKey) return;
    if (!window.kakao || !window.kakao.maps) return;

    let cancelled = false;

    window.kakao.maps.load(() => {
      if (cancelled || !mapContainerRef.current) return;

      const container = mapContainerRef.current;
      const options = {
        center: new window.kakao.maps.LatLng(latitude, longitude),
        level: 3,
      };

      const map = new window.kakao.maps.Map(container, options);

      const mapTypeControl = new window.kakao.maps.MapTypeControl();
      map.addControl(mapTypeControl, window.kakao.maps.ControlPosition.TOPRIGHT);

      const zoomControl = new window.kakao.maps.ZoomControl();
      map.addControl(zoomControl, window.kakao.maps.ControlPosition.RIGHT);

      const markerPosition = new window.kakao.maps.LatLng(latitude, longitude);
      const marker = new window.kakao.maps.Marker({
        position: markerPosition,
      });
      marker.setMap(map);

      const safePlaceName = placeName.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch));
      const safeAddress = address.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch));

      const iwContent = `
        <div style="padding: 10px; width: 220px; font-family: sans-serif; font-size: 12px; border-radius: 8px;">
          <div style="font-weight: bold; color: #1e3a8a; margin-bottom: 4px;">${safePlaceName}</div>
          <div style="color: #6b7280; font-size: 11px; line-height: 1.4; margin-bottom: 6px;">${safeAddress}</div>
          <a href="https://map.kakao.com/link/to/${encodeURIComponent(placeName)},${latitude},${longitude}" target="_blank" rel="noopener noreferrer" style="color: #0ea5e9; text-decoration: none; font-weight: bold; display: inline-flex; align-items: center; gap: 2px;">
            ${isEnglish ? 'Get Directions ↗' : '길찾기 바로가기 ↗'}
          </a>
        </div>
      `;

      const infowindow = new window.kakao.maps.InfoWindow({
        content: iwContent,
        removable: true,
      });

      infowindow.open(map, marker);

      if (resizeHandlerRef.current) {
        window.removeEventListener('resize', resizeHandlerRef.current);
      }
      const handleResize = () => {
        map.setCenter(new window.kakao.maps.LatLng(latitude, longitude));
      };
      resizeHandlerRef.current = handleResize;
      window.addEventListener('resize', handleResize);

      setMapLoaded(true);
    });

    return () => {
      cancelled = true;
      if (resizeHandlerRef.current) {
        window.removeEventListener('resize', resizeHandlerRef.current);
        resizeHandlerRef.current = null;
      }
    };
  }, [scriptLoaded, apiKey, latitude, longitude, placeName, address, isEnglish]);

  // Check if location is overseas
  const isOverseas = /중국|中国|China|Liaoning|Shenyang|Anhui|안휘|안후이|Tianchang|톈창|Room\s*\d+/i.test(address) || (latitude > 40 && longitude > 120) || (latitude < 33.5 && longitude < 125);

  // Clean address up to building number for reliable map search in Korea
  const getBaseAddress = (addr: string) => {
    if (isOverseas) return addr;
    const match = addr.match(/^(.*?\s\d+(?:-\d+)?)/);
    return match ? match[1] : addr;
  };
  const baseAddress = getBaseAddress(address);

  // Google Map Links (coordinates provide 100% accurate pin and map rendering for overseas locations)
  const embedQuery = isOverseas ? `${latitude},${longitude}` : `${placeName} ${baseAddress}`;
  const searchQuery = isOverseas ? `${latitude},${longitude}` : `${placeName} ${baseAddress}`;

  const googleMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(embedQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const googleSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
  const googleRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  if (useGoogleMap) {
    return (
      <div className="w-full h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 shadow-sm relative bg-slate-100 flex flex-col animate-fade-in">
        <iframe
          src={googleMapEmbedUrl}
          title={isEnglish ? `${placeName} Location Map` : `${placeName} 위치 지도`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full min-h-[320px]"
        />
        
        {/* Overseas Location Label next to Red Pin Marker (exactly matching Image 1 Google Maps style) */}
        {isOverseas && (
          <div
            className="absolute z-10 pointer-events-none select-none flex items-center"
            style={{
              left: 'calc(50% + 14px)',
              top: 'calc(50% - 14px)',
              transform: 'translateY(-50%)',
            }}
          >
            <span
              style={{
                color: '#d93025',
                fontSize: '13px',
                fontWeight: '700',
                letterSpacing: '-0.2px',
                lineHeight: 1.2,
                textShadow:
                  '0 0 3px #ffffff, 0 0 3px #ffffff, 1px 1px 2px #ffffff, -1px -1px 2px #ffffff, 1px -1px 2px #ffffff, -1px 1px 2px #ffffff',
                whiteSpace: 'nowrap',
                fontFamily:
                  "Roboto, -apple-system, BlinkMacSystemFont, 'Pretendard', sans-serif",
              }}
            >
              {placeName}
            </span>
          </div>
        )}

        {/* Overseas Location Info Card on Top-Left (matching Image 1 Google Maps card style) */}
        {isOverseas && (
          <div
            className="absolute top-3 left-3 z-10 bg-white/95 backdrop-blur-xs px-3.5 py-2.5 rounded-lg border border-slate-200 shadow-sm max-w-[270px] pointer-events-auto"
            style={{
              fontFamily:
                "Roboto, -apple-system, BlinkMacSystemFont, 'Pretendard', sans-serif",
            }}
          >
            <div className="flex items-start justify-between gap-1.5">
              <div>
                <h5 className="font-bold text-[13px] text-slate-800 leading-snug">
                  {placeName}
                </h5>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                  {address}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {isEnglish ? 'No reviews' : '리뷰 없음'}
                </span>
              </div>
              <a
                href={googleSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 text-blue-600 hover:text-blue-800 transition-colors mt-0.5"
                title="Google Maps"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        )}

        {/* Info Banner at the top-right */}
        <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200/50 shadow-sm text-[10px] text-slate-500 flex items-center gap-1.5 max-w-max">
          <Settings size={12} className="text-slate-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>{isEnglish ? 'Click the button below to open the live map directly.' : '지도를 보시려면 아래 버튼을 눌러 실시간 지도로 바로 연결해 주세요.'}</span>
        </div>

        {/* Actions Overlay at the bottom */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2 w-full max-w-xs sm:max-w-md justify-center px-4">
          <a
            href={googleSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-bold rounded-xl shadow-lg transition-all hover:shadow-xl duration-200 border border-blue-500 cursor-pointer"
          >
            <ExternalLink size={14} />
            {isEnglish ? 'View on Google Maps' : '구글맵 크게 보기'}
          </a>
          <a
            href={googleRouteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-[11px] sm:text-xs font-bold rounded-xl shadow-lg transition-all hover:shadow-xl duration-200 border border-slate-200 cursor-pointer"
          >
            <Navigation size={14} />
            {isEnglish ? 'Directions' : '빠른 길찾기'}
          </a>
        </div>
      </div>
    );
  }

  // Kakao Map Links
  const mapLink = `https://map.kakao.com/link/search/${encodeURIComponent(address)}`;
  const routeLink = `https://map.kakao.com/link/to/${placeName},${latitude},${longitude}`;

  if (!apiKey) {
    const isSeoul = placeName.includes('서울') || placeName.includes('Seoul');

    return (
      <div className="w-full h-full min-h-[320px] rounded-xl flex items-center justify-center border border-slate-200 relative overflow-hidden bg-slate-50 shadow-inner">
        {isSeoul ? (
          /* Real Map Screenshot Background for Seoul */
          <div 
            className="absolute inset-0 bg-cover bg-center pointer-events-none" 
            style={{ backgroundImage: "url('/images/kakao-map-preview.png')" }}
          />
        ) : (
          /* Clean Modern Placeholder for Suwon & Asan */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-50">
            {/* SVG Grid pattern background */}
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
            <div className="w-14 h-14 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center mb-4 z-10">
              <MapPin size={28} />
            </div>
            <h5 className="text-base font-extrabold text-brand-blue mb-1 z-10">{placeName}</h5>
            <p className="text-xs text-gray-500 font-bold text-center max-w-sm leading-relaxed mb-6 z-10">{address}</p>
          </div>
        )}

        {/* Info Banner at the top-right */}
        <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-200/50 shadow-sm text-[10px] text-slate-500 flex items-center gap-1.5 max-w-max">
          <Settings size={12} className="text-slate-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>{isEnglish ? 'Click the button below to open the live map directly.' : '지도를 보시려면 아래 버튼을 눌러 실시간 지도로 바로 연결해 주세요.'}</span>
        </div>

        {/* Actions Overlay at the bottom */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2 w-full max-w-xs sm:max-w-md justify-center px-4">
          <a
            href={mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-slate-900 text-[11px] sm:text-xs font-bold rounded-xl shadow-lg transition-all hover:shadow-xl duration-200 border border-yellow-300 cursor-pointer"
          >
            <ExternalLink size={14} />
            {isEnglish ? 'View on KakaoMap' : '카카오맵 크게 보기'}
          </a>
          <a
            href={routeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-[11px] sm:text-xs font-bold rounded-xl shadow-lg transition-all hover:shadow-xl duration-200 border border-slate-200 cursor-pointer"
          >
            <Navigation size={14} />
            {isEnglish ? 'Directions' : '빠른 길찾기'}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 shadow-sm relative bg-slate-100">
      {/* Script element to load Kakao SDK */}
      <Script
        src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${apiKey}&autoload=false`}
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />

      {/* Map container */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[320px]" />

      {/* Map Overlay Loading State */}
      {!mapLoaded && (
        <div className="absolute inset-0 bg-slate-50 flex items-center justify-center flex-col gap-3">
          <div className="w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-medium">{isEnglish ? 'Loading Kakao Map...' : '카카오 지도를 불러오는 중...'}</p>
        </div>
      )}
    </div>
  );
}
