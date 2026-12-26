export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: { productId: number; available: number },
  ) {
    super(message);
    this.name = "HttpError";
  }
}
