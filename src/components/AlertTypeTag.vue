<template>
  <div class="alert-type-tag" :style="tagStyle">
    {{ displayText }}
  </div>
</template>

<script setup lang="ts">
import type { AlarmLevel } from '@/types/api';
import { computed } from 'vue';

type AlertLevelText = '一般告警' | '重要告警' | '严重告警';

interface Props {
  type?: AlarmLevel;
  levelText?: AlertLevelText | string;
}

const props = defineProps<Props>();

const TYPE_TO_TEXT: Record<AlarmLevel, AlertLevelText> = {
  一般: '一般告警',
  重要: '重要告警',
  严重: '严重告警',
};

const COLORS: Record<AlarmLevel, { background: string; color: string; border: string }> = {
  一般: { background: '#fadb14', color: '#000', border: '#fff1b8' },
  重要: { background: '#ff7a00', color: '#fff', border: '#ffb366' },
  严重: { background: '#cf1322', color: '#fff', border: '#ffa39e' },
};

const displayText = computed(() => {
  return TYPE_TO_TEXT[props.type || '一般'];
});

const tagStyle = computed(() => {
  const c = COLORS[props.type || '一般'];
  return {
    backgroundColor: c.background,
    color: c.color,
    borderColor: c.border,
  };
});
</script>

<style scoped>
.alert-type-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
  border: 1px solid;
  transition: all 0.2s ease;
  cursor: default;
  user-select: none;
}

.alert-type-tag:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .alert-type-tag {
    padding: 3px 6px;
    font-size: 11px;
  }
}
</style>
