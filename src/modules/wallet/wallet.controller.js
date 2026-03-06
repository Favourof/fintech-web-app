const walletService = require("./wallet.service");

exports.getMyWallet = async (req, res) => {
  try {
    const wallet = await walletService.getWalletByUserId(req.user.id, {
      populateUser: true,
    });
    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    res.status(200).json(wallet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.sendMoney = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverWalletNumber, amount, transactionPin } = req.body;

    const transaction = await walletService.transferMoney(
      senderId,
      receiverWalletNumber,
      amount,
      transactionPin,
    );

    res.status(200).json({
      message: "Transfer successful",
      transaction,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
