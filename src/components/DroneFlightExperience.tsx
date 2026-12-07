import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as maplibregl from 'maplibre-gl';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Eye,
  Info,
  Layers,
  MapPin,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import {
  DRONE_STOPS,
  DroneStop,
  formatDistanceToProperty,
  getGoogleMapsPlaceUrl,
} from '../penhaConfig';
import {
  applyMapLayerMode,
  buildParcelPolygonGeoJson,
  buildRouteLineGeoJson,
  createMapLibreSatelliteStyle,
} from '../lib/maplibreStyles';
import { RealStreetView } from './RealStreetView';

interface DroneFlightExperienceProps {
  stops?: DroneStop[];
  onEnterDealRoom: () => void;
}

function buildMarkerDom(
  stop: DroneStop,
  isActive: boolean
): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'group focus:outline-none cursor-pointer';
  el.setAttribute('aria-label', `Ir para ${stop.title}`);

  const isFinal = Boolean(stop.isFinalLanding);
  const badgeBg = isFinal
    ? '#D4AF37'
    : isActive
      ? '#F2D57E'
      : 'rgba(13, 13, 17, 0.92)';
  const badgeText = isFinal || isActive ? '#09090B' : '#F8F6F0';
  const borderColor = isFinal
    ? '#FFF3C4'
    : isActive
      ? '#D4AF37'
      : 'rgba(212, 175, 55, 0.55)';
  const scale = isFinal ? 'scale(1.06)' : isActive ? 'scale(1.04)' : 'scale(0.95)';

  el.innerHTML = `
    <div style="
      display:flex;
      flex-direction:column;
      align-items:center;
      transform:${scale};
      transition:transform 220ms ease;
    ">
      <div style="
        display:inline-flex;
        align-items:center;
        gap:6px;
        padding:${isFinal ? '6px 11px' : '4px 9px'};
        border-radius:7px;
        background:${badgeBg};
        color:${badgeText};
        border:1.5px solid ${borderColor};
        box-shadow:0 8px 24px rgba(0,0,0,0.65);
        font-family:'Plus Jakarta Sans',system-ui,sans-serif;
        font-size:${isFinal ? '12px' : '11px'};
        font-weight:${isFinal || isActive ? '700' : '600'};
        white-space:nowrap;
        letter-spacing:0.01em;
      ">
        <span style="
          font-family:'JetBrains Mono',monospace;
          font-size:10px;
          opacity:${isFinal || isActive ? '0.85' : '0.8'};
          color:${isFinal || isActive ? '#09090B' : '#D4AF37'};
        ">${isFinal ? 'MV' : stop.stepLabel}</span>
        <span>${isFinal ? 'Mercado Vila · 900 m²' : stop.shortLabel}</span>
      </div>
      <div style="
        width:2px;
        height:${isFinal ? '18px' : '12px'};
        background:linear-gradient(to bottom, ${borderColor}, rgba(212,175,55,0.15));
      "></div>
      <div style="
        width:${isFinal ? '10px' : '7px'};
        height:${isFinal ? '10px' : '7px'};
        border-radius:9999px;
        background:#D4AF37;
        border:2px solid #FFF3C4;
        box-shadow:0 0 12px rgba(212,175,55,0.85);
      "></div>
    </div>
  `;

  return el;
}

export const DroneFlightExperience: React.FC<DroneFlightExperienceProps> = ({
  stops = DRONE_STOPS,
  onEnterDealRoom,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Array<{ id: string; marker: maplibregl.Marker }>>([]);
  const orbitFrameRef = useRef<number | null>(null);
  const orbitTimeoutRef = useRef<number | null>(null);
  const hasInitializedCameraRef = useRef<boolean>(false);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [stopRunToken, setStopRunToken] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [mapMode, setMapMode] = useState<'hybrid' | 'satellite'>('hybrid');
  const [stopProgress, setStopProgress] = useState<number>(0);
  const [showLandingFacade, setShowLandingFacade] = useState<boolean>(false);
  const [mobileInfoOpen, setMobileInfoOpen] = useState<boolean>(false);
  const [mobileFacadeOpen, setMobileFacadeOpen] = useState<boolean>(false);

  const currentStop = stops[currentIndex] ?? stops[0];
  const distanceLabel = useMemo(
    () => formatDistanceToProperty(currentStop.coords),
    [currentStop.coords]
  );

  const stopOrbitAnimation = useCallback(() => {
    if (orbitTimeoutRef.current !== null) {
      window.clearTimeout(orbitTimeoutRef.current);
      orbitTimeoutRef.current = null;
    }
    if (orbitFrameRef.current !== null) {
      window.cancelAnimationFrame(orbitFrameRef.current);
      orbitFrameRef.current = null;
    }
  }, []);

  const handleJumpToStop = useCallback(
    (index: number) => {
      const safeIdx = Math.max(0, Math.min(stops.length - 1, index));
      setCurrentIndex(safeIdx);
      setStopRunToken((t) => t + 1);
      setStopProgress(0);
      setShowLandingFacade(safeIdx === stops.length - 1);
      if (safeIdx !== stops.length - 1) {
        setMobileFacadeOpen(false);
      }
    },
    [stops.length]
  );

  const handleJumpToStopRef = useRef(handleJumpToStop);
  handleJumpToStopRef.current = handleJumpToStop;

  // Trava o scroll da janela enquanto a experiência de voo em tela cheia estiver aberta
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Inicialização do mapa 3D MapLibre GL + Esri ArcGIS World Imagery (zero API key)
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const firstStop = stops[0];
    const map = new maplibregl.Map({
      container,
      style: createMapLibreSatelliteStyle('hybrid', true),
      center: [firstStop.coords.lng, firstStop.coords.lat],
      zoom: firstStop.zoom,
      pitch: firstStop.pitch,
      bearing: firstStop.bearing,
      maxPitch: 82,
      attributionControl: false,
    });

    mapRef.current = map;

    map.on('load', () => {
      // Linha guia completa da rota panorâmica
      map.addSource('drone-route-full', {
        type: 'geojson',
        data: buildRouteLineGeoJson(stops),
      });
      map.addLayer({
        id: 'drone-route-full-line',
        type: 'line',
        source: 'drone-route-full',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': 'rgba(255, 255, 255, 0.34)',
          'line-width': 2.5,
          'line-dasharray': [2, 2],
        },
      });

      // Linha dourada animada acompanhando o avanço do drone
      map.addSource('drone-route-active', {
        type: 'geojson',
        data: buildRouteLineGeoJson(stops.slice(0, 2)),
      });
      map.addLayer({
        id: 'drone-route-active-glow',
        type: 'line',
        source: 'drone-route-active',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': 'rgba(212, 175, 55, 0.35)',
          'line-width': 9,
          'line-blur': 4,
        },
      });
      map.addLayer({
        id: 'drone-route-active-core',
        type: 'line',
        source: 'drone-route-active',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#F2D57E',
          'line-width': 3.5,
        },
      });

      // Polígono 3D extrudado destacando exatamente os 900 m² do Mercado Vila
      map.addSource('mercado-vila-parcel', {
        type: 'geojson',
        data: buildParcelPolygonGeoJson(),
      });
      map.addLayer({
        id: 'mercado-vila-parcel-extrusion',
        type: 'fill-extrusion',
        source: 'mercado-vila-parcel',
        paint: {
          'fill-extrusion-color': '#D4AF37',
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-opacity': 0.36,
        },
      });
      map.addLayer({
        id: 'mercado-vila-parcel-outline',
        type: 'line',
        source: 'mercado-vila-parcel',
        paint: {
          'line-color': '#FFF3C4',
          'line-width': 3,
        },
      });

      setMapReady(true);
    });

    // Ignora erros transitórios de tiles individuais para manter o voo fluido
    map.on('error', () => {});

    return () => {
      stopOrbitAnimation();
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      hasInitializedCameraRef.current = false;
    };
  }, [stops, stopOrbitAnimation]);

  // Atualiza camada Híbrido / Satélite instantaneamente sem recarregar o mapa
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    applyMapLayerMode(map, mapMode);
  }, [mapMode, mapReady]);

  // Atualiza rota ativa e marcadores 3D conforme o drone avança
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const activeSource = map.getSource('drone-route-active') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (activeSource) {
      activeSource.setData(
        buildRouteLineGeoJson(stops.slice(0, Math.max(2, currentIndex + 1)))
      );
    }

    // Reconstroi marcadores com destaque atualizado da parada ativa
    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current = stops.map((stop, idx) => {
      const el = buildMarkerDom(stop, idx === currentIndex);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        handleJumpToStopRef.current(idx);
      });
      const marker = new maplibregl.Marker({
        element: el,
        anchor: 'bottom',
      })
        .setLngLat([stop.coords.lng, stop.coords.lat])
        .addTo(map);
      return { id: stop.id, marker };
    });
  }, [mapReady, stops, currentIndex]);

  // Controlador cinematográfico de câmera 3D entre paradas (flyTo + órbita suave no pouso final)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    stopOrbitAnimation();

    if (isPaused) {
      map.stop();
      return;
    }

    if (
      !hasInitializedCameraRef.current &&
      currentIndex === 0 &&
      stopRunToken === 1
    ) {
      hasInitializedCameraRef.current = true;
      // Suave movimento inicial de entrada sobre o Aeroporto NVT
      map.easeTo({
        center: [currentStop.coords.lng, currentStop.coords.lat],
        zoom: currentStop.zoom + 0.35,
        pitch: currentStop.pitch,
        bearing: currentStop.bearing + 10,
        duration: currentStop.flightDurationMs + 1400,
        essential: true,
      });
      return;
    }

    hasInitializedCameraRef.current = true;

    map.flyTo({
      center: [currentStop.coords.lng, currentStop.coords.lat],
      zoom: currentStop.zoom,
      pitch: currentStop.pitch,
      bearing: currentStop.bearing,
      duration: currentStop.flightDurationMs,
      curve: 1.35,
      essential: true,
    });

    // No pouso final sobre o Mercado Vila (Parada 8), realiza uma órbita panorâmica lenta destacando o terreno de 900 m²
    if (currentStop.isFinalLanding) {
      orbitTimeoutRef.current = window.setTimeout(() => {
        const startBearing = currentStop.bearing;
        const startTime = performance.now();
        const orbitDuration = currentStop.dwellDurationMs;

        const stepOrbit = (now: number) => {
          const activeMap = mapRef.current;
          if (!activeMap) return;
          const t = Math.min(1, (now - startTime) / orbitDuration);
          activeMap.setBearing(startBearing + t * 48);
          if (t < 1) {
            orbitFrameRef.current = window.requestAnimationFrame(stepOrbit);
          }
        };

        orbitFrameRef.current = window.requestAnimationFrame(stepOrbit);
      }, currentStop.flightDurationMs + 120);
    }

    return () => {
      stopOrbitAnimation();
    };
  }, [
    mapReady,
    currentIndex,
    currentStop,
    stopRunToken,
    isPaused,
    stopOrbitAnimation,
  ]);

  // Sequenciador automático das 8 paradas -> Pouso no Mercado Vila + Fachada -> Deal Room
  useEffect(() => {
    if (isPaused) return;

    const flightDurationMs = currentStop.flightDurationMs;
    const dwellDurationMs = currentStop.dwellDurationMs;
    const isFinalLanding = Boolean(currentStop.isFinalLanding);
    const totalMs = flightDurationMs + dwellDurationMs;
    const startedAt = performance.now();
    let facadeShown = false;

    setStopProgress(0);
    if (!isFinalLanding) {
      setShowLandingFacade(false);
      setMobileFacadeOpen(false);
    }

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const ratio = Math.min(1, elapsed / totalMs);
      setStopProgress(ratio);

      if (isFinalLanding && !facadeShown && elapsed >= flightDurationMs) {
        facadeShown = true;
        setShowLandingFacade(true);
      }

      if (elapsed >= totalMs) {
        window.clearInterval(timer);
        if (currentIndex < stops.length - 1) {
          setCurrentIndex((prev) => prev + 1);
          setStopRunToken((t) => t + 1);
        } else {
          onEnterDealRoom();
        }
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, [
    currentIndex,
    stops.length,
    currentStop.flightDurationMs,
    currentStop.dwellDurationMs,
    currentStop.isFinalLanding,
    isPaused,
    onEnterDealRoom,
  ]);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      if (!next) {
        setStopRunToken((t) => t + 1);
      }
      return next;
    });
  }, []);

  const handlePrevStop = useCallback(() => {
    if (currentIndex > 0) {
      handleJumpToStop(currentIndex - 1);
    }
  }, [currentIndex, handleJumpToStop]);

  const handleNextStop = useCallback(() => {
    if (currentIndex < stops.length - 1) {
      handleJumpToStop(currentIndex + 1);
    } else {
      onEnterDealRoom();
    }
  }, [currentIndex, stops.length, handleJumpToStop, onEnterDealRoom]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-40 w-screen h-screen overflow-hidden bg-[#09090B] text-[#F8F6F0]"
    >
      {/* MAPA SATÉLITE 3D REAL GRATUITO (MAPLIBRE GL + ARCGIS WORLD IMAGERY · ZERO CHAVE) */}
      <div
        ref={mapContainerRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Vinheta cinematográfica sutil para legibilidade absoluta do HUD */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 md:h-28 bg-gradient-to-b from-[#09090B]/80 via-[#09090B]/30 to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 md:h-56 bg-gradient-to-t from-[#09090B]/88 via-[#09090B]/40 to-transparent z-10"
      />

      {/* BARRA SUPERIOR DO VOO PANORÂMICO */}
      <header className="absolute top-0 inset-x-0 z-30 px-3 sm:px-8 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#F8F6F0] whitespace-nowrap shrink-0">
              Mercado Vila
            </span>
            <span
              aria-hidden="true"
              className="hidden md:inline text-white/25"
            >
              /
            </span>
            <span className="hidden md:inline text-xs text-[#D6D3CD] truncate">
              Voo Panorâmico 3D · Penha - SC até Av. Antônio J. Tavares, 155
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Alternador Híbrido / Satélite */}
            <div className="hidden sm:inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D0D11]/86 backdrop-blur-md border border-white/12">
              <Layers className="w-3.5 h-3.5 text-[#D4AF37] ml-1.5 mr-0.5" />
              <button
                type="button"
                onClick={() => setMapMode('hybrid')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mapMode === 'hybrid'
                    ? 'bg-white/14 text-[#F8F6F0]'
                    : 'text-[#A8A29E] hover:text-[#F8F6F0]'
                }`}
              >
                Híbrido
              </button>
              <button
                type="button"
                onClick={() => setMapMode('satellite')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mapMode === 'satellite'
                    ? 'bg-white/14 text-[#F8F6F0]'
                    : 'text-[#A8A29E] hover:text-[#F8F6F0]'
                }`}
              >
                Satélite
              </button>
            </div>

            <button
              type="button"
              onClick={onEnterDealRoom}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#09090B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[0_8px_28px_rgba(212,175,55,0.28)]"
            >
              <span className="hidden sm:inline">Pular Voo e Ver Proposta</span>
              <span className="sm:hidden">Ver Proposta</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* PAINEL DE TRANSIÇÃO NA PARADA 8 (DESKTOP, comportamento intacto) */}
      <AnimatePresence>
        {currentStop.isFinalLanding && showLandingFacade && (
          <motion.div
            initial={{ opacity: 0, x: 24, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:block absolute top-20 right-4 sm:right-8 z-30 w-[440px] lg:w-[500px] rounded-xl overflow-hidden bg-[#0D0D11]/95 backdrop-blur-md border border-[#D4AF37]/45 shadow-[0_24px_70px_rgba(0,0,0,0.78)]"
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-[#D4AF37]">
                  FACHADA REAL · STREET VIEW 360°
                </p>
                <p className="text-xs font-semibold text-[#F8F6F0] truncate">
                  Mercado Vila · Av. Antônio J. Tavares, 155
                </p>
              </div>
              <a
                href={getGoogleMapsPlaceUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-[#C8C3BA] hover:text-[#F8F6F0] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Maps</span>
                <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
              </a>
            </div>

            <div className="h-[260px] w-full">
              <RealStreetView compact className="w-full h-full" />
            </div>

            <div className="p-4 flex items-center justify-between gap-3 bg-[#09090C]">
              <div className="text-xs text-[#C8C3BA]">
                <span className="text-[#F8F6F0] font-semibold">900 m²</span> ·
                Mercado + Casa + Marcenaria Locada ·{' '}
                <span className="font-mono tabular-nums text-[#D4AF37]">
                  R$ 4,5M
                </span>
              </div>
              <button
                type="button"
                onClick={onEnterDealRoom}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#09090B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Abrir Memorando Completo</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PAINEL DE FACHADA SOB DEMANDA NO MOBILE (aberto apenas ao clicar em "360°") */}
      <AnimatePresence>
        {currentStop.isFinalLanding && mobileFacadeOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            className="md:hidden fixed inset-x-3 bottom-16 z-40 rounded-xl overflow-hidden bg-[#0D0D11]/96 backdrop-blur-md border border-[#D4AF37]/45 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
          >
            <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-mono text-[#D4AF37]">
                  FACHADA REAL · STREET VIEW 360°
                </p>
                <p className="text-xs font-semibold text-[#F8F6F0] truncate">
                  Mercado Vila · Av. Antônio J. Tavares, 155
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileFacadeOpen(false)}
                aria-label="Fechar fachada"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 text-[#F8F6F0] text-[11px] font-medium cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Fechar</span>
              </button>
            </div>

            <div className="h-[220px] w-full">
              <RealStreetView compact className="w-full h-full" />
            </div>

            <div className="p-3 flex items-center justify-between gap-2 bg-[#09090C]">
              <span className="text-[11px] text-[#C8C3BA] truncate">
                <strong className="text-[#F8F6F0]">900 m²</strong> ·{' '}
                <span className="font-mono text-[#D4AF37]">R$ 4,5M</span>
              </span>
              <button
                type="button"
                onClick={onEnterDealRoom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#09090B] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Abrir Memorando</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD CINEMATOGRÁFICO INFERIOR */}
      <div className="absolute inset-x-0 bottom-0 z-30 px-3 md:px-8 pb-3 md:pb-6 pointer-events-none">
        {/* MOBILE (< md): Mapa 100% limpo por padrão; textos apenas ao tocar em "Info" */}
        <div className="md:hidden flex flex-col gap-2">
          <AnimatePresence>
            {mobileInfoOpen && (
              <motion.div
                key={`mobile-info-${currentStop.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-auto w-full max-h-[58vh] overflow-y-auto rounded-xl bg-[#0D0D11]/95 backdrop-blur-md border border-[#D4AF37]/40 shadow-[0_20px_50px_rgba(0,0,0,0.82)] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#D4AF37]">
                      <span>
                        Parada {currentStop.stepLabel} / 0{stops.length}
                      </span>
                      <span aria-hidden="true" className="text-white/25">
                        ·
                      </span>
                      <span className="font-sans text-[#C8C3BA]">
                        {currentStop.category}
                      </span>
                    </div>
                    <h1 className="font-display text-xl font-semibold text-[#F8F6F0] leading-tight mt-1">
                      {currentStop.title}
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileInfoOpen(false)}
                    aria-label="Fechar detalhes da parada"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/16 text-[#F8F6F0] text-xs font-medium cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Fechar</span>
                  </button>
                </div>

                <p className="text-xs text-[#D6D3CD] leading-relaxed">
                  {currentStop.description}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#A8A29E]">
                  <span className="inline-flex items-center gap-1 text-[#F2D57E]">
                    <Compass className="w-3 h-3 text-[#D4AF37]" />
                    {distanceLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#D4AF37]" />
                    {currentStop.coords.lat.toFixed(5)},{' '}
                    {currentStop.coords.lng.toFixed(5)}
                  </span>
                </div>

                {/* Navegação rápida entre paradas dentro do drawer */}
                <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-4 gap-1.5">
                  {stops.map((stop, idx) => {
                    const isCurrent = idx === currentIndex;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => {
                          handleJumpToStop(idx);
                          setMobileInfoOpen(false);
                        }}
                        className={`px-2 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                            : 'bg-white/[0.05] text-[#C8C3BA] hover:bg-white/10'
                        }`}
                      >
                        <div className="text-[10px] font-mono leading-none opacity-80">
                          {stop.stepLabel}
                        </div>
                        <div className="text-[10px] truncate mt-0.5">
                          {stop.shortLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Barra compacta inferior no mobile (controles essenciais + botão Info discreto) */}
          <div className="pointer-events-auto rounded-xl overflow-hidden bg-[#0D0D11]/88 backdrop-blur-md border border-white/14 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
            <div className="h-[2px] w-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#B89228] via-[#D4AF37] to-[#F2D57E] transition-[width] duration-75 ease-linear"
                style={{ width: `${Math.max(4, stopProgress * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-1.5 px-2 py-1.5">
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevStop}
                  disabled={currentIndex <= 0}
                  aria-label="Parada anterior"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#D6D3CD] hover:text-[#F8F6F0] hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePause}
                  aria-label={isPaused ? 'Iniciar voo' : 'Pausar voo'}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/16 text-[#F8F6F0] cursor-pointer"
                >
                  {isPaused ? (
                    <Play className="w-3.5 h-3.5 fill-current text-[#D4AF37]" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 text-[#D4AF37]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNextStop}
                  aria-label={
                    currentIndex === stops.length - 1
                      ? 'Abrir Deal Room'
                      : 'Avançar parada'
                  }
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#D6D3CD] hover:text-[#F8F6F0] hover:bg-white/10 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5 text-[#D4AF37]" />
                </button>
              </div>

              <div className="min-w-0 flex-1 px-1 flex items-center gap-1.5 text-[11px]">
                <span className="font-mono tabular-nums text-[#D4AF37] font-semibold shrink-0">
                  {currentStop.stepLabel}/0{stops.length}
                </span>
                <span className="text-[#F8F6F0] font-medium truncate">
                  {currentStop.shortLabel}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {currentStop.isFinalLanding && showLandingFacade && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileInfoOpen(false);
                      setMobileFacadeOpen((v) => !v);
                    }}
                    className={`h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      mobileFacadeOpen
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-[#09090B] font-semibold'
                        : 'bg-white/[0.06] border-[#D4AF37]/45 text-[#F2D57E]'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>360°</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileFacadeOpen(false);
                    setMobileInfoOpen((v) => !v);
                  }}
                  aria-expanded={mobileInfoOpen}
                  aria-label="Ver informações da parada"
                  className={`h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    mobileInfoOpen
                      ? 'bg-[#D4AF37] border-[#D4AF37] text-[#09090B] font-semibold'
                      : 'bg-white/[0.06] border-white/15 text-[#F8F6F0]'
                  }`}
                >
                  <Info className="w-3.5 h-3.5 text-current" />
                  <span>Info</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DESKTOP (>= md): HUD cinematográfico completo preservado intacto */}
        <div className="hidden md:flex max-w-7xl mx-auto flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            {/* Cartão informativo da parada atual */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStop.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto w-full max-w-xl rounded-xl bg-[#0D0D11]/90 backdrop-blur-md border border-[#D4AF37]/30 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden"
              >
                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <div className="flex items-center gap-2 font-mono tabular-nums text-[#D4AF37]">
                      <span>
                        Parada {currentStop.stepLabel} / 0{stops.length}
                      </span>
                      <span aria-hidden="true" className="text-white/25">
                        ·
                      </span>
                      <span className="font-sans text-[#C8C3BA]">
                        {currentStop.category}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px] text-[#F2D57E]">
                      <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{distanceLabel}</span>
                    </div>
                  </div>

                  <h1 className="font-display text-xl sm:text-3xl font-semibold text-[#F8F6F0] leading-tight text-balance">
                    {currentStop.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#D6D3CD] mt-1.5 leading-relaxed">
                    {currentStop.description}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#A8A29E]">
                    <MapPin className="w-3 h-3 text-[#D4AF37] shrink-0" />
                    <span>
                      {currentStop.coords.lat.toFixed(5)},{' '}
                      {currentStop.coords.lng.toFixed(5)}
                    </span>
                    <span aria-hidden="true" className="text-white/20">
                      ·
                    </span>
                    <span>
                      {!mapReady
                        ? 'Carregando satélite 3D...'
                        : isPaused
                          ? 'Câmera pausada (explore livremente)'
                          : currentStop.isFinalLanding
                            ? 'Pouso no Mercado Vila · Abrindo Deal Room'
                            : 'Sobrevoo panorâmico em andamento'}
                    </span>
                  </div>
                </div>

                {/* Progresso da parada atual */}
                <div className="h-[2.5px] w-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[#B89228] via-[#D4AF37] to-[#F2D57E] transition-[width] duration-75 ease-linear"
                    style={{ width: `${Math.max(4, stopProgress * 100)}%` }}
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controles do voo de drone */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 p-2 rounded-xl bg-[#0D0D11]/90 backdrop-blur-md border border-white/12 shadow-[0_14px_36px_rgba(0,0,0,0.55)] self-start lg:self-end">
              <button
                type="button"
                onClick={handlePrevStop}
                disabled={currentIndex <= 0}
                aria-label="Parada anterior"
                title="Parada anterior"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#D6D3CD] hover:text-[#F8F6F0] hover:bg-white/8 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/16 text-[#F8F6F0] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPaused ? (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current text-[#D4AF37]" />
                    <span>Iniciar Voo</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Pausar Voo</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNextStop}
                className="h-10 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-white/12 hover:border-[#D4AF37]/50 text-[#F8F6F0] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIndex === stops.length - 1
                    ? 'Abrir Deal Room'
                    : 'Avançar Parada'}
                </span>
                <SkipForward className="w-3.5 h-3.5 text-[#D4AF37]" />
              </button>
            </div>
          </div>

          {/* Barra de progresso clicável das 8 paradas */}
          <nav
            aria-label="Paradas do voo panorâmico"
            className="pointer-events-auto w-full rounded-xl bg-[#0D0D11]/88 backdrop-blur-md border border-white/10 p-1.5 overflow-x-auto no-scrollbar"
          >
            <div className="grid grid-cols-8 gap-1 min-w-[720px]">
              {stops.map((stop, idx) => {
                const isDone = idx < currentIndex;
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => handleJumpToStop(idx)}
                    className={`group text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#D4AF37]/18 border border-[#D4AF37]/55'
                        : 'border border-transparent hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono tabular-nums mb-1">
                      <span
                        className={
                          isCurrent || isDone
                            ? 'text-[#D4AF37] font-semibold'
                            : 'text-[#78716C]'
                        }
                      >
                        {stop.stepLabel}
                      </span>
                      {stop.isFinalLanding && (
                        <span className="text-[9px] text-[#F2D57E]">
                          900 m²
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[11px] font-medium truncate ${
                        isCurrent
                          ? 'text-[#F8F6F0]'
                          : isDone
                            ? 'text-[#D6D3CD]'
                            : 'text-[#A8A29E] group-hover:text-[#F8F6F0]'
                      }`}
                    >
                      {stop.shortLabel}
                    </div>
                    <div className="mt-1.5 h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D4AF37]"
                        style={{
                          width: isDone
                            ? '100%'
                            : isCurrent
                              ? `${Math.max(8, stopProgress * 100)}%`
                              : '0%',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </motion.div>
  );
};
