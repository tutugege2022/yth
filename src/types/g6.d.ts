declare module '@antv/g6' {
  export interface GraphOptions {
    container: HTMLElement;
    width?: number;
    height?: number;
    modes?: Record<string, string[]>;
    defaultNode?: any;
    defaultEdge?: any;
    nodeStateStyles?: Record<string, any>;
    edgeStateStyles?: Record<string, any>;
    layout?: any;
    animate?: boolean;
    fitView?: boolean;
    fitViewPadding?: number | number[];
  }

  export interface Graph {
    // 兼容不同版本的 G6 API
    data?: (data: any) => void;
    read?: (data: any) => void;
    setData?: (data: any) => void;
    render: () => void;
    changeData?: (data: any) => void;
    updateData?: (data: any) => void;
    destroy: () => void;
    on: (event: string, callback: (evt: any) => void) => void;
    setItemState?: (item: any, state: string, value: boolean) => void;
    fitView?: () => void;
    clear?: () => void;
  }

  export class Graph {
    constructor(options: GraphOptions);
  }
}
