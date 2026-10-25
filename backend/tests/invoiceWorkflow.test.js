import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveInvoicePaymentState,
  buildInvoiceFromQuote,
} from '../utils/invoiceWorkflow.js';

test('resolveInvoicePaymentState marks partial payment as partially_paid', () => {
  const result = resolveInvoicePaymentState({
    totalAmount: 1000,
    paidAmount: 300,
    currentStatus: 'sent',
  });

  assert.equal(result.status, 'partially_paid');
  assert.equal(result.paymentStatus, 'partial');
  assert.equal(result.remainingAmount, 700);
});

test('resolveInvoicePaymentState marks full payment as paid', () => {
  const result = resolveInvoicePaymentState({
    totalAmount: 1000,
    paidAmount: 1000,
    currentStatus: 'sent',
  });

  assert.equal(result.status, 'paid');
  assert.equal(result.paymentStatus, 'paid');
  assert.equal(result.remainingAmount, 0);
});

test('buildInvoiceFromQuote emits a sent invoice ready for collection', () => {
  const result = buildInvoiceFromQuote({
    _id: 'quote-1',
    client: 'client-1',
    items: [{ description: 'Design', quantity: 1, price: 250, taxRate: 20 }],
    subtotal: 250,
    taxAmount: 50,
    totalAmount: 300,
    currency: 'DZD',
    paymentTerms: '30 jours',
    notes: 'Merci',
    expiryDate: '2025-01-15T00:00:00.000Z',
    createdBy: 'user-1',
  }, 'INV-123');

  assert.equal(result.status, 'sent');
  assert.equal(result.paymentStatus, 'unpaid');
  assert.equal(result.remainingAmount, 300);
  assert.equal(result.invoiceNumber, 'INV-123');
});
