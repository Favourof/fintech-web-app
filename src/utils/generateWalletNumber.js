const Wallet = require("../modules/wallet/wallet.model");

const generateWalletNumber = async () => {
  let isUnique = false;
  let walletNumber;

  while (!isUnique) {
    // Example: 10-digit Nigerian-style account number starting with 80
    walletNumber = "80" + Math.floor(10000000 + Math.random() * 90000000);
    const exists = await Wallet.findOne({ walletNumber });
    if (!exists) isUnique = true;
  }

  return walletNumber;
};

module.exports = generateWalletNumber;
