<template>
  <DraggableModal
    v-model:open="visible"
    :title="title"
    :width="1200"
    :footer="null"
    :mask-closable="false"
    @cancel="handleClose"
  >
    <div class="inspect-detail-content">
      <!-- 基本信息 -->
      <div class="basic-info-section">
        <h4 class="section-title">基本信息</h4>
        <a-descriptions :column="4" bordered>
          <a-descriptions-item label="巡检时间">
            {{ detailData?.reportDate || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="巡检人">
            {{ detailData?.inspector || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="报告标题">
            {{ detailData?.reportTitle || '-' }}
          </a-descriptions-item>
        </a-descriptions>
      </div>

      <!-- 巡检详情数据 -->
      <div class="detail-data-section">
        <h4 class="section-title">巡检详情</h4>
        <div v-if="loading" class="loading-container">
          <a-spin size="large" />
        </div>
        <div v-else-if="dynamicFormRows.length > 0" class="detail-table-container">
          <!-- 网络设备巡检：使用合并单元格的表格 -->
          <template v-if="type === 'network'">
            <a-table
              :columns="getNetworkColumns()"
              :data-source="getNetworkTableDataLocal()"
              :pagination="false"
              :scroll="{ x: 800, y: TABLE_HEIGHTS.DETAIL_MODAL }"
              row-key="id"
              size="small"
              bordered
              class="fixed-height-table"
              :row-class-name="getNetworkRowClassName"
            >
              <template #deviceName="{ record }">
                <span>{{ record.deviceName }}</span>
              </template>

              <template #checkItem="{ record }">
                <span>{{ record.checkItem }}</span>
              </template>

              <template #inspecStatus="{ record }">
                <span>{{ getFieldDisplayValue(record.fields, 'inspecStatus') }}</span>
              </template>

              <template #remark="{ record }">
                <span>{{ getFieldValue(record.fields, 'remark') }}</span>
              </template>
            </a-table>
          </template>

          <!-- Scada巡检：无子循环体的表单 -->
          <template v-else-if="type.startsWith('scada-')">
            <a-table
              :columns="getScadaColumns()"
              :data-source="dynamicFormRows"
              :pagination="false"
              :scroll="{ x: 1200, y: TABLE_HEIGHTS.SCADA_DEFAULT }"
              row-key="id"
              size="small"
              bordered
              class="fixed-height-table"
            >
              <!-- 第一循环体字段列 -->
              <template #firstLoopField="{ record }">
                <span>{{ getFieldDisplayValue(record.fields, getFirstLoopFieldCodeLocal()) }}</span>
              </template>

              <!-- 动态字段列 -->
              <template #bodyCell="{ column, record }">
                <template v-if="column.fieldCode">
                  <span>{{ getFieldDisplayValue(record.fields, column.fieldCode) }}</span>
                </template>
              </template>
            </a-table>
          </template>

          <!-- 会议室巡检：使用模板数据 -->
          <template v-else-if="type === 'meeting'">
            <a-table
              :columns="getMeetingColumns()"
              :data-source="dynamicFormRows"
              :pagination="false"
              :scroll="{ x: 1000, y: TABLE_HEIGHTS.MEETING }"
              row-key="id"
              size="small"
              bordered
              class="fixed-height-table"
            >
              <template #roomNo="{ record }">
                <span>{{ getFieldValue(record.fields, 'roomNo') }}</span>
              </template>

              <template #deviceName="{ record }">
                <span>{{ getFieldValue(record.fields, 'deviceName') }}</span>
              </template>

              <template #checkContent="{ record }">
                <span>{{ getFieldValue(record.fields, 'checkContent') }}</span>
              </template>

              <template #remark="{ record }">
                <span>{{ getFieldValue(record.fields, 'remark') }}</span>
              </template>

              <template #checkResult="{ record }">
                <span>{{ getFieldDisplayValue(record.fields, 'checkResult') }}</span>
              </template>
            </a-table>
          </template>
        </div>
        <div v-else class="no-data">
          <a-empty description="暂无巡检详情数据" />
        </div>
      </div>

      <!-- 总结信息 -->
      <div v-if="detailData?.summary" class="summary-section">
        <a-form layout="horizontal" class="summary-form">
          <a-form-item class="summary-form-item">
            <template #label>
              <span>总结</span>
            </template>
            <div class="summary-content">
              {{ detailData.summary }}
            </div>
          </a-form-item>
        </a-form>
      </div>

      <!-- 备注信息 -->
      <div v-if="detailData?.remark" class="remark-section">
        <h4 class="section-title">备注</h4>
        <div class="remark-content">
          {{ detailData.remark }}
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="modal-footer">
      <a-space>
        <a-button @click="handleClose">
          {{ t('inspect.modal.close') }}
        </a-button>
        <a-button type="primary" @click="handleDownload">
          <DownloadOutlined />
          {{ t('inspect.action.download') }}
        </a-button>
      </a-space>
    </div>
  </DraggableModal>
</template>

<script setup lang="ts">
import { computed, ref, watch, h } from 'vue';
import { useI18n } from 'vue-i18n';
import { message } from 'ant-design-vue';
import { DownloadOutlined } from '@ant-design/icons-vue';
import DraggableModal from './DraggableModal.vue';
import type { InspectType, DynamicFormRow, DynamicFormField } from '../types';
import {
  getInspectDetail,
  downloadReport,
  getTableIdByType,
  getMetaData,
  getMeetingRoomInspectTemplate,
} from '@/api/modules/inspectManagement';
import { downloadInspectReport } from '@/utils/exportUtils';
import { parseMetaDataToForm } from '../utils/dynamicFormUtils';
import {
  TABLE_COLUMN_WIDTHS,
  TABLE_HEIGHTS,
  getFirstLoopFieldCode,
  getScadaColWidth,
} from '../constants/formConstants';
import {
  getFieldValue,
  getFieldDisplayValue,
  getNetworkTableData,
  processDetailData,
  validateDetailData,
  populateRowsFromDetail,
  createMeetingTemplateRow,
} from '../utils/formUtils';

interface Props {
  visible: boolean;
  recordId?: string;
  type: InspectType;
  recordTitle?: string;
}

interface Emits {
  (e: 'update:visible', value: boolean): void;
  (e: 'close'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { t } = useI18n();

// 响应式数据
const loading = ref(false);
const detailData = ref<any>(null);

// 动态表单相关状态
const dynamicFormRows = ref<DynamicFormRow[]>([]);
const metaDataLoading = ref(false);

// 计算属性
const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

const title = computed(() => {
  return props.recordTitle ? `巡检详情 - ${props.recordTitle}` : '巡检详情';
});

// 获取第一循环体字段代码
const getFirstLoopFieldCodeLocal = (): string => {
  return getFirstLoopFieldCode(props.type);
};

// 网络设备巡检表格数据（使用 computed 确保数据稳定）
const networkTableData = computed(() => {
  return getNetworkTableData(dynamicFormRows.value);
});

// 获取网络设备巡检表格数据（扁平化处理，用于合并单元格）
const getNetworkTableDataLocal = () => {
  return networkTableData.value;
};

// 获取网络设备巡检行的类名（用于合并单元格样式）
const getNetworkRowClassName = () => {
  return 'network-row';
};

// 网络设备巡检表格列
const getNetworkColumns = () => [
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
    width: TABLE_COLUMN_WIDTHS.NETWORK.DEVICE_NAME,
    customCell: (record: any) => ({
      rowSpan: record.deviceNameRowSpan || 0,
    }),
  },
  {
    title: '检查项',
    dataIndex: 'checkItem',
    key: 'checkItem',
    width: TABLE_COLUMN_WIDTHS.NETWORK.CHECK_ITEM,
  },
  {
    title: '检查状态',
    dataIndex: 'inspecStatus',
    key: 'inspecStatus',
    width: TABLE_COLUMN_WIDTHS.NETWORK.INSPEC_STATUS,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: TABLE_COLUMN_WIDTHS.NETWORK.REMARK,
  },
];

// Scada列宽策略：仅根据 fieldCode 判断
const getScadaColWidthLocal = (field: DynamicFormField): number => {
  return getScadaColWidth(field);
};

// Scada巡检表格列
const getScadaColumns = () => {
  if (dynamicFormRows.value.length === 0) return [];

  const firstRow = dynamicFormRows.value[0];
  const firstLoopFieldCode = getFirstLoopFieldCodeLocal();
  const firstLoopField = firstRow.fields.find((f) => f.fieldCode === firstLoopFieldCode);
  const title = firstLoopField?.remarks;
  const columns: any[] = [];

  // 添加第一循环体字段列
  columns.push({
    title: title,
    dataIndex: 'firstLoopField',
    key: 'firstLoopField',
    width: TABLE_COLUMN_WIDTHS.SCADA.FIRST_LOOP_FIELD,
    fixed: 'left',
  });

  // 添加其他可编辑字段列
  firstRow.fields.forEach((field) => {
    if (field.editable && field.fieldCode !== firstLoopFieldCode) {
      // 对于所有 Scada 相关类型，备注字段不添加必填标识
      const isRemarkField = field.fieldCode === 'remark';
      const isTimeField =
        field.fieldCode === 'interrupt_time' ||
        field.fieldCode === 'recovery_time' ||
        field.fieldCode === 'interrupt_duration';
      const isScadaType = props.type.startsWith('scada');

      // 如果是 Scada 类型的备注字段，或者 Scada 通讯状态检查的时间字段，不显示必填标识
      const shouldShowRequired = !(
        (isScadaType && isRemarkField) ||
        (props.type === 'scada-status' && isTimeField)
      );

      columns.push({
        title: shouldShowRequired
          ? () =>
              h('span', {}, [
                field.remarks,
                h('span', { style: { color: '#ff4d4f', marginLeft: '4px' } }, '*'),
              ])
          : field.remarks,
        dataIndex: field.fieldCode,
        key: field.fieldCode,
        width: getScadaColWidthLocal(field),
        fieldCode: field.fieldCode,
      });
    }
  });

  return columns;
};

// 会议室巡检表格列
const getMeetingColumns = () => [
  {
    title: '房间号',
    dataIndex: 'roomNo',
    key: 'roomNo',
    width: TABLE_COLUMN_WIDTHS.MEETING.ROOM_NO,
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
    width: TABLE_COLUMN_WIDTHS.MEETING.DEVICE_NAME,
  },
  {
    title: '检查内容',
    dataIndex: 'checkContent',
    key: 'checkContent',
    width: TABLE_COLUMN_WIDTHS.MEETING.CHECK_CONTENT,
  },
  {
    title: '检查结果',
    dataIndex: 'checkResult',
    key: 'checkResult',
    width: TABLE_COLUMN_WIDTHS.MEETING.CHECK_RESULT,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: TABLE_COLUMN_WIDTHS.MEETING.REMARK,
  },
];

// 监听visible变化，加载详情数据
watch(
  () => props.visible,
  async (newVisible) => {
    if (newVisible && props.recordId) {
      await loadDetailData();
    } else if (!newVisible) {
      // 关闭时清空数据
      dynamicFormRows.value = [];
      detailData.value = null;
    }
  },
);

// 加载详情数据
const loadDetailData = async () => {
  if (!props.recordId) {
    message.error('记录ID不存在');
    return;
  }

  loading.value = true;
  try {
    const tableId = getTableIdByType(props.type);
    if (!tableId) {
      message.error('无法获取表格ID');
      return;
    }

    // 先获取元数据/模板，确保有字段结构
    await fetchMetaData();

    // 获取详情数据
    const response = await getInspectDetail(tableId, props.recordId);
    const data = (response as any).data || response; // 兼容拦截器返回

    // 数据解析和验证
    if (data && typeof data === 'object') {
      // 验证数据完整性
      if (!validateDetailDataLocal(data)) {
        throw new Error('详情数据验证失败');
      }

      // 处理详情数据，确保数据结构正确
      const processedData = {
        ...data,
        detail: processDetailData(data.detail || []),
      };

      detailData.value = processedData;

      // 将详情数据回显到动态表单
      dynamicFormRows.value = populateRowsFromDetail(
        data.detail || [],
        dynamicFormRows.value,
        props.type,
      );

      console.log('处理后的详情数据:', processedData);
    } else {
      throw new Error('返回数据格式异常');
    }
  } catch (error) {
    console.error('加载巡检详情失败:', error);
    message.error('加载详情失败，请重试');
    detailData.value = null;
  } finally {
    loading.value = false;
  }
};

// 数据验证 - 参考 InspectModal.vue 中的验证逻辑
const validateDetailDataLocal = (data: any): boolean => {
  if (!data) {
    message.error('详情数据为空');
    return false;
  }
  return validateDetailData(data);
};

// 获取元数据
const fetchMetaData = async () => {
  if (props.type === 'meeting') {
    // 会议室巡检获取模板数据
    await fetchMeetingRoomTemplate();
    return;
  }

  const tableId = getTableIdByType(props.type);
  if (!tableId) {
    console.error('未找到对应的tableId:', props.type);
    return;
  }

  metaDataLoading.value = true;
  try {
    const response = await getMetaData(tableId);
    const data = (response as any).data || response;
    // 解析元数据生成动态表单
    dynamicFormRows.value = parseMetaDataToForm(data, props.type);

    // 调试信息
    console.log('获取元数据成功:', {
      type: props.type,
      tableId,
      dynamicFormRows: dynamicFormRows.value,
    });
  } catch (error) {
    console.error('获取元数据失败:', error);
  } finally {
    metaDataLoading.value = false;
  }
};

// 获取会议室巡检模板
const fetchMeetingRoomTemplate = async () => {
  metaDataLoading.value = true;
  try {
    const response = await getMeetingRoomInspectTemplate();
    const data = (response as any).data || response;
    // 将模板数据转换为动态表单行
    dynamicFormRows.value = (data as any[]).map((item: any, index: number) =>
      createMeetingTemplateRow(item, index),
    );
  } catch (error) {
    console.error('获取会议室巡检模板失败:', error);
  } finally {
    metaDataLoading.value = false;
  }
};

// 事件处理
const handleClose = () => {
  emit('close');
};

const handleDownload = async () => {
  if (!props.recordId) {
    message.error('记录ID不存在');
    return;
  }

  try {
    const tableId = getTableIdByType(props.type);
    if (!tableId) {
      message.error('无法获取表格ID');
      return;
    }

    const filename = props.recordTitle
      ? `${props.recordTitle}.xlsx`
      : `inspect-detail-${props.recordId}.xlsx`;
    const result = await downloadInspectReport(downloadReport, tableId, props.recordId, filename);

    if (result.success) {
      message.success('下载成功');
    } else {
      message.error(result.error || '下载失败');
    }
  } catch (error) {
    console.error('下载失败:', error);
    message.error('下载失败，请重试');
  }
};
</script>

<style scoped>
.inspect-detail-content {
  max-height: 650px;
  overflow-y: auto;
}

.basic-info-section,
.detail-data-section,
.summary-section,
.section-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.detail-table-container {
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  overflow: hidden;
}

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  background-color: #fafafa;
}

.summary-section {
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

  .summary-content {
    background-color: #fafafa;
    border-radius: 6px;
    border: 1px solid #f0f0f0;
    line-height: 1.6;
    color: #262626;
  }
}

.remark-content {
  padding: 16px;
  background-color: #fafafa;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
  line-height: 1.6;
  color: #262626;
}

.modal-footer {
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
  text-align: right;
}

:deep(.ant-descriptions-item-label) {
  font-weight: 600;
  color: #262626;
  background-color: #fafafa;
}

:deep(.ant-descriptions-item-content) {
  font-weight: normal;
}

:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
  font-weight: 600;
  color: #262626;
}

:deep(.ant-table-tbody > tr > td) {
  font-weight: normal;
}

:deep(.ant-table-tbody > tr:hover > td) {
  background-color: #f5f5f5;
}

:deep(.ant-btn) {
  border-radius: 6px;
  font-weight: 500;
}

/* 固定高度表格样式 */
.fixed-height-table {
  :deep(.ant-table-container) {
    height: 100%;
  }

  :deep(.ant-table-header) {
    position: sticky;
    top: 0;
    z-index: 2;
    background: #fafafa;
  }

  :deep(.ant-table-body) {
    overflow-y: auto;
  }
}

/* 网络设备巡检合并单元格样式 */
.network-row {
  :deep(.ant-table-cell) {
    border-bottom: 1px solid #f0f0f0;
  }
}

/* 设备名称列合并单元格效果 */
:deep(.ant-table-tbody) {
  .network-row {
    .ant-table-cell:first-child {
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 1px;
        background: #f0f0f0;
      }
    }
  }
}
</style>
