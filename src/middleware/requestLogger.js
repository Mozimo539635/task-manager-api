// Простой лог запросов: метод, адрес, статус, время ответа.
// Тело запроса и заголовки не пишем, чтобы в лог не попали пароли и токены.
export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start} ms)`);
  });
  next();
}
