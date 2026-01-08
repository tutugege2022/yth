import { reactive, computed, type ComputedRef } from 'vue';
import { message } from 'ant-design-vue';

export interface TableDataState<T = any> {
  loading: boolean;
  dataSource: T[];
  total: number;
  currentPage: number;
  pageSize: number;
  error: string | null;
}

export interface TableDataOptions<T = any> {
  // API 函数
  fetchApi: (params: any) => Promise<any>;

  // 默认分页大小
  defaultPageSize?: number;

  // 是否自动加载
  autoLoad?: boolean;

  // 错误处理
  errorHandler?: (error: any) => void;

  // 成功处理
  successHandler?: (data: any) => void;

  // 数据转换
  dataTransformer?: (data: any) => T[];

  // 总数转换
  totalTransformer?: (data: any) => number;
}

export interface UseTableDataReturn<T = any> {
  // 状态
  state: ReturnType<typeof reactive<TableDataState<T>>>;

  // 搜索表单
  searchForm: Record<string, any>;

  // 方法
  fetchData: (params?: Record<string, any>) => Promise<void>;
  handleSearch: () => void;
  handleRefresh: () => void;
  handleReset: () => void;
  handlePageChange: (page: number, size: number) => void;
  handleTableChange: (pagination: any, filters: any, sorter: any) => void;

  // 计算属性
  hasData: ComputedRef<boolean>;
  isEmpty: ComputedRef<boolean>;
}

/**
 * 通用表格数据管理组合式函数
 * 提供表格数据的加载、搜索、分页等功能
 */
export function useTableData<T = any>(options: TableDataOptions<T>): UseTableDataReturn<T> {
  const {
    fetchApi,
    defaultPageSize = 10,
    autoLoad = true,
    errorHandler,
    successHandler,
    dataTransformer,
    totalTransformer,
  } = options;

  // 状态管理
  const state = reactive({
    loading: false,
    dataSource: [] as T[],
    total: 0,
    currentPage: 1,
    pageSize: defaultPageSize,
    error: null as string | null,
  });

  // 搜索表单
  const searchForm = reactive<Record<string, any>>({});

  // 计算属性
  const hasData = computed(() => state.dataSource.length > 0);
  const isEmpty = computed(() => !state.loading && state.dataSource.length === 0);

  // 错误处理
  const handleError = (error: any) => {
    console.error('表格数据加载失败:', error);
    state.error = error instanceof Error ? error.message : '未知错误';
    state.loading = false;

    if (errorHandler) {
      errorHandler(error);
    } else {
      message.error('数据加载失败，请重试');
    }
  };

  // 成功处理
  const handleSuccess = (data: any) => {
    state.error = null;

    // 数据转换
    const transformedData = dataTransformer
      ? dataTransformer(data)
      : data.records || data.data || [];
    const transformedTotal = totalTransformer ? totalTransformer(data) : data.total || 0;

    state.dataSource = transformedData;
    state.total = transformedTotal;

    if (successHandler) {
      successHandler(data);
    }
  };

  // 获取数据
  const fetchData = async (params?: Record<string, any>) => {
    try {
      state.loading = true;
      state.error = null;

      const requestParams = {
        page: state.currentPage,
        pageSize: state.pageSize,
        ...searchForm,
        ...params,
      };

      const response = await fetchApi(requestParams);

      if (response.data) {
        handleSuccess(response.data);
      } else {
        state.dataSource = [];
        state.total = 0;
      }
    } catch (error) {
      handleError(error);
    } finally {
      state.loading = false;
    }
  };

  // 搜索处理
  const handleSearch = () => {
    state.currentPage = 1;
    fetchData();
  };

  // 刷新处理
  const handleRefresh = () => {
    fetchData();
  };

  // 重置处理
  const handleReset = () => {
    // 重置搜索表单
    Object.keys(searchForm).forEach((key) => {
      if (Array.isArray(searchForm[key])) {
        searchForm[key] = [];
      } else {
        searchForm[key] = '';
      }
    });

    state.currentPage = 1;
    fetchData();
  };

  // 分页处理
  const handlePageChange = (page: number, size: number) => {
    state.currentPage = page;
    state.pageSize = size;
    fetchData();
  };

  // 表格变化处理
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    // 处理分页
    if (pagination.current !== state.currentPage || pagination.pageSize !== state.pageSize) {
      handlePageChange(pagination.current, pagination.pageSize);
    }

    // 处理排序和筛选
    console.log(filters, sorter);
    // 这里可以根据需要扩展
  };

  // 自动加载
  if (autoLoad) {
    fetchData();
  }

  return {
    state,
    searchForm,
    fetchData,
    handleSearch,
    handleRefresh,
    handleReset,
    handlePageChange,
    handleTableChange,
    hasData,
    isEmpty,
  };
}
