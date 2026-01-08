<template>
  <div class="dynamic-form">
    <a-spin :spinning="loading">
      <div v-if="formRows.length === 0" class="no-data">
        <a-empty description="暂无表单数据" />
      </div>

      <div v-else class="form-content">
        <!-- 网络设备巡检：使用合并单元格的表格 -->
        <template v-if="type === 'network'">
          <a-table
            :columns="getNetworkColumns()"
            :data-source="getNetworkTableDataLocal()"
            :pagination="false"
            :scroll="{ x: 800, y: TABLE_HEIGHTS.NETWORK }"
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
              <a-radio-group
                :value="record.inspecStatus"
                @change="
                  (e: any) => updateNetworkFieldValueLocal(record, 'inspecStatus', e.target.value)
                "
              >
                <a-radio
                  v-for="option in getFieldOptions(record.fields, 'inspecStatus')"
                  :key="option.dictValue"
                  :value="option.dictValue"
                >
                  {{ option.dictValueName }}
                </a-radio>
              </a-radio-group>
            </template>

            <template #remark="{ record }">
              <a-input
                :value="record.remark"
                @change="(e: any) => updateNetworkFieldValueLocal(record, 'remark', e.target.value)"
                placeholder="请输入备注"
              />
            </template>
          </a-table>
        </template>

        <!-- Scada巡检：无子循环体的表单 -->
        <template v-else-if="type.startsWith('scada-')">
          <a-table
            :columns="getScadaColumns()"
            :data-source="formRows"
            :pagination="false"
            :scroll="{ x: 1200, y: getScadaTableHeight() }"
            row-key="id"
            size="small"
            bordered
            class="fixed-height-table"
          >
            <!-- 操作列 -->
            <template #operation="{ index }">
              <a-button
                v-if="type === 'scada-maintenance' && index > 0"
                type="link"
                danger
                size="small"
                @click="deleteMaintenanceRow(index)"
              >
                删除
              </a-button>
            </template>

            <!-- 第一循环体字段列 -->
            <template #firstLoopField="{ record }">
              <template v-if="type === 'scada-maintenance'">
                <!-- Scada日常维护工作：第一列显示下拉框 -->
                <a-select
                  :value="getFieldValue(record.fields, getFirstLoopFieldCodeLocal())"
                  @change="
                    (value: any) =>
                      updateFieldValue(record.fields, getFirstLoopFieldCodeLocal(), value)
                  "
                  placeholder="请选择分类"
                  style="width: 100%"
                >
                  <a-select-option
                    v-for="option in getFieldOptions(record.fields, getFirstLoopFieldCodeLocal())"
                    :key="option.dictId"
                    :value="option.dictId"
                  >
                    {{ option.dictValueName }}
                  </a-select-option>
                </a-select>
              </template>
              <template v-else>
                <!-- 其他Scada巡检：显示文本 -->
                <span>{{ getFieldDisplayValue(record.fields, getFirstLoopFieldCodeLocal()) }}</span>
              </template>
            </template>

            <!-- 动态字段列 -->
            <template #bodyCell="{ column, record }">
              <template v-if="column.fieldCode">
                <DynamicFieldRenderer
                  :field="getFieldByCode(record.fields, column.fieldCode)"
                  :inspect-type="type"
                  :row-data="record"
                  @update="(value: any) => updateFieldValue(record.fields, column.fieldCode, value)"
                />
              </template>
            </template>
          </a-table>
        </template>

        <!-- 表格下方的操作区域 -->
        <div class="table-actions-last" v-if="type === 'scada-maintenance'">
          <!-- Scada日常维护工作的添加按钮 -->
          <div class="add-row-button">
            <a-button type="dashed" @click="addMaintenanceRow">
              <PlusOutlined />
              添加一条数据
            </a-button>
          </div>
        </div>

        <!-- 会议室巡检：使用模板数据 -->
        <template v-if="type === 'meeting'">
          <a-table
            :columns="getMeetingColumns()"
            :data-source="formRows"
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
              <a-input
                :value="getFieldValue(record.fields, 'checkContent')"
                @change="
                  (e: any) => updateFieldValue(record.fields, 'checkContent', e.target.value)
                "
                placeholder="请输入检查内容"
              />
            </template>

            <template #remark="{ record }">
              <a-input
                :value="getFieldValue(record.fields, 'remark')"
                @change="(e: any) => updateFieldValue(record.fields, 'remark', e.target.value)"
                placeholder="请输入备注"
              />
            </template>

            <template #checkResult="{ record }">
              <a-radio-group
                :value="getFieldValue(record.fields, 'checkResult') || 'normal'"
                @change="(e: any) => updateFieldValue(record.fields, 'checkResult', e.target.value)"
              >
                <a-radio value="normal">正常</a-radio>
                <a-radio value="abnormal">异常</a-radio>
              </a-radio-group>
            </template>
          </a-table>

          <!-- 表格下方的操作区域 -->
          <div class="table-actions-last">
            <!-- 会议室巡检的总结输入框 -->
            <div class="summary-section">
              <a-form layout="horizontal" class="summary-form">
                <a-form-item class="summary-form-item">
                  <template #label>
                    <span>总结 <span class="required-asterisk">*</span></span>
                  </template>
                  <a-input
                    :value="summaryValue"
                    @change="(e: any) => handleSummaryChange(e.target.value)"
                    placeholder="请输入总结"
                    style="width: 100%"
                  />
                </a-form-item>
              </a-form>
            </div>
          </div>
        </template>
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { computed, h } from 'vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import type { InspectType, DynamicFormRow, DynamicFormField } from '../types';
import DynamicFieldRenderer from './DynamicFieldRenderer.vue';
import {
  TABLE_COLUMN_WIDTHS,
  TABLE_HEIGHTS,
  getFirstLoopFieldCode,
  getScadaColWidth,
} from '../constants/formConstants';
import {
  getFieldValue,
  getFieldDisplayValue,
  getFieldOptions,
  getFieldByCode,
  updateFieldValue,
  getDefaultValue,
  getNetworkTableData,
  updateNetworkFieldValue,
} from '../utils/formUtils';

interface Props {
  type: InspectType;
  formRows: DynamicFormRow[];
  loading?: boolean;
  onAddRow?: () => void;
  summaryValue?: string;
}

interface Emits {
  (e: 'update:summaryValue', value: string): void;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

const emit = defineEmits<Emits>();

// 处理总结输入框变化
const handleSummaryChange = (value: string) => {
  emit('update:summaryValue', value);
};

// 获取 Scada 表格高度
const getScadaTableHeight = () => {
  if (props.type === 'scada-maintenance') {
    return TABLE_HEIGHTS.SCADA_MAINTENANCE;
  } else {
    return TABLE_HEIGHTS.SCADA_DEFAULT;
  }
};

// 获取第一循环体字段代码
const getFirstLoopFieldCodeLocal = (): string => {
  return getFirstLoopFieldCode(props.type);
};

// 添加维护工作行
const addMaintenanceRow = () => {
  if (props.type === 'scada-maintenance' && props.formRows.length > 0) {
    // 获取第一行作为模板
    const templateRow = props.formRows[0];
    const newRow: DynamicFormRow = {
      id: `maintenance_${Date.now()}`,
      fields: [],
    };

    // 复制所有字段，但重置值
    templateRow.fields.forEach((field) => {
      newRow.fields.push({
        ...field,
        value: getDefaultValue(field),
      });
    });

    // 添加到 formRows
    props.formRows.push(newRow);

    // 如果父组件提供了 onAddRow 回调，也调用它
    if (props.onAddRow) {
      props.onAddRow();
    }
  } else if (props.onAddRow) {
    // 对于其他类型，调用父组件的回调
    props.onAddRow();
  }
};

// 删除维护工作行
const deleteMaintenanceRow = (index: number) => {
  if (props.type === 'scada-maintenance' && index > 0 && index < props.formRows.length) {
    // 删除指定索引的行
    props.formRows.splice(index, 1);

    // 如果父组件提供了 onAddRow 回调，也调用它
    if (props.onAddRow) {
      props.onAddRow();
    }
  }
};

// 网络设备巡检表格数据（使用 computed 确保数据稳定）
const networkTableData = computed(() => {
  return getNetworkTableData(props.formRows);
});

// 获取网络设备巡检表格数据（扁平化处理，用于合并单元格）
const getNetworkTableDataLocal = () => {
  return networkTableData.value;
};

// 获取网络设备巡检行的类名（用于合并单元格样式）
const getNetworkRowClassName = () => {
  return 'network-row';
};

// 更新网络设备巡检字段值
const updateNetworkFieldValueLocal = (record: any, fieldName: string, value: any) => {
  updateNetworkFieldValue(record, fieldName, value, props.formRows);
};

// 网络设备巡检表格列
const getNetworkColumns = () => [
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
    width: TABLE_COLUMN_WIDTHS.NETWORK.DEVICE_NAME,
    slots: { customRender: 'deviceName' },
    customCell: (record: any) => ({
      rowSpan: record.deviceNameRowSpan || 0,
    }),
  },
  {
    title: () =>
      h('span', {}, ['检查项', h('span', { style: { color: '#ff4d4f', marginLeft: '4px' } }, '*')]),
    dataIndex: 'checkItem',
    key: 'checkItem',
    width: TABLE_COLUMN_WIDTHS.NETWORK.CHECK_ITEM,
    slots: { customRender: 'checkItem' },
  },
  {
    title: () =>
      h('span', {}, [
        '检查状态',
        h('span', { style: { color: '#ff4d4f', marginLeft: '4px' } }, '*'),
      ]),
    dataIndex: 'inspecStatus',
    key: 'inspecStatus',
    width: TABLE_COLUMN_WIDTHS.NETWORK.INSPEC_STATUS,
    slots: { customRender: 'inspecStatus' },
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: TABLE_COLUMN_WIDTHS.NETWORK.REMARK,
    slots: { customRender: 'remark' },
  },
];

// Scada列宽策略：仅根据 fieldCode 判断
const getScadaColWidthLocal = (field: DynamicFormField): number => {
  return getScadaColWidth(field);
};

// Scada巡检表格列
const getScadaColumns = () => {
  if (props.formRows.length === 0) return [];

  const firstRow = props.formRows[0];
  const firstLoopFieldCode = getFirstLoopFieldCodeLocal();
  const firstLoopField = firstRow.fields.find((f) => f.fieldCode === firstLoopFieldCode);
  let title: any;
  if (props.type === 'scada-maintenance') {
    title = () =>
      h('span', {}, [
        firstLoopField?.remarks || '分类',
        h('span', { style: { color: '#ff4d4f', marginLeft: '4px' } }, '*'),
      ]);
  } else {
    title = firstLoopField?.remarks;
  }
  const columns: any[] = [];

  // 为 Scada 日常维护工作添加操作列
  if (props.type === 'scada-maintenance') {
    columns.push({
      title: '操作',
      dataIndex: 'operation',
      key: 'operation',
      width: 80,
      fixed: 'left',
      slots: { customRender: 'operation' },
    });
  }

  // 添加第一循环体字段列
  columns.push({
    title: title,
    dataIndex: 'firstLoopField',
    key: 'firstLoopField',
    width: TABLE_COLUMN_WIDTHS.SCADA.FIRST_LOOP_FIELD,
    fixed: props.type === 'scada-maintenance' ? false : 'left',
    slots: { customRender: 'firstLoopField' },
  });

  // 添加其他可编辑字段列
  firstRow.fields.forEach((field) => {
    if (field.editable && field.fieldCode !== firstLoopFieldCode) {
      // 对于 Scada 日常维护工作，显示所有可编辑字段
      // 对于其他 Scada 巡检，只显示有 renderType 的字段
      if (props.type === 'scada-maintenance' || field.renderType) {
        // 对于所有 Scada 相关类型，备注字段不添加必填标识
        const isRemarkField = field.fieldCode === 'remark';
        const isTimeField =
          field.fieldCode === 'interrupt_time' ||
          field.fieldCode === 'recovery_time' ||
          field.fieldCode === 'interrupt_duration';
        const isScadaType = props.type.startsWith('scada');

        console.log(
          '字段将被添加到列中:',
          field.fieldCode,
          'isRemarkField:',
          isRemarkField,
          'isTimeField:',
          isTimeField,
          'isScadaType:',
          isScadaType,
        );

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
    slots: { customRender: 'roomNo' },
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
    width: TABLE_COLUMN_WIDTHS.MEETING.DEVICE_NAME,
    slots: { customRender: 'deviceName' },
  },
  {
    title: () =>
      h('span', {}, [
        '检查内容',
        h('span', { style: { color: '#ff4d4f', marginLeft: '4px' } }, '*'),
      ]),
    dataIndex: 'checkContent',
    key: 'checkContent',
    width: TABLE_COLUMN_WIDTHS.MEETING.CHECK_CONTENT,
    slots: { customRender: 'checkContent' },
  },
  {
    title: () =>
      h('span', {}, [
        '检查结果',
        h('span', { style: { color: '#ff4d4f', marginLeft: '4px' } }, '*'),
      ]),
    dataIndex: 'checkResult',
    key: 'checkResult',
    width: TABLE_COLUMN_WIDTHS.MEETING.CHECK_RESULT,
    slots: { customRender: 'checkResult' },
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: TABLE_COLUMN_WIDTHS.MEETING.REMARK,
    slots: { customRender: 'remark' },
  },
];
</script>

<style scoped lang="less">
.dynamic-form {
  .no-data {
    text-align: center;
    padding: 40px 0;
  }

  .form-content {
    .device-section {
      margin-bottom: 24px;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      overflow: hidden;

      .device-header {
        background-color: #fafafa;
        padding: 12px 16px;
        border-bottom: 1px solid #f0f0f0;

        .device-title {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: #262626;
        }
      }

      .device-items {
        padding: 16px;
      }
    }

    .table-actions-last {
      margin-top: 18px;

      .add-row-button {
        text-align: center;
        .ant-btn {
          border-style: dashed;
          border-color: #d9d9d9;
          color: #666;

          &:hover {
            border-color: #1677ff;
            color: #1677ff;
          }
        }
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
      }
    }
  }

  :deep(.ant-table) {
    .ant-table-thead > tr > th {
      background-color: #fafafa;
      font-weight: 600;
      color: #262626;
      text-align: center;
    }

    .ant-table-tbody > tr > td {
      text-align: center;
      vertical-align: middle;
    }

    .ant-table-tbody > tr:hover > td {
      background-color: #f5f5f5;
    }
  }

  // 固定高度表格样式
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

  // 网络设备巡检合并单元格样式
  .network-row {
    :deep(.ant-table-cell) {
      border-bottom: 1px solid #f0f0f0;
    }
  }

  // 设备名称列合并单元格效果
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

  :deep(.ant-radio-group) {
    .ant-radio {
      margin-right: 0px;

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
  .required-asterisk {
    color: #ff4d4f;
    font-weight: bold;
  }
}
</style>
