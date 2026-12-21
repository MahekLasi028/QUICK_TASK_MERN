function validateTaskInput(input, { partial = false } = {}) {
  const errors = [];

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return ["Request body must be a JSON object."];
  }

  if (!partial || Object.hasOwn(input, "title")) {
    if (typeof input.title !== "string" || input.title.trim().length === 0) {
      errors.push("Title is required.");
    } else if (input.title.trim().length > 120) {
      errors.push("Title cannot exceed 120 characters.");
    }
  }

  if (Object.hasOwn(input, "description")) {
    if (typeof input.description !== "string") {
      errors.push("Description must be a string.");
    } else if (input.description.trim().length > 2000) {
      errors.push("Description cannot exceed 2000 characters.");
    }
  }

  if (Object.hasOwn(input, "status") && !["Pending", "Completed"].includes(input.status)) {
    errors.push("Status must be Pending or Completed.");
  }

  return errors;
}

module.exports = { validateTaskInput };
