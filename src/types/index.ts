export type IDType = "NIN" | "BVN" | "CAC" | "TIN" | "NUBAN";

export interface LumiIDConfig {
  apiKey: string;
  timeout?: number;
}

export interface VerifyOptions {
  idType: IDType;
  idNumber: string;
  advance?: boolean;
}

export interface VerifyResult {
  [key: string]: unknown;
} 
