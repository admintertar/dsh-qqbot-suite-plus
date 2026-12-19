/**
 * 模型路由层类型定义
 */

/** 模型路由 */
export interface ModelRoute {
  provider: string;
  model: string;
  /** Adapter-owned selectable reasoning level. Omission keeps the adapter default. */
  reasoningEffort?: string;
}

/** Reasoning level offered by one exact model route. */
export interface ReasoningEffortEntry {
  id: string;
  name: string;
}

/** Model reasoning metadata. An empty list means the model has no selectable levels. */
export interface ReasoningEffortInfo {
  efforts: ReasoningEffortEntry[];
  defaultEffort?: string;
}

/** 模型信息条目 */
export interface ModelEntry {
  provider: string;
  providerName?: string;
  id: string;
  name?: string;
}
