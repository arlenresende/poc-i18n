type LogLevel = 'info' | 'warn' | 'error';

interface LogData {
  [key: string]: unknown;
}

const SENSITIVE_FIELDS = [
  'password',
  'token',
  'authorization',
  'cpf',
  'cnpj',
  'email',
  'telefone',
  'phone',
  'endereco',
  'address',
  'cartao',
  'card',
];

function redactSensitiveData(data: LogData): LogData {
  const redacted = { ...data };

  function redactObject(obj: LogData): LogData {
    const result: LogData = {};

    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();

      // Redact sensitive fields
      if (SENSITIVE_FIELDS.some((field) => lowerKey.includes(field))) {
        result[key] = '[REDACTED]';
        continue;
      }

      // Recursively redact nested objects
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        result[key] = redactObject(value as LogData);
      } else {
        result[key] = value;
      }
    }

    return result;
  }

  return redactObject(redacted);
}

export const logger = {
  info(message: string, data?: LogData) {
    this._log('info', message, data);
  },

  warn(message: string, data?: LogData) {
    this._log('warn', message, data);
  },

  error(message: string, data?: LogData) {
    this._log('error', message, data);
  },

  _log(level: LogLevel, message: string, data?: LogData) {
    const timestamp = new Date().toISOString();
    const redactedData = data ? redactSensitiveData(data) : undefined;

    // In production, this should use a proper logging service
    console[level](`[${timestamp}] ${level.toUpperCase()}: ${message}`, redactedData);
  },
};