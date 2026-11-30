const errorHandler = (err, req, res, next) => {
  const isProd = process.env.NODE_ENV === 'production';
  console.error(`[API Error] ${req.method} ${req.url}:`, err.stack || err.message);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  const clientMessage = isProd && statusCode === 500
    ? 'An unexpected server error occurred. Please contact store administration.'
    : (err.message || 'Internal Server Error');

  res.status(statusCode).json({
    success: false,
    message: clientMessage,
    stack: isProd ? null : err.stack,
  });
};

const notFound = (req, res, next) => {
  const error = new Error(`Endpoint Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

module.exports = { errorHandler, notFound };
