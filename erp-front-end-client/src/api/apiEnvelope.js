export function isRecord(v) {
    return typeof v === 'object' && v !== null;
}
export class ApiBusinessError extends Error {
    constructor(code, message, fieldErrors) {
        super(message);
        Object.defineProperty(this, "code", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "fieldErrors", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.name = 'ApiBusinessError';
        this.code = code;
        this.fieldErrors = fieldErrors;
    }
}
/** Corps JSON HTTP : enveloppe succès ou erreur métier */
export function parseEnvelope(body) {
    if (!isRecord(body)) {
        return body;
    }
    if (body.success === false) {
        const code = typeof body.error === 'string' ? body.error : 'UNKNOWN';
        const message = typeof body.message === 'string' && body.message.length > 0
            ? body.message
            : 'Une erreur est survenue';
        const rawErrors = body.errors;
        const fieldErrors = rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)
            ? rawErrors
            : undefined;
        throw new ApiBusinessError(code, message, fieldErrors);
    }
    if (body.success === true && 'data' in body) {
        return body.data;
    }
    return body;
}
export function parseFailureFromAxiosData(data) {
    if (!isRecord(data) || data.success !== false) {
        return null;
    }
    const code = typeof data.error === 'string' ? data.error : 'UNKNOWN';
    const message = typeof data.message === 'string' && data.message.length > 0
        ? data.message
        : 'Une erreur est survenue';
    const rawErrors = data.errors;
    const fieldErrors = rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)
        ? rawErrors
        : undefined;
    return new ApiBusinessError(code, message, fieldErrors);
}
