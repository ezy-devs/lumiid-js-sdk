export class LumiIDError extends Error {
  statusCode?: number;
  response?: unknown;

  constructor(message: string, statusCode?: number, response?: unknown) {
    super(message);
    this.name = "LumiIDError";
    this.statusCode = statusCode;
    this.response = response;
  }
}

export class AuthenticationError extends LumiIDError {
  constructor(response?: unknown) {
    super("Invalid or missing API key.", 401, response);
    this.name = "AuthenticationError";
  }
}

export class ValidationError extends LumiIDError {
  constructor(message: string, response?: unknown) {
    super(message, 422, response);
    this.name = "ValidationError";
  }
}

export class RateLimitError extends LumiIDError {
  constructor(response?: unknown) {
    super("API rate limit exceeded.", 429, response);
    this.name = "RateLimitError";
  }
} 
