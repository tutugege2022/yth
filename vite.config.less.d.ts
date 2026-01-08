declare module 'vite.config.less' {
  interface LessConfig {
    additionalData: string;
    javascriptEnabled: boolean;
    math: string;
    globalVars: Record<string, string>;
    functions: Record<string, Function>;
    plugins: any[];
  }

  const lessConfig: LessConfig;
  export default lessConfig;
}
