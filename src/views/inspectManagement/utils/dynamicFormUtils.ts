import type { MetaDataField, DynamicFormRow, InspectType } from '../types';

/**
 * 解析元数据并生成动态表单结构
 * @param metaData 元数据数组
 * @param type 巡检类型
 * @returns 动态表单行数据数组
 */
export function parseMetaDataToForm(
  metaData: MetaDataField[],
  type: InspectType,
): DynamicFormRow[] {
  const rows: DynamicFormRow[] = [];

  if (type === 'network') {
    // 网络设备巡检：设备名称作为第一循环体，检查项作为子循环体
    return parseNetworkInspectForm(metaData);
  } else if (type.startsWith('scada-')) {
    // Scada相关巡检：根据类型确定第一循环体
    return parseScadaInspectForm(metaData, type);
  } else if (type === 'meeting') {
    // 会议室巡检：使用模板数据，这里返回空数组，由会议室组件处理
    return [];
  }

  return rows;
}

/**
 * 解析网络设备巡检表单
 */
function parseNetworkInspectForm(metaData: MetaDataField[]): DynamicFormRow[] {
  const rows: DynamicFormRow[] = [];

  // 找到设备名称字段（第一循环体）
  const deviceNameField = metaData.find(
    (field) => field.editable && field.fieldCode === 'device_name',
  );

  if (!deviceNameField || !deviceNameField.sysDictList) {
    return rows;
  }

  // 找到检查项字段（子循环体）
  const inspectItemField = metaData.find(
    (field) => field.editable && field.fieldCode === 'inspec_item',
  );

  // 为每个设备创建行
  deviceNameField.sysDictList.forEach((device, deviceIndex) => {
    const deviceRow: DynamicFormRow = {
      id: `device_${deviceIndex}`,
      fields: [],
      children: [],
    };

    // 添加设备名称字段
    deviceRow.fields.push({
      fieldName: deviceNameField.fieldName,
      fieldCode: deviceNameField.fieldCode,
      remarks: deviceNameField.remarks,
      editable: deviceNameField.editable,
      renderType: deviceNameField.renderType,
      sysDictList: deviceNameField.sysDictList,
      value: device.dictId,
    });

    // 如果有检查项，为每个检查项创建子行
    if (inspectItemField && inspectItemField.sysDictList) {
      inspectItemField.sysDictList.forEach((item, itemIndex) => {
        const itemRow: DynamicFormRow = {
          id: `device_${deviceIndex}_item_${itemIndex}`,
          fields: [],
        };

        // 添加检查项字段
        itemRow.fields.push({
          fieldName: inspectItemField.fieldName,
          fieldCode: inspectItemField.fieldCode,
          remarks: inspectItemField.remarks,
          editable: inspectItemField.editable,
          renderType: inspectItemField.renderType,
          sysDictList: inspectItemField.sysDictList,
          value: item.dictId,
        });

        // 添加其他可编辑字段
        metaData.forEach((field) => {
          if (
            field.editable &&
            field.fieldCode !== 'device_name' &&
            field.fieldCode !== 'inspec_item'
          ) {
            itemRow.fields.push({
              fieldName: field.fieldName,
              fieldCode: field.fieldCode,
              remarks: field.remarks,
              editable: field.editable,
              renderType: field.renderType,
              sysDictList: field.sysDictList,
              value: getDefaultValue(field),
            });
          }
        });

        deviceRow.children!.push(itemRow);
      });
    } else {
      // 没有检查项，直接添加其他字段到设备行
      metaData.forEach((field) => {
        if (field.editable && field.fieldCode !== 'device_name') {
          deviceRow.fields.push({
            fieldName: field.fieldName,
            fieldCode: field.fieldCode,
            remarks: field.remarks,
            editable: field.editable,
            renderType: field.renderType,
            sysDictList: field.sysDictList,
            value: getDefaultValue(field),
          });
        }
      });
    }

    rows.push(deviceRow);
  });

  return rows;
}

/**
 * 解析Scada巡检表单
 */
function parseScadaInspectForm(metaData: MetaDataField[], type: InspectType): DynamicFormRow[] {
  console.log('parseScadaInspectForm 开始解析:', { type, metaDataLength: metaData.length });

  const rows: DynamicFormRow[] = [];

  let firstLoopFieldCode = '';

  // 根据类型确定第一循环体字段
  switch (type) {
    case 'scada-communication':
    case 'scada-status':
    case 'scada-realtime':
      firstLoopFieldCode = 'server_name';
      break;
    case 'scada-maintenance':
      firstLoopFieldCode = 'category';
      break;
    default:
      firstLoopFieldCode = 'server_name';
  }

  console.log('第一循环体字段代码:', firstLoopFieldCode);

  // 找到第一循环体字段
  const firstLoopField = metaData.find(
    (field) => field.editable && field.fieldCode === firstLoopFieldCode,
  );

  console.log('找到的第一循环体字段:', firstLoopField);

  if (!firstLoopField || !firstLoopField.sysDictList) {
    console.log('未找到第一循环体字段或sysDictList为空，创建默认行');
    // 如果没有找到循环体字段，创建一个默认行
    const defaultRow: DynamicFormRow = {
      id: 'default_row',
      fields: [],
    };

    // 添加所有可编辑字段
    metaData.forEach((field) => {
      if (field.editable) {
        defaultRow.fields.push({
          fieldName: field.fieldName,
          fieldCode: field.fieldCode,
          remarks: field.remarks,
          editable: field.editable,
          renderType: field.renderType,
          sysDictList: field.sysDictList,
          value: getDefaultValue(field),
        });
      }
    });

    console.log('创建的默认行:', defaultRow);
    rows.push(defaultRow);
    return rows;
  }

  // 根据类型决定是否循环创建行
  if (type === 'scada-maintenance') {
    // Scada日常维护工作：只创建一行数据，用户通过添加按钮增加新行
    const row: DynamicFormRow = {
      id: `${firstLoopFieldCode}_0`,
      fields: [],
    };

    // 添加第一循环体字段（默认选择第一个选项）
    row.fields.push({
      fieldName: firstLoopField.fieldName,
      fieldCode: firstLoopField.fieldCode,
      remarks: firstLoopField.remarks,
      editable: firstLoopField.editable,
      renderType: firstLoopField.renderType,
      sysDictList: firstLoopField.sysDictList,
      value: firstLoopField.sysDictList[0]?.dictId || '',
    });

    // 添加其他可编辑字段
    metaData.forEach((field) => {
      if (field.editable && field.fieldCode !== firstLoopFieldCode) {
        row.fields.push({
          fieldName: field.fieldName,
          fieldCode: field.fieldCode,
          remarks: field.remarks,
          editable: field.editable,
          renderType: field.renderType,
          sysDictList: field.sysDictList,
          value: getDefaultValue(field),
        });
      }
    });

    rows.push(row);
  } else {
    // 其他Scada巡检：为每个第一循环体项创建行
    firstLoopField.sysDictList.forEach((item, index) => {
      const row: DynamicFormRow = {
        id: `${firstLoopFieldCode}_${index}`,
        fields: [],
      };

      // 添加第一循环体字段
      row.fields.push({
        fieldName: firstLoopField.fieldName,
        fieldCode: firstLoopField.fieldCode,
        remarks: firstLoopField.remarks,
        editable: firstLoopField.editable,
        renderType: firstLoopField.renderType,
        sysDictList: firstLoopField.sysDictList,
        value: item.dictId,
      });

      // 添加其他可编辑字段
      metaData.forEach((field) => {
        if (field.editable && field.fieldCode !== firstLoopFieldCode) {
          row.fields.push({
            fieldName: field.fieldName,
            fieldCode: field.fieldCode,
            remarks: field.remarks,
            editable: field.editable,
            renderType: field.renderType,
            sysDictList: field.sysDictList,
            value: getDefaultValue(field),
          });
        }
      });

      rows.push(row);
    });
  }

  console.log('解析完成，生成的行数:', rows.length);
  console.log('生成的行数据:', rows);

  return rows;
}

/**
 * 获取字段的默认值
 */
function getDefaultValue(field: MetaDataField): any {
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
}

/**
 * 将动态表单数据转换为提交格式
 */
export function convertFormToSubmitData(formRows: DynamicFormRow[]): any[] {
  const submitData: any[] = [];

  formRows.forEach((row) => {
    if (row.children && row.children.length > 0) {
      // 有子行的情况（如网络设备巡检）
      row.children.forEach((childRow) => {
        const itemData: any = {};

        // 添加父行字段
        row.fields.forEach((field) => {
          if (field.value !== undefined) {
            itemData[field.fieldName] = field.value;
          }
        });

        // 添加子行字段
        childRow.fields.forEach((field) => {
          if (field.value !== undefined) {
            itemData[field.fieldName] = field.value;
          }
        });

        submitData.push(itemData);
      });
    } else {
      // 没有子行的情况（如Scada巡检）
      const itemData: any = {};
      row.fields.forEach((field) => {
        if (field.value !== undefined) {
          itemData[field.fieldName] = field.value;
        }
      });
      submitData.push(itemData);
    }
  });

  return submitData;
}
