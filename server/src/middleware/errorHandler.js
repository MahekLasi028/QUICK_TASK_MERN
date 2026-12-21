function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must contain valid JSON." });
  }

  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ message: messages.join(" ") });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  console.error(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
}

module.exports = errorHandler;
