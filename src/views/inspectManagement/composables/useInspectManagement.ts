import { ref, reactive, computed } from 'vue';
import type {
  InspectType,
  InspectRecord,
  SearchForm,
  InspectFormData,
  MetaDataField,
  DynamicFormRow,
  MeetingRoomInspectTemplate,
} from '../types';
import {
  getMetaData,
  getMeetingRoomInspectTemplate,
  getTableIdByType,
  getInspectReportList,
  getInspectReportDetail,
} from '@/api/modules/inspectManagement';
import { parseMetaDataToForm } from '../utils/dynamicFormUtils';
import { createMeetingTemplateRow, populateRowsFromDetail } from '../utils/formUtils';

export function useInspectManagement(type: InspectType) {
  // 状态
  const loading = ref(false);
  const records = ref<InspectRecord[]>([]);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(10);

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    dateRange: null,
    keyword: '',
  });

  // 弹窗状态
  const modalVisible = ref(false);
  const modalTitle = ref('');
  const modalMode = ref<'create' | 'view'>('create');
  const currentRecord = ref<InspectRecord | null>(null);
  const formData = reactive<InspectFormData>({
    inspectDate: '',
    inspector: '',
    items: [],
  });

  // 新增：动态表单相关状态
  const metaData = ref<MetaDataField[]>([]);
  const dynamicFormRows = ref<DynamicFormRow[]>([]);
  const meetingRoomTemplate = ref<MeetingRoomInspectTemplate[]>([]);
  const metaDataLoading = ref(false);

  // 服务端分页，records 直接承载当前页数据
  const paginatedRecords = computed(() => records.value);

  // 获取巡检记录（服务端分页）
  const fetchRecords = async () => {
    loading.value = true;
    try {
      const tableId = getTableIdByType(type);
      if (!tableId) {
        console.error('获取巡检记录失败: 缺少对应的 tableId, type =', type);
        records.value = [];
        total.value = 0;
        return;
      }

      const params: any = {
        tableId,
        remark: searchForm.keyword || undefined,
        pageNum: currentPage.value,
        pageSize: pageSize.value,
      };
      if (searchForm.dateRange && searchForm.dateRange[0] && searchForm.dateRange[1]) {
        params.startTime = searchForm.dateRange[0];
        params.endTime = searchForm.dateRange[1];
      }

      const response = await getInspectReportList(params);
      const data = (response as any).data || response; // 兼容拦截器返回

      const list = (data.records || [])
        .map((r: any) => {
          // 数据安全检查
          if (!r) {
            console.warn('发现空记录，跳过处理');
            return null;
          }

          const rawDateTime: string = r.reportDate || '';
          const [datePart, timePart] = rawDateTime.split(' ');
          console.log('rawDateTime:', rawDateTime);
          console.log('datePart:', datePart);
          console.log('timePart:', timePart);

          const item: any = {
            id: r.reportId || '',
            title: r.reportTitle || '',
            inspectDate: datePart || '',
            inspectTime: timePart || '',
            inspector: r.inspector || '',
            status: 'normal' as any,
          };
          item.reportDate = rawDateTime;
          return item;
        })
        .filter((item: any) => item !== null); // 过滤掉空记录

      records.value = list;
      total.value = data.total || 0;
    } catch (error) {
      console.error('获取巡检记录失败:', error);
    } finally {
      loading.value = false;
    }
  };

  // 新增：获取元数据
  const fetchMetaData = async () => {
    if (type === 'meeting') {
      // 会议室巡检获取模板数据
      await fetchMeetingRoomTemplate();
      return;
    }

    const tableId = getTableIdByType(type);
    if (!tableId) {
      console.error('未找到对应的tableId:', type);
      return;
    }

    metaDataLoading.value = true;
    try {
      const response = await getMetaData(tableId);
      const data = (response as any).data || response;
      metaData.value = data as MetaDataField[];
      // 解析元数据生成动态表单
      dynamicFormRows.value = parseMetaDataToForm(data as MetaDataField[], type);

      // 调试信息
      console.log('获取元数据成功:', {
        type,
        tableId,
        metaData: metaData.value,
        dynamicFormRows: dynamicFormRows.value,
      });
    } catch (error) {
      console.error('获取元数据失败:', error);
    } finally {
      metaDataLoading.value = false;
    }
  };

  // 新增：获取会议室巡检模板
  const fetchMeetingRoomTemplate = async () => {
    metaDataLoading.value = true;
    try {
      const response = await getMeetingRoomInspectTemplate();
      const data = (response as any).data || response;
      meetingRoomTemplate.value = data as MeetingRoomInspectTemplate[];
      // 将模板数据转换为动态表单行
      dynamicFormRows.value = (data as MeetingRoomInspectTemplate[]).map(
        (item: any, index: number) => createMeetingTemplateRow(item, index),
      );
    } catch (error) {
      console.error('获取会议室巡检模板失败:', error);
    } finally {
      metaDataLoading.value = false;
    }
  };

  // 新增：添加维护工作行
  const addMaintenanceRow = () => {
    if (type === 'scada-maintenance' && metaData.value.length > 0) {
      const newRow: DynamicFormRow = {
        id: `maintenance_${Date.now()}`,
        fields: [],
      };

      // 复制第一行的字段结构
      if (dynamicFormRows.value.length > 0) {
        const firstRow = dynamicFormRows.value[0];
        firstRow.fields.forEach((field) => {
          newRow.fields.push({
            ...field,
            value: getDefaultValueForField(field),
          });
        });
      }

      dynamicFormRows.value.push(newRow);
    }
  };

  // 辅助函数：获取字段默认值
  const getDefaultValueForField = (field: any) => {
    if (field.renderType === 'radio' && field.sysDictList && field.sysDictList.length > 0) {
      return field.sysDictList[0].dictId;
    } else if (field.renderType === 'select' && field.sysDictList && field.sysDictList.length > 0) {
      return field.sysDictList[0].dictId;
    } else if (field.renderType === 'date') {
      return new Date().toISOString().split('T')[0];
    } else if (field.renderType === 'input') {
      return '';
    }
    return '';
  };

  // 搜索
  const handleSearch = () => {
    currentPage.value = 1;
    fetchRecords();
  };

  // 重置
  const handleReset = () => {
    searchForm.dateRange = null;
    searchForm.keyword = '';
    currentPage.value = 1;
    fetchRecords();
  };

  // 分页变化
  const handlePageChange = (page: number, size?: number) => {
    currentPage.value = page;
    if (size) {
      pageSize.value = size;
    }
    fetchRecords();
  };

  // 新建巡检
  const handleCreate = async () => {
    modalMode.value = 'create';
    modalTitle.value = '新建巡检';
    modalVisible.value = true;
    resetFormData();
    // 获取元数据
    await fetchMetaData();
  };

  // 查看巡检
  const handleView = (record: InspectRecord) => {
    modalMode.value = 'view';
    modalTitle.value = '查看巡检';
    currentRecord.value = record;
    modalVisible.value = true;
    loadFormData(record);
  };

  // 编辑巡检（加载详情并回显）
  const handleEdit = async (record: InspectRecord) => {
    // 添加防护检查
    if (!record) {
      console.error('handleEdit: record is null or undefined');
      return;
    }

    console.log('handleEdit called with record:', record);

    modalMode.value = 'create';
    modalTitle.value = '编辑巡检';
    currentRecord.value = record;
    modalVisible.value = true;
    // 先加载元数据/模板，确保有字段结构
    if (type === 'meeting') {
      await fetchMeetingRoomTemplate();
    } else {
      await fetchMetaData();
    }

    try {
      const tableId = getTableIdByType(type);
      if (!tableId) {
        console.error('编辑加载详情失败: 未找到 tableId, type =', type);
        return;
      }
      const detailResp = await getInspectReportDetail({ tableId, reportId: record.id });
      const detailData: any = (detailResp as any).data || detailResp;

      // 顶层信息
      formData.inspectDate = detailData.reportDate || '';
      formData.inspector = detailData.inspector || '';
      formData.summary = detailData.summary || '';
      formData.remark = detailData.remark || '';
      formData.reportId = detailData.remark || '';

      // 明细 -> 动态表单
      dynamicFormRows.value = populateRowsFromDetail(
        detailData.detail || [],
        dynamicFormRows.value,
        type,
      );
    } catch (e) {
      console.error('获取巡检详情失败:', e);
      // 退回到基础回显
      loadFormData(record);
    }
  };

  // 重置表单数据
  const resetFormData = () => {
    formData.inspectDate = '';
    formData.inspector = '';
    formData.items = [];
  };

  // 加载表单数据
  const loadFormData = (record: InspectRecord) => {
    // 添加防护检查
    if (!record) {
      console.error('loadFormData: record is null or undefined');
      return;
    }

    console.log('loadFormData called with record:', record);

    // 编辑时，巡检日期应包含时分秒：由"巡检日期 + 空格 + 巡检时间"拼接
    const combinedDateTime =
      record.inspectDate && record.inspectTime
        ? `${record.inspectDate} ${record.inspectTime}`
        : record.inspectDate || '';
    formData.inspectDate = combinedDateTime;
    formData.inspector = record.inspector;
    // 这里应该根据record.id加载详细数据
    formData.items = [];
  };

  // 关闭弹窗
  const handleCloseModal = () => {
    modalVisible.value = false;
    currentRecord.value = null;
    resetFormData();
  };

  return {
    // 状态
    loading,
    records: paginatedRecords,
    total,
    currentPage,
    pageSize,
    searchForm,
    modalVisible,
    modalTitle,
    modalMode,
    currentRecord,
    formData,

    // 新增：动态表单相关状态
    metaData,
    dynamicFormRows,
    meetingRoomTemplate,
    metaDataLoading,

    // 方法
    fetchRecords,
    fetchMetaData,
    fetchMeetingRoomTemplate,
    addMaintenanceRow,
    handleSearch,
    handleReset,
    handlePageChange,
    handleCreate,
    handleView,
    handleEdit,
    handleCloseModal,
  };
}
