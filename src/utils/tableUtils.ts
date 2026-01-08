import type { TableColumnType } from 'ant-design-vue';

/**
 * 创建序号列
 */
export function createIndexColumn(
  title: string = '序号',
  width: number = 80,
  fixed: 'left' | 'right' | boolean = false,
): TableColumnType {
  return {
    title,
    dataIndex: 'index',
    key: 'index',
    width,
    fixed,
    align: 'center',
    customRender: ({ index }: { index: number }) => index + 1,
  };
}

/**
 * 创建操作列
 */
export function createActionColumn(
  title: string = '操作',
  width: number = 120,
  fixed: 'left' | 'right' | boolean = 'right',
): TableColumnType {
  return {
    title,
    dataIndex: 'action',
    key: 'action',
    width,
    fixed,
    align: 'center',
    customRender: ({ record }: { record: any }) => record,
  };
}

/**
 * 创建状态列
 */
export function createStatusColumn(
  dataIndex: string,
  title: string = '状态',
  width: number = 100,
): TableColumnType {
  return {
    title,
    dataIndex,
    key: dataIndex,
    width,
    align: 'center',
    customRender: ({ text }: { text: any }) => {
      const statusMap: Record<string, { text: string; color: string }> = {
        active: { text: '正常', color: 'green' },
        inactive: { text: '停用', color: 'red' },
        pending: { text: '待处理', color: 'orange' },
        success: { text: '成功', color: 'green' },
        error: { text: '失败', color: 'red' },
        warning: { text: '警告', color: 'orange' },
      };

      const status = statusMap[text] || { text: text || '-', color: 'default' };

      return {
        children: status.text,
        props: {
          style: {
            color: status.color === 'default' ? '#666' : undefined,
          },
        },
      };
    },
  };
}

/**
 * 创建时间列
 */
export function createTimeColumn(
  dataIndex: string,
  title: string = '时间',
  width: number = 180,
  // format: string = 'YYYY-MM-DD HH:mm:ss',
): TableColumnType {
  return {
    title,
    dataIndex,
    key: dataIndex,
    width,
    align: 'center',
    customRender: ({ text }: { text: string }) => {
      if (!text) return '-';

      try {
        const date = new Date(text);
        if (isNaN(date.getTime())) return text;

        return date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
      } catch {
        return text;
      }
    },
  };
}

/**
 * 创建数字列
 */
export function createNumberColumn(
  dataIndex: string,
  title: string,
  width: number = 100,
  precision: number = 2,
): TableColumnType {
  return {
    title,
    dataIndex,
    key: dataIndex,
    width,
    align: 'right',
    customRender: ({ text }: { text: number }) => {
      if (text === null || text === undefined) return '-';

      if (typeof text === 'number') {
        return text.toFixed(precision);
      }

      return text;
    },
  };
}

/**
 * 创建百分比列
 */
export function createPercentColumn(
  dataIndex: string,
  title: string,
  width: number = 100,
): TableColumnType {
  return {
    title,
    dataIndex,
    key: dataIndex,
    width,
    align: 'right',
    customRender: ({ text }: { text: number }) => {
      if (text === null || text === undefined) return '-';

      if (typeof text === 'number') {
        return `${(text * 100).toFixed(2)}%`;
      }

      return text;
    },
  };
}

/**
 * 创建文件大小列
 */
export function createFileSizeColumn(
  dataIndex: string,
  title: string = '大小',
  width: number = 120,
): TableColumnType {
  return {
    title,
    dataIndex,
    key: dataIndex,
    width,
    align: 'right',
    customRender: ({ text }: { text: number }) => {
      if (text === null || text === undefined) return '-';

      if (typeof text === 'number') {
        const units = ['B', 'KB', 'MB', 'GB', 'TB'];
        let size = text;
        let unitIndex = 0;

        while (size >= 1024 && unitIndex < units.length - 1) {
          size /= 1024;
          unitIndex++;
        }

        return `${size.toFixed(2)} ${units[unitIndex]}`;
      }

      return text;
    },
  };
}

/**
 * 表格列配置工具
 */
export class TableColumnBuilder {
  private columns: TableColumnType[] = [];

  /**
   * 添加序号列
   */
  addIndex(title?: string, width?: number, fixed?: 'left' | 'right' | boolean): this {
    this.columns.push(createIndexColumn(title, width, fixed));
    return this;
  }

  /**
   * 添加普通列
   */
  addColumn(dataIndex: string, title: string, options: Partial<TableColumnType> = {}): this {
    this.columns.push({
      title,
      dataIndex,
      key: dataIndex,
      ...options,
    });
    return this;
  }

  /**
   * 添加状态列
   */
  addStatus(dataIndex: string, title?: string, width?: number): this {
    this.columns.push(createStatusColumn(dataIndex, title, width));
    return this;
  }

  /**
   * 添加时间列
   */
  addTime(dataIndex: string, title?: string, width?: number): this {
    this.columns.push(createTimeColumn(dataIndex, title, width));
    return this;
  }

  /**
   * 添加数字列
   */
  addNumber(dataIndex: string, title: string, width?: number, precision?: number): this {
    this.columns.push(createNumberColumn(dataIndex, title, width, precision));
    return this;
  }

  /**
   * 添加百分比列
   */
  addPercent(dataIndex: string, title: string, width?: number): this {
    this.columns.push(createPercentColumn(dataIndex, title, width));
    return this;
  }

  /**
   * 添加文件大小列
   */
  addFileSize(dataIndex: string, title?: string, width?: number): this {
    this.columns.push(createFileSizeColumn(dataIndex, title, width));
    return this;
  }

  /**
   * 添加操作列
   */
  addAction(title?: string, width?: number, fixed?: 'left' | 'right' | boolean): this {
    this.columns.push(createActionColumn(title, width, fixed));
    return this;
  }

  /**
   * 构建列配置
   */
  build(): TableColumnType[] {
    return [...this.columns];
  }
}
