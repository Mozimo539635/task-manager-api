// Ошибка с HTTP-статусом. Сервисы бросают её, а errorHandler превращает в JSON-ответ.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}
