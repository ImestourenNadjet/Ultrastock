import Payment from "../models/Payment.js";
import Invoice from "../models/Invoice.js";
import { resolveInvoicePaymentState } from "../utils/invoiceWorkflow.js";

export const createPayment = async (
  req,
  res
) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.invoiceId,
      createdBy: req.user.userId,
    });

    if (!invoice) {
      return res.status(404).json({
        message: "Facture introuvable",
      });
    }

    const amount = Number(req.body.amount);

    if (amount <= 0) {
      return res.status(400).json({
        message: "Montant invalide",
      });
    }

    if (
      amount >
      invoice.remainingAmount
    ) {
      return res.status(400).json({
        message:
          "Le paiement dépasse le reste à payer.",
      });
    }

    const payment =
      await Payment.create({
        invoice: invoice._id,

        amount,

        paymentMethod:
          req.body.paymentMethod,

        reference:
          req.body.reference,

        notes: req.body.notes,

        createdBy: req.user.userId,
      });

    const nextPaidAmount = invoice.paidAmount + amount;
    const paymentState = resolveInvoicePaymentState({
      totalAmount: invoice.totalAmount,
      paidAmount: nextPaidAmount,
      currentStatus: invoice.status,
    });

    invoice.paidAmount = paymentState.paidAmount;
    invoice.remainingAmount = paymentState.remainingAmount;
    invoice.paymentStatus = paymentState.paymentStatus;
    invoice.status = paymentState.status;

    await invoice.save();

    res.status(201).json(payment);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET PAYMENTS OF ONE INVOICE
export const getPaymentsByInvoice = async (
  req,
  res
) => {
  try {
    const payments = await Payment.find({
      invoice: req.params.invoiceId,
      createdBy: req.user.userId,
    })
      .sort({ paymentDate: -1 });

    res.json(payments);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// GET ONE PAYMENT
export const getPaymentById = async (
  req,
  res
) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    })
      .populate("invoice");

    if (!payment) {
      return res.status(404).json({
        message: "Paiement introuvable",
      });
    }

    res.json(payment);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// UPDATE PAYMENT
export const updatePayment = async (
  req,
  res
) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Paiement introuvable",
      });
    }

    payment.paymentMethod =
      req.body.paymentMethod ??
      payment.paymentMethod;

    payment.reference =
      req.body.reference ??
      payment.reference;

    payment.notes =
      req.body.notes ??
      payment.notes;

    await payment.save();

    res.json(payment);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// DELETE PAYMENT
export const deletePayment = async (
  req,
  res
) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Paiement introuvable",
      });
    }

    const invoice = await Invoice.findById(
      payment.invoice
    );

    invoice.paidAmount -= payment.amount;

    invoice.remainingAmount =
      invoice.totalAmount -
      invoice.paidAmount;

    if (invoice.paidAmount === 0) {
      invoice.paymentStatus =
        "unpaid";

      invoice.status = "sent";
    } else {
      invoice.paymentStatus =
        "partial";

      invoice.status = "sent";
    }

    await invoice.save();

    await payment.deleteOne();

    res.json({
      message:
        "Paiement supprimé avec succès.",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// PAYMENT STATS
export const getPaymentStats = async (
  req,
  res
) => {
  try {
    const payments = await Payment.find({
      createdBy: req.user.userId,
    });

    const totalPayments =
      payments.length;

    const totalAmount =
      payments.reduce(
        (sum, payment) =>
          sum + payment.amount,
        0
      );

    res.json({
      totalPayments,
      totalAmount,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};