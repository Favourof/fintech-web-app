const { validationResult } = require("express-validator");

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const firstError = errors.array({ onlyFirstError: true })[0];

    return res.status(400).json({
      message: firstError?.msg || "Validation error",
    });
  }

  next();
};

module.exports = validate;
