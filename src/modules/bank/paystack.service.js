const Wallet = require("../wallet/wallet.model");
const User = require("../auth/auth.model");

exports.initializeDeposit = async (userId, amount) => {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  if (!process.env.PAYSTACK_SECRET_KEY) {
    throw new Error("Missing PAYSTACK_SECRET_KEY");
  }

  // Fetch wallet
  const wallet = await Wallet.findOne({ userId });
  if (!wallet) throw new Error("Wallet not found");
  if (wallet.status !== "active") throw new Error("Wallet is not active");

  const user = await User.findById(userId).select("email");
  if (!user) throw new Error("User not found");

  // Create unique reference
  const reference = "DEP-" + Date.now() + "-" + wallet.walletNumber;

  // Call Paystack initialize API
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: user.email,
      amount: Math.round(numericAmount * 100), // Paystack expects kobo
      reference,
      callback_url: process.env.PAYSTACK_CALLBACK_URL,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.status) {
    throw new Error(data.message || "Unable to initialize Paystack payment");
  }

  return {
    authorization_url: data.data.authorization_url,
    access_code: data.data.access_code,
    reference,
  };
};
