const { body } = require("express-validator");

exports.transferValidator = [
  body("receiverWalletNumber")
    .isString()
    .withMessage("Receiver wallet number is required")
    .bail()
    .matches(/^\d{10}$/)
    .withMessage("Receiver wallet number must be 10 digits"),
  body("amount")
    .isFloat({ gt: 100 })
    .withMessage("Amount must be a number greater than 100"),
  body("transactionPin")
    .isString()
    .withMessage("Transaction PIN is required")
    .bail()
    .matches(/^\d{4}$/)
    .withMessage("Transaction PIN must be 4 digits"),
];
