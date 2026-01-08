import request from '../interceptor';
import urls from '../urls';
import type {
  AlarmSettingQueryParams,
  AlarmSettingListResponse,
  AlarmSettingUpdateParams,
  AlarmSettingUpdateResponse,
} from '@/types/api';

export const getAlarmSettingList = (params: AlarmSettingQueryParams) =>
  request<AlarmSettingListResponse>({ url: urls.alarmSettingList, method: 'get', params });

export const updateAlarmSetting = (data: AlarmSettingUpdateParams) =>
  request<AlarmSettingUpdateResponse>({ url: urls.alarmSettingUpdate, method: 'put', data });
