export type VaultStatus = "online" | "standby";

export interface OperatorProduct {
  name: string;
  kind: string;
  status: string;
}

export interface OperatorRoute {
  label: string;
  note: string;
}

export interface OperatorContext {
  status: VaultStatus;
  focus: string | null;
  products: OperatorProduct[];
  routes: OperatorRoute[];
}

export const EMPTY_CONTEXT: OperatorContext = {
  status: "standby",
  focus: null,
  products: [],
  routes: [],
};
