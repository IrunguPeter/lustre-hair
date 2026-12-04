/* Lustre Hair Atelier — simple admin authentication for Netlify Functions.
   Public booking creation is open. Admin routes require x-admin-token header. */

export function assertCsrf(headers) {
  const token = headers['x-csrf-token'] || headers['x-xsrf-token'] || '';
  const expected = process.env.CSRF_TOKEN || 'lustre-csrf-dev';
  if (!token || token !== expected) {
    return { statusCode: 403, body: JSON.stringify({ error: 'CSRF token missing or invalid' }) };
  }
  return null;
}

export function requireAdmin(headers) {
  const token = headers['x-admin-token'] || '';
  const expected = process.env.ADMIN_TOKEN || 'lustre-admin-dev';
  if (!token || token !== expected) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Admin authentication required' }) };
  }
  return null;
}
