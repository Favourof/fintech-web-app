const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      unique: true,
      required: true,
    },

    type: {
      type: String,
      enum: [
        "deposit",
        "withdraw",
        "transfer",
        "bank_transfer",
        "crypto_trade",
      ],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "NGN",
    },

    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },

    senderWallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },

    receiverWallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },

    description: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Transaction", transactionSchema);
