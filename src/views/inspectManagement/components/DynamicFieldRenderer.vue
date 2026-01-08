<template>
  <div class="dynamic-field-renderer">
    <!-- 单选按钮 -->
    <a-radio-group 
      v-if="field?.renderType === 'radio' && field.sysDictList"
      :value="selectedRadioValue"
      @change="(e: any) => handleUpdate(e.target?.value)"
    >
      <a-radio 
        v-for="option in field.sysDictList" 
        :key="option.dictValue" 
        :value="option.dictValue"
      >
        {{ option.dictValueName }}
      </a-radio>
    </a-radio-group>
    
    <!-- 下拉框 -->
    <a-select
      v-else-if="field?.renderType === 'select' && field.sysDictList"
      :value="field.value"
      @change="(value: any) => handleUpdate(value)"
      placeholder="请选择"
      style="width: 100%"
    >
      <a-select-option 
        v-for="option in field.sysDictList" 
        :key="option.dictId" 
        :value="option.dictId"
      >
        {{ option.dictValueName }}
      </a-select-option>
    </a-select>
    
    <!-- 日期选择器 -->
    <a-date-picker
      v-else-if="field?.renderType === 'date'"
      :value="field.value"
      @change="(_: any, dateStr: string) => handleUpdate(dateStr)"
      style="width: 100%"
      format="YYYY-MM-DD"
      value-format="YYYY-MM-DD"
    />
    <!-- Scada通讯状态检查的特殊时间选择器 -->
    <template v-if="inspectType === 'scada-status'">
      <!-- 中断时间 -->
      <a-date-picker 
        v-if="field?.fieldCode === 'interrupt_time'"
        :value="field.value"
        @change="(_: any, dateStr: string) => handleTimeChange(dateStr, 'interruptTime')"
        style="width: 100%"
        show-time
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
        :disabled-date="disabledInterruptDate"
        :disabled-time="disabledInterruptTime"
      />
      <!-- 恢复时间 -->
      <a-date-picker
        v-else-if="field?.fieldCode === 'recovery_time'"
        :value="field.value"
        @change="(_: any, dateStr: string) => handleTimeChange(dateStr, 'recoveryTime')"
        style="width: 100%"
        show-time
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
        :disabled-date="disabledRecoveryDate"
        :disabled-time="disabledRecoveryTime"
      />
      <!-- 中断时长（只读） -->
      <a-input
        v-else-if="field?.fieldCode === 'interrupt_duration'"
        :value="field.value"
        readonly
        style="width: 100%"
        placeholder="自动计算"
      />
      <!-- 备注字段 -->
      <a-input
        v-else-if="field?.fieldCode === 'remark' && field?.renderType === 'input'"
        :value="field.value"
        @change="(e: any) => handleUpdate(e.target.value)"
        :placeholder="`请输入${field?.remarks || '备注'}`"
      />
    </template>
    
    <!-- 普通日期时间选择器 -->
    <a-date-picker
      v-else-if="field?.renderType === 'dateTime'"
      :value="field.value"
      @change="(_: any, dateStr: string) => handleUpdate(dateStr)"
      style="width: 100%"
      show-time
      format="YYYY-MM-DD HH:mm:ss"
      value-format="YYYY-MM-DD HH:mm:ss"
    />
    
    <!-- 输入框 -->
    <a-input
      v-else-if="field?.renderType === 'input'"
      :value="field.value"
      @change="(e: any) => handleUpdate(e.target.value)"
      :placeholder="`请输入${field?.remarks || ''}`"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import type { DynamicFormField } from '../types';

interface Props {
  field?: DynamicFormField;
  inspectType?: string; // 巡检类型
  rowData?: any; // 当前行数据，用于时间联动
}

interface Emits {
  (e: 'update', value: any): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 调试信息
console.log('DynamicFieldRenderer props:', {
  inspectType: props.inspectType,
  fieldCode: props.field?.fieldCode,
  fieldName: props.field?.fieldName,
  renderType: props.field?.renderType,
  hasRowData: !!props.rowData
});

const handleUpdate = (value: any) => {
  emit('update', value);
};

// 时间处理函数
const handleTimeChange = (dateStr: string, _fieldType: 'interruptTime' | 'recoveryTime') => {
  emit('update', dateStr);
  
  // 如果是 Scada 通讯状态检查，需要计算中断时长
  if (props.inspectType === 'scada-status' && props.rowData) {
    calculateInterruptDuration();
  }
};

// 时间转换工具函数
const toDateFromString = (value?: string | null): Date | null => {
  if (!value) return null;
  const iso = value.replace(' ', 'T');
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isSameDate = (a: Date, b: Date): boolean => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const formatDurationHms = (ms: number): string => {
  if (ms <= 0) return '0s';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h${minutes}m${seconds}s`;
};

// 计算中断时长
const calculateInterruptDuration = () => {
  if (!props.rowData) return;
  
  // 从字段中获取时间值
  const interruptTimeField = props.rowData.fields?.find((f: any) => f.fieldCode === 'interrupt_time');
  const recoveryTimeField = props.rowData.fields?.find((f: any) => f.fieldCode === 'recovery_time');
  const durationField = props.rowData.fields?.find((f: any) => f.fieldCode === 'interrupt_duration');
  
  const interruptTime = toDateFromString(interruptTimeField?.value);
  const recoveryTime = toDateFromString(recoveryTimeField?.value);
  
  if (interruptTime && recoveryTime) {
    // 校验：恢复时间必须大于中断时间
    if (recoveryTime.getTime() <= interruptTime.getTime()) {
      // 清空恢复时间
      if (recoveryTimeField) recoveryTimeField.value = null;
      if (durationField) durationField.value = '';
      return;
    }
    // 自动计算中断时长
    const duration = formatDurationHms(recoveryTime.getTime() - interruptTime.getTime());
    if (durationField) durationField.value = duration;
  } else {
    // 任一为空时，清空时长
    if (durationField) durationField.value = '';
  }
};

// 禁用恢复时间的日期选择（不得早于中断时间）
const disabledRecoveryDate = (current: unknown) => {
  if (!props.rowData) return false;
  const interruptTimeField = props.rowData.fields?.find((f: any) => f.fieldCode === 'interrupt_time');
  const interrupt = toDateFromString(interruptTimeField?.value);
  if (!interrupt || !current) return false;
  const curDate: Date = (current as any).toDate ? (current as any).toDate() : new Date(current as any);
  // 禁用小于中断日期的所有日期
  return curDate.getTime() < new Date(interrupt.getFullYear(), interrupt.getMonth(), interrupt.getDate()).getTime();
};

const disabledRecoveryTime = (current: unknown) => {
  if (!props.rowData) return {};
  const interruptTimeField = props.rowData.fields?.find((f: any) => f.fieldCode === 'interrupt_time');
  const interrupt = toDateFromString(interruptTimeField?.value);
  if (!interrupt || !current) return {};
  const curDate: Date = (current as any).toDate ? (current as any).toDate() : new Date(current as any);
  if (!isSameDate(curDate, interrupt)) return {};
  const ih = interrupt.getHours();
  const im = interrupt.getMinutes();
  const is = interrupt.getSeconds();
  return {
    disabledHours: () => Array.from({ length: ih }, (_, i) => i),
    disabledMinutes: (hour: number) => (hour === ih ? Array.from({ length: im }, (_, i) => i) : []),
    disabledSeconds: (hour: number, minute: number) =>
      hour === ih && minute === im ? Array.from({ length: is + 1 }, (_, i) => i) : [],
  };
};

// 禁用中断时间的日期选择（不得晚于恢复时间）
const disabledInterruptDate = (current: unknown) => {
  if (!props.rowData) return false;
  const recoveryTimeField = props.rowData.fields?.find((f: any) => f.fieldCode === 'recovery_time');
  const recovery = toDateFromString(recoveryTimeField?.value);
  if (!recovery || !current) return false;
  const curDate: Date = (current as any).toDate ? (current as any).toDate() : new Date(current as any);
  // 禁用大于恢复日期的所有日期
  return curDate.getTime() > new Date(recovery.getFullYear(), recovery.getMonth(), recovery.getDate()).getTime();
};

const disabledInterruptTime = (current: unknown) => {
  if (!props.rowData) return {};
  const recoveryTimeField = props.rowData.fields?.find((f: any) => f.fieldCode === 'recovery_time');
  const recovery = toDateFromString(recoveryTimeField?.value);
  if (!recovery || !current) return {};
  const curDate: Date = (current as any).toDate ? (current as any).toDate() : new Date(current as any);
  if (!isSameDate(curDate, recovery)) return {};
  const rh = recovery.getHours();
  const rm = recovery.getMinutes();
  const rs = recovery.getSeconds();
  return {
    // 禁用大于恢复时间的小时/分/秒
    disabledHours: () => Array.from({ length: 24 - (rh + 1) }, (_, i) => rh + 1 + i),
    disabledMinutes: (hour: number) => (hour === rh ? Array.from({ length: 60 - (rm + 1) }, (_, i) => rm + 1 + i) : []),
    disabledSeconds: (hour: number, minute: number) =>
      hour === rh && minute === rm ? Array.from({ length: 60 - rs }, (_, i) => rs + i) : [],
  };
};

// 规范化 radio 选中值：
// - 若当前值为空，默认第一项 dictValue
// - 若当前值等于某项 dictId，则映射为该项 dictValue
// - 始终返回字符串值，避免 0/"0" 不一致
const selectedRadioValue = computed(() => {
  const options = props.field?.sysDictList || [];
  if (options.length === 0) return undefined as unknown as string;
  const raw = props.field?.value;
  const rawStr = raw === undefined || raw === null ? '' : String(raw);
  // 先按 dictValue 匹配
  let found = options.find(opt => String(opt.dictValue) === rawStr);
  if (found) return String(found.dictValue);
  // 再按 dictId 匹配
  found = options.find(opt => String(opt.dictId) === rawStr);
  if (found) return String(found.dictValue);
  // 默认第一项
  return String(options[0].dictValue);
});

// 若规范化后的值与当前值不一致，则回写更新，确保默认第一项生效
watchEffect(() => {
  const options = props.field?.sysDictList || [];
  if (!props.field || options.length === 0) return;
  // 仅在 radio 场景下进行规范化，避免影响 select 等使用 dictId 作为值的组件
  if (props.field.renderType !== 'radio') return;
  const norm = selectedRadioValue.value;
  const currentStr = props.field.value === undefined || props.field.value === null ? '' : String(props.field.value);
  if (norm && norm !== currentStr) {
    emit('update', norm);
  }
});
</script>

<style scoped lang="less">
.dynamic-field-renderer {
  .field-value {
    color: #595959;
    line-height: 32px;
    min-height: 32px;
  }
  
  :deep(.ant-radio-group) {
    .ant-radio {
      margin-right: 8px;
      
      &:last-child {
        margin-right: 0;
      }
    }
  }
  
  :deep(.ant-input) {
    border-radius: 6px;
  }
  
  :deep(.ant-select) {
    .ant-select-selector {
      border-radius: 6px;
    }
  }
  
  :deep(.ant-picker) {
    border-radius: 6px;
  }
}
</style>
