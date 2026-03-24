 import { LumiIDConfig, VerifyOptions, VerifyResult, IDType } from "./types";
import {
  LumiIDError,
  AuthenticationError,
  ValidationError,
  RateLimitError,
} from "./exceptions";

const BASE_URL = "https://api.lumiid.com/v1";
const SUPPORTED_ID_TYPES: IDType[] = ["NIN", "BVN", "CAC", "TIN", "NUBAN"];

export class LumiID {
  private apiKey: string;
  private timeout: number;

  constructor({ apiKey, timeout = 30000 }: LumiIDConfig) {
    if (!apiKey) throw new Error("apiKey is required.");
    this.apiKey = apiKey;
    this.timeout = timeout;
  }

  private async post(endpoint: string, payload: Record<string, string>): Promise<VerifyResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const data = await response.json();

      if (response.status === 401) throw new AuthenticationError(data);
      if (response.status === 422) throw new ValidationError(data?.message ?? "Validation error.", data);
      if (response.status === 429) throw new RateLimitError(data);
      if (!response.ok) throw new LumiIDError(data?.message ?? "Unknown error.", response.status, data);

      return data;
    } catch (err) {
      if (err instanceof LumiIDError) throw err;
      if ((err as Error).name === "AbortError") throw new LumiIDError("Request timed out.");
      throw new LumiIDError(`Unexpected error: ${(err as Error).message}`);
    } finally {
      clearTimeout(timer);
    }
  }

  private validateNIN(idNumber: string): string {
    const cleaned = idNumber.trim();
    if (!/^\d{11}$/.test(cleaned)) {
      throw new Error(`NIN must be exactly 11 digits, got: '${cleaned}'`);
    }
    return cleaned;
  }

  async verify({ idType, idNumber, advance = false }: VerifyOptions): Promise<VerifyResult> {
    if (!SUPPORTED_ID_TYPES.includes(idType)) {
      throw new LumiIDError(`Unsupported ID type '${idType}'. Supported: ${SUPPORTED_ID_TYPES.join(", ")}`);
    }

    if (idType === "NIN") {
      const nin = this.validateNIN(idNumber);
      return advance
        ? this.post("/ng/nin-premium/", { nin })
        : this.post("/ng/nin-basic/", { nin });
    }
    if (idType === "BVN") {
      return advance
        ? this.post("/ng/bvn-premium/", { bvn: idNumber })
        : this.post("/ng/bvn-basic/", { bvn: idNumber });
    }
    if (idType === "CAC") {
      return advance
        ? this.post("/ng/cac-premium/", { rc_number: idNumber })
        : this.post("/ng/cac-basic/", { rc_number: idNumber });
    }
    if (idType === "TIN") return this.post("/ng/tin/", { tin: idNumber });
    if (idType === "NUBAN") return this.post("/ng/nuban/", { account_number: idNumber });

    throw new LumiIDError(`Unhandled ID type: ${idType}`);
  }
}
