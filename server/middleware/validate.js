import HttpError from '../utils/httpError.js';

// Replaces req.body with the parsed data. Fields not in the schema are dropped,
// which prevents clients from setting things like userId or role.
const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
        const message = result.error.issues
            .map((i) => `${i.path.join('.') || 'body'}: ${i.message}`)
            .join('; ');
        throw new HttpError(400, message);
    }
    req.body = result.data;
    next();
};

export default validate;
