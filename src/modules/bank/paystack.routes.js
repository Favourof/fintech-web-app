const express = require("express");
const router = express.Router();
const {
  initializeDeposit,
  handlePaystackWebhook,
} = require("./paystack.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const { body } = require("express-validator");
const validate = require("../../middlewares/validate.middleware");

router.post(
  "/initialize",
  authMiddleware,
  body("amount")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be a number greater than 0"),
  validate,
  initializeDeposit,
);

// Webhook endpoint (no auth)
router.post("/webhook", handlePaystackWebhook);

module.exports = router;
