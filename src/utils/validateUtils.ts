/**
 * 验证工具函数集合
 */

/**
 * 验证IP地址
 */
export function isValidIpAddress(ip: string): boolean {
  const ipRegex =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipRegex.test(ip);
}

/**
 * 验证邮箱
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 验证手机号
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * 验证URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 验证身份证号
 */
export function isValidIdCard(idCard: string): boolean {
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return idCardRegex.test(idCard);
}

/**
 * 验证密码强度
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  message: string;
} {
  if (password.length < 6) {
    return {
      isValid: false,
      strength: 'weak',
      message: '密码长度至少6位',
    };
  }

  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (hasLetter && hasNumber && hasSpecial && password.length >= 8) {
    return {
      isValid: true,
      strength: 'strong',
      message: '密码强度：强',
    };
  } else if ((hasLetter && hasNumber) || (hasLetter && hasSpecial) || (hasNumber && hasSpecial)) {
    return {
      isValid: true,
      strength: 'medium',
      message: '密码强度：中',
    };
  } else {
    return {
      isValid: true,
      strength: 'weak',
      message: '密码强度：弱',
    };
  }
}

/**
 * 验证必填字段
 */
export function validateRequired(value: any, fieldName: string = '字段'): string | null {
  if (value === null || value === undefined || value === '') {
    return `${fieldName}不能为空`;
  }

  if (Array.isArray(value) && value.length === 0) {
    return `${fieldName}不能为空`;
  }

  if (typeof value === 'string' && value.trim() === '') {
    return `${fieldName}不能为空`;
  }

  return null;
}

/**
 * 验证字符串长度
 */
export function validateLength(
  value: string,
  min: number,
  max: number,
  fieldName: string = '字段',
): string | null {
  if (!value) return null;

  if (value.length < min) {
    return `${fieldName}长度不能少于${min}个字符`;
  }

  if (value.length > max) {
    return `${fieldName}长度不能超过${max}个字符`;
  }

  return null;
}

/**
 * 验证数字范围
 */
export function validateNumberRange(
  value: number,
  min: number,
  max: number,
  fieldName: string = '数值',
): string | null {
  if (value === null || value === undefined) return null;

  if (value < min) {
    return `${fieldName}不能小于${min}`;
  }

  if (value > max) {
    return `${fieldName}不能大于${max}`;
  }

  return null;
}

/**
 * 验证日期范围
 */
export function validateDateRange(
  startDate: Date | string,
  endDate: Date | string,
  fieldName: string = '日期',
): string | null {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return `${fieldName}格式不正确`;
  }

  if (start > end) {
    return '开始日期不能晚于结束日期';
  }

  return null;
}

/**
 * 验证文件大小
 */
export function validateFileSize(
  file: File,
  maxSize: number, // 单位：MB
  fieldName: string = '文件',
): string | null {
  const maxSizeInBytes = maxSize * 1024 * 1024;

  if (file.size > maxSizeInBytes) {
    return `${fieldName}大小不能超过${maxSize}MB`;
  }

  return null;
}

/**
 * 验证文件类型
 */
export function validateFileType(
  file: File,
  allowedTypes: string[],
  fieldName: string = '文件',
): string | null {
  const fileExtension = file.name.split('.').pop()?.toLowerCase();

  if (!fileExtension || !allowedTypes.includes(fileExtension)) {
    return `${fieldName}类型不支持，支持的类型：${allowedTypes.join(', ')}`;
  }

  return null;
}

/**
 * 创建验证器函数
 */
export function createValidator(
  validators: Array<(value: any, fieldName?: string) => string | null>,
) {
  return (value: any, fieldName?: string) => {
    for (const validator of validators) {
      const error = validator(value, fieldName);
      if (error) {
        return error;
      }
    }
    return null;
  };
}

/**
 * 批量验证
 */
export function validateFields(
  fields: Record<string, any>,
  validators: Record<string, (value: any) => string | null>,
): Record<string, string> {
  const errors: Record<string, string> = {};

  Object.keys(validators).forEach((fieldName) => {
    const validator = validators[fieldName];
    const value = fields[fieldName];
    const error = validator(value);

    if (error) {
      errors[fieldName] = error;
    }
  });

  return errors;
}
