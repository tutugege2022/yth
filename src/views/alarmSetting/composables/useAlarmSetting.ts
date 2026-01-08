import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { getAlarmSettingList, updateAlarmSetting } from '@/api/modules/alarmSetting';
import type { AlarmSetting, AlarmSettingQueryParams } from '@/types/api';
import type { UseAlarmSettingReturn, AlarmSwitchType } from '../types';
import { ERROR_MESSAGES, LOADING_CONFIG } from '../constants';
import {
  areAllAlarmsClosed,
  buildUpdateParams,
  buildBatchUpdateParams,
  debounce,
  isValidIpAddress,
} from '../utils';

/**
 * 告警设置页面组合式函数
 * 提供告警设置页面的状态管理和业务逻辑
 */
export function useAlarmSetting(): UseAlarmSettingReturn {
  // 状态定义
  const loading = ref(false);
  const alarmList = ref<AlarmSetting[]>([]);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(10);
  const searchForm = reactive({ ipAddress: '' });

  // 错误处理函数
  const handleError = (error: any, messageKey: keyof typeof ERROR_MESSAGES) => {
    console.error('告警设置操作失败:', error);
    message.error(ERROR_MESSAGES[messageKey]);
  };

  // 成功处理函数
  const handleSuccess = (messageKey: keyof typeof ERROR_MESSAGES) => {
    message.success(ERROR_MESSAGES[messageKey]);
  };

  // 查询列表
  const fetchList = async () => {
    try {
      // 验证搜索参数
      if (searchForm.ipAddress && !isValidIpAddress(searchForm.ipAddress)) {
        message.warning('请输入有效的IP地址');
        return;
      }

      loading.value = true;
      const params: AlarmSettingQueryParams = {
        ipAddress: searchForm.ipAddress.trim(),
        pageNum: currentPage.value,
        pageSize: pageSize.value,
      };

      const res = await getAlarmSettingList(params);

      if (res.data) {
        alarmList.value = res.data.records || [];
        total.value = res.data.total || 0;
      } else {
        alarmList.value = [];
        total.value = 0;
      }
    } catch (error) {
      handleError(error, 'FETCH_FAILED');
      alarmList.value = [];
      total.value = 0;
    } finally {
      loading.value = false;
    }
  };

  // 防抖搜索
  const debouncedFetchList = debounce(fetchList, LOADING_CONFIG.DEBOUNCE_DELAY);

  // 搜索处理
  const handleSearch = () => {
    currentPage.value = 1;
    debouncedFetchList();
  };

  // 分页处理
  const handlePageChange = (page: number, size: number) => {
    currentPage.value = page;
    pageSize.value = size;
    fetchList();
  };

  // 更新单个告警开关
  const handleSwitch = async (record: AlarmSetting, key: AlarmSwitchType, value: boolean) => {
    if (!record.alarmConfId) {
      message.error('告警配置ID不能为空');
      return;
    }

    try {
      loading.value = true;

      const updateParams = buildUpdateParams(record, key, value);
      await updateAlarmSetting(updateParams);

      handleSuccess('UPDATE_SUCCESS');
      await fetchList(); // 刷新列表
    } catch (error) {
      handleError(error, 'UPDATE_FAILED');
    } finally {
      loading.value = false;
    }
  };

  // 批量更新告警状态
  const handleStopAllAlarms = async (record: AlarmSetting, enableAll: boolean) => {
    if (!record.alarmConfId) {
      message.error('告警配置ID不能为空');
      return;
    }

    try {
      loading.value = true;

      const updateParams = buildBatchUpdateParams(record, enableAll);
      await updateAlarmSetting(updateParams);

      handleSuccess('UPDATE_SUCCESS');
      await fetchList(); // 刷新列表
    } catch (error) {
      handleError(error, 'UPDATE_FAILED');
    } finally {
      loading.value = false;
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    fetchList();
  };

  // 计算属性：是否所有告警都关闭
  const areAllAlarmsClosedComputed = (record: AlarmSetting): boolean => {
    return areAllAlarmsClosed(record);
  };

  // 生命周期
  onMounted(() => {
    fetchList();
  });

  return {
    // 状态
    loading,
    alarmList,
    total,
    currentPage,
    pageSize,
    searchForm,

    // 方法
    handleSearch,
    handlePageChange,
    handleSwitch,
    handleStopAllAlarms,
    handleRefresh,
    areAllAlarmsClosed: areAllAlarmsClosedComputed,
  };
}
