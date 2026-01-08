<template>
  <DraggableModal
    v-model:open="visible"
    :title="title"
    :width="1000"
    :footer="null"
    :mask-closable="false"
    @cancel="handleClose"
  >
    <div class="inspect-modal-content">
      <!-- 表单头部 -->
      <div class="form-header">
        <a-form layout="horizontal" :model="formData" class="inspect-form">
          <div class="form-row">
            <a-form-item class="form-item-left">
              <template #label>
                <span
                  >{{ t('inspect.form.inspectDate') }}
                  <span class="required-asterisk">*</span></span
                >
              </template>
              <a-date-picker
                v-model:value="formData.inspectDate"
                :placeholder="t('inspect.form.inspectDatePlaceholder')"
                style="width: 200px"
                :disabled="mode === 'view'"
                show-time
                format="YYYY-MM-DD HH:mm:ss"
                valueFormat="YYYY-MM-DD HH:mm:ss"
              />
            </a-form-item>
            <a-form-item :label="t('inspect.form.inspector')" class="form-item-right">
              <span class="inspector-display">{{
                formData.inspector || t('inspect.form.inspectorDisplay')
              }}</span>
            </a-form-item>
          </div>
        </a-form>
      </div>

      <!-- 动态表单内容 -->
      <div class="dynamic-form-content">
        <DynamicForm
          :type="type"
          :form-rows="dynamicFormRows || []"
          :loading="metaDataLoading || false"
          :on-add-row="handleAddMaintenanceRow"
          :summary-value="formData.summary"
          @update:summary-value="(value: string) => (formData.summary = value)"
        />
      </div>

      <!-- 操作按钮 -->
      <div class="modal-footer">
        <a-space>
          <a-button @click="handleClose">
            {{ t('inspect.modal.close') }}
          </a-button>
          <!-- <a-button @click="handleSave" v-if="mode === 'create'">
            {{ t('inspect.modal.save') }}
          </a-button> -->
          <a-button
            type="primary"
            @click="handleSubmit"
            v-if="mode === 'create'"
            :loading="submitting"
            :disabled="submitting"
          >
            {{ submitting ? '保存中...' : t('inspect.modal.submit') }}
          </a-button>
        </a-space>
      </div>
    </div>
  </DraggableModal>
</template>

<script setup lang="ts">
import { computed, watch, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { DYNAMIC_DATA_CONFIG } from '../constants';
import type {
  InspectType,
  InspectFormData,
  InspectItem,
  DynamicFormRow,
  SaveOrUpdateRequest,
} from '../types';
import { message } from 'ant-design-vue';
import DynamicForm from './DynamicForm.vue';
import DraggableModal from './DraggableModal.vue';
import {
  saveOrUpdateInspectReport,
  getTableIdByType,
} from '../../../api/modules/inspectManagement';
import { getInspectTypeName } from '../constants/formConstants';
import { prepareDynamicFormData } from '../utils/formUtils';

interface Props {
  visible: boolean;
  title: string;
  mode: 'create' | 'view';
  formData: InspectFormData;
  type: InspectType;
  dynamicFormRows?: DynamicFormRow[];
  metaDataLoading?: boolean;
  reportId?: string;
}

interface Emits {
  (e: 'update:visible', value: boolean): void;
  (e: 'close'): void;
  // (e: 'save'): void;
  (e: 'submit'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { t } = useI18n();

// 提交状态管理
const submitting = ref(false);

// 计算属性
const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

// 监听visible变化，初始化表单数据
watch(
  () => props.visible,
  (newVisible) => {
    if (newVisible && props.mode === 'create') {
      initializeFormData();
    }
  },
);

// 初始化表单数据
const initializeFormData = () => {
  const items: InspectItem[] = [];

  if (props.type === 'network') {
    // 网络设备巡检：每个设备对应3个检查项
    const config = DYNAMIC_DATA_CONFIG.network;
    const devices = config.deviceNames || [];
    const checkItems = config.checkItems || [];

    devices.forEach((device, deviceIndex) => {
      checkItems.forEach((checkItem, checkIndex) => {
        items.push({
          id: `${deviceIndex}-${checkIndex}`,
          deviceName: device,
          checkItem: checkItem,
          conclusion: 'normal',
          remarks: '',
          // 添加设备索引用于行合并
          deviceIndex: deviceIndex,
        });
      });
    });
  } else if (props.type === 'meeting') {
    // 会议室巡检：每个房间对应多个设备
    const config = DYNAMIC_DATA_CONFIG.meeting;
    const rooms = config.roomNumbers || [];
    const devices = config.deviceNames || [];

    // 初始化总结字段
    props.formData.summary = '';

    // 为每个房间分配设备（简化处理，实际应该根据业务逻辑分配）
    rooms.forEach((room, roomIndex) => {
      // 每个房间分配2-3个设备
      const roomDevices = devices.slice(roomIndex * 2, (roomIndex + 1) * 2);
      roomDevices.forEach((device, deviceIndex) => {
        items.push({
          id: `${roomIndex}-${deviceIndex}`,
          roomNumber: room,
          deviceName: device,
          checkContent: '',
          conclusion: 'normal',
          remarks: '',
        });
      });
    });
  } else if (props.type === 'scada-realtime' || props.type === 'scada-communication') {
    // Scada实时服务器检查或通讯服务器检查
    const config = DYNAMIC_DATA_CONFIG[props.type as InspectType];
    const machines = config.machineNames || [];

    machines.forEach((machine, index) => {
      items.push({
        id: `${props.type}-${index}`,
        machineName: machine,
        powerSupply: 'normal',

        processStatus: 'normal',
        serviceStatus: 'primary',
        logStatus: 'normal',
        timeSyncStatus: 'normal',
        hasException: 'allNormal',
        remarks: '',
      });
    });
  } else if (props.type === 'scada-status') {
    // Scada通讯状态检查
    const config = DYNAMIC_DATA_CONFIG[props.type as InspectType];
    const machines = config.machineNames || [];

    machines.forEach((machine, index) => {
      items.push({
        id: `${props.type}-${index}`,
        machineName: machine,
        communicationStatus: 'normal',
        serviceProcess: 'normal',
        dataRefreshStatus: 'normal',
        hasException: 'allNormal',
        interruptTime: null,
        recoveryTime: null,
        interruptDuration: '',
        remarks: '',
      });
    });
  } else if (props.type === 'scada-maintenance') {
    // Scada日常维护工作
    const config = DYNAMIC_DATA_CONFIG[props.type as InspectType];
    const categories = config.categories || [];
    const pipelines = config.pipelines || [];

    // 为每个分类分配管线
    categories.forEach((category, categoryIndex) => {
      const categoryPipelines = pipelines.slice(categoryIndex, categoryIndex + 1);
      categoryPipelines.forEach((pipeline, pipelineIndex) => {
        items.push({
          id: `${props.type}-${categoryIndex}-${pipelineIndex}`,
          category: category,
          pipeline: pipeline,
          workDescription: '',
          modifyReason: '',

          remarks: '',
        });
      });
    });
  }

  props.formData.items = items;
};

// 事件处理
const handleClose = () => {
  emit('close');
};

const handleSubmit = async () => {
  // 验证表单数据
  if (!validateFormData()) {
    return;
  }

  // 防止重复提交
  if (submitting.value) {
    return;
  }

  try {
    submitting.value = true;
    // 显示加载状态
    message.loading('正在保存巡检数据...', 0);

    // 准备保存数据
    const saveData: SaveOrUpdateRequest = {
      tableId: getTableIdByType(props.type),
      reportTitle: `${getInspectTypeName(props.type)}_${props.formData.inspectDate}`,
      reportDate: props.formData.inspectDate,
      inspector: props.formData.inspector || '系统用户',
      summary: props.formData.summary || '',
      remark: props.formData.remark || '',
      detail: prepareDynamicFormData(props.dynamicFormRows || [], props.type), // 使用动态表单数据
    };
    // 编辑态下携带 reportId（若后端要求）
    if (props.reportId) {
      (saveData as any).reportId = props.reportId;
    }
    console.log('saveData', saveData);

    // 调用保存接口
    const response = await saveOrUpdateInspectReport(saveData);

    // 关闭加载提示
    message.destroy();

    // 根据拦截器配置，response 已经是 response.data，使用类型断言
    const responseData = response as any;
    if (responseData && (responseData.code === 0 || responseData.code === 200)) {
      message.success('巡检数据保存成功！');
      // 保存成功后关闭模态框
      emit('submit');
      emit('close');
    } else {
      message.error(`保存失败：${responseData?.message || '未知错误'}`);
    }
  } catch (error) {
    // 关闭加载提示
    message.destroy();
    console.error('保存巡检数据失败:', error);
    message.error('保存失败，请检查网络连接或联系管理员');
  } finally {
    submitting.value = false;
  }
};

// 添加维护工作行
const handleAddMaintenanceRow = () => {
  // 这里需要触发父组件的事件来添加新行
  // 暂时先发出一个事件
  console.log('添加维护工作行');
};

// 验证 Scada 日常维护工作的必填字段
const validateScadaMaintenanceRow = (row: any, rowNumber: number): boolean => {
  // 验证分类字段（第一循环体字段）
  const categoryField = row.fields.find((field: any) => field.fieldCode === 'category');
  if (!categoryField?.value) {
    message.error(`第${rowNumber}行：分类为必填项`);
    return false;
  }

  // 验证其他必填字段（除了备注字段）
  for (const field of row.fields) {
    if (field.fieldCode !== 'category' && field.fieldCode !== 'remark' && field.editable) {
      // 检查字段是否显示必填标识（有星号）
      const isRemarkField = field.fieldCode === 'remark';
      const isScadaType = props.type.startsWith('scada');
      const shouldShowRequired = !(isScadaType && isRemarkField);

      if (shouldShowRequired && (!field.value || field.value.toString().trim() === '')) {
        message.error(`第${rowNumber}行：${field.remarks}为必填项`);
        return false;
      }
    }
  }

  return true;
};

// 验证会议室巡检的必填字段
const validateMeetingRow = (row: any, rowNumber: number): boolean => {
  // 验证检查内容
  const checkContentField = row.fields.find((field: any) => field.fieldCode === 'checkContent');
  if (!checkContentField?.value || checkContentField.value.toString().trim() === '') {
    message.error(`第${rowNumber}行：检查内容为必填项`);
    return false;
  }

  // 验证检查结果
  const checkResultField = row.fields.find((field: any) => field.fieldCode === 'checkResult');
  if (!checkResultField?.value) {
    message.error(`第${rowNumber}行：检查结果为必填项`);
    return false;
  }

  return true;
};

// 验证表单数据
const validateFormData = () => {
  if (!props.formData.inspectDate) {
    message.error(t('inspect.validation.inspectDateRequired'));
    return false;
  }

  // 验证动态表单数据（适用于 Scada 日常维护工作和会议室巡检）
  if (props.type === 'scada-maintenance' || props.type === 'meeting') {
    if (!props.dynamicFormRows || props.dynamicFormRows.length === 0) {
      message.error('表单数据为空，请重新填写');
      return false;
    }

    for (let i = 0; i < props.dynamicFormRows.length; i++) {
      const row = props.dynamicFormRows[i];
      const rowNumber = i + 1;

      if (props.type === 'scada-maintenance') {
        // Scada 日常维护工作：验证必填字段
        if (!validateScadaMaintenanceRow(row, rowNumber)) {
          return false;
        }
      } else if (props.type === 'meeting') {
        // 会议室巡检：验证必填字段
        if (!validateMeetingRow(row, rowNumber)) {
          return false;
        }
      }
    }
  } else {
    // 验证传统表格数据（网络设备巡检、其他 Scada 巡检）
    for (let i = 0; i < props.formData.items.length; i++) {
      const item = props.formData.items[i];
      const rowNumber = i + 1;

      if (props.type === 'network') {
        if (!item.conclusion) {
          message.error(t('inspect.validation.conclusionRequired', { row: rowNumber }));
          return false;
        }
      } else if (props.type === 'scada-realtime' || props.type === 'scada-communication') {
        if (!item.powerSupply) {
          message.error(t('inspect.validation.powerSupplyRequired', { row: rowNumber }));
          return false;
        }

        if (!item.processStatus) {
          message.error(t('inspect.validation.processStatusRequired', { row: rowNumber }));
          return false;
        }
        if (!item.serviceStatus) {
          message.error(t('inspect.validation.serviceStatusRequired', { row: rowNumber }));
          return false;
        }
        if (!item.logStatus) {
          message.error(t('inspect.validation.logStatusRequired', { row: rowNumber }));
          return false;
        }
        if (!item.timeSyncStatus) {
          message.error(t('inspect.validation.timeSyncStatusRequired', { row: rowNumber }));
          return false;
        }
        if (!item.hasException) {
          message.error(t('inspect.validation.hasExceptionRequired', { row: rowNumber }));
          return false;
        }
      }
    }
  }

  // 会议室巡检的总结字段验证（在表格验证完成后进行）
  if (props.type === 'meeting') {
    if (!props.formData.summary || props.formData.summary.trim() === '') {
      message.error(t('inspect.validation.summaryRequired'));
      return false;
    }
  }

  return true;
};
</script>

<style scoped>
.inspect-modal-content {
  height: 638px;
  display: flex;
  flex-direction: column;
}

.form-header {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.inspect-form {
  width: 100%;
}

.form-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  gap: 16px;
}

.form-item-left {
  flex: 0 0 auto;
}

.form-item-right {
  flex: 0 0 auto;
}

.inspector-display {
  color: #666;
  font-style: italic;
  display: inline-block;
  white-space: nowrap;
}

.dynamic-form-content {
  flex: 1;
  /* overflow-y: hidden; */
  padding: 16px 0;
}

.table-content {
  flex: 1;
}

.modal-footer {
  padding: 16px 0 0;
  border-top: 1px solid #f0f0f0;
  text-align: right;
}

.summary-section {
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
}

.summary-form {
  width: 100%;
}

.summary-form-item {
  margin-bottom: 0;
}

.summary-form-item :deep(.ant-form-item-label > label) {
  font-weight: 500;
  color: #262626;
  min-width: 80px;
}

.readonly-text {
  color: #262626;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  min-width: 100px;
}

:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
  position: relative;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background-color: #f5f5f5;
}

:deep(.ant-form-item-label > label) {
  font-weight: 500;
  color: #262626;
}

:deep(.ant-form-item) {
  margin-bottom: 0;
}

/* 必填字段的视觉提示 */
:deep(.ant-table-thead > tr > th .ant-table-column-title) {
  display: flex;
  align-items: center;
}
:deep(.ant-select-selector) {
  border-radius: 6px;
}

:deep(.ant-input) {
  border-radius: 6px;
}

:deep(.ant-btn) {
  border-radius: 6px;
  font-weight: 500;
}

:deep(.ant-table-body) {
  height: 448px;
}

/* 会议室巡检模态框的表格主体高度调整 */
.meeting-table :deep(.ant-table-body) {
  height: 381px; /* 调整表格主体高度，为总结输入框留出空间 */
}

/* 必填字段星号样式 */
.required-asterisk {
  color: #ff4d4f;
  font-weight: bold;
}
</style>
