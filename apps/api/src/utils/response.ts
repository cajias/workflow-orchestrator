/**
 * Response Utilities
 *
 * Shared response helpers for API routes.
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * Create a JSON response with standard headers.
 */
export function jsonResponse(data: unknown, status = 200, includeCors = true): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(includeCors ? CORS_HEADERS : {}),
    },
  });
}

export { CORS_HEADERS };
