const Wallet = require("./wallet.model");
const generateWalletNumber = require("../../utils/generateWalletNumber");
const USER_POPULATE_FIELDS =
  "firstName lastName email phone isVerified kycLevel";
const Ledger = require("../ledger/ledger.model");
const { v4: uuidv4 } = require("uuid");

exports.createWalletForUser = async (userId) => {
  const walletNumber = await generateWalletNumber();

  const wallet = await Wallet.create({
    userId,
    walletNumber,
  });

  return wallet;
};

exports.getWalletByUserId = async (userId, options = {}) => {
  const { populateUser = false } = options;

  let query = Wallet.findOne({ userId });

  if (populateUser) {
    query = query.populate("userId", USER_POPULATE_FIELDS);
  }

  return await query;
};

exports.getWalletByNumber = async (walletNumber, options = {}) => {
  const { populateUser = false } = options;

  let query = Wallet.findOne({ walletNumber });

  if (populateUser) {
    query = query.populate("userId", USER_POPULATE_FIELDS);
  }

  return await query;
};

exports.transferMoney = async (senderId, receiverWalletNumber, amount, pin) => {
  // 1. Fetch sender & receiver wallets
  const senderWallet = await Wallet.findOne({ userId: senderId });
  const receiverWallet = await Wallet.findOne({
    walletNumber: receiverWalletNumber,
  });

  if (!senderWallet || !receiverWallet) {
    throw new Error("Invalid sender or receiver wallet");
  }

  if (senderWallet.status !== "active") {
    throw new Error("Sender wallet is not active");
  }

  if (receiverWallet.status !== "active") {
    throw new Error("Receiver wallet is not active");
  }

  // 2. Verify transaction PIN
  const user = await require("../auth/auth.model").findById(senderId);
  const pinValid = await user.compareTransactionPin(pin);
  if (!pinValid) {
    throw new Error("Invalid transaction PIN");
  }

  // 3. Check balance
  if (senderWallet.balance < amount) {
    throw new Error("Insufficient balance");
  }

  // 4. Create transaction (pending)
  const transaction = await Transaction.create({
    reference: uuidv4(),
    type: "transfer",
    amount,
    currency: senderWallet.currency,
    senderWallet: senderWallet._id,
    receiverWallet: receiverWallet._id,
    status: "pending",
  });

  // 5. Create ledger entries & update balances
  senderWallet.balance -= amount;
  receiverWallet.balance += amount;

  await senderWallet.save();
  await receiverWallet.save();

  await Ledger.create([
    {
      walletId: senderWallet._id,
      transactionId: transaction._id,
      entryType: "debit",
      amount,
      balanceAfter: senderWallet.balance,
    },
    {
      walletId: receiverWallet._id,
      transactionId: transaction._id,
      entryType: "credit",
      amount,
      balanceAfter: receiverWallet.balance,
    },
  ]);

  // 6. Mark transaction as completed
  transaction.status = "completed";
  await transaction.save();

  return transaction;
};
