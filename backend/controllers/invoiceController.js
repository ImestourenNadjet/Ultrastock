import Invoice from "../models/Invoice.js";
import Quote from "../models/Quote.js";
import puppeteer from "puppeteer";
import nodemailer from "nodemailer";
import {
  buildInvoiceFromQuote,
  resolveInvoicePaymentState,
} from "../utils/invoiceWorkflow.js";

export const createInvoiceFromQuote = async (req, res) => {
  try {
    // Récupérer le devis
    const quote = await Quote.findOne({
      _id: req.params.quoteId,
      createdBy: req.user.userId,
    });

    if (!quote) {
      return res.status(404).json({
        message: "Devis introuvable",
      });
    }

    if (!quote.items || quote.items.length === 0) {
      return res.status(400).json({
        message: "Le devis ne contient aucun article à facturer.",
      });
    }

    // Le devis doit être accepté
    if (quote.status !== "accepted") {
      return res.status(400).json({
        message:
          "Seuls les devis acceptés peuvent être transformés en facture.",
      });
    }

    // Vérifier qu'une facture n'existe pas déjà
    const existingInvoice = await Invoice.findOne({
      quote: quote._id,
    });

    if (existingInvoice) {
      return res.status(400).json({
        message:
          "Une facture existe déjà pour ce devis.",
      });
    }

    // Génération du numéro
    const invoiceNumber =
      "INV-" +
      Date.now() +
      "-" +
      Math.floor(Math.random() * 1000);

    // Création de la facture
    const invoicePayload = buildInvoiceFromQuote(quote, invoiceNumber);
    const invoice = await Invoice.create({
      ...invoicePayload,
      createdBy: req.user.userId,
      dueDate: quote.expiryDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    res.status(201).json(invoice);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

//get all invoice 
export const getAllInvoices = async (req, res) => {
  try {
    await updateOverdueInvoices();

    const invoices = await Invoice.find({
      createdBy: req.user.userId,
    })
      .populate("client")
      .sort({
        createdAt: -1,
      });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ONE INVOICE
export const getInvoiceById = async (
  req,
  res
) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    })
      .populate("client")
      .populate("items.product")
      .populate("quote");

    if (!invoice) {
      return res.status(404).json({
        message: "Facture introuvable",
      });
    }

    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE INVOICE STATUS
export const updateInvoiceStatus = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!invoice) {
      return res.status(404).json({
        message: "Facture introuvable",
      });
    }

    const transitions = {
      draft: ["sent"],
      sent: ["partially_paid", "paid", "overdue"],
      overdue: ["partially_paid", "paid"],
      partially_paid: ["paid", "overdue"],
      paid: [],
      cancelled: [],
    };

    if (!transitions[invoice.status]?.includes(req.body.status)) {
      return res.status(400).json({
        message: "Transition de statut invalide.",
      });
    }

    const nextStatus = req.body.status;
    if (nextStatus === "paid") {
      const paymentState = resolveInvoicePaymentState({
        totalAmount: invoice.totalAmount,
        paidAmount: invoice.totalAmount,
        currentStatus: invoice.status,
      });
      invoice.status = paymentState.status;
      invoice.paymentStatus = paymentState.paymentStatus;
      invoice.paidAmount = paymentState.paidAmount;
      invoice.remainingAmount = paymentState.remainingAmount;
    } else if (nextStatus === "partially_paid") {
      const paymentState = resolveInvoicePaymentState({
        totalAmount: invoice.totalAmount,
        paidAmount: invoice.paidAmount || 0,
        currentStatus: invoice.status,
      });
      invoice.status = paymentState.status;
      invoice.paymentStatus = paymentState.paymentStatus;
      invoice.remainingAmount = paymentState.remainingAmount;
    } else if (nextStatus === "overdue") {
      invoice.status = "overdue";
      invoice.paymentStatus = "unpaid";
      invoice.remainingAmount = Math.max(invoice.totalAmount - invoice.paidAmount, 0);
    } else {
      invoice.status = "sent";
      invoice.paymentStatus = "unpaid";
      invoice.remainingAmount = Math.max(invoice.totalAmount - invoice.paidAmount, 0);
    }

    await invoice.save();

    res.json(invoice);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// INVOICE STATS
export const getInvoiceStats = async (req, res) => {
  try {
    await updateOverdueInvoices();

    const invoices = await Invoice.find({
      createdBy: req.user.userId,
    });

    const totalInvoices = invoices.length;

    const totalRevenue = invoices
      .filter((i) => i.status === "paid")
      .reduce((sum, i) => sum + (i.totalAmount || 0), 0);

    const outstandingAmount = invoices
      .filter((i) => !["paid", "cancelled"].includes(i.status))
      .reduce((sum, i) => sum + (i.remainingAmount || i.totalAmount || 0), 0);

    const overdueAmount = invoices
      .filter((i) => i.status === "overdue")
      .reduce((sum, i) => sum + (i.remainingAmount || i.totalAmount || 0), 0);

    const draftInvoices = invoices.filter(
      (i) => i.status === "draft"
    ).length;

    const sentInvoices = invoices.filter(
      (i) => i.status === "sent"
    ).length;

    const partiallyPaidInvoices = invoices.filter(
      (i) => i.status === "partially_paid"
    ).length;

    const paidInvoices = invoices.filter(
      (i) => i.status === "paid"
    ).length;

    const overdueInvoices = invoices.filter(
      (i) => i.status === "overdue"
    ).length;

    const cancelledInvoices = invoices.filter(
      (i) => i.status === "cancelled"
    ).length;

    res.json({
      totalInvoices,
      totalRevenue,
      outstandingAmount,
      overdueAmount,
      draftInvoices,
      sentInvoices,
      partiallyPaidInvoices,
      paidInvoices,
      overdueInvoices,
      cancelledInvoices,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

//update invoice 
export const updateInvoice = async (
  req,
  res
) => {
  try {
    const invoice =
      await Invoice.findOne({
        _id: req.params.id,
        createdBy: req.user.userId,
      });

    if (!invoice) {
      return res.status(404).json({
        message: "Facture introuvable",
      });
    }

    Object.assign(invoice, req.body);

    await invoice.save();

    await invoice.populate("client");
    await invoice.populate("quote");

    res.json(invoice);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// DELETE INVOICE
const isSmtpConfigured = () => Boolean(
  process.env.SMTP_HOST &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS &&
  process.env.SMTP_FROM
);

const buildInvoiceEmailHtml = (invoice, type = "invoice") => {
  const subject = type === "reminder"
    ? `Rappel de facture ${invoice.invoiceNumber}`
    : `Votre facture ${invoice.invoiceNumber}`;

  return `
    <html>
      <body style="font-family: Arial, sans-serif; color: #111827;">
        <h2>${subject}</h2>
        <p>Bonjour,</p>
        <p>${type === "reminder" ? "Nous vous rappelons qu’une facture est encore en attente de paiement." : "Veuillez trouver ci-joint votre facture détaillée."}</p>
        <p><strong>Numéro :</strong> ${invoice.invoiceNumber}</p>
        <p><strong>Montant total :</strong> ${invoice.totalAmount || 0} ${invoice.currency || "DZD"}</p>
        <p><strong>Échéance :</strong> ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString("fr-FR") : "À définir"}</p>
        <p>Merci pour votre confiance.</p>
      </body>
    </html>
  `;
};

const sendInvoiceEmail = async ({ invoice, to, type = "invoice" }) => {
  if (!isSmtpConfigured()) {
    throw new Error("Configuration SMTP manquante. Ajoutez SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS et SMTP_FROM à votre fichier .env.");
  }

  const transporterConfig = {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  };

  const transporter = nodemailer.createTransport(transporterConfig);

  const mailOptions = {
    from: process.env.SMTP_FROM || "billing@example.com",
    to,
    subject: type === "reminder"
      ? `Rappel de facture ${invoice.invoiceNumber}`
      : `Votre facture ${invoice.invoiceNumber}`,
    html: buildInvoiceEmailHtml(invoice, type),
  };

  return transporter.sendMail(mailOptions);
};

export const sendInvoiceReminder = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    }).populate("client");

    if (!invoice) {
      return res.status(404).json({ message: "Facture introuvable" });
    }

    const recipient = invoice.client?.email;
    if (!recipient) {
      return res.status(400).json({ message: "Aucune adresse email client disponible" });
    }

    invoice.reminderCount = (invoice.reminderCount || 0) + 1;
    invoice.lastReminderAt = new Date();
    await invoice.save();

    try {
      await sendInvoiceEmail({ invoice, to: recipient, type: "reminder" });
      res.json({
        message: "Rappel envoyé avec succès",
        reminderCount: invoice.reminderCount,
        lastReminderAt: invoice.lastReminderAt,
      });
    } catch (mailError) {
      res.status(200).json({
        message: "Rappel enregistré, mais l’envoi par email a échoué",
        reminderCount: invoice.reminderCount,
        lastReminderAt: invoice.lastReminderAt,
        error: mailError.message,
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const previewInvoiceEmails = async (req, res) => {
  try {
    const invoiceIds = req.body.invoices || [];
    const invoices = await Invoice.find({
      _id: { $in: invoiceIds },
      createdBy: req.user.userId,
    }).populate("client");

    if (!invoices.length) {
      return res.status(400).json({ message: "Aucune facture sélectionnée" });
    }

    const preview = invoices.map((invoice) => {
      const recipient = invoice.client?.email;
      const subject = `Votre facture ${invoice.invoiceNumber}`;

      return {
        invoiceId: invoice._id,
        invoiceNumber: invoice.invoiceNumber,
        clientName: invoice.client?.companyName || "Client inconnu",
        recipient: recipient || null,
        subject,
        status: recipient ? "ready" : "missing-email",
        totalAmount: invoice.totalAmount || 0,
        currency: invoice.currency || "DZD",
      };
    });

    res.json({
      message: "Prévisualisation des emails prête",
      preview,
      smtpConfigured: isSmtpConfigured(),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendInvoiceEmails = async (req, res) => {
  try {
    const invoiceIds = req.body.invoices || [];
    const invoices = await Invoice.find({
      _id: { $in: invoiceIds },
      createdBy: req.user.userId,
    }).populate("client");

    if (!invoices.length) {
      return res.status(400).json({ message: "Aucune facture sélectionnée" });
    }

    const results = [];
    for (const invoice of invoices) {
      const recipient = invoice.client?.email;
      if (!recipient) {
        results.push({ invoiceId: invoice._id, status: "skipped", reason: "email client absent" });
        continue;
      }

      try {
        await sendInvoiceEmail({ invoice, to: recipient, type: "invoice" });
        results.push({ invoiceId: invoice._id, status: "sent" });
      } catch (error) {
        results.push({ invoiceId: invoice._id, status: "failed", reason: error.message });
      }
    }

    res.json({ message: "Traitement des emails terminé", results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadInvoicePdf = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    })
      .populate("client")
      .populate("items.product");

    if (!invoice) {
      return res.status(404).json({ message: "Facture introuvable" });
    }

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #1f2937; padding: 24px; }
            .title { font-size: 28px; font-weight: bold; margin-bottom: 8px; }
            .subtitle { color: #6b7280; margin-bottom: 20px; }
            .grid { display: flex; justify-content: space-between; margin-bottom: 24px; }
            .box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; width: 48%; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border-bottom: 1px solid #e5e7eb; padding: 10px; text-align: left; }
            th { background: #f3f4f6; }
            .total { font-weight: bold; font-size: 18px; margin-top: 12px; }
          </style>
        </head>
        <body>
          <div class="title">Facture ${invoice.invoiceNumber}</div>
          <div class="subtitle">Émise le ${new Date(invoice.issueDate).toLocaleDateString("fr-FR")}</div>
          <div class="grid">
            <div class="box">
              <strong>Client</strong><br />
              ${invoice.client?.companyName || "Client non défini"}
            </div>
            <div class="box">
              <strong>Échéance</strong><br />
              ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString("fr-FR") : "-"}
            </div>
          </div>
          <table>
            <thead>
              <tr><th>Description</th><th>Qté</th><th>Prix</th><th>Total</th></tr>
            </thead>
            <tbody>
              ${invoice.items?.map((item) => `
                <tr>
                  <td>${item.description || "-"}</td>
                  <td>${item.quantity || 0}</td>
                  <td>${item.price || 0} ${invoice.currency}</td>
                  <td>${(item.quantity || 0) * (item.price || 0)} ${invoice.currency}</td>
                </tr>
              `).join("") || ""}
            </tbody>
          </table>
          <div class="total">Total : ${invoice.totalAmount || 0} ${invoice.currency}</div>
        </body>
      </html>
    `;

    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${invoice.invoiceNumber}.pdf`);
    res.send(pdf);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!invoice) {
      return res.status(404).json({
        message: "Facture introuvable",
      });
    }

    // Interdire la suppression
    if (
      invoice.status === "paid" ||
      invoice.status === "overdue"
    ) {
      return res.status(400).json({
        message:
          "Impossible de supprimer une facture payée ou en retard.",
      });
    }

    await invoice.deleteOne();

    res.json({
      message: "Facture supprimée avec succès.",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// SEARCH INVOICES
export const searchInvoices = async (req, res) => {
  try {
    const { search = "" } = req.query;

    // Récupérer toutes les factures de l'utilisateur
    const invoices = await Invoice.find({
      createdBy: req.user.userId,
    }).populate("client");

    // Filtrer par numéro ou nom du client
    const filtered = invoices.filter((invoice) => {
      const keyword = search.toLowerCase();

      return (
        invoice.invoiceNumber
          ?.toLowerCase()
          .includes(keyword) ||

        invoice.client?.companyName
          ?.toLowerCase()
          .includes(keyword)
      );
    });

    res.json(filtered);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
//filter
 export const getInvoicesByStatus = async (
  req,
  res
) => {
  try {
    const invoices = await Invoice.find({
      createdBy: req.user.userId,
      status: req.params.status,
    }).populate("client");

    res.json(invoices);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
//detection automatique des retard
export const updateOverdueInvoices =
  async () => {
    const today = new Date();

    await Invoice.updateMany(
      {
        status: { $in: ["sent", "partially_paid"] },
        dueDate: {
          $lt: today,
        },
      },
      {
        $set: {
          status: "overdue",
          paymentStatus: "unpaid",
        },
      }
    );
};
