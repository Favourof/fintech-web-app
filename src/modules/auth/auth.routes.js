const express = require("express");
const router = express.Router();

const authController = require("./auth.controller");
const validate = require("../../middlewares/validate.middleware");

const { registerValidator, loginValidator } = require("./auth.validator");
const authMiddleware = require("../../middlewares/auth.middleware");

router.post("/register", registerValidator, validate, authController.register);

router.post("/login", loginValidator, validate, authController.login);
router.get("/verify-email/:token", authController.verifyEmail);
router.post(
  "/set-transaction-pin",
  authMiddleware,
  authController.setTransactionPin,
);

module.exports = router;
