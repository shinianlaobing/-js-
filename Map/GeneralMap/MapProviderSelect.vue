<template>
  <div 
    class="map-select-wrapper"
    :class="[`mode-${mode}`, `placement-${placement}`, `color-scheme-${colorScheme}`]"
    @mouseleave="handleMouseLeave"
  >
    <!-- MODE: FLOATING (Current premium bubble) -->
    <template v-if="mode === 'floating'">
      <div 
        class="select-trigger shadow-premium" 
        :class="{ 'is-hidden': isExpanded }"
        @mouseenter="isExpanded = true"
      >
        <el-icon><MapLocation /></el-icon>
        <span class="trigger-label">地图切换</span>
      </div>
    </template>

    <!-- MODE: DROPDOWN (Standard select box style) -->
    <template v-else>
      <div 
        class="dropdown-trigger shadow-premium"
        @click="isExpanded = !isExpanded"
      >
        <div class="current-info">
          <el-icon><MapLocation /></el-icon>
          <span class="text">{{ currentLabel }}</span>
        </div>
        <el-icon class="arrow" :class="{ rotated: isExpanded }"><ArrowDown /></el-icon>
      </div>
    </template>

    <!-- Shared Expanded Panel / Popover -->
    <transition name="panel-expand">
      <div 
        v-if="isExpanded" 
        class="select-panel shadow-premium"
        :class="[`theme-${theme}`]"
      >
        <div class="panel-header" v-if="mode === 'floating' && theme === 'standard'">
          <h3>地图图层</h3>
          <p>选择您偏好的底图提供商和类型</p>
        </div>

        <div class="panel-section" v-if="theme === 'standard'">
          <div class="section-title">地图显示设置</div>
          <div class="toggle-item" @click="toggleRoadNetwork">
            <span class="label">路网显示</span>
            <div class="switch" :class="{ 'is-active': modelValue.showRoadNetwork }">
              <div class="switch-handle"></div>
            </div>
          </div>
          <div class="divider"></div>
          <div class="section-title">地图供应商</div>
        </div>

        <div class="provider-grid">
          <div 
            v-for="provider in MAP_PROVIDERS" 
            :key="provider.id"
            class="provider-card"
            :class="{ 
              active: selectedProviderId === provider.id,
              hovered: hoveredProviderId === provider.id
            }"
            @click="selectProvider(provider)"
            @mouseenter="hoveredProviderId = provider.id"
          >
            <div class="provider-info">
              <div class="provider-header">
                <span class="provider-name">{{ provider.name }}</span>
                <div class="header-right">
                  <el-icon v-if="theme === 'minimalist'" class="more-icon"><ArrowRight /></el-icon>
                  <div class="active-indicator" v-if="selectedProviderId === provider.id"></div>
                </div>
              </div>
              
              <!-- STANDARD THEME: Layers shown below -->
              <div class="layer-types" v-if="theme === 'standard' && selectedProviderId === provider.id">
                <div 
                  v-for="layer in provider.layers" 
                  :key="layer.id"
                  class="type-item"
                  :class="{ active: selectedLayerId === layer.id }"
                  @click.stop="selectLayer(layer)"
                >
                  <div class="type-thumb" :class="layer.type"></div>
                  <span class="type-label">{{ layer.name }}</span>
                </div>
              </div>

              <!-- MINIMALIST THEME: Layers shown in side panel on hover -->
              <transition name="side-expand">
                <div 
                  class="side-layer-panel shadow-premium" 
                  v-if="theme === 'minimalist' && hoveredProviderId === provider.id"
                >
                  <div class="side-header">{{ provider.name }} - 图层选择</div>
                  <div class="side-grid">
                    <div 
                      v-for="layer in provider.layers" 
                      :key="layer.id"
                      class="side-type-item"
                      :class="{ active: selectedLayerId === layer.id && selectedProviderId === provider.id }"
                      @click.stop="selectLayerFromProvider(provider, layer)"
                    >
                      <div class="type-thumb" :class="layer.type"></div>
                      <span class="type-label">{{ layer.name }}</span>
                    </div>
                  </div>
                </div>
              </transition>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { MapLocation, ArrowDown, ArrowRight } from '@element-plus/icons-vue';
import { MAP_PROVIDERS } from './utils/mapProviders';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      providerId: 'amap',
      layerId: 'amap-vector',
      showRoadNetwork: true
    })
  },
  placement: {
    type: String,
    default: 'bottom-right',
    validator: (value) => ['top-left', 'top-right', 'bottom-left', 'bottom-right'].includes(value)
  },
  mode: {
    type: String,
    default: 'floating',
    validator: (value) => ['floating', 'dropdown'].includes(value)
  },
  theme: {
    type: String,
    default: 'standard',
    validator: (value) => ['standard', 'minimalist'].includes(value)
  },
  colorScheme: {
    type: String,
    default: 'dark',
    validator: (value) => ['dark', 'light'].includes(value)
  }
});

const emit = defineEmits(['update:modelValue', 'change']);

const isExpanded = ref(false);
const hoveredProviderId = ref(null);
const selectedProviderId = ref(props.modelValue.providerId);
const selectedLayerId = ref(props.modelValue.layerId);

const currentLabel = computed(() => {
  const provider = MAP_PROVIDERS.find(p => p.id === selectedProviderId.value);
  const layer = provider?.layers.find(l => l.id === selectedLayerId.value);
  return provider && layer ? `${provider.name} - ${layer.name}` : '地图切换';
});

const handleMouseLeave = () => {
  if (props.mode === 'floating') {
    isExpanded.value = false;
  }
  hoveredProviderId.value = null;
};

const selectProvider = (provider) => {
  selectedProviderId.value = provider.id;
  // Automatically select the first layer of the provider if the current layer doesn't belong to it
  if (!provider.layers.find(l => l.id === selectedLayerId.value)) {
    selectedLayerId.value = provider.layers[0].id;
  }
  updateValue();
};

const selectLayer = (layer) => {
  selectedLayerId.value = layer.id;
  updateValue();
};

const selectLayerFromProvider = (provider, layer) => {
  selectedProviderId.value = provider.id;
  selectedLayerId.value = layer.id;
  updateValue();
};

const toggleRoadNetwork = () => {
  const provider = MAP_PROVIDERS.find(p => p.id === selectedProviderId.value);
  const layer = provider.layers.find(l => l.id === selectedLayerId.value);
  
  const newValue = { 
    ...props.modelValue, 
    showRoadNetwork: !props.modelValue.showRoadNetwork,
    provider,
    layer
  };
  emit('update:modelValue', newValue);
  emit('change', newValue);
};

const updateValue = () => {
  const provider = MAP_PROVIDERS.find(p => p.id === selectedProviderId.value);
  const layer = provider.layers.find(l => l.id === selectedLayerId.value);
  
  const newValue = {
    providerId: selectedProviderId.value,
    layerId: selectedLayerId.value,
    showRoadNetwork: props.modelValue.showRoadNetwork,
    provider,
    layer
  };
  
  emit('update:modelValue', newValue);
  emit('change', newValue);
};

// Sync internal state with prop
watch(() => props.modelValue, (val) => {
  if (val.providerId !== selectedProviderId.value) {
    selectedProviderId.value = val.providerId;
  }
  if (val.layerId !== selectedLayerId.value) {
    selectedLayerId.value = val.layerId;
  }
}, { deep: true });
</script>

<style scoped lang="scss">
.map-select-wrapper {
  position: absolute;
  z-index: 1000;
  max-width: 100%;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  pointer-events: auto;
  user-select: none;

  // COLOR SCHEME VARIABLES
  &.color-scheme-dark {
    --ms-bg: rgba(15, 15, 20, 0.85);
    --ms-bg-solid: rgba(20, 20, 25, 0.98);
    --ms-bg-hover: rgba(255, 255, 255, 0.08);
    --ms-bg-item: rgba(255, 255, 255, 0.05);
    --ms-border: rgba(255, 255, 255, 0.1);
    --ms-text: #ffffff;
    --ms-text-muted: rgba(255, 255, 255, 0.5);
    --ms-text-dim: rgba(255, 255, 255, 0.3);
    --ms-blur: blur(40px);
    --ms-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  }

  &.color-scheme-light {
    --ms-bg: rgba(255, 255, 255, 0.9);
    --ms-bg-solid: rgba(250, 250, 255, 1);
    --ms-bg-hover: rgba(0, 0, 0, 0.05);
    --ms-bg-item: rgba(0, 0, 0, 0.03);
    --ms-border: rgba(0, 0, 0, 0.1);
    --ms-text: #333333;
    --ms-text-muted: rgba(0, 0, 0, 0.6);
    --ms-text-dim: rgba(0, 0, 0, 0.4);
    --ms-blur: blur(20px);
    --ms-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  }

  // Shared Positioning logic for both modes
  &.placement-bottom-right { bottom: 20px; right: 20px; .select-panel { bottom: 0; right: 0; transform-origin: bottom right; } }
  &.placement-bottom-left { bottom: 20px; left: 20px; .select-panel { bottom: 0; left: 0; transform-origin: bottom left; } }
  &.placement-top-right { top: 20px; right: 20px; .select-panel { top: 0; right: 0; transform-origin: top right; } }
  &.placement-top-left { top: 20px; left: 20px; .select-panel { top: 0; left: 0; transform-origin: top left; } }

  &.mode-dropdown {
    width: fit-content;

    // Adjust panel position for dropdown to not overlap the trigger
    // If placement is at bottom, expand UPWARDS
    &.placement-bottom-right, &.placement-bottom-left {
      .select-panel { bottom: calc(100% + 8px); top: auto; transform-origin: bottom; }
    }
    // If placement is at top, expand DOWNWARDS
    &.placement-top-right, &.placement-top-left {
      .select-panel { top: calc(100% + 8px); bottom: auto; transform-origin: top; }
    }
    
    // Ensure horizontal alignment stays within map bounds
    &.placement-bottom-right, &.placement-top-right { .select-panel { right: 0; left: auto; } }
    &.placement-bottom-left, &.placement-top-left { .select-panel { left: 0; right: auto; } }
  }
}

.dropdown-trigger {
  padding: 0 16px;
  height: 40px;
  background: var(--ms-bg);
  backdrop-filter: var(--ms-blur);
  border-radius: 8px;
  border: 1px solid var(--ms-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: var(--ms-shadow);

  .current-info {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--ms-text);
    
    .text {
      font-size: 14px;
      font-weight: 500;
      white-space: nowrap;
    }
  }

  .arrow {
    color: var(--ms-text-dim);
    transition: transform 0.3s;
    &.rotated { transform: rotate(180deg); }
  }

  &:hover {
    border-color: var(--ms-text-muted);
    background: var(--ms-bg-hover);
  }
}

.shadow-premium {
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4), 
              0 0 0 1px rgba(255, 255, 255, 0.1);
}

.select-trigger {
  width: 56px;
  height: 56px;
  border-radius: 28px;
  background: var(--ms-bg);
  backdrop-filter: var(--ms-blur);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--ms-text);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
  border: 1px solid var(--ms-border);
  box-shadow: var(--ms-shadow);

  .el-icon {
    font-size: 22px;
    margin-bottom: 2px;
  }

  .trigger-label {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.5px;
    opacity: 0.8;
  }

  &:hover {
    transform: scale(1.08);
    background: var(--ms-bg-hover);
    border-color: var(--ms-text-muted);
  }

  &.is-hidden {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
    pointer-events: none;
  }
}

.select-panel {
  position: absolute;
  width: 380px;
  background: var(--ms-bg);
  backdrop-filter: var(--ms-blur);
  border-radius: 24px;
  padding: 24px;
  border: 1px solid var(--ms-border);
  box-shadow: var(--ms-shadow);

  &.theme-minimalist {
    width: 160px;
    padding: 8px;
    border-radius: 12px;
    
    .panel-section { margin-bottom: 0; }
    .divider { display: none; }
    
    .provider-grid {
      gap: 4px;
    }
  }

  .panel-header {
    margin-bottom: 20px;
    
    h3 {
      color: var(--ms-text);
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 4px 0;
      letter-spacing: -0.5px;
    }
    
    p {
      color: var(--ms-text-muted);
      font-size: 12px;
      margin: 0;
    }
  }
}

.panel-section {
  margin-bottom: 24px;

  .section-title {
    font-size: 11px;
    font-weight: 800;
    color: var(--ms-text-dim);
    text-transform: uppercase;
    letter-spacing: 1.5px;
    margin-bottom: 16px;
  }
}

.toggle-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--ms-bg-item);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: var(--ms-bg-hover);
  }

  .label {
    color: var(--ms-text);
    font-size: 14px;
    font-weight: 500;
  }

  .switch {
    width: 44px;
    height: 24px;
    background: var(--ms-bg-item);
    border-radius: 12px;
    position: relative;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    border: 1px solid var(--ms-border);

    .switch-handle {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 18px;
      height: 18px;
      background: var(--ms-text);
      border-radius: 50%;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    &.is-active {
      background: #32D74B;
      border-color: #32D74B;

      .switch-handle {
        left: 22px;
      }
    }
  }
}

.divider {
  height: 1px;
  background: var(--ms-border);
  margin: 16px 0;
}

.provider-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.provider-card {
  padding: 16px;
  border-radius: 16px;
  background: var(--ms-bg-item);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  position: relative;

  .theme-minimalist & {
    padding: 8px 12px;
    border-radius: 8px;
    
    .provider-name {
      font-size: 13px;
    }
  }

  &:hover {
    background: var(--ms-bg-hover);
  }

  &.active {
    background: rgba(0, 122, 255, 0.1);
    border-color: rgba(0, 122, 255, 0.3);
    
    .provider-name { color: #007AFF; font-weight: 600; }
  }

  .provider-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
    
    .theme-minimalist & { gap: 0; }
  }

  .provider-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .provider-name {
      color: var(--ms-text-muted);
      font-size: 14px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
      margin-right: 8px;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    
    // ... rest
  }

  // MINIMALIST SIDE PANEL - Horizontal Layout to save height
  .side-layer-panel {
    position: absolute;
    width: auto;
    min-width: 120px;
    background: var(--ms-bg-solid);
    backdrop-filter: var(--ms-blur);
    border-radius: 12px;
    padding: 10px;
    border: 1px solid var(--ms-border);
    z-index: 1010;
    box-shadow: var(--ms-shadow);

    .side-header {
      font-size: 9px;
      font-weight: 800;
      color: var(--ms-text-dim);
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .side-grid {
      display: flex;
      flex-direction: row; // Horizontal layout
      gap: 8px;
    }

    .side-type-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
      width: 48px;

      &:hover { background: var(--ms-bg-hover); .type-label { color: var(--ms-text); } }
      
      .type-thumb {
        width: 36px;
        height: 36px;
        border-radius: 4px;
        background-size: cover;
        border: 1px solid transparent;
        transition: all 0.3s;

        &.vector { background-image: url('@/assets/map-thumbs/vector.png'); }
        &.satellite { background-image: url('@/assets/map-thumbs/satellite.png'); }
        &.chart { background-image: url('@/assets/map-thumbs/chart.png'); }
      }

      .type-label {
        font-size: 9px;
        color: var(--ms-text-muted);
        white-space: nowrap;
      }

      &.active {
        background: rgba(0, 122, 255, 0.1);
        .type-thumb { border-color: #007AFF; box-shadow: 0 0 8px rgba(0, 122, 255, 0.4); }
        .type-label { color: #007AFF; font-weight: 700; }
      }
    }
  }

  // Dynamic side panel positioning
  .placement-bottom-right &, .placement-top-right & {
    .side-layer-panel { 
      right: calc(100% + 8px); 
      top: 50%;
      transform: translateY(-50%);
      transform-origin: right center; 
    }
  }
  .placement-bottom-left &, .placement-top-left & {
    .side-layer-panel { 
      left: calc(100% + 8px); 
      top: 50%;
      transform: translateY(-50%);
      transform-origin: left center; 
    }
  }

  .layer-types {
    display: flex;
    gap: 10px;

    .type-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      transition: all 0.3s;

      .type-thumb {
        width: 100%;
        height: 50px;
        border-radius: 8px;
        background-color: #333;
        background-size: cover;
        background-position: center;
        border: 2px solid transparent;
        transition: all 0.3s;

        &.vector { background-image: url('@/assets/map-thumbs/vector.png'); }
        &.satellite { background-image: url('@/assets/map-thumbs/satellite.png'); }
        &.chart { background-image: url('@/assets/map-thumbs/chart.png'); }
      }

      .type-label {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
        font-weight: 600;
      }

      &:hover {
        .type-thumb { transform: translateY(-2px); border-color: rgba(255, 255, 255, 0.3); }
        .type-label { color: #fff; }
      }

      &.active {
        .type-thumb {
          border-color: #007AFF;
          box-shadow: 0 0 15px rgba(0, 122, 255, 0.4);
        }
        .type-label {
          color: #007AFF;
        }
      }
    }
  }

  .active-indicator {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #007AFF;
    box-shadow: 0 0 10px #007AFF;
  }
}

/* Transitions */
.panel-expand-enter-active, .panel-expand-leave-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.panel-expand-enter-from, .panel-expand-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(20px);
  filter: blur(10px);
}

.side-expand-enter-active, .side-expand-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.side-expand-enter-from, .side-expand-leave-to {
  opacity: 0;
  transform: translateY(-50%) scale(0.9);
}

.type-fade-enter-active, .type-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.type-fade-enter-from, .type-fade-leave-to {
  opacity: 0;
  transform: translateY(5px);
}
</style>
