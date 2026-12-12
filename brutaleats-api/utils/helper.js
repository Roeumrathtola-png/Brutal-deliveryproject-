// Shared helpers used by the controllers.
// The checks return a value (a message, a boolean, or a list of names); none of them touch the database.

// ---------- Responses ----------

// Sends the standard error body: { success: false, message }
export const sendError = (res, status, message) =>
  res.status(status).json({ success: false, message });

// Turns a Mongoose error into a response:
// CastError and ValidationError are the client's fault (400), anything else is a server error (500)
export const sendDbError = (res, error, fallbackMessage) => {
  if (error.name === 'CastError') {
    return sendError(res, 400, 'Invalid ID');
  }
  if (error.name === 'ValidationError') {
    return sendError(res, 400, error.message);
  }
  return sendError(res, 500, fallbackMessage);
};

// ---------- Field checks ----------

// True for undefined, null, and blank or whitespace-only strings
export const isEmpty = (value) =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '');

// Returns the names of the fields that are empty in `body`.
// Pass `fields` to check only those; otherwise every key in `body` is checked.
export const findEmptyFields = (body, fields) => {
  const data = body || {};
  return (fields || Object.keys(data)).filter((field) => isEmpty(data[field]));
};

// ---------- ID check ----------

// A MongoDB ObjectId is exactly 24 hexadecimal characters
export const isValidId = (id) => /^[a-f\d]{24}$/i.test(String(id));

// ---------- Price check ----------

// True when the value is a number (or a numeric string) that is at least `min`.
// Booleans and blank values are rejected, even though Number() would accept them.
export const isValidPrice = (value, min) => {
  if (typeof value === 'boolean' || isEmpty(value)) return false;
  const price = Number(value);
  return Number.isFinite(price) && price >= min;
};

// ---------- Pagination ----------

// Reads ?page and ?limit (defaults 1 and 10).
// Returns { page, limit } when valid, or { error } with the message for a 400 response.
export const parsePagination = (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;

  if (page < 1) return { error: 'Page must be greater than 0' };
  if (limit < 1 || limit > 100) {
    return { error: 'Limit must be between 1 and 100' };
  }
  return { page, limit };
};

// ---------- Search and sort ----------

// Escapes regex special characters so user input is matched literally
export const escapeRegex = (text) =>
  String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Case-insensitive "contains" search on one field. Returns {} when there is no search text.
export const buildSearchQuery = (search, field = 'name') =>
  search ? { [field]: { $regex: escapeRegex(search), $options: 'i' } } : {};

// Builds a sort object from ?sortBy and ?sortOrder ('asc' or anything else = desc)
export const parseSort = (query, defaultField) => ({
  [query.sortBy || defaultField]: query.sortOrder === 'asc' ? 1 : -1,
});
