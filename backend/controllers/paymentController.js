const Payment = require("../models/Payment");

exports.getPayments = async (req, res, next) => {
  try {
    const result = await Payment.getAll(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
