// Проверка входных данных по схемам zod.
// Проверенные и приведённые к нужным типам данные кладутся в req.validated.
// Если данные неверные — zod бросает ZodError, errorHandler вернёт 400.
export function validate(schemas) {
  return (req, res, next) => {
    req.validated = {};
    for (const part of ['params', 'query', 'body']) {
      if (schemas[part]) {
        req.validated[part] = schemas[part].parse(req[part] ?? {});
      }
    }
    next();
  };
}
