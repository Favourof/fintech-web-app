const express = require("express");
const router = express.Router();
const walletController = require("./wallet.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const { transferValidator } = require("./wallet.validator");

router.get("/me", authMiddleware, walletController.getMyWallet);
router.post(
  "/transfer",
  authMiddleware,
  transferValidator,
  validate,
  walletController.sendMoney,
);

module.exports = router;
