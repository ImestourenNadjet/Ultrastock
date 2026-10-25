import Quote from "../models/Quote.js";
import puppeteer from "puppeteer";
import crypto from "crypto";
import { computeTotals } from "../utils/quoteUtils.js";

const validateQuoteInput = (client, items) => {
  if (!client) {
    throw new Error("Un client est requis pour créer un devis.");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Au moins un produit ou service est requis.");
  }

  for (const [index, item] of items.entries()) {
    if (!item.description?.trim()) {
      throw new Error(`La description de l'article ${index + 1} est obligatoire.`);
    }

    if (!Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0) {
      throw new Error(`La quantité de l'article ${index + 1} doit être supérieure à 0.`);
    }

    if (!Number.isFinite(Number(item.price)) || Number(item.price) < 0) {
      throw new Error(`Le prix de l'article ${index + 1} est invalide.`);
    }

    if (item.taxRate !== undefined && (Number(item.taxRate) < 0 || Number(item.taxRate) > 100)) {
      throw new Error(`Le taux de TVA de l'article ${index + 1} est invalide.`);
    }
  }
};

//
// CREATE QUOTE
//
export const createQuote = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      client,
      items,
      expiryDate,
      notes,
      paymentTerms,
      currency,
    } = req.body;

    const itemsSafe = Array.isArray(items) ? items : [];
    validateQuoteInput(client, itemsSafe);

    const { subtotal, totalTax, total } = computeTotals(itemsSafe);

    const quoteNumber = `Q-${Date.now()}-${crypto.randomInt(100, 999)}`;

    const quote = await Quote.create({
      quoteNumber,
      client,
      items: itemsSafe,

      subtotal,
      taxAmount: totalTax,
      totalAmount: total,

      expiryDate,
      notes,
      paymentTerms,
      currency,
      createdBy: userId,
    });

    res.status(201).json(quote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
//
// GET ALL QUOTES
//
export const getAllQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({
      createdBy: req.user.userId,
    })
      .populate("client")
      .populate("items.product")
      .sort("-createdAt");

    res.status(200).json(quotes);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// GET ONE QUOTE
export const getQuoteById = async (req, res) => {
  try {
    const quote = await Quote.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    }).populate("client")
    .populate("items.product");

    if (!quote) {
      return res.status(404).json({
        message: "Quote not found",
      });
    }

    res.status(200).json(quote);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
//delete quote
export const deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!quote) {
      return res.status(404).json({
        message: "Quote not found",
      });
    }

    res.status(200).json({
      message: "Quote deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
//update quote
export const updateQuote = async (req, res) => {
  try {
    const {
      client,
      items,
      status,
      expiryDate,
      notes,
      paymentTerms,
      currency,
    } = req.body;

    const itemsSafe = Array.isArray(items) ? items : [];
    validateQuoteInput(client, itemsSafe);

    const { subtotal, totalTax, total } = computeTotals(itemsSafe);

    const quote = await Quote.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user.userId,
      },
      {
        client,
        items: itemsSafe,
        status,

        subtotal,
        taxAmount: totalTax,
        totalAmount: total,

        expiryDate,
        notes,
        paymentTerms,
        currency,
      },
      { new: true }
    );

    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    res.status(200).json(quote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET QUOTE STATS
export const getQuoteStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const quotes = await Quote.find({ createdBy: userId });

    const totalQuotes = quotes.length;

    const totalRevenue = quotes.reduce(
      (sum, q) => sum + q.totalAmount,
      0
    );

    const acceptedQuotes = quotes.filter(q => q.status === "accepted").length;
    const draftQuotes = quotes.filter(q => q.status === "draft").length;
    const rejectedQuotes = quotes.filter(q => q.status === "rejected").length;
    const sentQuotes = quotes.filter(q => q.status === "sent").length;
    const viewedQuotes = quotes.filter(q => q.status === "viewed").length;
    const expiredQuotes = quotes.filter(q => q.status === "expired").length;

    res.json({
      totalQuotes,
      totalRevenue,
      acceptedQuotes,
      draftQuotes,
      rejectedQuotes,
      sentQuotes,
      viewedQuotes,
      expiredQuotes,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//
//updatequotestate
export const updateQuoteStatus = async (req, res) => {
  try {
    const allowedStatuses = ["draft", "sent", "viewed", "accepted", "rejected", "expired"];
    const nextStatus = req.body.status;

    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({
        message: "Statut de devis invalide.",
      });
    }

    const quote = await Quote.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!quote) {
      return res.status(404).json({
        message: "Devis introuvable",
      });
    }

    const transitions = {
      draft: ["sent", "expired"],
      sent: ["viewed", "accepted", "rejected", "expired"],
      viewed: ["accepted", "rejected", "expired"],
      accepted: [],
      rejected: [],
      expired: [],
    };

    if (!transitions[quote.status]?.includes(nextStatus)) {
      return res.status(400).json({
        message: "Transition de statut invalide pour ce devis.",
      });
    }

    quote.status = nextStatus;
    await quote.save();

    res.json(quote);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GENERATE PDF en utilisant Puppeteer
export const downloadQuotePdf = async (req, res) => {
  try {
    const quote = await Quote.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    }).populate("client");

    if (!quote) {
      return res.status(404).json({
        message: "Quote not found",
      });
    }

    const html = `
<html>
<head>
<style>
body{
  font-family: Arial, sans-serif;
  padding:40px;
  color:#333;
}

.header{
  text-align:center;
  margin-bottom:30px;
}

.header h1{
  margin:0;
  color:#1976d2;
}

.info{
  margin-bottom:25px;
}

.info p{
  margin:5px 0;
}

table{
  width:100%;
  border-collapse:collapse;
  margin-top:20px;
}

th{
  background:#1976d2;
  color:white;
}

th,td{
  border:1px solid #ddd;
  padding:10px;
  text-align:left;
}

.total{
  text-align:right;
  margin-top:20px;
  font-size:22px;
  font-weight:bold;
}

.footer{
  margin-top:50px;
  text-align:center;
  color:#666;
}
</style>
</head>

<body>

<div class="header">
  <h1>MY COMPANY</h1>

  <h2>
    Devis N° ${quote.quoteNumber}
  </h2>

  <p>
    Date :
    ${new Date(
      quote.createdAt
    ).toLocaleDateString()}
  </p>
</div>

<div class="info">
  <h3>Client</h3>

  <p>
    ${quote.client.companyName}
  </p>

  <p>
    ${quote.client.email || ""}
  </p>

  <p>
    ${quote.client.phone || ""}
  </p>

  <p>
    Status :
    <strong>${quote.status}</strong>
  </p>
</div>

<table>
  <thead>
    <tr>
      <th>Description</th>
      <th>Qty</th>
      <th>Price</th>
      <th>Total</th>
    </tr>
  </thead>

  <tbody>

    ${quote.items
      .map(
        (item) => `
        <tr>
          <td>${item.description}</td>
          <td>${item.quantity}</td>
          <td>${item.price} DA</td>
          <td>
            ${item.quantity * item.price} DA
          </td>
        </tr>
      `
      )
      .join("")}

  </tbody>
</table>

<div class="total">
  Total : ${quote.totalAmount} DA
</div>

<div class="footer">
  <hr />
  <p>
    Merci pour votre confiance
  </p>

  <p>
    Généré par MERN Quote App
  </p>
</div>

</body>
</html>
`;

    const browser = await puppeteer.launch({
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

    const page = await browser.newPage();

    await page.setContent(html);

    const pdf = await page.pdf({
      format: "A4",
    });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition":
        `attachment; filename=quote-${quote._id}.pdf`,
    });

    res.send(pdf);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};




// DUPLICATE QUOTE
export const duplicateQuote = async (req, res) => {
  try {
    // Recherche du devis original
    const originalQuote = await Quote.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!originalQuote) {
      return res.status(404).json({
        message: "Devis introuvable",
      });
    }

    // Création du nouveau devis
    const duplicatedQuote = new Quote({
      quoteNumber: `Q-${Date.now()}`,
      client: originalQuote.client,

      items: originalQuote.items,

      subtotal: originalQuote.subtotal,
      taxAmount: originalQuote.taxAmount,
      totalAmount: originalQuote.totalAmount,

      currency: originalQuote.currency,

      notes: originalQuote.notes,
      paymentTerms: originalQuote.paymentTerms,

      issueDate: new Date(),

      expiryDate: originalQuote.expiryDate,

      status: "draft",

      createdBy: req.user.userId,
    });

    await duplicatedQuote.save();

    const populatedQuote = await Quote.findById(
      duplicatedQuote._id
    )
      .populate("client")
      .populate("items.product");

    res.status(201).json(populatedQuote);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


