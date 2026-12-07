import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import { ExternalLink, Info, Layers, MapPin, X } from 'lucide-react';
import {
  ECONOMIC_MAP_POIS,
  EconomicPoi,
  EconomicPoiCategory,
  MERCADO_VILA_PROPERTY,
  getGoogleMapsPlaceUrl,
} from '../penhaConfig';
import {
  MapLayerMode,
  applyMapLayerMode,
  buildParcelPolygonGeoJson,
  createMapLibreSatelliteStyle,
} from '../lib/maplibreStyles';

const CATEGORY_TABS: Array<{ id: EconomicPoiCategory; label: string }> = [
  { id: 'all', label: 'Todos os Polos' },
  { id: 'centro', label: 'Eixo Central' },
  { id: 'praias', label: 'Praias & Lazer' },
  { id: 'logistica', label: 'Logística & Turismo' },
];

function buildPoiMarkerElement(
  poi: EconomicPoi,
  isSelected: boolean
): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'focus:outline-none cursor-pointer';
  el.setAttribute('aria-label', poi.name);

  if (poi.isSubjectProperty) {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="
          padding:6px 12px;
          border-radius:7px;
          background:#09090B;
          border:2px solid #D4AF37;
          color:#F8F6F0;
          font-family:'Plus Jakarta Sans',system-ui,sans-serif;
          font-size:12px;
          font-weight:700;
          box-shadow:0 8px 24px rgba(0,0,0,0.75);
          white-space:nowrap;
        ">Mercado Vila · 900 m²</div>
        <div style="
          width:10px;
          height:10px;
          background:#D4AF37;
          transform:rotate(45deg);
          margin-top:-6px;
          border-right:1px solid #09090B;
          border-bottom:1px solid #09090B;
        "></div>
      </div>
    `;
    return el;
  }

  const label = poi.name.split(' (')[0];
  el.innerHTML = `
    <div style="
      padding:4px 10px;
      border-radius:6px;
      background:${isSelected ? '#D4AF37' : 'rgba(17,17,21,0.92)'};
      color:${isSelected ? '#09090B' : '#E7E5E0'};
      border:1px solid ${isSelected ? '#FFF3C4' : 'rgba(255,255,255,0.22)'};
      font-family:'Plus Jakarta Sans',system-ui,sans-serif;
      font-size:11px;
      font-weight:${isSelected ? '700' : '500'};
      box-shadow:0 6px 16px rgba(0,0,0,0.5);
      white-space:nowrap;
      transform:${isSelected ? 'scale(1.06)' : 'scale(1)'};
      transition:transform 150ms ease;
    ">${label}</div>
  `;
  return el;
}

interface EconomicMapSectionProps {
  pois?: EconomicPoi[];
}

export const EconomicMapSection: React.FC<EconomicMapSectionProps> = ({
  pois = ECONOMIC_MAP_POIS,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [category, setCategory] = useState<EconomicPoiCategory>('all');
  const [mapMode, setMapMode] = useState<MapLayerMode>('hybrid');
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [selectedPoiId, setSelectedPoiId] = useState<string>('mercado-vila');
  const [mobilePoiInfoOpen, setMobilePoiInfoOpen] = useState<boolean>(false);

  const visiblePois = useMemo(() => {
    if (category === 'all') return pois;
    return pois.filter(
      (p) => p.isSubjectProperty || p.category === category
    );
  }, [pois, category]);

  const selectedPoi = useMemo(
    () => pois.find((p) => p.id === selectedPoiId) ?? null,
    [pois, selectedPoiId]
  );

  // Inicializa mapa MapLibre GL com Esri ArcGIS World Imagery (zero API key)
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: createMapLibreSatelliteStyle('hybrid', false),
      center: [
        MERCADO_VILA_PROPERTY.coords.lng,
        MERCADO_VILA_PROPERTY.coords.lat,
      ],
      zoom: 16,
      pitch: 32,
      bearing: -10,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: true }),
      'top-right'
    );

    mapRef.current = map;

    map.on('load', () => {
      map.addSource('economic-parcel', {
        type: 'geojson',
        data: buildParcelPolygonGeoJson(),
      });
      map.addLayer({
        id: 'economic-parcel-fill',
        type: 'fill',
        source: 'economic-parcel',
        paint: {
          'fill-color': '#D4AF37',
          'fill-opacity': 0.28,
        },
      });
      map.addLayer({
        id: 'economic-parcel-line',
        type: 'line',
        source: 'economic-parcel',
        paint: {
          'line-color': '#F2D57E',
          'line-width': 2.5,
        },
      });
      setMapReady(true);
    });

    map.on('error', () => {});

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Alterna camada Híbrido / Satélite / Mapa
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    applyMapLayerMode(map, mapMode);
  }, [mapMode, mapReady]);

  // Atualiza marcadores clicáveis no mapa
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = visiblePois.map((poi) => {
      const el = buildPoiMarkerElement(poi, poi.id === selectedPoiId);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setSelectedPoiId(poi.id);
      });
      const marker = new maplibregl.Marker({
        element: el,
        anchor: poi.isSubjectProperty ? 'bottom' : 'center',
      })
        .setLngLat([poi.coords.lng, poi.coords.lat])
        .addTo(map);
      return marker;
    });
  }, [mapReady, visiblePois, selectedPoiId]);

  // Foca suavemente no polo selecionado
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selectedPoi) return;
    const targetZoom = selectedPoi.isSubjectProperty
      ? 18
      : selectedPoi.category === 'centro'
        ? 16
        : 13.5;

    map.flyTo({
      center: [selectedPoi.coords.lng, selectedPoi.coords.lat],
      zoom: targetZoom,
      duration: 950,
      essential: true,
    });
  }, [mapReady, selectedPoi]);

  return (
    <section
      id="mapa-economico"
      className="py-20 sm:py-24 border-t border-white/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Cabeçalho da seção */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-[#D4AF37] mb-3 font-mono tabular-nums">
              <span>03. Localização Cravada</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="text-[#A8A29E]">
                GPS {MERCADO_VILA_PROPERTY.coords.lat}, {MERCADO_VILA_PROPERTY.coords.lng}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F6F0] tracking-tight text-balance">
              Mapa Econômico & Entorno Estratégico
            </h2>
            <p className="text-sm sm:text-base text-[#C8C3BA] leading-relaxed mt-3">
              Marcador oficial fixado milimetricamente no Mercado Vila (Av.
              Antônio J. Tavares, 155 · Place ID{' '}
              <span className="font-mono text-xs text-[#E7E5E0]">
                {MERCADO_VILA_PROPERTY.placeId}
              </span>
              ), evidenciando a centralidade real entre a Prefeitura, a Orla
              Central, o Beto Carrero World e o Aeroporto de Navegantes.
            </p>
          </div>

          {/* Filtros interativos */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#121216] border border-white/10">
              {CATEGORY_TABS.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                        : 'text-[#C8C3BA] hover:text-[#F8F6F0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Grade principal: Mapa Satélite MapLibre + Tabela interativa de polos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 relative rounded-xl overflow-hidden border border-white/12 bg-[#0D0D10] min-h-[460px] lg:min-h-[560px]">
            <div
              ref={mapContainerRef}
              className="w-full h-full min-h-[460px] lg:min-h-[560px]"
            />

            {/* Alternador de camada de mapa */}
            <div className="absolute top-3 left-3 z-10 flex items-center gap-0.5 md:gap-1 p-1 rounded-lg bg-[#09090B]/88 backdrop-blur-md border border-white/15">
              <Layers className="w-3.5 h-3.5 text-[#D4AF37] ml-1 md:ml-1.5 mr-0.5 md:mr-1" />
              {(['hybrid', 'satellite', 'roadmap'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setMapMode(mode)}
                  className={`px-2 md:px-2.5 py-1 rounded text-[10px] md:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    mapMode === mode
                      ? 'bg-white/15 text-[#F8F6F0]'
                      : 'text-[#A8A29E] hover:text-[#F8F6F0]'
                  }`}
                >
                  {mode === 'hybrid'
                    ? 'Híbrido'
                    : mode === 'satellite'
                      ? 'Satélite'
                      : 'Mapa'}
                </button>
              ))}
            </div>

            {/* MOBILE (< md): Mapa limpo por padrão + botão discreto "Info" */}
            {selectedPoi && !mobilePoiInfoOpen && (
              <button
                type="button"
                onClick={() => setMobilePoiInfoOpen(true)}
                aria-label="Ver informações do ponto selecionado"
                className="md:hidden absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#09090B]/88 hover:bg-[#16161B] backdrop-blur-md border border-[#D4AF37]/45 text-[#F8F6F0] text-xs font-medium shadow-lg cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Info</span>
              </button>
            )}

            {selectedPoi && mobilePoiInfoOpen && (
              <div className="md:hidden absolute bottom-3 left-3 right-3 z-10 rounded-lg bg-[#09090B]/94 backdrop-blur-md border border-[#D4AF37]/40 p-3.5 shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#D4AF37]">
                      {selectedPoi.categoryLabel} · {selectedPoi.distanceLabel}
                    </p>
                    <p className="text-sm font-semibold text-[#F8F6F0] mt-0.5">
                      {selectedPoi.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobilePoiInfoOpen(false)}
                    aria-label="Fechar detalhes do polo"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 text-[#F8F6F0] text-[11px] font-medium cursor-pointer shrink-0"
                  >
                    <X className="w-3 h-3" />
                    <span>Fechar</span>
                  </button>
                </div>
                <p className="text-xs text-[#C8C3BA] mt-1 leading-snug">
                  {selectedPoi.highlight}
                </p>
                <p className="text-[11px] font-mono text-[#78716C] mt-1.5 tabular-nums">
                  {selectedPoi.coords.lat.toFixed(5)},{' '}
                  {selectedPoi.coords.lng.toFixed(5)} · {selectedPoi.driveOrWalkNote}
                </p>
              </div>
            )}

            {/* DESKTOP (>= md): Cartão contextual do polo selecionado preservado intacto */}
            {selectedPoi && (
              <div className="hidden md:block absolute bottom-3 left-3 max-w-sm z-10 rounded-lg bg-[#09090B]/92 backdrop-blur-md border border-[#D4AF37]/40 p-3.5 shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#D4AF37]">
                      {selectedPoi.categoryLabel} · {selectedPoi.distanceLabel}
                    </p>
                    <p className="text-sm font-semibold text-[#F8F6F0] mt-0.5">
                      {selectedPoi.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPoiId('')}
                    aria-label="Fechar detalhes do polo"
                    className="p-1 rounded text-[#A8A29E] hover:text-[#F8F6F0] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-[#C8C3BA] mt-1 leading-snug">
                  {selectedPoi.highlight}
                </p>
                <p className="text-[11px] font-mono text-[#78716C] mt-1.5 tabular-nums">
                  {selectedPoi.coords.lat.toFixed(5)},{' '}
                  {selectedPoi.coords.lng.toFixed(5)} · {selectedPoi.driveOrWalkNote}
                </p>
              </div>
            )}
          </div>

          {/* Lista de vetores de valorização clicáveis */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E0E12] p-5">
            <div>
              <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-white/8">
                <span className="text-xs font-medium text-[#E7E5E0]">
                  Vetores de Valorização
                </span>
                <span className="text-xs font-mono tabular-nums text-[#A8A29E]">
                  {visiblePois.length} pontos
                </span>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {visiblePois.map((poi) => {
                  const isActive = poi.id === selectedPoi?.id;
                  return (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() => setSelectedPoiId(poi.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#D4AF37]/12 border-[#D4AF37]/50'
                          : 'bg-white/[0.02] border-white/6 hover:border-white/18'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-[#F8F6F0]">
                          {poi.name}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-[#D4AF37] whitespace-nowrap shrink-0">
                          {poi.distanceLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#A8A29E] mt-1 leading-snug">
                        {poi.highlight}
                      </p>
                      <div className="text-[11px] text-[#78716C] mt-1.5 font-mono">
                        {poi.categoryLabel} · {poi.driveOrWalkNote}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-white/8 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#C8C3BA] min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="truncate">Av. Antônio J. Tavares, 155</span>
              </div>
              <a
                href={getGoogleMapsPlaceUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:text-[#F2D57E] whitespace-nowrap shrink-0"
              >
                <span>Ver no Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
