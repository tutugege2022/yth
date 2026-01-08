import * as XLSX from 'xlsx';
import type { AlertInfo } from '@/types/api';

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * @param dateString 日期字符串
 * @returns 格式化后的日期字符串
 */
const formatDateToYYYYMMDD = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return dateString;
  }
};

/**
 * 导出告警信息到Excel
 * @param data 告警数据列表
 * @param filename 文件名
 */
export const exportAlertToExcel = (data: AlertInfo[], filename: string = 'asset-alerts') => {
  try {
    // 准备导出数据
    const exportData = data.map((item, index) => ({
      序号: index + 1,
      设备名称: item.assetName,
      设备位置: item.location,
      IP地址: item.ipAddress || '-',
      告警类型: getAlertTypeText(item.alarmLevel),
      告警指标: getAlertMetricText(item.metricType),
      告警规则: item.rule,
      告警时间: formatDateToYYYYMMDD(item.alarmTime),
      告警内容: item.alarmContent,
    }));

    // 创建工作簿
    const workbook = XLSX.utils.book_new();

    // 创建工作表
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // 设置列宽
    const columnWidths = [
      { wch: 8 }, // 序号
      { wch: 20 }, // 设备名称
      { wch: 15 }, // 设备位置
      { wch: 15 }, // IP地址
      { wch: 12 }, // 告警类型
      { wch: 15 }, // 告警指标
      { wch: 15 }, // 告警规则
      { wch: 20 }, // 告警时间
      { wch: 30 }, // 告警内容
    ];
    worksheet['!cols'] = columnWidths;

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, '资产告警');

    // 生成文件名
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const finalFilename = `${filename}-${timestamp}.xlsx`;

    // 导出文件
    XLSX.writeFile(workbook, finalFilename);

    return { success: true, filename: finalFilename };
  } catch (error) {
    console.error('导出Excel失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '导出失败' };
  }
};

/**
 * 获取告警类型的中文文本
 */
const getAlertTypeText = (level: string): string => {
  const typeMap: Record<string, string> = {
    一般: '一般告警',
    重要: '重要告警',
    严重: '严重告警',
  };
  return typeMap[level] || level;
};

/**
 * 获取告警指标的中文文本
 */
const getAlertMetricText = (metricType: string): string => {
  const metricMap: Record<string, string> = {
    host: '主机',
    memory: '内存',
    cpu: 'CPU',
    disk: '磁盘',
    temperature: '温度',
    power: '功耗',
  };
  return metricMap[metricType] || metricType;
};

/**
 * 导出所有告警数据（包括分页数据）
 * @param fetchAllData 获取所有数据的函数
 * @param filename 文件名
 */
export const exportAllAlertData = async (
  fetchAllData: () => Promise<{ data: { list: AlertInfo[] } }>,
  filename: string = 'asset-alerts-all',
) => {
  try {
    // 获取所有数据
    const response = await fetchAllData();
    const allData = response.data.list;

    if (allData.length === 0) {
      return { success: false, error: '没有数据可导出' };
    }

    // 导出数据
    return exportAlertToExcel(allData, filename);
  } catch (error) {
    console.error('获取所有数据失败:', error);
    return { success: false, error: error instanceof Error ? error.message : '获取数据失败' };
  }
};

/**
 * 导出当前页数据
 * @param currentData 当前页数据
 * @param filename 文件名
 */
export const exportCurrentPageData = (
  currentData: AlertInfo[],
  filename: string = 'asset-alerts-current',
) => {
  if (currentData.length === 0) {
    return { success: false, error: '没有数据可导出' };
  }

  return exportAlertToExcel(currentData, filename);
};

/**
 * 通用文件下载方法
 * @param blob Blob对象或响应数据
 * @param filename 文件名（可选，如果不提供则从响应头获取）
 * @param headers 响应头（可选，用于获取文件名）
 * @returns 下载结果
 */
export const downloadFile = (blob: Blob | any, filename?: string, headers?: any) => {
  try {
    let blobObj: Blob;
    
    // 如果传入的已经是Blob对象，直接使用
    if (blob instanceof Blob) {
      blobObj = blob;
    } else {
      // 否则创建Blob对象
      blobObj = new Blob([blob], {
        type: blob.type || 'application/octet-stream'
      });
    }

    // 创建下载链接
    const url = window.URL.createObjectURL(blobObj);
    const link = document.createElement('a');
    link.href = url;
    
    // 设置文件名
    if (filename) {
      link.download = filename;
    } else if (headers) {
      // 尝试从响应头获取文件名
      const contentDisposition = headers['content-disposition'];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          link.download = filenameMatch[1].replace(/['"]/g, '');
        }
      }
    }

    // 触发下载
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 清理URL对象
    window.URL.revokeObjectURL(url);

    return { success: true };
  } catch (error) {
    console.error('文件下载失败:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '下载失败' 
    };
  }
};

/**
 * 下载巡检报告
 * @param downloadApi 下载接口函数
 * @param tableId 表格ID
 * @param reportId 报告ID
 * @param filename 文件名（可选）
 * @returns Promise<下载结果>
 */
export const downloadInspectReport = async (
  downloadApi: (params: { tableId: string; reportId: string }) => Promise<any>,
  tableId: string,
  reportId: string,
  filename?: string
) => {
  try {
    const response = await downloadApi({ tableId, reportId });
    
    // 生成默认文件名
    const defaultFilename = filename || `inspect-report-${reportId}-${new Date().toISOString().slice(0, 10)}`;
    
    // 从响应对象中获取blob数据和headers
    const blob = response.data;
    const headers = response.headers;
    
    return downloadFile(blob, defaultFilename, headers);
  } catch (error) {
    console.error('下载巡检报告失败:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '下载失败' 
    };
  }
};