import { reactive, ref, watch } from 'vue';

export interface SearchFormOptions {
  // 初始值
  initialValues?: Record<string, any>;

  // 是否自动重置
  autoReset?: boolean;

  // 重置回调
  onReset?: () => void;

  // 搜索回调
  onSearch?: (values: Record<string, any>) => void;

  // 值变化回调
  onChange?: (values: Record<string, any>) => void;
}

export interface UseSearchFormReturn {
  // 搜索表单
  form: Record<string, any>;

  // 方法
  reset: () => void;
  search: () => void;
  setValue: (key: string, value: any) => void;
  setValues: (values: Record<string, any>) => void;
  getValue: (key: string) => any;
  getValues: () => Record<string, any>;

  // 状态
  hasValues: boolean;
  isDirty: boolean;
}

/**
 * 通用搜索表单组合式函数
 * 提供搜索表单的状态管理和操作
 */
export function useSearchForm(options: SearchFormOptions = {}): UseSearchFormReturn {
  const { initialValues = {}, onReset, onSearch, onChange } = options;

  // 搜索表单
  const form = reactive<Record<string, any>>({ ...initialValues });

  // 初始值备份
  const initialForm = ref<Record<string, any>>({ ...initialValues });

  // 是否已修改
  const dirty = ref(false);

  // 监听表单变化
  watch(
    form,
    (newValues) => {
      dirty.value = JSON.stringify(newValues) !== JSON.stringify(initialForm.value);

      if (onChange) {
        onChange(newValues);
      }
    },
    { deep: true },
  );

  // 重置表单
  const reset = () => {
    Object.keys(form).forEach((key) => {
      if (Array.isArray(initialForm.value[key])) {
        form[key] = [];
      } else if (typeof initialForm.value[key] === 'object' && initialForm.value[key] !== null) {
        form[key] = { ...initialForm.value[key] };
      } else {
        form[key] = initialForm.value[key];
      }
    });

    dirty.value = false;

    if (onReset) {
      onReset();
    }
  };

  // 搜索
  const search = () => {
    if (onSearch) {
      onSearch({ ...form });
    }
  };

  // 设置单个值
  const setValue = (key: string, value: any) => {
    form[key] = value;
  };

  // 设置多个值
  const setValues = (values: Record<string, any>) => {
    Object.assign(form, values);
  };

  // 获取单个值
  const getValue = (key: string) => {
    return form[key];
  };

  // 获取所有值
  const getValues = () => {
    return { ...form };
  };

  // 计算属性
  const hasValues = () => {
    return Object.values(form).some((value) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      if (typeof value === 'string') {
        return value.trim() !== '';
      }
      return value !== null && value !== undefined && value !== '';
    });
  };

  const isDirty = () => dirty.value;

  return {
    form,
    reset,
    search,
    setValue,
    setValues,
    getValue,
    getValues,
    hasValues: hasValues(),
    isDirty: isDirty(),
  };
}

/**
 * 创建带验证的搜索表单
 */
export function useValidatedSearchForm(
  options: SearchFormOptions & {
    validators?: Record<string, (value: any) => string | null>;
  } = {},
) {
  const { validators = {}, ...searchOptions } = options;

  const searchForm = useSearchForm(searchOptions);
  const errors = reactive<Record<string, string>>({});

  // 验证单个字段
  const validateField = (key: string, value: any) => {
    const validator = validators[key];
    if (validator) {
      const error = validator(value);
      if (error) {
        errors[key] = error;
        return false;
      } else {
        delete errors[key];
        return true;
      }
    }
    return true;
  };

  // 验证所有字段
  const validate = () => {
    let isValid = true;

    Object.keys(validators).forEach((key) => {
      if (!validateField(key, searchForm.form[key])) {
        isValid = false;
      }
    });

    return isValid;
  };

  // 重写搜索方法，添加验证
  const search = () => {
    if (validate()) {
      searchForm.search();
    }
  };

  return {
    ...searchForm,
    errors,
    validate,
    validateField,
    search,
  };
}
