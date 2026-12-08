const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message =
      field === 'email'
        ? 'Email already registered'
        : `Duplicate value for ${field}`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('[ErrorHandler]', err.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message,
  });
};

module.exports = errorHandler;
