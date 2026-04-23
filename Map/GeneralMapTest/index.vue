<template>
  <div class="test-container">
    <GeneralMap 
      ref="mapRef"
      :placement="currentPlacement"
      :mode="currentMode"
      :theme="currentTheme"
      :color-scheme="currentColor"
      :use-filter="useFilter"
      :marks-visible="showMarks"
      :marks-data="marksData"
      :marks-mode="marksMode"
      :active-marks-layers="selectedLayers"
      @map-loaded="onMapLoaded"
      @change-provider="onProviderChange"
      @mark-click="handleMarkClick"
    />
    
    <!-- Header Title -->
    <div class="page-title shadow-premium">
      <h1>通用地图组件测试</h1>
      <div class="status-badge" :class="{ 'is-loaded': isLoaded }">
        {{ isLoaded ? '地图已就绪' : '正在初始化...' }}
      </div>
    </div>

    <!-- Info Overlay -->
    <div class="info-overlay shadow-premium">
      <div class="info-header">图层属性</div>
      <div class="info-item">
        <span class="label">供应商</span>
        <span class="value">{{ currentStatus.provider }}</span>
      </div>
      <div class="info-item">
        <span class="label">显示类型</span>
        <span class="value">{{ currentStatus.layer }}</span>
      </div>
      <div class="info-item">
        <span class="label">投影系统</span>
        <span class="value code">{{ currentStatus.projection }}</span>
      </div>
      
      <div class="divider"></div>

      <div class="info-header">布局设置</div>
      <div class="info-item vertical">
        <span class="label">切换器位置 (Placement)</span>
        <div class="placement-selector">
          <button 
            v-for="p in ['top-left', 'top-right', 'bottom-left', 'bottom-right']" 
            :key="p"
            :class="{ active: currentPlacement === p }"
            @click="currentPlacement = p"
          >
            {{ p }}
          </button>
        </div>
      </div>

      <div class="info-item vertical">
        <span class="label">显示模式 (Mode)</span>
        <div class="mode-selector">
          <button 
            :class="{ active: currentMode === 'floating' }"
            @click="currentMode = 'floating'"
          >
            Floating (悬浮)
          </button>
          <button 
            :class="{ active: currentMode === 'dropdown' }"
            @click="currentMode = 'dropdown'"
          >
            Dropdown (下拉)
          </button>
        </div>
      </div>

      <div class="info-item vertical">
        <span class="label">主题风格 (Theme)</span>
        <div class="theme-selector">
          <button 
            :class="{ active: currentTheme === 'standard' }"
            @click="currentTheme = 'standard'"
          >
            Standard (标准)
          </button>
          <button 
            :class="{ active: currentTheme === 'minimalist' }"
            @click="currentTheme = 'minimalist'"
          >
            Minimalist (极简)
          </button>
        </div>
      </div>

      <div class="info-item vertical">
        <span class="label">配色方案 (Color Scheme)</span>
        <div class="color-selector">
          <button 
            :class="{ active: currentColor === 'dark' }"
            @click="currentColor = 'dark'"
          >
            Dark (深色)
          </button>
          <button 
            :class="{ active: currentColor === 'light' }"
            @click="currentColor = 'light'"
          >
            Light (浅色)
          </button>
        </div>
      </div>

      <div class="divider"></div>

      <div class="info-header">点位测试 (Marks)</div>
      <div class="info-item vertical">
        <span class="label">显示点位</span>
        <div class="marks-toggle-selector">
          <button 
            :class="{ active: showMarks }"
            @click="showMarks = true"
          >
            开启
          </button>
          <button 
            :class="{ active: !showMarks }"
            @click="showMarks = false"
          >
            关闭
          </button>
        </div>
      </div>
      
      <div v-if="showMarks">
        <div class="info-item vertical">
          <span class="label">数据模式</span>
          <div class="mode-selector">
            <button 
              :class="{ active: marksMode === 'single' }"
              @click="marksMode = 'single'"
            >
              单图层
            </button>
            <button 
              :class="{ active: marksMode === 'multi' }"
              @click="marksMode = 'multi'"
            >
              多图层
            </button>
          </div>
        </div>

        <!-- Layer Selector (Only for Multi Mode) -->
        <div class="info-item vertical" v-if="marksMode === 'multi'">
          <span class="label">图层控制</span>
          <div class="layer-checkboxes">
            <label v-for="layer in mockMultiMarks" :key="layer.id" class="checkbox-item">
              <input 
                type="checkbox" 
                :value="layer.id" 
                v-model="selectedLayers"
              >
              <span class="checkbox-label">{{ layer.name }}</span>
            </label>
          </div>
        </div>
      </div>

      <div class="info-item vertical">
        <span class="label">地图滤镜 (Filter)</span>
        <div class="filter-selector">
          <button 
            :class="{ active: useFilter }"
            @click="useFilter = true"
          >
            开启
          </button>
          <button 
            :class="{ active: !useFilter }"
            @click="useFilter = false"
          >
            关闭
          </button>
        </div>
      </div>

      <div class="divider"></div>
      
      <div class="usage-tips">
        <p>• 悬停右下角图标展开切换面板</p>
        <p>• 点击点位显示同步气泡弹窗</p>
        <p>• 支持多图层独立控制</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import GeneralMap from '@/components/GeneralMap/index.vue';

const mapRef = ref(null);
const isLoaded = ref(false);
const currentPlacement = ref('bottom-right');
const currentMode = ref('floating');
const currentTheme = ref('standard');
const currentColor = ref('dark');
const useFilter = ref(true);

// Marks Test State
const showMarks = ref(false);
const marksMode = ref('single');
const selectedLayers = ref(['ship-layer', 'facility-layer']); // 默认全选

// 生成更丰富的模拟数据 (围绕大榭港区域)
const mockSingleMarks = [
  { id: 1, lng: 121.931746, lat: 29.925153, name: '大榭招商码头', type: 'port', status: 'normal' },
  { id: 2, lng: 121.940212, lat: 29.932451, name: '中远海运集运', type: 'ship', status: 'moving' },
  { id: 3, lng: 121.921345, lat: 29.920123, name: '港区1号监控', type: 'camera', status: 'online' },
  { id: 4, lng: 121.935123, lat: 29.915456, name: '外轮泊位-01', type: 'dock', status: 'busy' },
  { id: 5, lng: 121.945678, lat: 29.928765, name: '海巡01号', type: 'ship', status: 'warning' }
];

const mockMultiMarks = [
  { 
    id: 'ship-layer', 
    name: '实时船舶', 
    data: [
      { id: 101, lng: 121.938123, lat: 29.935456, name: '中远宁波号', info: '进港中' },
      { id: 102, lng: 121.942345, lat: 29.928123, name: '大榭拖02', info: '作业中' }
    ] 
  },
  { 
    id: 'facility-layer', 
    name: '岸基设施', 
    data: [
      { id: 201, lng: 121.928765, lat: 29.918234, name: '东海龙门吊', info: '状态良好' },
      { id: 202, lng: 121.932123, lat: 29.921456, name: '气象观测站', info: '风力4级' }
    ] 
  }
];

const marksData = computed(() => {
  return marksMode.value === 'single' ? mockSingleMarks : mockMultiMarks;
});

const currentStatus = reactive({
  provider: '高德地图',
  layer: '矢量图',
  projection: 'EPSG:3857'
});

const onMapLoaded = (map) => {
  console.log('Map loaded:', map);
  isLoaded.value = true;
};

const onProviderChange = (config) => {
  currentStatus.provider = config.provider.name;
  currentStatus.layer = config.layer.name;
  currentStatus.projection = config.provider.projection;
};

const handleMarkClick = (data) => {
  console.log('Mark clicked in test page:', data);
  // 这里可以处理业务逻辑，例如跳转页面等
};
</script>

<style scoped lang="scss">
.test-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  background: #050505;
  font-family: 'Inter', -apple-system, sans-serif;
}

.page-title {
  position: absolute;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(15, 15, 20, 0.6);
  backdrop-filter: blur(20px);
  padding: 12px 30px;
  border-radius: 40px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 20px;
  z-index: 1001;
  pointer-events: none;

  h1 {
    color: #fff;
    font-size: 18px;
    font-weight: 800;
    margin: 0;
    letter-spacing: 1px;
    background: linear-gradient(to right, #fff, #999);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .status-badge {
    font-size: 10px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.4);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    transition: all 0.5s;

    &.is-loaded {
      background: rgba(50, 215, 75, 0.15);
      color: #32D74B;
    }
  }
}

.info-overlay {
  position: absolute;
  top: 30px;
  left: 30px;
  background: rgba(15, 15, 20, 0.7);
  backdrop-filter: blur(30px);
  padding: 24px;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  width: 280px;
  z-index: 1001;
  pointer-events: auto;
  max-height: calc(100vh - 60px);
  overflow-y: auto;
  
  &::-webkit-scrollbar { display: none; }
  -ms-overflow-style: none;
  scrollbar-width: none;

  .info-header {
    font-size: 12px;
    font-weight: 800;
    margin-bottom: 20px;
    color: rgba(255, 255, 255, 0.3);
    text-transform: uppercase;
    letter-spacing: 2px;
  }

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    font-size: 14px;

    &.vertical {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    .label {
      color: rgba(255, 255, 255, 0.5);
      font-weight: 500;
    }

    .value {
      font-weight: 700;
      color: #fff;
      
      &.code {
        font-family: 'Courier New', monospace;
        font-size: 12px;
        background: rgba(255, 255, 255, 0.1);
        padding: 2px 6px;
        border-radius: 4px;
      }
    }

    .placement-selector, .mode-selector, .theme-selector, .color-selector, .filter-selector, .marks-toggle-selector {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      width: 100%;
    }

    button {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.6);
      padding: 8px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
      }

      &.active {
        background: #fff;
        color: #000;
        border-color: #fff;
      }
    }
  }

  .layer-checkboxes {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    background: rgba(255, 255, 255, 0.05);
    padding: 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.05);

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      color: #e0e0e0;
      font-size: 13px;
      transition: color 0.2s;

      &:hover { color: #00e5ff; }
      input { cursor: pointer; accent-color: #00e5ff; }
    }
  }

  .divider {
    height: 1px;
    background: rgba(255, 255, 255, 0.1);
    margin: 24px 0;
  }

  .usage-tips {
    p { margin: 8px 0; font-size: 12px; color: rgba(255, 255, 255, 0.3); }
  }
}

.shadow-premium {
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05);
}
</style>
