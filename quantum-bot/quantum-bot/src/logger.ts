export const logger = {
  info: (data: object | string, msg?: string) => console.log(`[INFO]`, msg ?? "", data),
  warn: (data: object | string, msg?: string) => console.warn(`[WARN]`, msg ?? "", data),
  error: (data: object | string, msg?: string) => console.error(`[ERROR]`, msg ?? "", data),
};
