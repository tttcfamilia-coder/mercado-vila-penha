export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface DroneStop {
  id: string;
  stepNumber: number;
  stepLabel: string;
  shortLabel: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  coords: LatLngPoint;
  zoom: number;
  pitch: number;
  bearing: number;
  flightDurationMs: number;
  dwellDurationMs: number;
  isFinalLanding?: boolean;
}

export type EconomicPoiCategory = 'all' | 'centro' | 'praias' | 'logistica';

export interface EconomicPoi {
  id: string;
  name: string;
  category: Exclude<EconomicPoiCategory, 'all'>;
  categoryLabel: string;
  highlight: string;
  coords: LatLngPoint;
  distanceLabel: string;
  driveOrWalkNote: string;
  isSubjectProperty?: boolean;
}

// =============================================================================
// ATIVO IMOBILIÁRIO — COORDENADAS GPS EXATAS E TRAVADAS (SEM GEOCODING POR TEXTO)
// =============================================================================
export const MERCADO_VILA_PROPERTY = {
  name: 'Mercado Vila',
  legalTitle: 'Ativo Comercial & Terreno Urbano de 900 m²',
  address: 'Av. Antônio J. Tavares, 155 - Centro, Penha - SC, 88385-000',
  shortAddress: 'Av. Antônio J. Tavares, 155 · Centro, Penha - SC',
  cep: '88385-000',
  placeId: 'ChIJq59h1eDT2JQR_E-HsSIvtRQ',
  coords: {
    lat: -26.7706744,
    lng: -48.6437108,
  } as LatLngPoint,
  areaTotalSqm: 900,
  askingPriceBRL: 4_500_000,
  pricePerSqmBRL: 5_000,
  maxTradeInNote: 'Aceita no máximo 1 apartamento de 3 quartos + saldo restante em dinheiro',
  noFullSwapRule: 'Não aceita permuta 100%',
} as const;

// Atendimento direto da Mesa de Negociação via WhatsApp (DDI + DDD + número)
export const WHATSAPP_PHONE = '5547996440690';

export function buildWhatsAppNegotiationUrl(customMessage?: string): string {
  const defaultMsg =
    'Olá! Acabei de explorar o voo panorâmico 3D e o Deal Room do Mercado Vila (Av. Antônio J. Tavares, 155 - Centro, Penha/SC · 900 m² · R$ 4.500.000,00) e gostaria de receber o dossiê completo para iniciar tratativas.';
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    customMessage || defaultMsg
  )}`;
}

// Coordenada exclusiva da câmera do Street View posicionada na pista da Av. Antônio J. Tavares
// bem em frente à fachada principal do Mercado Vila (evitando snap para rua lateral)
export interface StreetViewCameraPreset {
  id: 'frente' | 'esquina';
  label: string;
  coords: LatLngPoint;
  heading: number;
  pitch: number;
  fov: number;
}

export const MERCADO_VILA_STREET_VIEW_CAMERA: StreetViewCameraPreset = {
  id: 'frente',
  label: 'Frente Mercado',
  coords: {
    lat: -26.770775,
    lng: -48.643605,
  },
  heading: 320,
  pitch: 0,
  fov: 80,
};

export const MERCADO_VILA_STREET_VIEW_PRESETS: readonly StreetViewCameraPreset[] = [
  MERCADO_VILA_STREET_VIEW_CAMERA,
  {
    id: 'esquina',
    label: 'Vista Esquina / Marcenaria',
    coords: {
      lat: -26.770821,
      lng: -48.643814,
    },
    heading: 32,
    pitch: 0,
    fov: 80,
  },
] as const;

// Links oficiais travados nas coordenadas exatas e Place ID do Mercado Vila
export function getGoogleMapsPlaceUrl(): string {
  const { lat, lng } = MERCADO_VILA_PROPERTY.coords;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${MERCADO_VILA_PROPERTY.placeId}`;
}

export function getGoogleMapsStreetViewUrl(
  preset: Pick<StreetViewCameraPreset, 'coords' | 'heading' | 'pitch' | 'fov'> = MERCADO_VILA_STREET_VIEW_CAMERA
): string {
  const { coords, heading, pitch, fov } = preset;
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${coords.lat},${coords.lng}&heading=${Math.round(heading)}&pitch=${Math.round(pitch)}&fov=${Math.round(fov)}`;
}

/**
 * Distância geodésica exata (Haversine) em metros entre duas coordenadas.
 */
export function calculateDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistanceToProperty(origin: LatLngPoint): string {
  const meters = calculateDistanceMeters(origin, MERCADO_VILA_PROPERTY.coords);
  if (meters < 25) return '0 m · No terreno';
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m do terreno`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km do terreno`;
}

/**
 * Gera um polígono retangular georreferenciado (~900 m²: 27 m de frente x 33,4 m de profundidade)
 * alinhado ao eixo da Av. Antônio J. Tavares centrado em { lat: -26.7706744, lng: -48.6437108 }.
 */
export function getPropertyParcelPolygon(): Array<{
  lat: number;
  lng: number;
}> {
  const { lat, lng } = MERCADO_VILA_PROPERTY.coords;
  const halfWidthM = 13.5; // ~27m frente comercial
  const halfDepthM = 16.7; // ~33.4m profundidade (~900 m²)
  const rotationDeg = -18; // alinhamento aproximado ao eixo da avenida
  const rad = (rotationDeg * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);

  const metersPerDegLat = 110800;
  const metersPerDegLng = 111320 * Math.cos((lat * Math.PI) / 180);

  const localCorners: Array<[number, number]> = [
    [-halfWidthM, -halfDepthM],
    [halfWidthM, -halfDepthM],
    [halfWidthM, halfDepthM],
    [-halfWidthM, halfDepthM],
    [-halfWidthM, -halfDepthM],
  ];

  return localCorners.map(([dx, dy]) => {
    const rx = dx * cosR - dy * sinR;
    const ry = dx * sinR + dy * cosR;
    return {
      lat: lat + ry / metersPerDegLat,
      lng: lng + rx / metersPerDegLng,
    };
  });
}

// =============================================================================
// ROTEIRO OBRIGATÓRIO DO VOO DE DRONE 3D — 8 PARADAS COM COORDENADAS VERIFICADAS
// MapLibre GL 3D + Esri ArcGIS World Imagery (zero chave / zero cobrança)
// =============================================================================
export const DRONE_STOPS: DroneStop[] = [
  {
    id: 'aeroporto-nvt',
    stepNumber: 1,
    stepLabel: '01',
    shortLabel: 'Aeroporto NVT',
    category: 'Decolagem Regional',
    title: 'Aeroporto Internacional de Navegantes (NVT)',
    subtitle: 'Porta de entrada executiva e turística a poucos minutos de Penha',
    description:
      'Conectividade aérea direta com São Paulo, Rio de Janeiro, Brasília e Mercosul, facilitando visitas rápidas de investidores, incorporadores e redes varejistas.',
    coords: { lat: -26.8799, lng: -48.6514 },
    zoom: 14.3,
    pitch: 60,
    bearing: 12,
    flightDurationMs: 2600,
    dwellDurationMs: 4200,
  },
  {
    id: 'beto-carrero',
    stepNumber: 2,
    stepLabel: '02',
    shortLabel: 'Beto Carrero',
    category: 'Motor Econômico',
    title: 'Beto Carrero World',
    subtitle: 'Maior parque temático da América Latina · Fluxo anual contínuo',
    description:
      'Âncora turística que gera demanda constante fora da alta temporada de verão, sustentando comércio, serviços, hotelaria e valorização imobiliária em Penha.',
    coords: { lat: -26.8011, lng: -48.6175 },
    zoom: 15.4,
    pitch: 58,
    bearing: 345,
    flightDurationMs: 3600,
    dwellDurationMs: 4200,
  },
  {
    id: 'praia-vermelha',
    stepNumber: 3,
    stepLabel: '03',
    shortLabel: 'Praia Vermelha',
    category: 'Litoral Preservado',
    title: 'Praia Vermelha e Mirante da Praia Vermelha',
    subtitle: 'Cenário natural de alto padrão no litoral norte catarinense',
    description:
      'Natureza preservada, mirante panorâmico e atratividade residencial que elevam o ticket médio imobiliário de toda a península de Penha.',
    coords: { lat: -26.7972, lng: -48.5956 },
    zoom: 15.6,
    pitch: 62,
    bearing: 315,
    flightDurationMs: 3200,
    dwellDurationMs: 3800,
  },
  {
    id: 'praia-grande-vigia',
    stepNumber: 4,
    stepLabel: '04',
    shortLabel: 'Praia Grande',
    category: 'Orla Sul',
    title: 'Praia Grande, Praia do Poá e Ponta da Vigia',
    subtitle: 'Faixa costeira emblemática e vetor de desenvolvimento urbano',
    description:
      'Costões, trilhas e praias reconhecidas nacionalmente compõem o cinturão de lazer que atrai novos moradores e investidores qualificados.',
    coords: { lat: -26.7795, lng: -48.5985 },
    zoom: 15.7,
    pitch: 60,
    bearing: 285,
    flightDurationMs: 3200,
    dwellDurationMs: 3800,
  },
  {
    id: 'orla-armacao',
    stepNumber: 5,
    stepLabel: '05',
    shortLabel: 'Armação',
    category: 'Corredor Turístico',
    title: 'Praia da Armação e Capela São João Batista',
    subtitle: 'Av. São João, 1054 · Patrimônio histórico, orla e gastronomia',
    description:
      'Orla em terra firme junto à Capela São João Batista e à Praia do Trapiche, conectando o eixo gastronômico e hoteleiro diretamente ao Centro de Penha.',
    // Coordenada oficial verificada da Capela São João Batista (Av. São João, 1054 - Armação)
    coords: { lat: -26.7840139, lng: -48.6007377 },
    zoom: 16.7,
    pitch: 56,
    bearing: 215,
    flightDurationMs: 3200,
    dwellDurationMs: 3800,
  },
  {
    id: 'praia-alegre',
    stepNumber: 6,
    stepLabel: '06',
    shortLabel: 'Praia Alegre',
    category: 'Orla Norte',
    title: 'Praia Alegre e Molhe Beira-Mar',
    subtitle: 'Faixa de areia, calçadão e adensamento residencial junto ao Centro',
    description:
      'Bairro de águas calmas e forte demanda residencial permanente na orla, abastecido diariamente pelo comércio essencial e rede bancária da Av. Antônio J. Tavares.',
    // Coordenada oficial verificada na faixa de areia da Praia Alegre
    coords: { lat: -26.7718281, lng: -48.6594869 },
    zoom: 16.8,
    pitch: 56,
    bearing: 195,
    flightDurationMs: 3400,
    dwellDurationMs: 3800,
  },
  {
    id: 'centro-prefeitura',
    stepNumber: 7,
    stepLabel: '07',
    shortLabel: 'Prefeitura · 300 m',
    category: 'Eixo Bancário & Central',
    title: 'Prefeitura Municipal de Penha · Av. Nereu Ramos, 190',
    subtitle: 'Coração administrativo a ~360 m do Mercado Vila e da Orla Central',
    description:
      'Sede oficial da Prefeitura Municipal de Penha na Av. Nereu Ramos, 190, no eixo institucional e bancário que desemboca diretamente na Av. Antônio J. Tavares.',
    // Coordenada oficial verificada do prédio da Prefeitura Municipal de Penha (Av. Nereu Ramos, 190)
    coords: { lat: -26.7708809, lng: -48.6473593 },
    zoom: 17.6,
    pitch: 50,
    bearing: 180,
    flightDurationMs: 3200,
    dwellDurationMs: 4200,
  },
  {
    id: 'pouso-mercado-vila',
    stepNumber: 8,
    stepLabel: '08',
    shortLabel: 'Mercado Vila',
    category: 'Pouso Final no Ativo',
    title: 'Mercado Vila — Av. Antônio J. Tavares, 155',
    subtitle: '900 m² em frente ao centro comercial e bancos · Zero Carry Cost',
    description:
      'Mergulho aéreo exatamente sobre o terreno de 900 m² (Mercado térreo + Casa superior + Marcenaria anexa locada). Coordenada oficial: -26.7706744, -48.6437108.',
    coords: MERCADO_VILA_PROPERTY.coords,
    zoom: 18.4,
    pitch: 56,
    bearing: 215,
    flightDurationMs: 3200,
    dwellDurationMs: 6500,
    isFinalLanding: true,
  },
];

// =============================================================================
// PONTOS DO MAPA ECONÔMICO NO DEAL ROOM (ANCORADOS NO MERCADO VILA)
// =============================================================================
export const ECONOMIC_MAP_POIS: EconomicPoi[] = [
  {
    id: 'mercado-vila',
    name: 'Mercado Vila (Ativo 900 m²)',
    category: 'centro',
    categoryLabel: 'Ativo Principal',
    highlight: 'Av. Antônio J. Tavares, 155 · Frente ao eixo comercial e bancário',
    coords: MERCADO_VILA_PROPERTY.coords,
    distanceLabel: '0 m',
    driveOrWalkNote: 'Localização exata do imóvel',
    isSubjectProperty: true,
  },
  {
    id: 'prefeitura-penha',
    name: 'Prefeitura Municipal de Penha',
    category: 'centro',
    categoryLabel: 'Eixo Central',
    highlight: 'Av. Nereu Ramos, 190 · Sede administrativa e serviços públicos',
    coords: { lat: -26.7708809, lng: -48.6473593 },
    distanceLabel: '360 m',
    driveOrWalkNote: '4 min a pé',
  },
  {
    id: 'orla-central',
    name: 'Orla Central de Penha',
    category: 'centro',
    categoryLabel: 'Eixo Central',
    highlight: 'Acesso direto à faixa central de praia sem ser zona de risco marítimo',
    coords: { lat: -26.7681, lng: -48.6435 },
    distanceLabel: '290 m (~300 m)',
    driveOrWalkNote: '4 min a pé',
  },
  {
    id: 'praia-alegre',
    name: 'Praia Alegre e Molhe',
    category: 'praias',
    categoryLabel: 'Praias & Lazer',
    highlight: 'Faixa de areia, molhe e adensamento residencial ao norte do Centro',
    coords: { lat: -26.7718281, lng: -48.6594869 },
    distanceLabel: '1,6 km',
    driveOrWalkNote: '4 min de carro',
  },
  {
    id: 'orla-armacao',
    name: 'Praia da Armação e Capela São João Batista',
    category: 'praias',
    categoryLabel: 'Praias & Lazer',
    highlight: 'Av. São João, 1054 · Polo gastronômico, histórico e hoteleiro',
    coords: { lat: -26.7840139, lng: -48.6007377 },
    distanceLabel: '4,5 km',
    driveOrWalkNote: '8 min de carro',
  },
  {
    id: 'beto-carrero',
    name: 'Beto Carrero World',
    category: 'logistica',
    categoryLabel: 'Logística & Turismo',
    highlight: 'Maior parque temático da América Latina (fluxo o ano inteiro)',
    coords: { lat: -26.8011, lng: -48.6175 },
    distanceLabel: '4,3 km',
    driveOrWalkNote: '8 min de carro',
  },
  {
    id: 'praia-grande',
    name: 'Praia Grande, Poá e Ponta da Vigia',
    category: 'praias',
    categoryLabel: 'Praias & Lazer',
    highlight: 'Orla preservada e valorização residencial',
    coords: { lat: -26.7795, lng: -48.5985 },
    distanceLabel: '4,6 km',
    driveOrWalkNote: '9 min de carro',
  },
  {
    id: 'praia-vermelha',
    name: 'Praia Vermelha e Mirante',
    category: 'praias',
    categoryLabel: 'Praias & Lazer',
    highlight: 'Atrativo cênico de alto valor agregado',
    coords: { lat: -26.7972, lng: -48.5956 },
    distanceLabel: '5,6 km',
    driveOrWalkNote: '11 min de carro',
  },
  {
    id: 'aeroporto-nvt',
    name: 'Aeroporto Internacional de Navegantes (NVT)',
    category: 'logistica',
    categoryLabel: 'Logística & Turismo',
    highlight: 'Conexão aérea executiva e turística nacional/internacional',
    coords: { lat: -26.8799, lng: -48.6514 },
    distanceLabel: '12,2 km',
    driveOrWalkNote: '18 min via rodovia',
  },
];
