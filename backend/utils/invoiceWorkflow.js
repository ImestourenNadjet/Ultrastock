export const resolveInvoicePaymentState = ({
  totalAmount = 0,
  paidAmount = 0,
  currentStatus = 'sent',
}) => {
  const safeTotal = Number(totalAmount) || 0;
  const safePaid = Number(paidAmount) || 0;
  const remainingAmount = Math.max(safeTotal - safePaid, 0);

  if (safePaid >= safeTotal) {
    return {
      status: 'paid',
      paymentStatus: 'paid',
      remainingAmount: 0,
      paidAmount: safeTotal,
    };
  }

  if (safePaid > 0) {
    return {
      status: currentStatus === 'overdue' ? 'partially_paid' : 'partially_paid',
      paymentStatus: 'partial',
      remainingAmount,
      paidAmount: safePaid,
    };
  }

  return {
    status: currentStatus === 'overdue' ? 'overdue' : 'sent',
    paymentStatus: 'unpaid',
    remainingAmount,
    paidAmount: safePaid,
  };
};

export const buildInvoiceFromQuote = (quote, invoiceNumber) => ({
  invoiceNumber,
  quote: quote._id,
  client: quote.client,
  items: quote.items,
  subtotal: quote.subtotal,
  taxAmount: quote.taxAmount,
  totalAmount: quote.totalAmount,
  currency: quote.currency,
  paymentTerms: quote.paymentTerms,
  notes: quote.notes,
  createdBy: quote.createdBy,
  dueDate: quote.expiryDate,
  paidAmount: 0,
  remainingAmount: Number(quote.totalAmount) || 0,
  paymentStatus: 'unpaid',
  reminderCount: 0,
  lastReminderAt: null,
  status: 'sent',
});
