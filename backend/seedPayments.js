const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Payment = require("./src/models/Payment");

dotenv.config();

const seedPayments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding payments...");

    const studentId = "6ab3bc5ca06b50363bf421a0"; // ojasjain7579@gmail.com

    await Payment.deleteMany({ student: studentId });

    const payments = [
      {
        student: studentId,
        month: "July 2026",
        amount: 6000,
        dueDate: new Date("2026-07-10"),
        status: "paid",
        paidDate: new Date("2026-07-08"),
        transactionId: "TXN1720000001",
        paymentMethod: "UPI",
      },
      {
        student: studentId,
        month: "August 2026",
        amount: 6000,
        dueDate: new Date("2026-08-10"),
        status: "paid",
        paidDate: new Date("2026-08-09"),
        transactionId: "TXN1722000002",
        paymentMethod: "UPI",
      },
      {
        student: studentId,
        month: "September 2026",
        amount: 6000,
        dueDate: new Date("2026-09-10"),
        status: "pending",
      },
      {
        student: studentId,
        month: "October 2026",
        amount: 6000,
        dueDate: new Date("2026-10-10"),
        status: "pending",
      },
    ];

    await Payment.insertMany(payments);
    console.log(`${payments.length} sample payment records added!`);

    process.exit();
  } catch (error) {
    console.error("Error seeding payments:", error.message);
    process.exit(1);
  }
};

seedPayments();
