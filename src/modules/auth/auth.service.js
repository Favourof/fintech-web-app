const User = require("./auth.model");
const generateToken = require("../../utils/generateToken");
const generateVerificationToken = require("../../utils/generateVerificationToken");
const walletService = require("../wallet/wallet.service");
const { userDTO } = require("./auth.dto");

exports.registerUser = async (payload) => {
  const { firstName, lastName, email, phone, password } = payload;

  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    throw new Error("User already exists with this email or phone");
  }

  const verificationToken = generateVerificationToken();

  const user = await User.create({
    firstName,
    lastName,
    email,
    phone,
    password,
    emailVerificationToken: verificationToken,
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const token = generateToken(user._id);
  const wallet = await walletService.createWalletForUser(user._id);

  return {
    message: "Registration successful. Please verify your email.",
    user: userDTO(user),
    token,
    verificationToken,
  };
};

exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  if (!user.isVerified) {
    throw new Error("Please verify your email before logging in");
  }

  const token = generateToken(user._id);

  return {
    message: "Login successful",
    user: userDTO(user),
    token,
  };
};

exports.verifyEmail = async (token) => {
  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new Error("Invalid or expired verification token");
  }

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;

  await user.save();

  return {
    message: "Email verified successfully",
    user: userDTO(user),
  };
};

exports.setTransactionPin = async (userId, pin) => {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error("Transaction PIN must be 4 digits");
  }

  const user = await User.findById(userId).select(
    "_id isVerified transactionPin",
  );

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.isVerified) {
    throw new Error("Please verify your email before setting transaction PIN");
  }

  user.transactionPin = pin;
  await user.save();

  return {
    message: "Transaction PIN set successfully",
  };
};
