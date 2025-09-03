export class CustomError extends Error {
  constructor(message, status = 500, details = {}) {
    super(message);
    this.name = "CustomError";
    this.status = status;
    this.details = details;
  }
}
