<template>
  <a-modal
    v-model:open="visible"
    :mask-closable="maskClosable"
    :wrap-style="{ overflow: 'hidden', ...wrapStyle }"
    v-bind="otherProps"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <template #title>
      <div ref="modalTitleRef" class="draggable-title">
        <slot name="title">{{ title }}</slot>
      </div>
    </template>
    <template #modalRender="{ originVNode }">
      <div :style="transformStyle">
        <component :is="originVNode" />
      </div>
    </template>
    <slot />
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch, watchEffect } from 'vue';
import { useDraggable } from '@vueuse/core';

interface Props {
  open?: boolean;
  title?: string;
  maskClosable?: boolean;
  wrapStyle?: Record<string, any>;
  [key: string]: any; // 支持其他 a-modal 的 props
}

interface Emits {
  (e: 'update:open', value: boolean): void;
  (e: 'cancel'): void;
  (e: 'ok'): void;
}

const props = withDefaults(defineProps<Props>(), {
  open: false,
  title: '',
  maskClosable: false,
  wrapStyle: () => ({}),
});

const emit = defineEmits<Emits>();

// 计算属性
const visible = computed({
  get: () => props.open,
  set: (value) => emit('update:open', value),
});

// 排除已定义的 props，传递其他属性（注意：title 通过插槽传递，不需要传递给 a-modal）
const otherProps = computed(() => {
  const { open, title, maskClosable, wrapStyle, ...rest } = props;
  return rest;
});

// 拖拽相关
const modalTitleRef = ref<HTMLElement | null>(null);
const transformX = ref(0);
const transformY = ref(0);

// 拖拽状态管理
const dragState = ref<{
  startX: number;
  startY: number;
  preTransformX: number;
  preTransformY: number;
  dragRect: { left: number; right: number; top: number; bottom: number };
  startedDrag: boolean;
} | null>(null);

// 使用 useDraggable
const { x, y, isDragging } = useDraggable(modalTitleRef, {
  initialValue: { x: 0, y: 0 },
});

// 监听拖拽状态
watch([x, y], () => {
  if (!modalTitleRef.value) return;

  if (!dragState.value || !dragState.value.startedDrag) {
    const bodyRect = document.body.getBoundingClientRect();
    const titleRect = modalTitleRef.value.getBoundingClientRect();
    if (titleRect.width === 0 || titleRect.height === 0) return; // 元素尚未渲染完成

    dragState.value = {
      startX: x.value,
      startY: y.value,
      preTransformX: transformX.value,
      preTransformY: transformY.value,
      dragRect: {
        left: 0,
        right: bodyRect.width - titleRect.width,
        top: 0,
        bottom: bodyRect.height - titleRect.height,
      },
      startedDrag: true,
    };
  }
});

watch(isDragging, (dragging) => {
  if (!dragging && dragState.value) {
    dragState.value.startedDrag = false;
  }
});

watchEffect(() => {
  if (dragState.value?.startedDrag) {
    const state = dragState.value;
    transformX.value =
      state.preTransformX +
      Math.min(Math.max(state.dragRect.left, x.value), state.dragRect.right) -
      state.startX;
    transformY.value =
      state.preTransformY +
      Math.min(Math.max(state.dragRect.top, y.value), state.dragRect.bottom) -
      state.startY;
  }
});

const transformStyle = computed(() => {
  return {
    transform: `translate(${transformX.value}px, ${transformY.value}px)`,
  } as Record<string, string>;
});

// 监听 visible 变化，重置拖拽位置
watch(
  () => props.open,
  (newVisible) => {
    if (!newVisible) {
      // 关闭时重置拖拽位置
      transformX.value = 0;
      transformY.value = 0;
      dragState.value = null;
    }
  },
);

// 事件处理
const handleCancel = () => {
  emit('cancel');
};

const handleOk = () => {
  emit('ok');
};
</script>

<style scoped>
/* 可拖拽标题样式 */
.draggable-title {
  width: 100%;
  cursor: move;
  user-select: none;
}
</style>
