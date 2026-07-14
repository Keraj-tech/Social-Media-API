/**
 * Standardized API response shape used across all controllers.
 */
class ApiResponse {
  static success(res, { statusCode = 200, message = 'Success', data = null, meta = undefined }) {
    const body = { success: true, message, data };
    if (meta) body.meta = meta;
    return res.status(statusCode).json(body);
  }

  static created(res, args = {}) {
    return ApiResponse.success(res, { statusCode: 201, message: 'Created', ...args });
  }
}

module.exports = ApiResponse;
