const Workspace = require("../models/Workspace");

exports.getWorkspaces = async (req, res, next) => {
  try {
    const result = await Workspace.getAll(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });
    res.json(workspace);
  } catch (error) {
    next(error);
  }
};

exports.createWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.create(req.body);
    res.status(201).json({ message: "Workspace created successfully.", workspace });
  } catch (error) {
    next(error);
  }
};

exports.updateWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.update(req.params.id, req.body);
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });
    res.json({ message: "Workspace updated successfully.", workspace });
  } catch (error) {
    next(error);
  }
};

exports.deleteWorkspace = async (req, res, next) => {
  try {
    const removed = await Workspace.remove(req.params.id);
    if (!removed) return res.status(404).json({ message: "Workspace not found." });
    res.json({ message: "Workspace deleted successfully." });
  } catch (error) {
    next(error);
  }
};
