const Report = require("../models/Report");

exports.dashboard = async (req, res, next) => {
  try {
    const data = await Report.dashboard();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

exports.daily = async (req, res, next) => {
  try {
    const data = await Report.daily(req.query.date);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

exports.monthly = async (req, res, next) => {
  try {
    const now = new Date();
    const data = await Report.monthly(req.query.year || now.getFullYear(), req.query.month || now.getMonth() + 1);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

exports.booking = async (req, res, next) => {
  try {
    const data = await Report.booking();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

exports.revenue = async (req, res, next) => {
  try {
    const data = await Report.revenue();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
