const errorHandler = (err, req, res, next) => {
  console.error(err);

  const status = err.statusCode || 500;
  const message = status === 500 ? "Something went wrong on the server." : err.message;

  res.status(status).json({ message });
};

module.exports = errorHandler;
