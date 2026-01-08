import { message } from 'ant-design-vue';

export const handleApiError = (error: unknown, operation: string): void => {
  // 控制台便于调试
  // eslint-disable-next-line no-console
  console.error(`${operation} failed:`, error);
  const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
  message.error(`${operation} failed: ${errorMessage}`);
};
