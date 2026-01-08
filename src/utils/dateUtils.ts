/**
 * 日期时间工具函数
 */

/**
 * 格式化日期时间为 YYYY-MM-DD hh:mm:ss 格式
 * @param dateTime 日期时间字符串或 Date 对象
 * @param fallback 当格式化失败时的回退值，默认为 '-'
 * @returns 格式化后的日期时间字符串
 */
export const formatDateTime = (
  dateTime: string | Date | undefined | null,
  fallback: string = '-',
): string => {
  if (!dateTime) return fallback;

  try {
    const date = dateTime instanceof Date ? dateTime : new Date(dateTime);
    if (isNaN(date.getTime())) return fallback;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error('Error formatting date time:', error);
    return fallback;
  }
};

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * @param date 日期字符串或 Date 对象
 * @param fallback 当格式化失败时的回退值，默认为 '-'
 * @returns 格式化后的日期字符串
 */
export const formatDate = (
  date: string | Date | undefined | null,
  fallback: string = '-',
): string => {
  if (!date) return fallback;

  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return fallback;

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');

    return `${year}/${month}/${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return fallback;
  }
};

/**
 * 格式化时间为 hh:mm:ss 格式
 * @param time 时间字符串或 Date 对象
 * @param fallback 当格式化失败时的回退值，默认为 '-'
 * @returns 格式化后的时间字符串
 */
export const formatTime = (
  time: string | Date | undefined | null,
  fallback: string = '-',
): string => {
  if (!time) return fallback;

  try {
    const date = time instanceof Date ? time : new Date(time);
    if (isNaN(date.getTime())) return fallback;

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error('Error formatting time:', error);
    return fallback;
  }
};

/**
 * 格式化相对时间（如：2小时前、3天前）
 * @param dateTime 日期时间字符串或 Date 对象
 * @param fallback 当格式化失败时的回退值，默认为 '-'
 * @returns 相对时间字符串
 */
export const formatRelativeTime = (
  dateTime: string | Date | undefined | null,
  fallback: string = '-',
): string => {
  if (!dateTime) return fallback;

  try {
    const date = dateTime instanceof Date ? dateTime : new Date(dateTime);
    if (isNaN(date.getTime())) return fallback;

    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return `${years}年前`;
    if (months > 0) return `${months}个月前`;
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    if (seconds > 0) return `${seconds}秒前`;

    return '刚刚';
  } catch (error) {
    console.error('Error formatting relative time:', error);
    return fallback;
  }
};

/**
 * 获取当前时间戳
 * @returns 当前时间戳（毫秒）
 */
export const getCurrentTimestamp = (): number => {
  return Date.now();
};

/**
 * 将时间戳转换为日期时间字符串
 * @param timestamp 时间戳（毫秒）
 * @param format 格式化函数，默认为 formatDateTime
 * @returns 格式化后的日期时间字符串
 */
export const timestampToDateTime = (
  timestamp: number,
  format: typeof formatDateTime = formatDateTime,
): string => {
  return format(new Date(timestamp));
};

/**
 * 检查日期是否有效
 * @param date 日期字符串或 Date 对象
 * @returns 是否为有效日期
 */
export const isValidDate = (date: string | Date | undefined | null): boolean => {
  if (!date) return false;

  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    return !isNaN(dateObj.getTime());
  } catch (error) {
    return false;
  }
};

/**
 * 获取两个日期之间的天数差
 * @param startDate 开始日期
 * @param endDate 结束日期
 * @returns 天数差
 */
export const getDaysDifference = (startDate: string | Date, endDate: string | Date): number => {
  try {
    const start = startDate instanceof Date ? startDate : new Date(startDate);
    const end = endDate instanceof Date ? endDate : new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;

    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  } catch (error) {
    console.error('Error calculating days difference:', error);
    return 0;
  }
};
