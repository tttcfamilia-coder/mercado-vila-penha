import type { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';
import { DroneStop, getPropertyParcelPolygon } from '../penhaConfig';

export type MapLayerMode = 'hybrid' | 'satellite' | 'roadmap';

/**
 * Estilo MapLibre GL 100% gratuito (zero API key) combinando:
 * - Esri ArcGIS World Imagery (satélite real de alta resolução)
 * - Esri World Transportation & Boundaries/Places (camadas de rótulos no modo Híbrido)
 * - Carto Voyager (modo Mapa urbano limpo)
 * - AWS Terrarium DEM (relevo topográfico 3D real da península de Penha - SC)
 */
export function createMapLibreSatelliteStyle(
  initialMode: MapLayerMode = 'hybrid',
  enable3DTerrain = true
): StyleSpecification {
  const showSatellite = initialMode === 'hybrid' || initialMode === 'satellite';
  const showHybridLabels = initialMode === 'hybrid';
  const showRoadmap = initialMode === 'roadmap';

  const sources: StyleSpecification['sources'] = {
    'arcgis-imagery': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Esri, Maxar, Earthstar Geographics',
    },
    'arcgis-transportation': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
    },
    'arcgis-places': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
    },
    'carto-voyager': {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap · CARTO',
    },
  };

  if (enable3DTerrain) {
    sources['terrain-dem'] = {
      type: 'raster-dem',
      tiles: [
        'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
      ],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 15,
    };
  }

  const style: StyleSpecification = {
    version: 8,
    sources,
    layers: [
      {
        id: 'background-dark',
        type: 'background',
        paint: {
          'background-color': '#09090B',
        },
      },
      {
        id: 'layer-arcgis-imagery',
        type: 'raster',
        source: 'arcgis-imagery',
        layout: {
          visibility: showSatellite ? 'visible' : 'none',
        },
        paint: {
          'raster-fade-duration': 200,
        },
      },
      {
        id: 'layer-carto-voyager',
        type: 'raster',
        source: 'carto-voyager',
        layout: {
          visibility: showRoadmap ? 'visible' : 'none',
        },
        paint: {
          'raster-fade-duration': 200,
        },
      },
      {
        id: 'layer-arcgis-transportation',
        type: 'raster',
        source: 'arcgis-transportation',
        layout: {
          visibility: showHybridLabels ? 'visible' : 'none',
        },
        paint: {
          'raster-opacity': 0.85,
        },
      },
      {
        id: 'layer-arcgis-places',
        type: 'raster',
        source: 'arcgis-places',
        layout: {
          visibility: showHybridLabels ? 'visible' : 'none',
        },
        paint: {
          'raster-opacity': 0.92,
        },
      },
    ],
    sky: {
      'sky-color': '#0C1424',
      'sky-horizon-blend': 0.5,
      'horizon-color': '#1E293B',
      'horizon-fog-blend': 0.4,
      'fog-color': '#0B0E14',
      'fog-ground-blend': 0.35,
    },
  };

  if (enable3DTerrain) {
    style.terrain = {
      source: 'terrain-dem',
      exaggeration: 1.35,
    };
  }

  return style;
}

export function applyMapLayerMode(
  map: MapLibreMap,
  mode: MapLayerMode
): void {
  const setVis = (layerId: string, visible: boolean) => {
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(
        layerId,
        'visibility',
        visible ? 'visible' : 'none'
      );
    }
  };

  const showSatellite = mode === 'hybrid' || mode === 'satellite';
  const showHybridLabels = mode === 'hybrid';
  const showRoadmap = mode === 'roadmap';

  setVis('layer-arcgis-imagery', showSatellite);
  setVis('layer-arcgis-transportation', showHybridLabels);
  setVis('layer-arcgis-places', showHybridLabels);
  setVis('layer-carto-voyager', showRoadmap);
}

export function buildParcelPolygonGeoJson(): GeoJSON.FeatureCollection<GeoJSON.Polygon> {
  const ring = getPropertyParcelPolygon().map((p) => [p.lng, p.lat]);
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          name: 'Mercado Vila · 900 m²',
          height: 9,
          base: 0,
        },
        geometry: {
          type: 'Polygon',
          coordinates: [ring],
        },
      },
    ],
  };
}

export function buildRouteLineGeoJson(
  stops: DroneStop[]
): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: stops.map((s) => [s.coords.lng, s.coords.lat]),
        },
      },
    ],
  };
}
