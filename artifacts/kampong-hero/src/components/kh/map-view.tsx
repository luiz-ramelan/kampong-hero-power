import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useStore } from '@/lib/store';
import { ESTATE_CENTER, type EstateFilter, type Hero, type SkillId } from '@/lib/data';

const SKILL_SVG: Record<SkillId, string> = {
  plumbing:
    '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  wifi:
    '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/></svg>',
  electronics:
    '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
  computer:
    '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>',
  digital:
    '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>',
};

function iconFor(h: Hero, active: boolean) {
  const html = `<div class="kh-pin ${active ? 'active' : ''}">
    ${h.online ? '<span class="halo kh-pulse"></span>' : ''}
    <div class="body" style="background:${h.online ? h.color : '#8a8f9c'}"></div>
    <div class="icon">${SKILL_SVG[h.primarySkill]}</div>
    <span class="dot" style="background:${h.online ? 'hsl(177 62% 36%)' : '#b7bcc5'}"></span>
  </div>`;
  return L.divIcon({ html, className: 'kh-marker', iconSize: [44, 44], iconAnchor: [22, 40] });
}

export function MapView({ className, visibleHeroes }: { className?: string; visibleHeroes?: Hero[] }) {
  const { heroes: allHeroes, estate, focusHeroId, openProfile, setFocusHeroId } = useStore();
  const heroes = visibleHeroes ?? allHeroes;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const isFirstEstateRef = useRef(true);
  const wasHiddenRef = useRef(true);

  const estateRef = useRef<EstateFilter>(estate);
  estateRef.current = estate;
  const openProfileRef = useRef(openProfile);
  openProfileRef.current = openProfile;
  const setFocusRef = useRef(setFocusHeroId);
  setFocusRef.current = setFocusHeroId;

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: ESTATE_CENTER[estateRef.current],
      zoom: estateRef.current === 'All' ? 14 : 15,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;
    wasHiddenRef.current = el.clientWidth === 0 || el.clientHeight === 0;

    const ro = new ResizeObserver(() => {
      if (!el) return;
      const visible = el.clientWidth > 0 && el.clientHeight > 0;
      if (visible) {
        map.invalidateSize();
        if (wasHiddenRef.current) {
          wasHiddenRef.current = false;
          const e = estateRef.current;
          map.setView(ESTATE_CENTER[e], e === 'All' ? 14 : 15, { animate: false });
        }
      } else {
        wasHiddenRef.current = true;
      }
    });
    ro.observe(el);

    const t = window.setTimeout(() => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        map.invalidateSize();
      }
    }, 200);

    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      circleRef.current = null;
      isFirstEstateRef.current = true;
    };
  }, []);

  // Update estate view and boundary circle safely
  useEffect(() => {
    const map = mapRef.current;
    const el = containerRef.current;
    if (!map || !el) return;

    const zoom = estate === 'All' ? 14 : 15;
    const isVisible = el.clientWidth > 0 && el.clientHeight > 0;

    if (isFirstEstateRef.current) {
      isFirstEstateRef.current = false;
    } else if (isVisible) {
      map.flyTo(ESTATE_CENTER[estate], zoom, { duration: 0.7 });
    } else {
      map.setView(ESTATE_CENTER[estate], zoom, { animate: false });
    }

    if (circleRef.current) {
      circleRef.current.remove();
      circleRef.current = null;
    }
    if (estate !== 'All') {
      circleRef.current = L.circle(ESTATE_CENTER[estate], {
        radius: 900,
        color: 'hsl(354 74% 48%)',
        weight: 1.5,
        dashArray: '6 6',
        fillOpacity: 0.04,
      }).addTo(map);
    }
  }, [estate]);

  // Sync markers with visible heroes & focus state
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();
    heroes.forEach((h) => {
      const isFocused = h.id === focusHeroId;
      const marker = L.marker([h.lat, h.lng], {
        icon: iconFor(h, isFocused),
        zIndexOffset: isFocused ? 1000 : h.online ? 100 : 0,
      });
      marker.bindTooltip(`<b>${h.name}</b> · ${h.online ? 'Available now' : 'Offline'}`, {
        direction: 'top',
        offset: [0, -36],
      });
      marker.on('click', () => {
        setFocusRef.current(h.id);
        openProfileRef.current(h.id);
      });
      marker.addTo(layer);
    });
  }, [heroes, focusHeroId]);

  // Pan to focused hero when map is visible
  useEffect(() => {
    const map = mapRef.current;
    const el = containerRef.current;
    if (!map || !el || !focusHeroId) return;
    if (el.clientWidth === 0 || el.clientHeight === 0) return;
    const h = heroes.find((x) => x.id === focusHeroId);
    if (h) {
      map.panTo([h.lat, h.lng], { animate: true, duration: 0.5 });
    }
  }, [focusHeroId, heroes]);

  return (
    <div className={`relative isolate z-0 overflow-hidden ${className ?? ''}`} data-testid="map-neighbourhood">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-6 left-3 z-[500] flex gap-2 rounded-full bg-card/95 px-3 py-1.5 text-[11px] font-semibold shadow">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-teal" />Available</span>
        <span className="flex items-center gap-1 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-[#b7bcc5]" />Offline</span>
      </div>
    </div>
  );
}
