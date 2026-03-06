const crypto = require("crypto");
const Transaction = require("../transaction/transaction.model");
const Ledger = require("../ledger/ledger.model");
const Wallet = require("../wallet/wallet.model");
const User = require("../auth/auth.model");
const paystackService = require("./paystack.service");

exports.initializeDeposit = async (req, res) => {
  try {
    const { amount } = req.body;
    const data = await paystackService.initializeDeposit(req.user.id, amount);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

exports.handlePaystackWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-paystack-signature"];
    if (!signature || !process.env.PAYSTACK_SECRET_KEY) {
      return res.status(401).send("Invalid signature");
    }

    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : JSON.stringify(req.body);

    const computedSignature = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
      .update(rawBody)
      .digest("hex");

    if (computedSignature !== signature) {
      return res.status(401).send("Invalid signature");
    }

    const event = Buffer.isBuffer(req.body) ? JSON.parse(rawBody) : req.body;

    if (event.event !== "charge.success") {
      return res.status(200).send("Ignored");
    }

    const reference = event.data.reference;
    const amount = event.data.amount / 100; // convert back to NGN
    const email = event.data.customer.email;

    // 1. Fetch wallet by user email
    const user = await User.findOne({ email }).select("_id");
    if (!user) return res.status(404).send("User not found");
    const wallet = await Wallet.findOne({ userId: user._id });
    if (!wallet) return res.status(404).send("Wallet not found");

    // 2. Idempotency check
    const existingTx = await Transaction.findOne({ reference });
    if (existingTx) return res.status(200).send("Already processed");

    // 3. Create transaction record
    const transaction = await Transaction.create({
      reference,
      type: "deposit",
      amount,
      currency: wallet.currency,
      receiverWallet: wallet._id,
      status: "completed",
    });

    // 4. Ledger entry & balance update
    wallet.balance += amount;
    await wallet.save();

    await Ledger.create({
      walletId: wallet._id,
      transactionId: transaction._id,
      entryType: "credit",
      amount,
      balanceAfter: wallet.balance,
    });

    res.status(200).send("Deposit processed");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing webhook");
  }
};
