'use client';

import { useEffect, useRef } from 'react';

// TypeScriptにwindow.googleの存在を認識させる設定
declare global {
  interface Window {
    google: any;
  }
}

interface Point {
  name: { ja: string; en: string };
  lat: number;
  lng: number;
  isStop: boolean;
}

interface BusMapProps {
  mapConfig: {
    center: { lat: number; lng: number };
    zoom: number;
    routePoints: Point[];
  };
  lang: string;
}

export default function BusMap({ mapConfig, lang }: BusMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchMarkerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const apiKey = 'AIzaSyAL2hWRbGd_jXSjsyM1zAGtenl0NQABHyQ';
    
    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&language=${lang}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => initMap();
      document.head.appendChild(script);
    } else {
      initMap();
    }

    function initMap() {
      if (!mapRef.current || !window.google) return;

      const google = window.google;

      // 地図の初期化
      const map = new google.maps.Map(mapRef.current, {
        center: mapConfig.center,
        zoom: mapConfig.zoom,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
      });

      // 🔍 検索ボックスの設定
      if (searchInputRef.current) {
        const autocomplete = new google.maps.places.Autocomplete(searchInputRef.current, {
          types: ['establishment', 'geocode'],
          fields: ['place_id', 'geometry', 'name'],
        });

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (place.geometry && place.geometry.location) {
            // 古い検索マーカーを削除
            if (searchMarkerRef.current) {
              searchMarkerRef.current.setMap(null);
            }

            // 新しい検索マーカーを作成
            searchMarkerRef.current = new google.maps.Marker({
              position: place.geometry.location,
              map: map,
              title: place.name,
              icon: {
                path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
                fillColor: '#EF4444',
                fillOpacity: 1,
                strokeColor: '#FFFFFF',
                strokeWeight: 2,
                scale: 1.5,
                anchor: new google.maps.Point(12, 24),
              },
              zIndex: 1000,
            });

            map.panTo(place.geometry.location);
            map.setZoom(17);
          }
        });
      }

      const points = mapConfig.routePoints;
      if (points.length < 2) return;

      // Googleのルート検索サービス
      const directionsService = new google.maps.DirectionsService();
      const origin = { lat: points[0].lat, lng: points[0].lng };
      const destination = { lat: points[points.length - 1].lat, lng: points[points.length - 1].lng };
      
      const waypoints = points.slice(1, points.length - 1).map(p => ({
        location: new google.maps.LatLng(p.lat, p.lng),
        stopover: true
      }));

      directionsService.route(
        {
          origin: origin,
          destination: destination,
          waypoints: waypoints,
          travelMode: google.maps.TravelMode.DRIVING,
          optimizeWaypoints: false
        },
        (result: any, status: any) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            const route = result.routes[0];
            const allPathPoints: any[] = [];
            
            // ルート上の細かい座標点をすべて配列に抽出
            route.legs.forEach((leg: any) => {
              leg.steps.forEach((step: any) => {
                step.path.forEach((latLng: any) => {
                  allPathPoints.push(latLng);
                });
              });
            });

            // 🎨 1. 【いい感じのグラデーション描画】
            // HSL計算を使い、始点（ゴールド: 黄色）から終点（レッド: 赤）へくすまず鮮やかに変化
            const totalSegments = allPathPoints.length - 1;
            for (let i = 0; i < totalSegments; i++) {
              const ratio = i / totalSegments;
              
              const startHue = 50; // 50度はゴールド・黄色
              const endHue = 0;    // 0度はレッド・赤
              const currentHue = startHue - (startHue - endHue) * ratio;

              // HSLからカラーコード(HEX)への変換処理
              const h = currentHue / 360;
              const s = 1.0; // 彩度100%（最高に鮮やか）
              const l = 0.5; // 輝度50%（一番綺麗に発色する明るさ）

              let r, g, b;
              const hue2rgb = (p: number, q: number, t: number) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
              };
              const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
              const p = 2 * l - q;
              r = hue2rgb(p, q, h + 1/3);
              g = hue2rgb(p, q, h);
              b = hue2rgb(p, q, h - 1/3);

              const hexColor = `#${((1 << 24) + (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(b * 255)).toString(16).slice(1)}`;

              // 2点間を細かくつないで綺麗なグラデーションの線にする
              new google.maps.Polyline({
                path: [allPathPoints[i], allPathPoints[i + 1]],
                map: map,
                strokeColor: hexColor,
                strokeOpacity: 0.9,
                strokeWeight: 6,
              });
            }

            // 🚌 2. 【動くバスのアイコン設定】
            const busMarker = new google.maps.Marker({
              position: allPathPoints[0],
              map: map,
              icon: {
                path: 'M20 12c0-1.1-.9-2-2-2V7c0-1.66-1.34-3-3-3H9C7.34 4 6 5.34 6 7v3c-1.1 0-2 .9-2 2v7c0 1.1.9 2 2 2v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h6v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1c1.1 0 2-.9 2-2v-7zm-11-2V7h6v3H9zm-1.5 8c-.83 0-1.5-.67-1.5-1.5S6.67 15 7.5 15s1.5 .67 1.5 1.5S8.33 18 7.5 18zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5 .67 1.5 1.5-.67 1.5-1.5 1.5z',
                fillColor: '#1E3A8A', // 濃いブルーのバス
                fillOpacity: 1,
                strokeColor: '#FFFFFF',
                strokeWeight: 1.5,
                scale: 1.5,
                anchor: new google.maps.Point(12, 12),
              },
              zIndex: 999 // ピンよりも上に表示
            });

            // ⏱️ 3. 【バスを走らせるアニメーション（ゆっくり減速版）】
            let currentIndex = 0;
            const speedFactor = 0.2; // ちょうどいいトコトコ速度（0.1〜0.3くらいがベスト）

            function animateBus() {
              if (allPathPoints.length === 0) return;

              currentIndex += speedFactor;
              if (currentIndex >= allPathPoints.length) {
                currentIndex = 0; // ルートを一周したら最初に戻る
              }

              const pointIndex = Math.floor(currentIndex);
              const nextPos = allPathPoints[pointIndex];
              
              if (nextPos) {
                busMarker.setPosition(nextPos);
              }

              animationRef.current = requestAnimationFrame(animateBus);
            }

            animateBus();

          } else {
            console.warn('Directions API の読み込みに失敗したためグラデーションを描画できません。', status);
          }
        }
      );

      // 📍 4. 【バス停のピン（マーカー）を設置する処理】
      let stopCounter = 0;
      points.forEach((point, index) => {
        if (index === points.length - 1) return; // 終点は起点と重なるのでピンのダブりを防ぐ

        stopCounter++;
        const currentNumber = stopCounter;
        const isOrigin = currentNumber === 1;

        const marker = new google.maps.Marker({
          position: { lat: point.lat, lng: point.lng },
          map: map,
          title: lang === 'en' ? point.name.en : point.name.ja,
          label: {
            text: String(currentNumber),
            color: '#FFFFFF',
            fontWeight: 'bold',
            fontSize: '11px'
          },
          zIndex: isOrigin ? 100 : currentNumber,
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="color:#1F2937; font-family:sans-serif; font-size:13px; padding:4px; min-width:140px;">
              <div style="font-weight:bold; color:#1D4ED8; font-size:10px; margin-bottom:2px;">
                バス停 No.${currentNumber}
              </div>
              <div style="font-weight:bold; font-size:13px;">
                ${lang === 'en' ? point.name.en : point.name.ja}
              </div>
            </div>
          `,
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });
        
        if (isOrigin) {
          infoWindow.open(map, marker);
        }
      });
    }

    // クリーンアップ（画面切り替え時にアニメーションを破棄）
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [mapConfig, lang]);

  return (
    <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden shadow-inner border border-gray-200/80 relative">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* 🔍 検索ボックス（フローティング） */}
      <div className="absolute top-3 left-3 z-10">
        <input
          ref={searchInputRef}
          type="text"
          placeholder={lang === 'en' ? 'Search bus stops or places...' : 'バス停や施設を検索...'}
          className="w-64 px-4 py-2.5 bg-white rounded-lg shadow-lg border border-gray-200 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
      </div>
    </div>
  );
}