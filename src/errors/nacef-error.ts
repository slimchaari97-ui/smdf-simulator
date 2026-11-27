import type { NacefResponse } from "../types/nacef.js";
import { NACEF_ERROR_MESSAGES } from "./error-codes.js";

export class NacefError extends Error {
  readonly errorCode: number;
  readonly httpStatus: number;

  constructor(errorCode: number, httpStatus = 400, message?: string) {
    super(
      message ??
        NACEF_ERROR_MESSAGES[errorCode as keyof typeof NACEF_ERROR_MESSAGES] ??
        "Unknown NACEF error",
    );
    this.name = "NacefError";
    this.errorCode = errorCode;
    this.httpStatus = httpStatus;
  }
}

export function okResponse<T>(object: T): NacefResponse<T> {
  return { object, errorCode: null, message: null };
}
