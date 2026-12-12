export class ApiError extends Error {
  constructor(
    public code: number,
    message: string,
    public field?: string,
  ) {
    super(message)
  }
}
export function fail(code = 404, message = 'Resource not found.', field?: string): never {
  throw new ApiError(code, message, field)
}
export function conflict(): never {
  return fail(409, 'Resource conflict. Refresh and try again.')
}
