class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => { throw new ApiError(status, message); };
function errorHandler(error, req, res, next) {
  if (error instanceof ApiError || error.status === 400) {
    return res.status(error.status).json({ message: error instanceof ApiError ? error.message : 'Invalid request body.' });
  }
  console.error(error);
  res.status(500).json({ message: 'An unexpected error occurred.' });
}
module.exports = { ApiError, fail, errorHandler };
