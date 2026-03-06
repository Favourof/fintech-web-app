const { body } = require("express-validator");

exports.registerValidator = [
  body("firstName").notEmpty().withMessage("First name is required"),

  body("lastName").notEmpty().withMessage("Last name is required"),

  body("email").isEmail().withMessage("Valid email is required"),

  body("phone").isLength({ min: 10 }).withMessage("Phone number must be valid"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

exports.loginValidator = [
  body("email").isEmail().withMessage("Valid email required"),

  body("password").notEmpty().withMessage("Password is required"),
];
