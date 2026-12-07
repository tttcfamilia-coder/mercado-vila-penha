import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  MessageCircle,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import {
  MERCADO_VILA_PROPERTY,
  buildWhatsAppNegotiationUrl,
  getGoogleMapsPlaceUrl,
  getGoogleMapsStreetViewUrl,
} from '../penhaConfig';
import {
  buildParcelPolygonGeoJson,
  createMapLibreSatelliteStyle,
} from '../lib/maplibreStyles';
import { RealStreetView } from './RealStreetView';
import {
  PropertyModuleId,
  PropertyXRayBlueprint,
  ThesisTechnicalDiagram,
} from './ArchitecturalDiagrams';
import { EconomicMapSection } from './EconomicMapSection';

interface DealRoomMemorandumProps {
  onReplayDroneFlight: () => void;
}

const HeroSatelliteMap: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: createMapLibreSatelliteStyle('hybrid', false),
      center: [
        MERCADO_VILA_PROPERTY.coords.lng,
        MERCADO_VILA_PROPERTY.coords.lat,
      ],
      zoom: 18.4,
      pitch: 46,
      bearing: -18,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: true }),
      'top-right'
    );

    const pinEl = document.createElement('div');
    pinEl.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="
          padding:6px 12px;
          border-radius:7px;
          background:rgba(9,9,11,0.95);
          border:1.5px solid #D4AF37;
          color:#F8F6F0;
          font-family:'Plus Jakarta Sans',system-ui,sans-serif;
          font-size:12px;
          font-weight:700;
          box-shadow:0 10px 26px rgba(0,0,0,0.75);
          white-space:nowrap;
        ">Mercado Vila · Nº 155 · 900 m²</div>
        <div style="
          width:10px;
          height:10px;
          background:#D4AF37;
          transform:rotate(45deg);
          margin-top:-6px;
        "></div>
      </div>
    `;

    const marker = new maplibregl.Marker({
      element: pinEl,
      anchor: 'bottom',
    })
      .setLngLat([
        MERCADO_VILA_PROPERTY.coords.lng,
        MERCADO_VILA_PROPERTY.coords.lat,
      ])
      .addTo(map);

    map.on('load', () => {
      map.addSource('hero-parcel', {
        type: 'geojson',
        data: buildParcelPolygonGeoJson(),
      });
      map.addLayer({
        id: 'hero-parcel-extrusion',
        type: 'fill-extrusion',
        source: 'hero-parcel',
        paint: {
          'fill-extrusion-color': '#D4AF37',
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-opacity': 0.32,
        },
      });
      map.addLayer({
        id: 'hero-parcel-outline',
        type: 'line',
        source: 'hero-parcel',
        paint: {
          'line-color': '#F2D57E',
          'line-width': 2.8,
        },
      });
    });

    map.on('error', () => {});

    return () => {
      marker.remove();
      map.remove();
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
};

const ASSET_MODULES: Array<{
  id: PropertyModuleId;
  index: string;
  title: string;
  subtitle: string;
  role: string;
  details: string;
}> = [
  {
    id: 'mercado',
    index: '01',
    title: 'Mercado Vila · Pavimento Térreo',
    subtitle: 'Frente direta para a Av. Antônio J. Tavares, 155',
    role: 'Operação comercial consolidada',
    details:
      'Salão comercial de alta visibilidade no principal corredor bancário e varejista do Centro de Penha. Acesso plano para clientes, carga e descarga, posicionado a 300 m da Prefeitura e da Orla Central.',
  },
  {
    id: 'casa',
    index: '02',
    title: 'Residência Superior · 2º Pavimento',
    subtitle: 'Estrutura completa sobre a laje comercial',
    role: 'Moradia executiva ou conversão corporativa',
    details:
      'Casa ampla no pavimento superior que pode atender moradia do operador, sede administrativa da operação ou ser convertida em consultórios, escritórios contábeis/jurídicos ou locação independente.',
  },
  {
    id: 'marcenaria',
    index: '03',
    title: 'Marcenaria Anexa Locada',
    subtitle: 'Contrato de locação em vigor dentro do lote de 900 m²',
    role: 'Zero Carry Cost imediato',
    details:
      'Área anexa já alugada gerando fluxo de caixa recorrente desde o primeiro dia. Absorve custos fixos de manutenção e IPTU enquanto o investidor aprova projeto de incorporação ou negocia rede âncora.',
  },
];

const INVESTMENT_THESES: Array<{
  number: string;
  title: string;
  subtitle: string;
  variant: 'vertical' | 'stripmall' | 'renda';
  metrics: string;
  body: string;
  bullets: string[];
}> = [
  {
    number: '01',
    title: 'Incorporação Vertical Mista',
    subtitle: 'Embasamento comercial + torre residencial de alto giro',
    variant: 'vertical',
    metrics: 'Terreno 900 m² · Eixo Central · Demanda anual + turística',
    body: 'Terreno plano de 900 m² raro no miolo urbano consolidado de Penha. Permite projetar lojas térreas voltadas para a Av. Antônio J. Tavares somadas a pavimentos de apartamentos ou studios atendendo moradores permanentes e demanda do Beto Carrero World.',
    bullets: [
      'Liquidez elevada de lojas térreas no corredor bancário',
      'Proximidade a pé da Prefeitura (300 m) e Orla Central (300 m)',
      'Receita ativa no terreno reduz custo de carrego durante aprovação',
    ],
  },
  {
    number: '02',
    title: 'Strip Mall & Rede Âncora (Built-to-Suit)',
    subtitle: 'Farmácias, agências, clínicas ou atacarejo de bairro',
    variant: 'stripmall',
    metrics: 'Frente comercial ampla · Estacionamento frontal · Contratos atípicos',
    body: 'A testada voltada à principal avenida central favorece implantação horizontal rápida para grandes redes de varejo nacional, farmácias de grande porte ou centro médico com recuo de vagas diretas na porta.',
    bullets: [
      'Capex controlado com rápido prazo de obra e locação',
      'Localização em frente ao fluxo bancário e comercial consolidado',
      'Potencial de contratos de longo prazo com inquilinos AAA',
    ],
  },
  {
    number: '03',
    title: 'Operação Comercial + Renda Patrimonial',
    subtitle: 'Exploração imediata com Zero Carry Cost e valorização do m²',
    variant: 'renda',
    metrics: 'R$ 5.000 / m² · 3 frentes de monetização no mesmo imóvel',
    body: 'Para investidores patrimoniais ou operadores varejistas que buscam caixa imediato e reserva de terra estratégica (land banking) em um dos municípios que mais crescem no Litoral Norte catarinense.',
    bullets: [
      'Continuidade operacional ou locação do salão do Mercado Vila',
      'Locação ativa da marcenaria anexa garantindo carrego coberto',
      'Casa superior pronta para uso próprio ou renda complementar',
    ],
  },
];

function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export const DealRoomMemorandum: React.FC<DealRoomMemorandumProps> = ({
  onReplayDroneFlight,
}) => {
  const [heroMediaMode, setHeroMediaMode] = useState<'split' | 'satellite' | 'streetview'>('split');
  const [activeModule, setActiveModule] = useState<PropertyModuleId>('mercado');

  // Simulador de composição da proposta (R$ 4.500.000 · máximo 1 apto 3 quartos + saldo em dinheiro)
  const [includeApartment, setIncludeApartment] = useState<boolean>(false);
  const [apartmentValue, setApartmentValue] = useState<number>(900_000);

  const cashPortion = useMemo(
    () =>
      includeApartment
        ? Math.max(0, MERCADO_VILA_PROPERTY.askingPriceBRL - apartmentValue)
        : MERCADO_VILA_PROPERTY.askingPriceBRL,
    [includeApartment, apartmentValue]
  );

  // Formulário validado da Mesa de Negociação
  const [investorName, setInvestorName] = useState('');
  const [investorProfile, setInvestorProfile] = useState('Investidor / Family Office');
  const [investorPhone, setInvestorPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const composedProposalSummary = useMemo(() => {
    if (!includeApartment) {
      return `Pagamento em dinheiro (${formatBRL(MERCADO_VILA_PROPERTY.askingPriceBRL)})`;
    }
    return `1 apartamento de 3 quartos estimado em ${formatBRL(apartmentValue)} + saldo de ${formatBRL(cashPortion)} em dinheiro (total ${formatBRL(MERCADO_VILA_PROPERTY.askingPriceBRL)})`;
  }, [includeApartment, apartmentValue, cashPortion]);

  const handleSubmitNegotiation = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = investorName.trim();
    const digitsPhone = investorPhone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Informe seu nome completo para registrar a tratativa.');
      return;
    }
    if (digitsPhone.length < 10) {
      setFormError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }

    setFormError(null);
    const fullMessage = [
      `Olá! Sou ${trimmedName} (${investorProfile}).`,
      `Tenho interesse no ativo Mercado Vila (Av. Antônio J. Tavares, 155, Centro, Penha/SC · 900 m² · R$ 4.500.000,00).`,
      `Estrutura de proposta simulada: ${composedProposalSummary}.`,
      `Contato: ${investorPhone.trim()}.`,
      notes.trim() ? `Observações: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const waUrl = buildWhatsAppNegotiationUrl(fullMessage);
    setSubmittedUrl(waUrl);
  };

  return (
    <div className="min-h-screen w-full bg-[#09090B] text-[#F8F6F0]">
      {/* TOP BAR CONTRACT: EXATAMENTE 3 ZONAS EM UMA LINHA */}
      <header className="sticky top-0 z-30 bg-[#09090B]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Brand wordmark único */}
          <a
            href="#ativo"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F8F6F0] hover:text-[#E5C158] transition-colors whitespace-nowrap shrink-0"
          >
            Mercado Vila
          </a>

          {/* Zona 2: 5 links limpos em linha única */}
          <nav
            aria-label="Seções do memorando executivo"
            className="hidden lg:flex items-center gap-6 text-xs font-medium text-[#C8C3BA]"
          >
            <a
              href="#ativo"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap shrink-0"
            >
              Ativo
            </a>
            <a
              href="#raio-x"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap shrink-0"
            >
              Raio-X 900 m²
            </a>
            <a
              href="#teses"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap shrink-0"
            >
              Teses
            </a>
            <a
              href="#mapa-economico"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap shrink-0"
            >
              Mapa Econômico
            </a>
            <a
              href="#condicoes"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap shrink-0"
            >
              Condições
            </a>
          </nav>

          {/* Zona 3: 1 ação principal */}
          <button
            type="button"
            onClick={onReplayDroneFlight}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#09090B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plane className="w-3.5 h-3.5 shrink-0" />
            <span>Refazer Voo de Drone por Penha</span>
          </button>
        </div>
      </header>

      <main>
        {/* SEÇÃO 01: HERO EXECUTIVO: SATÉLITE REAL ULTRA-ZOOM + STREET VIEW REAL (ZERO FOTOS FALSAS) */}
        <section id="ativo" className="pt-12 sm:pt-16 pb-16 sm:pb-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-3xl">
                {/* Metadados editoriais limpos sem pills */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D4AF37] mb-3.5">
                  <span>Memorando Executivo</span>
                  <span aria-hidden="true" className="text-white/25">/</span>
                  <span className="text-[#C8C3BA]">
                    Av. Antônio J. Tavares, 155 · Centro, Penha - SC
                  </span>
                  <span aria-hidden="true" className="text-white/25">/</span>
                  <span className="text-[#A8A29E] tabular-nums">
                    -26.7706744, -48.6437108
                  </span>
                </div>

                <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.9rem)] leading-[1.06] font-semibold text-[#F8F6F0] tracking-[-0.015em] text-balance">
                  Ativo comercial de 900 m² no eixo bancário e central de Penha.
                </h1>

                <p className="text-sm sm:text-base text-[#C8C3BA] leading-relaxed mt-4 max-w-2xl">
                  Terreno urbano consolidado no Centro (não é área beira-mar nem
                  edifício pronto) composto pelo Mercado Vila no térreo, casa
                  estruturada no pavimento superior e marcenaria anexa já locada
                  garantindo Zero Carry Cost, a apenas 300 m da Prefeitura e da
                  Orla Central.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="#negociacao"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#09090B] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Iniciar Tratativa Direta</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href={getGoogleMapsPlaceUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/14 hover:border-[#D4AF37]/50 text-[#F8F6F0] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-4 h-4 text-[#D4AF37]" />
                  <span>Verificar no Google Maps</span>
                </a>
              </div>
            </div>

            {/* Controle de visualização real: Dividido / Satélite Ultra-Zoom / Street View */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-xs text-[#A8A29E]">
                <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>
                  Imagens reais oficiais do Google Maps e Street View travadas na
                  coordenada exata do imóvel
                </span>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#121216] border border-white/10">
                {[
                  { id: 'split', label: 'Satélite + Street View' },
                  { id: 'satellite', label: 'Satélite Ultra-Zoom' },
                  { id: 'streetview', label: 'Fachada 360°' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setHeroMediaMode(opt.id as 'split' | 'satellite' | 'streetview')
                    }
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      heroMediaMode === opt.id
                        ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                        : 'text-[#C8C3BA] hover:text-[#F8F6F0]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Viewport Real de Satélite + Street View (ZERO FOTOS FALSAS) */}
            <div
              className={`grid gap-4 items-stretch ${
                heroMediaMode === 'split'
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {(heroMediaMode === 'split' || heroMediaMode === 'satellite') && (
                <div className="relative rounded-xl overflow-hidden border border-white/12 bg-[#0D0D10] h-[380px] sm:h-[440px]">
                  <HeroSatelliteMap />
                  <div className="hidden md:block pointer-events-none absolute bottom-3 left-3 z-10 px-3 py-1.5 rounded-md bg-[#09090B]/88 border border-white/12 text-[11px] font-mono tabular-nums text-[#E7E5E0]">
                    Satélite Real 3D (ArcGIS World Imagery) · Polígono 900 m²
                  </div>
                </div>
              )}

              {(heroMediaMode === 'split' || heroMediaMode === 'streetview') && (
                <div className="relative rounded-xl overflow-hidden border border-white/12 bg-[#0D0D10] h-[380px] sm:h-[440px]">
                  <RealStreetView className="w-full h-full" />
                  <div className="hidden md:block pointer-events-none absolute top-3 left-3 z-10 px-3 py-1.5 rounded-md bg-[#09090B]/88 border border-white/12 text-[11px] font-mono text-[#E7E5E0]">
                    Street View Real · Fachada Mercado Vila (Av. Antônio J. Tavares, 155)
                  </div>
                </div>
              )}
            </div>

            {/* Faixa de 4 KPIs em largura total abaixo do Hero */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              {[
                {
                  label: 'Área Total do Terreno',
                  value: '900 m²',
                  detail: 'Testada comercial na Av. Antônio J. Tavares, 155',
                },
                {
                  label: 'Valor do Ativo',
                  value: 'R$ 4.500.000',
                  detail: 'R$ 5.000 / m² · Não aceita permuta 100%',
                },
                {
                  label: 'Estrutura de Carrego',
                  value: 'Zero Carry Cost',
                  detail: 'Mercado + Casa superior + Marcenaria locada',
                },
                {
                  label: 'Centralidade Real',
                  value: '300 metros',
                  detail: 'Da Prefeitura Municipal e da Orla Central',
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-white/10 bg-[#0E0E12] p-5"
                >
                  <p className="text-xs text-[#A8A29E]">{kpi.label}</p>
                  <p className="font-display text-3xl font-semibold text-[#F8F6F0] mt-1.5 tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-xs text-[#C8C3BA] mt-1.5 leading-snug">
                    {kpi.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SEÇÃO 02: RAIO-X DOS 900 m² (PLANTA E CORTE TÉCNICO SVG + MÓDULOS INTERATIVOS) */}
        <section id="raio-x" className="py-20 sm:py-24 border-t border-white/8">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] mb-3">
                <span>02. Raio-X do Ativo</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="text-[#A8A29E]">
                  Composição Física e Fluxo de Caixa Atual
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F6F0] tracking-tight text-balance">
                Três núcleos integrados nos 900 m² com Zero Carry Cost.
              </h2>
              <p className="text-sm sm:text-base text-[#C8C3BA] leading-relaxed mt-3">
                Clique em cada núcleo na planta técnica ou nos cartões ao lado
                para inspecionar como o imóvel combina operação comercial
                consolidada, área residencial superior e renda ativa de locação.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <PropertyXRayBlueprint
                  activeModule={activeModule}
                  onSelectModule={setActiveModule}
                />
              </div>

              <div className="lg:col-span-5 space-y-3">
                {ASSET_MODULES.map((mod) => {
                  const isActive = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setActiveModule(mod.id)}
                      className={`w-full text-left rounded-xl p-5 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#14141A] border-[#D4AF37]/60'
                          : 'bg-[#0E0E12] border-white/10 hover:border-white/22'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono mb-1.5">
                        <span className="text-[#D4AF37]">
                          {mod.index}. {mod.role}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold text-[#F8F6F0]">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-[#A8A29E] mt-0.5">
                        {mod.subtitle}
                      </p>
                      <p className="text-sm text-[#D6D3CD] leading-relaxed mt-3">
                        {mod.details}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO 03: AS 3 TESES DE EXPLORAÇÃO (DIAGRAMAS TÉCNICOS LIMPOS, SEM FOTOS FALSAS) */}
        <section id="teses" className="py-20 sm:py-24 border-t border-white/8">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] mb-3">
                <span>03. Teses de Exploração</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="text-[#A8A29E]">
                  Opcionalidade Real de Desenvolvimento ou Renda
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F6F0] tracking-tight text-balance">
                Três caminhos estratégicos para extrair valor do terreno.
              </h2>
              <p className="text-sm sm:text-base text-[#C8C3BA] leading-relaxed mt-3">
                Sem promessas ilustrativas desconectadas da realidade física:
                cada tese abaixo é representada por seu esquema técnico de
                implantação sobre o lote de 900 m² na Av. Antônio J. Tavares,
                155.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {INVESTMENT_THESES.map((thesis, idx) => (
                <article
                  key={thesis.number}
                  className={`rounded-xl border border-white/10 bg-[#0E0E12] p-6 flex flex-col justify-between ${
                    idx === 0 ? 'lg:col-span-12' : 'lg:col-span-6'
                  }`}
                >
                  <div
                    className={
                      idx === 0
                        ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'
                        : 'space-y-5'
                    }
                  >
                    <div className={idx === 0 ? 'lg:col-span-5' : ''}>
                      <ThesisTechnicalDiagram variant={thesis.variant} />
                    </div>

                    <div className={idx === 0 ? 'lg:col-span-7' : ''}>
                      <div className="text-xs font-mono text-[#D4AF37] mb-2">
                        {thesis.number}. {thesis.metrics}
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8F6F0] leading-tight">
                        {thesis.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#A8A29E] mt-1">
                        {thesis.subtitle}
                      </p>
                      <p className="text-sm text-[#D6D3CD] leading-relaxed mt-3">
                        {thesis.body}
                      </p>

                      <ul className="mt-4 pt-4 border-t border-white/8 space-y-2 text-xs sm:text-sm text-[#E7E5E0]">
                        {thesis.bullets.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SEÇÃO 04: MAPA ECONÔMICO CRAVADO EM -26.7706744, -48.6437108 */}
        <EconomicMapSection />

        {/* SEÇÃO 05: CONDIÇÕES COMERCIAIS E SIMULADOR DE COMPOSIÇÃO */}
        <section id="condicoes" className="py-20 sm:py-24 border-t border-white/8">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Termos objetivos da operação */}
              <div className="lg:col-span-6">
                <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] mb-3">
                  <span>05. Estrutura da Transação</span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span className="text-[#A8A29E]">Termos Comerciais Claros</span>
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F6F0] tracking-tight text-balance">
                  R$ 4.500.000,00 com transparência total de negociação.
                </h2>
                <p className="text-sm sm:text-base text-[#C8C3BA] leading-relaxed mt-4">
                  Proprietário analisa propostas objetivas em dinheiro ou
                  composição parcial estruturada dentro dos limites abaixo,
                  evitando desgaste de mesa e acelerando o fechamento.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="rounded-xl border border-white/10 bg-[#0E0E12] p-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-xs text-[#A8A29E]">
                        Valor Total do Ativo (900 m²)
                      </span>
                      <span className="font-mono text-xs text-[#D4AF37] tabular-nums">
                        R$ 5.000 / m²
                      </span>
                    </div>
                    <p className="font-display text-4xl font-semibold text-[#F8F6F0] mt-1 tabular-nums">
                      R$ 4.500.000,00
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0E0E12] p-5 space-y-3">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#F8F6F0]">
                          Parte em imóvel limitada a 1 unidade
                        </p>
                        <p className="text-xs sm:text-sm text-[#C8C3BA] mt-0.5 leading-relaxed">
                          Aceita-se no máximo 1 apartamento de 3 quartos (sujeito
                          à avaliação de liquidez e localização) + saldo restante
                          obrigatoriamente em dinheiro.
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/8 flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#E5C158] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#F8F6F0]">
                          Sem permuta 100%
                        </p>
                        <p className="text-xs sm:text-sm text-[#C8C3BA] mt-0.5 leading-relaxed">
                          Propostas de permuta integral por área construída
                          futura (100% em unidades a construir) não serão
                          consideradas.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Simulador interativo de composição da proposta */}
              <div className="lg:col-span-6 rounded-xl border border-[#D4AF37]/30 bg-[#0E0E12] p-6 sm:p-8">
                <p className="text-xs font-mono text-[#D4AF37] mb-1">
                  SIMULADOR DE PROPOSTA
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8F6F0]">
                  Estruture sua composição financeira
                </h3>
                <p className="text-xs sm:text-sm text-[#A8A29E] mt-1.5">
                  Os valores abaixo são enviados automaticamente para a mesa de
                  negociação no WhatsApp.
                </p>

                {/* Seletor de modalidade */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-lg bg-[#09090B] border border-white/10 mt-6">
                  <button
                    type="button"
                    onClick={() => setIncludeApartment(false)}
                    className={`px-3 py-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      !includeApartment
                        ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                        : 'text-[#C8C3BA] hover:text-[#F8F6F0]'
                    }`}
                  >
                    100% em Dinheiro
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeApartment(true)}
                    className={`px-3 py-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      includeApartment
                        ? 'bg-[#D4AF37] text-[#09090B] font-semibold'
                        : 'text-[#C8C3BA] hover:text-[#F8F6F0]'
                    }`}
                  >
                    1 Apto 3 Quartos + Dinheiro
                  </button>
                </div>

                {includeApartment && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <label
                        htmlFor="apto-range"
                        className="text-[#D6D3CD] font-medium"
                      >
                        Valor estimado do apartamento de 3 quartos (máx. 1 unidade)
                      </label>
                      <span className="font-mono tabular-nums text-[#F2D57E] font-semibold">
                        {formatBRL(apartmentValue)}
                      </span>
                    </div>
                    <input
                      id="apto-range"
                      type="range"
                      min={450000}
                      max={1800000}
                      step={50000}
                      value={apartmentValue}
                      onChange={(e) => setApartmentValue(Number(e.target.value))}
                      className="w-full accent-[#D4AF37] cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#78716C] mt-1">
                      <span>R$ 450 mil</span>
                      <span>R$ 1,8 milhão</span>
                    </div>
                  </div>
                )}

                {/* Resumo numérico tabular */}
                <div className="mt-6 pt-5 border-t border-white/10 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#A8A29E]">
                      Parte em imóvel (máx. 1 apto 3 quartos)
                    </span>
                    <span className="font-mono tabular-nums text-[#F8F6F0]">
                      {includeApartment ? formatBRL(apartmentValue) : 'R$ 0'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A8A29E]">
                      Saldo obrigatório em dinheiro
                    </span>
                    <span className="font-mono tabular-nums text-[#D4AF37] font-semibold">
                      {formatBRL(cashPortion)}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="font-semibold text-[#F8F6F0]">
                      Valor total da oferta
                    </span>
                    <span className="font-mono tabular-nums text-base font-bold text-[#F8F6F0]">
                      {formatBRL(MERCADO_VILA_PROPERTY.askingPriceBRL)}
                    </span>
                  </div>
                </div>

                <a
                  href="#negociacao"
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/12 text-[#F8F6F0] text-xs font-semibold transition-colors"
                >
                  <span>Levar esta composição para a Mesa de Negociação</span>
                  <ArrowUpRight className="w-4 h-4 text-[#D4AF37]" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO 06: MESA DE NEGOCIAÇÃO VIA WHATSAPP */}
        <section id="negociacao" className="py-20 sm:py-24 border-t border-white/8">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] mb-3">
                  <span>06. Mesa de Negociação</span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span className="text-[#A8A29E]">Atendimento Direto</span>
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F6F0] tracking-tight text-balance">
                  Agende visita técnica ou solicite a documentação do ativo.
                </h2>
                <p className="text-sm sm:text-base text-[#C8C3BA] leading-relaxed mt-4">
                  Atendimento reservado para investidores, incorporadoras e
                  operadores interessados no lote de 900 m² na Av. Antônio J.
                  Tavares, 155.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href={buildWhatsAppNegotiationUrl(
                      `Olá! Quero falar sobre o Mercado Vila (Av. Antônio J. Tavares, 155 - Centro, Penha/SC · 900 m²). Composição de interesse: ${composedProposalSummary}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Falar Direto pelo WhatsApp</span>
                  </a>

                  <p className="text-xs text-[#78716C] font-mono tabular-nums">
                    WhatsApp Comercial: +55 (47) 99644-0690 · Penha - SC
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#0E0E12] p-6 sm:p-8">
                <form onSubmit={handleSubmitNegotiation} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="inv-name"
                        className="block text-xs font-medium text-[#D6D3CD] mb-1.5"
                      >
                        Nome completo
                      </label>
                      <input
                        id="inv-name"
                        type="text"
                        required
                        value={investorName}
                        onChange={(e) => setInvestorName(e.target.value)}
                        placeholder="Ex.: Ricardo Almeida"
                        className="w-full rounded-lg bg-[#09090B] border border-white/12 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F6F0] placeholder:text-[#78716C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inv-phone"
                        className="block text-xs font-medium text-[#D6D3CD] mb-1.5"
                      >
                        WhatsApp / Telefone com DDD
                      </label>
                      <input
                        id="inv-phone"
                        type="tel"
                        required
                        value={investorPhone}
                        onChange={(e) => setInvestorPhone(e.target.value)}
                        placeholder="(47) 99999-9999"
                        className="w-full rounded-lg bg-[#09090B] border border-white/12 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F6F0] placeholder:text-[#78716C] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inv-profile"
                      className="block text-xs font-medium text-[#D6D3CD] mb-1.5"
                    >
                      Perfil do proponente
                    </label>
                    <select
                      id="inv-profile"
                      value={investorProfile}
                      onChange={(e) => setInvestorProfile(e.target.value)}
                      className="w-full rounded-lg bg-[#09090B] border border-white/12 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F6F0] focus:outline-none"
                    >
                      <option value="Investidor / Family Office">
                        Investidor / Family Office
                      </option>
                      <option value="Incorporadora / Construtora">
                        Incorporadora / Construtora
                      </option>
                      <option value="Rede Varejista / Operador Comercial">
                        Rede Varejista / Operador Comercial
                      </option>
                      <option value="Corretor / Consultor Imobiliário">
                        Corretor / Consultor Imobiliário
                      </option>
                    </select>
                  </div>

                  <div className="rounded-lg bg-[#09090B] border border-white/8 px-3.5 py-3 text-xs text-[#C8C3BA]">
                    <span className="text-[#A8A29E]">Composição selecionada: </span>
                    <span className="text-[#F8F6F0] font-medium">
                      {composedProposalSummary}
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="inv-notes"
                      className="block text-xs font-medium text-[#D6D3CD] mb-1.5"
                    >
                      Observações ou detalhes do apartamento de 3 quartos (opcional)
                    </label>
                    <textarea
                      id="inv-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Informe prazo desejado, solicitação de matrícula/zoneamento ou características do imóvel parcial..."
                      className="w-full rounded-lg bg-[#09090B] border border-white/12 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F6F0] placeholder:text-[#78716C] focus:outline-none resize-none"
                    />
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="text-xs text-amber-300 bg-amber-950/50 border border-amber-500/30 rounded-lg px-3.5 py-2.5"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#09090B] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Preparar Mensagem da Proposta</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>

                    {submittedUrl && (
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Enviar Agora no WhatsApp</span>
                      </a>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* RODAPÉ INSTITUCIONAL DISCRETO */}
      <footer className="border-t border-white/10 bg-[#070709] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#A8A29E]">
          <div>
            <p className="font-display text-lg font-semibold text-[#F8F6F0]">
              Mercado Vila
            </p>
            <p className="mt-1">
              {MERCADO_VILA_PROPERTY.address} · GPS{' '}
              <span className="font-mono tabular-nums">
                {MERCADO_VILA_PROPERTY.coords.lat}, {MERCADO_VILA_PROPERTY.coords.lng}
              </span>
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#78716C]">
              Google Place ID: {MERCADO_VILA_PROPERTY.placeId}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={getGoogleMapsStreetViewUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap"
            >
              Abrir Street View 360°
            </a>
            <span aria-hidden="true" className="text-white/20">·</span>
            <a
              href={getGoogleMapsPlaceUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F8F6F0] transition-colors whitespace-nowrap"
            >
              Abrir no Google Maps
            </a>
            <span aria-hidden="true" className="text-white/20">·</span>
            <button
              type="button"
              onClick={onReplayDroneFlight}
              className="text-[#D4AF37] hover:text-[#F2D57E] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Refazer Voo de Drone por Penha
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
