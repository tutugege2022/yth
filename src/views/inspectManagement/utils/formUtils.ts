import type { DynamicFormField, DynamicFormRow, InspectType, MetaDataField } from '../types';

/**
 * 统一字段查找：同时支持 fieldCode 和 fieldName
 */
export const findField = (
  fields: DynamicFormField[],
  nameOrCode: string,
): DynamicFormField | undefined => {
  return fields.find((f) => f.fieldCode === nameOrCode || f.fieldName === nameOrCode);
};

/**
 * 获取字段值（支持传递 fieldCode 或 fieldName）
 */
export const getFieldValue = (fields: DynamicFormField[], nameOrCode: string): any => {
  const field = findField(fields, nameOrCode);
  return field?.value ?? '';
};

/**
 * 获取字段显示值（用于字典项，支持传递 fieldCode 或 fieldName）
 */
export const getFieldDisplayValue = (fields: DynamicFormField[], nameOrCode: string): string => {
  const field = findField(fields, nameOrCode);
  if (!field) return '';
  if (!field.sysDictList || field.sysDictList.length === 0) return String(field.value ?? '');
  const val = String(field.value ?? '');
  const dictItem = field.sysDictList.find(
    (item) => String(item.dictId) === val || String(item.dictValue) === val,
  );
  return dictItem?.dictValueName || val;
};

/**
 * 获取字段选项（用于单选按钮、下拉框等）
 */
export const getFieldOptions = (fields: DynamicFormField[], fieldNameOrCode: string): any[] => {
  const field = fields.find(
    (f) => f.fieldName === fieldNameOrCode || f.fieldCode === fieldNameOrCode,
  );
  return field?.sysDictList || [];
};

/**
 * 根据字段代码获取字段
 */
export const getFieldByCode = (
  fields: DynamicFormField[],
  fieldCode: string,
): DynamicFormField | undefined => {
  return fields.find((f) => f.fieldCode === fieldCode);
};

/**
 * 更新字段值（兼容 fieldCode 或 fieldName）
 */
export const updateFieldValue = (fields: DynamicFormField[], nameOrCode: string, value: any) => {
  const field = findField(fields, nameOrCode);
  if (field) {
    field.value = value;
  }
};

/**
 * 获取字段的默认值
 */
export const getDefaultValue = (field: MetaDataField | DynamicFormField): any => {
  if (field.renderType === 'radio' && field.sysDictList && field.sysDictList.length > 0) {
    // 单选按钮默认选择第一个选项
    return field.sysDictList[0].dictId;
  } else if (field.renderType === 'select' && field.sysDictList && field.sysDictList.length > 0) {
    // 下拉框默认选择第一个选项
    return field.sysDictList[0].dictId;
  } else if (field.renderType === 'date') {
    // 日期字段默认为当前日期
    return new Date().toISOString().split('T')[0];
  } else if (field.renderType === 'input') {
    // 输入框默认为空字符串
    return '';
  }
  return '';
};

/**
 * 网络设备巡检表格数据（扁平化处理，用于合并单元格）
 */
export const getNetworkTableData = (formRows: DynamicFormRow[]) => {
  const tableData: any[] = [];

  formRows.forEach((deviceRow) => {
    if (deviceRow.children && deviceRow.children.length > 0) {
      const childrenCount = deviceRow.children.length;
      deviceRow.children.forEach((childRow, index) => {
        // 规范化并设置检查状态默认值（默认选中第一项），并统一为字符串以避免 0/"0" 比较不一致
        const options = getFieldOptions(childRow.fields, 'inspecStatus');
        const optionValues = options.map((o: any) => String(o.dictValue));
        let statusValue = getFieldValue(childRow.fields, 'inspecStatus');
        if (statusValue && typeof statusValue === 'object') {
          statusValue = statusValue.dictValue;
        }
        statusValue = statusValue === undefined || statusValue === null ? '' : String(statusValue);
        if (!optionValues.includes(statusValue)) {
          if (optionValues.length > 0) {
            statusValue = optionValues[0];
            updateFieldValue(childRow.fields, 'inspecStatus', statusValue);
          }
        }

        tableData.push({
          id: `${deviceRow.id}_${index}`,
          deviceName: getFieldDisplayValue(deviceRow.fields, 'deviceName'),
          checkItem: getFieldDisplayValue(childRow.fields, 'inspecItem'),
          inspecStatus: statusValue,
          remark: getFieldValue(childRow.fields, 'remark'),
          fields: childRow.fields, // 保留原始字段数据用于更新
          deviceRowId: deviceRow.id,
          childRowId: childRow.id,
          // 添加合并单元格所需的信息
          deviceNameRowSpan: index === 0 ? childrenCount : 0,
        });
      });
    }
  });

  return tableData;
};

/**
 * 更新网络设备巡检字段值
 */
export const updateNetworkFieldValue = (
  record: any,
  fieldName: string,
  value: any,
  formRows: DynamicFormRow[],
) => {
  console.log('更新字段值:', { record, fieldName, value });

  // 找到对应的原始数据并更新
  const deviceRow = formRows.find((row) => row.id === record.deviceRowId);
  if (deviceRow && deviceRow.children) {
    const childRow = deviceRow.children.find((child) => child.id === record.childRowId);
    if (childRow) {
      updateFieldValue(childRow.fields, fieldName, value);
      // 直接更新表格数据
      record[fieldName] = value;
      console.log('字段值已更新:', { fieldName, newValue: record[fieldName] });
    }
  }
};

/**
 * 处理详情数据，确保数据结构正确
 */
export const processDetailData = (rawDetail: any[]): any[] => {
  if (!Array.isArray(rawDetail)) {
    return [];
  }

  return rawDetail
    .map((item: any, index: number) => {
      // 数据安全检查
      if (!item || typeof item !== 'object') {
        console.warn(`详情数据第${index + 1}项为空或格式异常，跳过处理`);
        return null;
      }

      // 处理数据字段，确保字段完整性
      const processedItem = {
        ...item,
        // 确保关键字段存在
        deviceName: item.deviceName || item.machineName || '',
        checkContent: item.checkContent || item.workDescription || '',
        conclusion: item.conclusion || item.checkResult || item.inspecStatus || '',
        remarks: item.remarks || item.remark || '',
        // 添加其他可能需要的字段
        roomNumber: item.roomNumber || '',
        category: item.category || '',
        pipeline: item.pipeline || '',
      };

      return processedItem;
    })
    .filter((item) => item !== null); // 过滤掉空记录
};

/**
 * 数据验证
 */
export const validateDetailData = (data: any): boolean => {
  if (!data) {
    return false;
  }

  if (!data.detail || !Array.isArray(data.detail)) {
    console.warn('详情数据格式异常，detail字段缺失或不是数组');
    return false;
  }

  if (data.detail.length === 0) {
    console.warn('详情数据为空数组');
    return false;
  }

  return true;
};

/**
 * 根据详情数据填充动态表单
 */
export const populateRowsFromDetail = (
  detailItems: any[],
  formRows: DynamicFormRow[],
  type: InspectType,
): DynamicFormRow[] => {
  console.log('populateRowsFromDetail called with detailItems:', detailItems);
  if (!Array.isArray(detailItems)) return formRows;

  // 确保已有模板（来自元数据或会议室模板）
  const templateRow = formRows[0];
  if (!templateRow) return formRows;

  if (type === 'network') {
    // 深拷贝现有结构，保持父子循环体
    const clonedRows: DynamicFormRow[] = formRows.map((dr) => ({
      id: dr.id,
      fields: dr.fields.map((f) => ({ ...f })),
      children: dr.children
        ? dr.children.map((cr) => ({ id: cr.id, fields: cr.fields.map((f) => ({ ...f })) }))
        : undefined,
    }));

    // 父行 device_name(dictId) -> 行
    const deviceValueToRow = new Map<string, DynamicFormRow>();
    clonedRows.forEach((row) => {
      const devField = row.fields.find((f) => f.fieldCode === 'device_name');
      if (devField && devField.value != null) deviceValueToRow.set(String(devField.value), row);
    });

    const buildChildMap = (row: DynamicFormRow) => {
      const map = new Map<string, DynamicFormRow>();
      (row.children || []).forEach((cr) => {
        const itemField = cr.fields.find((f) => f.fieldCode === 'inspec_item');
        if (itemField && itemField.value != null) map.set(String(itemField.value), cr);
      });
      return map;
    };

    const writeBack = (fields: any[], src: any) => {
      fields.forEach((f) => {
        if (Object.prototype.hasOwnProperty.call(src, f.fieldName)) {
          f.value = src[f.fieldName];
        } else if (Object.prototype.hasOwnProperty.call(src, f.fieldCode)) {
          f.value = src[f.fieldCode];
        }
      });
    };

    detailItems.forEach((item) => {
      const deviceVal = String(item.deviceName ?? item.device_name ?? '');
      const parentRow = deviceValueToRow.get(deviceVal);
      if (!parentRow) return;
      const childMap = buildChildMap(parentRow);
      const inspecVal = String(item.inspecItem ?? item.inspec_item ?? '');
      const childRow = childMap.get(inspecVal);
      if (!childRow) return;

      writeBack(parentRow.fields, item);
      writeBack(childRow.fields, item);
      // 将 ID 设置在与 fields 平级位置
      (childRow as any).detail_id = item.detail_id ?? '';
      (childRow as any).report_id = item.report_id ?? '';
    });

    console.log('dynamicFormRows.value:', clonedRows);
    return clonedRows;
  }

  if (type === 'meeting') {
    // 会议室巡检：按照模板的赋值方式
    console.log('处理会议室巡检回显数据');
    const meetingRows = (detailItems as any[]).map((item: any, index: number) => ({
      id: `meeting_${index}`,
      fields: [
        {
          fieldName: 'roomNo',
          fieldCode: 'roomNo',
          remarks: '房间号',
          editable: false,
          renderType: null,
          sysDictList: null,
          value: item.roomNo,
        },
        {
          fieldName: 'deviceName',
          fieldCode: 'deviceName',
          remarks: '设备名称',
          editable: false,
          renderType: null,
          sysDictList: null,
          value: item.deviceName,
        },
        {
          fieldName: 'checkContent',
          fieldCode: 'checkContent',
          remarks: '检查内容',
          editable: false,
          renderType: null,
          sysDictList: null,
          value: item.checkContent,
        },
        {
          fieldName: 'remark',
          fieldCode: 'remark',
          remarks: '备注',
          editable: true,
          renderType: 'input',
          sysDictList: null,
          value: item.remark || '',
        },
        {
          fieldName: 'checkResult',
          fieldCode: 'checkResult',
          remarks: '检查结果',
          editable: true,
          renderType: 'radio',
          sysDictList: [
            {
              dictId: 'normal',
              dictCode: 'CHECK_RESULT',
              dictName: '检查结果',
              dictValue: '0',
              dictValueName: '正常',
            },
            {
              dictId: 'abnormal',
              dictCode: 'CHECK_RESULT',
              dictName: '检查结果',
              dictValue: '1',
              dictValueName: '异常',
            },
          ],
          value: item.checkResult || 'normal',
        },
      ],
    }));
    console.log('会议室巡检回显完成，dynamicFormRows.value:', meetingRows);
    return meetingRows;
  }

  // 其他类型：简单按行回填
  const templateFields = templateRow.fields;
  const rows = detailItems.map((detail: any, index: number) => ({
    id: `${templateRow.id || 'row'}_${index}`,
    fields: templateFields.map((tf) => ({
      ...tf,
      value: detail?.[tf.fieldName] ?? detail?.[tf.fieldCode] ?? tf.value ?? '',
    })),
  })) as unknown as DynamicFormRow[];
  return rows;
};

/**
 * 准备动态表单数据用于保存
 */
export const prepareDynamicFormData = (formRows: DynamicFormRow[], type: InspectType): any[] => {
  if (!formRows || formRows.length === 0) {
    return [];
  }
  console.log('props.dynamicFormRows', formRows);

  // 网络设备巡检特殊处理：将一对多结构转换为一对一结构
  if (type === 'network') {
    const flattenedData: any[] = [];

    formRows.forEach((row) => {
      // 处理父级字段
      const parentFields: any = {};
      row.fields.forEach((field) => {
        if (field.value !== undefined && field.value !== null && field.value !== '') {
          parentFields[field.fieldName] = field.value;
        }
      });

      // 处理子级字段（children）
      if (row.children && row.children.length > 0) {
        row.children.forEach((child) => {
          const childData = { ...parentFields }; // 复制父级字段

          // 添加子级字段
          child.fields.forEach((field) => {
            if (field.value !== undefined && field.value !== null && field.value !== '') {
              childData[field.fieldName] = field.value;
            }
          });
          // 如果为编辑态回显过来的网络巡检数据，子行会携带 detail_id / report_id
          // 将它们与 fields 平级地合并到提交的 detail 中
          if (type === 'network') {
            const anyChild = child as any;
            if (anyChild.detail_id) {
              (childData as any).detail_id = anyChild.detail_id;
            }
            if (anyChild.report_id) {
              (childData as any).report_id = anyChild.report_id;
            }
          }

          flattenedData.push(childData);
        });
      } else {
        // 如果没有children，直接添加父级数据
        flattenedData.push(parentFields);
      }
    });

    return flattenedData;
  }

  // 其他巡检类型：将动态表单数据转换为保存格式
  return formRows.map((row) => {
    const rowData: any = {};
    row.fields.forEach((field) => {
      if (field.value !== undefined && field.value !== null && field.value !== '') {
        rowData[field.fieldName] = field.value;
      }
    });
    return rowData;
  });
};

/**
 * 创建会议室巡检模板行
 */
export const createMeetingTemplateRow = (item: any, index: number): DynamicFormRow => ({
  id: `meeting_${index}`,
  fields: [
    {
      fieldName: 'roomNo',
      fieldCode: 'roomNo',
      remarks: '房间号',
      editable: false,
      renderType: null,
      sysDictList: null,
      value: item.roomNo,
    },
    {
      fieldName: 'deviceName',
      fieldCode: 'deviceName',
      remarks: '设备名称',
      editable: false,
      renderType: null,
      sysDictList: null,
      value: item.deviceName,
    },
    {
      fieldName: 'checkContent',
      fieldCode: 'checkContent',
      remarks: '检查内容',
      editable: false,
      renderType: null,
      sysDictList: null,
      value: item.checkContent,
    },
    {
      fieldName: 'remark',
      fieldCode: 'remark',
      remarks: '备注',
      editable: true,
      renderType: 'input',
      sysDictList: null,
      value: item.remark || '',
    },
    {
      fieldName: 'checkResult',
      fieldCode: 'checkResult',
      remarks: '检查结果',
      editable: true,
      renderType: 'radio',
      sysDictList: [
        {
          dictId: 'normal',
          dictCode: 'CHECK_RESULT',
          dictName: '检查结果',
          dictValue: '0',
          dictValueName: '正常',
        },
        {
          dictId: 'abnormal',
          dictCode: 'CHECK_RESULT',
          dictName: '检查结果',
          dictValue: '1',
          dictValueName: '异常',
        },
      ],
      value: 'normal',
    },
  ],
});
