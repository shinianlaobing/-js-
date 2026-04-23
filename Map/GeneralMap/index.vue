<template>
  <div class="common-map-wrapper">
    <div :id="mapId" class="map-container"></div>
    
    <!-- Integrated Map Switcher -->
    <MapProviderSelect 
      v-model="currentMapConfig" 
      :placement="placement"
      :mode="mode"
      :theme="theme"
      :color-scheme="colorScheme"
      @change="handleMapChange"
    />

    <!-- Map Markers Component -->
    <MapMarks 
      v-if="mapInstance"
      :map="mapInstance"
      :visible="marksVisible"
      :data="marksData"
      :mode="marksMode"
      :coord-system="activeProvider?.coordSystem || 'WGS84'"
      :active-layers="activeMarksLayers"
      :custom-popup-template="customPopupTemplate"
      @mark-click="(data, e) => $emit('mark-click', data, e)"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, shallowRef, watch, computed } from 'vue';
import * as maptalks from 'maptalks';
import 'maptalks/dist/maptalks.css';
import gcoord from 'gcoord';
import MapProviderSelect from './MapProviderSelect.vue';
import MapMarks from './MapMarks.vue';
import { MAP_PROVIDERS } from './utils/mapProviders';
import placeholderImg from '../../assets/map-thumbs/tile-placeholder.png';
import placeholderImgLight from '../../assets/map-thumbs/tile-placeholder-light.png';

const props = defineProps({
  mapId: {
    type: String,
    default: 'common-map'
  },
  center: {
    type: Array,
    default: () => [121.931746, 29.925153]
  },
  zoom: {
    type: Number,
    default: 15
  },
  minZoom: {
    type: Number,
    default: 3
  },
  maxZoom: {
    type: Number,
    default: 18
  },
  placement: {
    type: String,
    default: 'bottom-right'
  },
  mode: {
    type: String,
    default: 'floating'
  },
  theme: {
    type: String,
    default: 'standard'
  },
  colorScheme: {
    type: String,
    default: 'dark'
  },
  useFilter: {
    type: Boolean,
    default: true
  },
  // Marks configuration
  marksVisible: {
    type: Boolean,
    default: false
  },
  marksData: {
    type: Array,
    default: () => []
  },
  marksMode: {
    type: String,
    default: 'single' // 'single' or 'multi'
  },
  activeMarksLayers: {
    type: Array,
    default: () => []
  },
  customPopupTemplate: {
    type: Function,
    default: null
  }
});

const emit = defineEmits(['map-loaded', 'change-provider', 'mark-click']);

const mapInstance = shallowRef(null);
const currentMapConfig = ref({
  providerId: 'amap',
  layerId: 'amap-vector',
  showRoadNetwork: true
});

// Initialize map
onMounted(() => {
  initMap();
});

onBeforeUnmount(() => {
  if (mapInstance.value) {
    mapInstance.value.remove();
  }
});

const initMap = () => {
  const initialProvider = MAP_PROVIDERS.find(p => p.id === currentMapConfig.value.providerId);
  const initialLayer = initialProvider.layers.find(l => l.id === currentMapConfig.value.layerId);

  mapInstance.value = new maptalks.Map(props.mapId, {
    center: props.center,
    zoom: props.zoom,
    minZoom: props.minZoom,
    maxZoom: props.maxZoom,
    seamlessZoom: true,
    attribution: false,
    spatialReference: {
      projection: initialProvider.projection || 'EPSG:3857'
    }
  });

  updateBaseLayer(initialProvider, initialLayer);
  
  emit('map-loaded', mapInstance.value);
};

const activeProviderId = ref('amap');

const activeProvider = computed(() => {
  return MAP_PROVIDERS.find(p => p.id === activeProviderId.value);
});

const handleMapChange = (config) => {
  if (!mapInstance.value) return;

  const { provider, layer } = config;
  const oldProvider = MAP_PROVIDERS.find(p => p.id === activeProviderId.value);
  const oldLayerId = currentMapConfig.value.layerId;
  const oldLayer = oldProvider?.layers.find(l => l.id === oldLayerId);
  
  // 1. Get current state
  const center = mapInstance.value.getCenter();
  const zoom = mapInstance.value.getZoom();
  
  let newCenter = [center.x, center.y];
  // Calculate zoom without previous offset to get a "base" zoom
  let baseZoom = zoom - (oldProvider?.zoomOffset || 0);
  let newZoom = baseZoom + (provider.zoomOffset || 0);

  // 2. Transform coordinates if coordinate systems are different
  const oldCoordSystem = oldLayer?.coordSystem || oldProvider?.coordSystem;
  const newCoordSystem = layer.coordSystem || provider.coordSystem;

  if (oldCoordSystem && newCoordSystem && oldCoordSystem !== newCoordSystem) {
    const fromSystem = gcoord[oldCoordSystem];
    const toSystem = gcoord[newCoordSystem];
    
    if (fromSystem && toSystem) {
      newCenter = gcoord.transform([center.x, center.y], fromSystem, toSystem);
      console.log(`[Coord] ${oldCoordSystem} -> ${newCoordSystem}: [${center.x.toFixed(6)}, ${center.y.toFixed(6)}] -> [${newCenter[0].toFixed(6)}, ${newCenter[1].toFixed(6)}]`);
    }
  }

  // 3. Update projection if changed
  const currentProjection = mapInstance.value.getSpatialReference().getProjection().code;
  if (provider.projection !== currentProjection) {
    mapInstance.value.config('spatialReference', {
      projection: provider.projection
    });
  }

  // 4. Update base layer
  updateBaseLayer(provider, layer);

  // 5. Apply new state
  mapInstance.value.setCenterAndZoom(newCenter, newZoom);

  // Sync internal state AFTER processing
  activeProviderId.value = provider.id;
  
  emit('change-provider', config);
};

// Real-time watch for road network toggle
watch(() => currentMapConfig.value.showRoadNetwork, () => {
  const provider = MAP_PROVIDERS.find(p => p.id === activeProviderId.value);
  if (!provider) return;
  
  // Find the currently active layer
  const currentLayerId = currentMapConfig.value.layerId;
  const layer = provider.layers.find(l => l.id === currentLayerId);
  
  if (layer) {
    updateBaseLayer(provider, layer);
  }
});

// Watch for filter toggle
watch(() => props.useFilter, () => {
  const provider = MAP_PROVIDERS.find(p => p.id === activeProviderId.value);
  const layer = provider?.layers.find(l => l.id === currentMapConfig.value.layerId);
  if (provider && layer) {
    updateBaseLayer(provider, layer);
  }
});

const updateBaseLayer = (provider, layerConfig) => {
  if (!mapInstance.value) return;

  const labelLayerId = 'road-label-layer';
  const baseLayer = mapInstance.value.getBaseLayer();
  const labelLayer = mapInstance.value.getLayer(labelLayerId);

  // Common options for base layer
  const baseOptions = {
    subdomains: layerConfig.subdomains || ['a', 'b', 'c', 'd'],
    cssFilter: layerConfig.cssFilter || '',
    renderer: layerConfig.renderer || 'gl'
  };

  if (provider.projection === 'baidu') {
    baseOptions.spatialReference = { projection: 'baidu' };
  }
  if (layerConfig.tileSystem) {
    baseOptions.tileSystem = layerConfig.tileSystem;
  }

  // 1. Placeholder Layer (Dynamic version, perfectly synced)
  let placeholderLayer = mapInstance.value.getLayer('placeholder-layer');
  
  // HACK: Add dummy variables to force maptalks to treat it as a per-tile resource
  const placeholderUrl = placeholderImg + '?x={x}&y={y}&z={z}';
  const placeholderFilter = props.useFilter ? '' : 'invert(90%) grayscale(100%) brightness(1.1) contrast(1.2)';

  if (placeholderLayer && typeof placeholderLayer.setUrlTemplate !== 'function') {
    mapInstance.value.removeLayer(placeholderLayer);
    placeholderLayer = null;
  }

  if (!placeholderLayer) {
    placeholderLayer = new maptalks.TileLayer('placeholder-layer', {
      urlTemplate: placeholderUrl,
      zIndex: 0,
      opacity: 0.8, // Increased visibility
      tileSize: [256, 256],
      renderer: 'canvas',
      ...baseOptions,
      cssFilter: placeholderFilter
    });
    mapInstance.value.addLayer(placeholderLayer);
  } else {
    placeholderLayer.setOptions({
      ...baseOptions,
      tileSize: [256, 256],
      renderer: 'canvas',
      cssFilter: placeholderFilter
    });
    if (typeof placeholderLayer.setUrlTemplate === 'function') {
      placeholderLayer.setUrlTemplate(placeholderUrl);
    }
  }

  // 2. Real Map Layer
  let realLayer = mapInstance.value.getLayer('base-layer');
  const targetFilter = props.useFilter ? (layerConfig.cssFilter || '') : '';

  // Defensive check for realLayer
  if (realLayer && typeof realLayer.setUrlTemplate !== 'function') {
    mapInstance.value.removeLayer(realLayer);
    realLayer = null;
  }

  if (!realLayer) {
    realLayer = new maptalks.TileLayer('base-layer', {
      urlTemplate: layerConfig.urlTemplate,
      zIndex: 1,
      customType: layerConfig.type,
      ...baseOptions,
      cssFilter: targetFilter
    });
    mapInstance.value.addLayer(realLayer);
  } else {
    realLayer.setOptions({
      ...baseOptions,
      cssFilter: targetFilter,
      customType: layerConfig.type
    });
    if (typeof realLayer.setUrlTemplate === 'function') {
      realLayer.setUrlTemplate(layerConfig.urlTemplate);
    }
  }

  // Ensure native base layer is empty to prevent conflicts
  if (mapInstance.value.getBaseLayer()) {
    mapInstance.value.setBaseLayer(null);
  }

  // ROAD NETWORK: Only show on Satellite layers
  const isSatellite = layerConfig.type === 'satellite';
  
  if (isSatellite && currentMapConfig.value.showRoadNetwork && provider.labelLayer) {
    const labelOptions = {
      subdomains: provider.labelLayer.subdomains || ['a', 'b', 'c', 'd'],
      renderer: 'canvas',
      zIndex: 10
    };
    
    if (provider.projection === 'baidu') {
      labelOptions.spatialReference = { projection: 'baidu' };
    }
    if (provider.labelLayer.tileSystem) {
      labelOptions.tileSystem = provider.labelLayer.tileSystem;
    }

    if (labelLayer && typeof labelLayer.setUrlTemplate === 'function' && !projectionChanged(labelLayer, provider, provider.labelLayer)) {
      labelLayer.setOptions(labelOptions);
      labelLayer.setUrlTemplate(provider.labelLayer.urlTemplate);
      labelLayer.show();
    } else {
      if (labelLayer) mapInstance.value.removeLayer(labelLayer);
      const newLabelLayer = new maptalks.TileLayer(labelLayerId, {
        urlTemplate: provider.labelLayer.urlTemplate,
        ...labelOptions
      });
      mapInstance.value.addLayer(newLabelLayer);
    }
  } else if (labelLayer) {
    labelLayer.hide();
  }
};

// Helper to check if layer needs recreation due to projection change
const projectionChanged = (layer, provider, config) => {
  const layerSR = layer.options.spatialReference;
  if (provider.projection === 'baidu') {
    return !layerSR || layerSR.projection !== 'baidu';
  }
  if (config.tileSystem) {
    return layer.options.tileSystem !== config.tileSystem;
  }
  return !!layerSR; 
};

// Expose map instance to parent
defineExpose({
  getMap: () => mapInstance.value
});
</script>

<style scoped lang="scss">
.common-map-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  background: #000;
  overflow: hidden;
}

.map-container {
  width: 100%;
  height: 100%;
}

/* Ensure maptalks canvas fills container */
:deep(.maptalks-canvas-layer) {
  width: 100% !important;
  height: 100% !important;
}
</style>
