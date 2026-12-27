const { ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Validates req.body, req.query, and req.params against a Zod schema.
 */
const validate = (schema) => (req, _res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    if (parsed.body !== undefined) req.body = parsed.body;
    if (parsed.query !== undefined) req.query = parsed.query;
    if (parsed.params !== undefined) req.params = parsed.params;
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      const formatted = err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return next(new AppError('Validation failed', 400, formatted));
    }
    return next(err);
  }
};

module.exports = validate;
