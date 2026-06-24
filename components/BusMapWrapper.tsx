'use client';

import BusMap from './BusMap';

interface BusMapWrapperProps {
  mapConfig: {
    center: { lat: number; lng: number };
    zoom: number;
    routePoints: Array<{
      name: { ja: string; en: string };
      lat: number;
      lng: number;
      isStop: boolean;
    }>;
  };
  lang: string;
}

export default function BusMapWrapper({ mapConfig, lang }: BusMapWrapperProps) {
  return <BusMap mapConfig={mapConfig} lang={lang} />;
}
