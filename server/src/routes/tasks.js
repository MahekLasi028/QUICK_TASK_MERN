const express = require("express");
const Task = require("../models/Task");
const { validateTaskInput } = require("../utils/taskValidation");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      if (!["Pending", "Completed"].includes(req.query.status)) {
        return res.status(400).json({ message: "Status must be Pending or Completed." });
      }
      filter.status = req.query.status;
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body);
    if (errors.length) {
      return res.status(400).json({ message: errors.join(" ") });
    }
    const task = await Task.create(req.body);
    return res.status(201).json(task);
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body, { partial: true });
    if (errors.length) {
      return res.status(400).json({ message: errors.join(" ") });
    }
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    return res.status(200).json(task);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
