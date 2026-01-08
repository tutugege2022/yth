/**
 * 编码工具函数
 * 用于处理中文和特殊字符的编码问题
 */

/**
 * 安全地编码URL参数
 * @param value 要编码的值
 * @returns 编码后的值
 */
export const safeEncodeURIComponent = (value: string): string => {
  try {
    // 使用encodeURIComponent进行URL编码
    return encodeURIComponent(value);
  } catch (error) {
    console.error('URL编码失败:', error);
    // 如果编码失败，返回原始值
    return value;
  }
};

/**
 * 安全地解码URL参数
 * @param value 要解码的值
 * @returns 解码后的值
 */
export const safeDecodeURIComponent = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch (error) {
    console.error('URL解码失败:', error);
    return value;
  }
};

/**
 * 构建安全的URL参数
 * @param params 参数对象
 * @returns 编码后的URL参数字符串
 */
export const buildSafeURLParams = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      // 确保值被正确转换为字符串并编码
      const stringValue = String(value);
      searchParams.append(key, stringValue);
    }
  });

  return searchParams.toString();
};

/**
 * 验证字符串是否包含中文字符
 * @param str 要检查的字符串
 * @returns 是否包含中文
 */
export const containsChinese = (str: string): boolean => {
  return /[\u4e00-\u9fa5]/.test(str);
};

/**
 * 获取字符串的字节长度（UTF-8编码）
 * @param str 要检查的字符串
 * @returns 字节长度
 */
export const getUTF8ByteLength = (str: string): number => {
  return new TextEncoder().encode(str).length;
};

/**
 * 检查字符串是否适合作为URL参数
 * @param str 要检查的字符串
 * @param maxLength 最大长度限制（默认2048）
 * @returns 是否适合作为URL参数
 */
export const isSuitableForURL = (str: string, maxLength: number = 2048): boolean => {
  const byteLength = getUTF8ByteLength(str);
  return byteLength <= maxLength;
};

/**
 * 智能选择请求方式
 * @param params 请求参数
 * @returns 推荐的请求方式
 */
export const getRecommendedRequestMethod = (params: Record<string, any>): 'GET' | 'POST' => {
  // 检查是否有中文参数
  const hasChinese = Object.values(params).some(
    (value) => typeof value === 'string' && containsChinese(value),
  );

  // 检查参数总长度
  const totalLength = Object.values(params)
    .map((value) => getUTF8ByteLength(String(value)))
    .reduce((sum, length) => sum + length, 0);

  // 如果有中文或参数过长，推荐使用POST
  if (hasChinese || totalLength > 1000) {
    return 'POST';
  }

  return 'GET';
};

/**
 * 格式化请求参数用于日志记录
 * @param params 请求参数
 * @returns 格式化后的参数字符串
 */
export const formatParamsForLog = (params: Record<string, any>): string => {
  const formatted: Record<string, any> = {};

  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === 'string' && value.length > 100) {
      // 长字符串截断显示
      formatted[key] = value.substring(0, 100) + '...';
    } else {
      formatted[key] = value;
    }
  });

  return JSON.stringify(formatted, null, 2);
};
