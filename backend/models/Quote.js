import mongoose from "mongoose";

const quoteSchema = new mongoose.Schema(
  {
    quoteNumber: {
      type: String,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    items: [
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },

    description: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

    taxRate: {
      type: Number,
      default: 19,
    },
  },
],
    totalAmount: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["draft", "sent", "viewed", "accepted", "rejected", "expired"],
      default: "draft",
    },

issueDate: {
  type: Date,
  default: Date.now,
},

expiryDate: {
  type: Date,
},

notes: {
  type: String,
},

paymentTerms: {
  type: String,
},

currency: {
  type: String,
  default: "DZD",
},

subtotal: {
  type: Number,
  default: 0,
},

taxAmount: {
  type: Number,
  default: 0,
},

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Quote", quoteSchema);



