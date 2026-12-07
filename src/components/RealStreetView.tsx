import React, { useState, useCallback } from 'react';
import { ExternalLink, RotateCcw } from 'lucide-react';
import {
  MERCADO_VILA_PROPERTY,
  MERCADO_VILA_STREET_VIEW_CAMERA,
  MERCADO_VILA_STREET_VIEW_PRESETS,
  StreetViewCameraPreset,
  getGoogleMapsPlaceUrl,
  getGoogleMapsStreetViewUrl,
} from '../penhaConfig';

interface RealStreetViewProps {
  className?: string;
  compact?: boolean;
}

function buildStreetViewEmbedUrl(preset: StreetViewCameraPreset): string {
  const { lat, lng } = preset.coords;
  return `https://maps.google.com/maps?layer=c&cbll=${lat},${lng}&cbp=12,${preset.heading},0,0,${preset.pitch}&hl=pt-BR&output=svembed`;
}

function buildSatelliteEmbedUrl(): string {
  const { lat, lng } = MERCADO_VILA_PROPERTY.coords;
  return `https://maps.google.com/maps?q=${lat},${lng}&ll=${lat},${lng}&z=19&t=k&hl=pt-BR&output=embed`;
}

export const RealStreetView: React.FC<RealStreetViewProps> = ({
  className = 'w-full h-full',
  compact = false,
}) => {
  const [embedMode, setEmbedMode] = useState<'streetview' | 'satellite'>('streetview');
  const [activePresetId, setActivePresetId] = useState<StreetViewCameraPreset['id']>(
    MERCADO_VILA_STREET_VIEW_CAMERA.id
  );
  const [reloadKey, setReloadKey] = useState<number>(1);
  const [loaded, setLoaded] = useState<boolean>(false);

  const activePreset =
    MERCADO_VILA_STREET_VIEW_PRESETS.find((p) => p.id === activePresetId) ??
    MERCADO_VILA_STREET_VIEW_CAMERA;

  const iframeSrc =
    embedMode === 'streetview'
      ? buildStreetViewEmbedUrl(activePreset)
      : buildSatelliteEmbedUrl();

  const handleResetView = useCallback(() => {
    setActivePresetId(MERCADO_VILA_STREET_VIEW_CAMERA.id);
    setLoaded(false);
    setReloadKey((k) => k + 1);
  }, []);

  const handleSelectPreset = useCallback((presetId: StreetViewCameraPreset['id']) => {
    setEmbedMode('streetview');
    setActivePresetId((prev) => {
      if (prev !== presetId) {
        setLoaded(false);
      }
      return presetId;
    });
    setReloadKey((k) => k + 1);
  }, []);

  const handleSwitchMode = useCallback((next: 'streetview' | 'satellite') => {
    setEmbedMode((prev) => {
      if (prev !== next) {
        setLoaded(false);
      }
      return next;
    });
  }, []);

  return (
    <div className={`relative overflow-hidden bg-[#0D0D10] ${className}`}>
      <iframe
        key={`${embedMode}-${activePreset.id}-${reloadKey}`}
        src={iframeSrc}
        title="Fachada Real: Mercado Vila (Av. Antônio J. Tavares, 155 - Centro, Penha - SC)"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        onLoad={() => setLoaded(true)}
        className="w-full h-full min-h-[240px] border-0"
      />

      {!loaded && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0D0D10]/90 text-center px-6">
          <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#D4AF37] animate-spin mb-3" />
          <p className="text-xs font-medium text-[#E7E5E0]">
            Carregando fachada na Av. Antônio J. Tavares, 155
          </p>
          <p className="text-[11px] font-mono tabular-nums text-[#A8A29E] mt-1">
            {activePreset.coords.lat}, {activePreset.coords.lng} · {activePreset.heading}°
          </p>
        </div>
      )}

      {/* Barra flutuante superior direita */}
      <div className="absolute top-2.5 right-2.5 md:top-3 md:right-3 z-10 flex items-center gap-1 md:gap-1.5">
        {!compact && (
          <div className="inline-flex items-center p-0.5 rounded-md bg-[#09090B]/85 border border-white/15 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => handleSwitchMode('streetview')}
              className={`px-2 py-1 rounded text-[10px] md:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                embedMode === 'streetview'
                  ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                  : 'text-[#C8C3BA] hover:text-[#F8F6F0]'
              }`}
            >
              <span className="hidden md:inline">Street View </span>360°
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('satellite')}
              className={`px-2 py-1 rounded text-[10px] md:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                embedMode === 'satellite'
                  ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                  : 'text-[#C8C3BA] hover:text-[#F8F6F0]'
              }`}
            >
              <span className="hidden md:inline">Google </span>Satélite
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleResetView}
          title="Alinhar câmera na Av. Antônio J. Tavares de frente para o Mercado Vila"
          className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 rounded-md bg-[#09090B]/85 hover:bg-[#16161B] border border-white/15 text-[#F8F6F0] text-[11px] font-medium backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3 h-3 text-[#D4AF37]" />
          <span className="hidden md:inline">Alinhar Fachada</span>
        </button>

        <a
          href={
            embedMode === 'streetview'
              ? getGoogleMapsStreetViewUrl(activePreset)
              : getGoogleMapsPlaceUrl()
          }
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir Street View 360° no Google Maps"
          className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 rounded-md bg-[#09090B]/85 hover:bg-[#16161B] border border-white/15 text-[#F8F6F0] text-[11px] font-medium backdrop-blur-sm transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
          <span className="hidden md:inline">Abrir 360°</span>
        </a>
      </div>

      {/* Botões rápidos de ajuste fino de ângulo na Av. Antônio J. Tavares */}
      {embedMode === 'streetview' && (
        <div className="absolute bottom-2.5 left-2.5 md:bottom-3 md:left-3 z-10 inline-flex items-center gap-1 p-0.5 md:p-1 rounded-md bg-[#09090B]/85 border border-white/15 backdrop-blur-sm">
          {MERCADO_VILA_STREET_VIEW_PRESETS.map((preset) => {
            const isActive = preset.id === activePreset.id;
            const mobileLabel = preset.id === 'frente' ? 'Frente' : 'Esquina';
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`px-2 py-1 rounded text-[10px] md:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                    : 'text-[#D6D3CD] hover:text-[#F8F6F0] hover:bg-white/10'
                }`}
              >
                <span className="md:hidden">{mobileLabel}</span>
                <span className="hidden md:inline">{preset.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
