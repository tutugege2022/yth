import { reactive } from 'vue';
import { message } from 'ant-design-vue';

export interface ApiRequestState {
  loading: boolean;
  error: string | null;
  data: any;
}

export interface ApiRequestOptions {
  // 是否显示加载提示
  showLoading?: boolean;

  // 是否显示错误提示
  showError?: boolean;

  // 是否显示成功提示
  showSuccess?: boolean;

  // 成功提示消息
  successMessage?: string;

  // 错误提示消息
  errorMessage?: string;

  // 错误处理函数
  errorHandler?: (error: any) => void;

  // 成功处理函数
  successHandler?: (data: any) => void;

  // 数据转换函数
  dataTransformer?: (data: any) => any;
}

export interface UseApiRequestReturn {
  // 状态
  state: ApiRequestState;

  // 方法
  request: (apiFunction: () => Promise<any>, options?: ApiRequestOptions) => Promise<any>;
  reset: () => void;
}

/**
 * 通用API请求组合式函数
 * 提供统一的加载状态、错误处理和成功处理
 */
export function useApiRequest(): UseApiRequestReturn {
  const state = reactive<ApiRequestState>({
    loading: false,
    error: null,
    data: null,
  });

  // 执行请求
  const request = async (apiFunction: () => Promise<any>, options: ApiRequestOptions = {}) => {
    const {
      showLoading = true,
      showError = true,
      showSuccess = false,
      successMessage = '操作成功',
      errorMessage = '操作失败',
      errorHandler,
      successHandler,
      dataTransformer,
    } = options;

    try {
      state.loading = true;
      state.error = null;

      if (showLoading) {
        message.loading('加载中...', 0);
      }

      const response = await apiFunction();

      // 数据转换
      const transformedData = dataTransformer ? dataTransformer(response) : response;
      state.data = transformedData;

      if (showSuccess) {
        message.success(successMessage);
      }

      if (successHandler) {
        successHandler(transformedData);
      }

      return transformedData;
    } catch (error) {
      console.error('API请求失败:', error);

      const errorMsg = error instanceof Error ? error.message : errorMessage;
      state.error = errorMsg;

      if (showError) {
        message.error(errorMsg);
      }

      if (errorHandler) {
        errorHandler(error);
      }

      throw error;
    } finally {
      state.loading = false;
      if (showLoading) {
        message.destroy();
      }
    }
  };

  // 重置状态
  const reset = () => {
    state.loading = false;
    state.error = null;
    state.data = null;
  };

  return {
    state,
    request,
    reset,
  };
}

/**
 * 创建特定API的请求组合式函数
 */
export function createApiRequest<T = any>(
  apiFunction: (params?: any) => Promise<T>,
  defaultOptions?: ApiRequestOptions,
) {
  const { request, state, reset } = useApiRequest();

  const execute = (params?: any, options?: ApiRequestOptions) => {
    return request(() => apiFunction(params), { ...defaultOptions, ...options });
  };

  return {
    state,
    execute,
    reset,
  };
}
