<template>
  <div class="custom-follow-popup">
    <!-- 关闭按钮 -->
    <button class="close-btn" @click="$emit('close')" aria-label="Close">
      <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>

    <div class="popup-header">
      <span class="title">{{ data.name }}</span>
      <span class="id">#{{ data.id }}</span>
    </div>
    
    <div class="popup-body">
      <div class="info-row">
        <span class="label">业务类型</span>
        <span class="value badge">{{ data.type || '通用点位' }}</span>
      </div>
      <div class="info-row">
        <span class="label">当前状态</span>
        <span class="value status-on">在线</span>
      </div>
      <div class="info-row" v-if="data.info">
        <span class="label">详细描述</span>
        <span class="value desc">{{ data.info }}</span>
      </div>
      <div class="info-row">
        <span class="label">地理位置</span>
        <span class="value coord">{{ data.lng.toFixed(4) }}, {{ data.lat.toFixed(4) }}</span>
      </div>
    </div>

    <div class="popup-footer">
      <button class="action-btn primary">查看监控</button>
      <button class="action-btn">历史轨迹</button>
    </div>

    <div class="popup-tip"></div>
  </div>
</template>

<script setup>
defineProps({
  data: {
    type: Object,
    required: true
  }
});

defineEmits(['close']);
</script>

<style lang="scss" scoped>
.custom-follow-popup {
  position: relative;
  background: rgba(15, 15, 20, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 16px;
  color: #fff;
  width: 240px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  pointer-events: auto;

  .close-btn {
    position: absolute;
    top: 12px;
    right: 12px;
    background: transparent;
    border: none;
    color: rgba(255, 255, 255, 0.3);
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.2s;
    z-index: 10;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
    }
  }

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-right: 24px; // 为关闭按钮腾出空间

    .title {
      font-size: 15px;
      font-weight: 800;
      color: #fff;
      letter-spacing: 0.5px;
    }

    .id {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.3);
      font-family: monospace;
    }
  }

  .popup-body {
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
      font-size: 12px;

      .label {
        color: rgba(255, 255, 255, 0.4);
        flex-shrink: 0;
      }

      .value {
        color: #fff;
        font-weight: 600;
        text-align: right;
        padding-left: 10px;

        &.badge {
          color: #00e5ff;
          background: rgba(0, 229, 255, 0.1);
          padding: 1px 6px;
          border-radius: 4px;
        }

        &.status-on {
          color: #32D74B;
          &::before {
            content: '●';
            margin-right: 4px;
            font-size: 8px;
          }
        }

        &.desc {
          font-weight: 400;
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.4;
        }

        &.coord {
          font-family: monospace;
          color: rgba(255, 255, 255, 0.5);
        }
      }
    }
  }

  .popup-footer {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 15px;

    .action-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #fff;
      padding: 6px;
      border-radius: 6px;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }

      &.primary {
        background: #00e5ff;
        color: #000;
        border-color: #00e5ff;
        font-weight: 700;
        &:hover { opacity: 0.8; }
      }
    }
  }

  .popup-tip {
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-top: 8px solid rgba(15, 15, 20, 0.95);
  }
}
</style>
