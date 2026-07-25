import { ApiError } from './errorHandler.js';

// validate(schema, 'body'|'query'|'params') — zod schema
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    return next(new ApiError(400, 'VALIDATION', 'Invalid input', result.error.flatten().fieldErrors));
  }
  req[source] = result.data;
  next();
};
