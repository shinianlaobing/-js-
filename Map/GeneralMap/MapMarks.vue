<template>
  <div style="display: none"></div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, watch, shallowRef, h, render } from 'vue';
import * as maptalks from 'maptalks';
import gcoord from 'gcoord';
import MapPopup from './MapPopup.vue';

const props = defineProps({
  visible: { type: Boolean, default: true },
  data: { type: Array, default: () => [] },
  mode: { type: String, default: 'single' },
  map: { type: Object, required: true },
  coordSystem: { type: String, default: 'WGS84' },
  activeLayers: { type: Array, default: () => [] },
  // 允许外部覆盖默认弹窗组件的渲染逻辑
  customPopupTemplate: { type: Function, default: null }
});

const emit = defineEmits(['mark-click']);
const layers = shallowRef({});

// 用于存储所有的弹窗容器，以便在销毁时清理
const popupContainers = new Set();

const transformCoords = (lng, lat) => {
  const sys = props.coordSystem;
  if (sys === 'BD09') return gcoord.transform([lng, lat], gcoord.WGS84, gcoord.BD09);
  if (sys === 'GCJ02') return gcoord.transform([lng, lat], gcoord.WGS84, gcoord.GCJ02);
  return [lng, lat];
};

const updateLayer = (id, markData) => {
  let layer = layers.value[id];
  if (!layer) {
    layer = new maptalks.VectorLayer(id, { zIndex: 100 }).addTo(props.map);
    layers.value[id] = layer;
  }
  layer.clear();

  const markers = (markData || []).map(item => {
    const [fixedLng, fixedLat] = transformCoords(item.lng, item.lat);
    const marker = new maptalks.Marker([fixedLng, fixedLat], {
      symbol: {
        'markerType': 'ellipse',
        'markerFill': '#ff4d4f',
        'markerFillOpacity': 0.8,
        'markerWidth': 16,
        'markerHeight': 16,
        'markerLineWidth': 3,
        'markerLineColor': '#ffffff',
        'textName': '{name}',
        'textSize': 12,
        'textFill': '#ffffff',
        'textHaloFill': '#000000',
        'textHaloRadius': 1,
        'textDy': 22
      },
      properties: item
    });

    marker.on('click', (e) => {
      emit('mark-click', e.target.getProperties(), e);
    });

    // --- 动态挂载 Vue 组件弹窗 ---
    let popupContent;
    if (props.customPopupTemplate) {
      popupContent = props.customPopupTemplate(item);
    } else {
      // 创建一个临时容器
      const container = document.createElement('div');
      // 创建虚拟节点，并监听 close 事件
      const vnode = h(MapPopup, { 
        data: item,
        onClose: () => {
          props.map.closeInfoWindow();
        }
      });
      // 将组件渲染到容器中
      render(vnode, container);
      // 存储容器引用
      popupContainers.add(container);
      popupContent = container;
    }

    marker.setInfoWindow({
      content: popupContent,
      custom: true,
      autoPan: true,
      dx: 0,
      dy: -30
    });

    return marker;
  });
  layer.addGeometry(markers);
};

// 清理函数：确保 Vue 组件被卸载
const clearPopups = () => {
  popupContainers.forEach(container => {
    render(null, container);
  });
  popupContainers.clear();
};

const renderMarks = () => {
  if (!props.map) return;
  clearPopups();
  if (props.mode === 'single') {
    updateLayer('default-marks-layer', props.data);
  } else {
    const dataToRender = props.activeLayers.length > 0
      ? props.data.filter(layer => props.activeLayers.includes(layer.id))
      : props.data;
    const visibleLayerIds = dataToRender.map(item => item.id);
    Object.keys(layers.value).forEach(id => {
      if (!visibleLayerIds.includes(id)) removeLayer(id);
    });
    dataToRender.forEach(layerData => updateLayer(layerData.id, layerData.data));
  }
};

const removeLayer = (id) => {
  if (layers.value[id]) {
    layers.value[id].remove();
    delete layers.value[id];
  }
};

const clearAllLayers = () => {
  clearPopups();
  Object.keys(layers.value).forEach(id => removeLayer(id));
};

onMounted(() => { if (props.visible) renderMarks(); });
onBeforeUnmount(() => clearAllLayers());
watch(() => props.visible, (newVal) => newVal ? renderMarks() : clearAllLayers());
watch([() => props.data, () => props.coordSystem, () => props.activeLayers], () => {
  if (props.visible) renderMarks();
}, { deep: true });
</script>

<style lang="scss">
/* 移除之前的 HTML 字符串样式，现在完全由 MapPopup.vue 控制 */
.maptalks-infowindow-content {
  padding: 0 !important;
  background: transparent !important;
  border: none !important;
}
</style>
