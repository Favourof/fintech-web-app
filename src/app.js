const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const authRoutes = require("./modules/auth/auth.routes");
const walletRoutes = require("./modules/wallet/wallet.routes");
const paystackRoutes = require("./modules/bank/paystack.routes");

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use("/api/bank/paystack/webhook", express.raw({ type: "application/json" }));
app.use(express.json());

// auth routes
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/bank/paystack", paystackRoutes);

app.get("/payment/success", (req, res) => {
  res.status(200).json({
    message: "Payment completed. You can return to the app.",
    reference: req.query.reference || null,
    trxref: req.query.trxref || null,
  });
});

app.get("/", (req, res) => {
  res.send("Fintech API running");
});

module.exports = app;
