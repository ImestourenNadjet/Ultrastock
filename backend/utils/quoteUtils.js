export const computeTotals = (items) => {
  let subtotal = 0;
  let totalTax = 0;

  items.forEach((item) => {
    const lineTotal = item.quantity * item.price;
    const tax = (lineTotal * (item.taxRate || 0)) / 100;

    subtotal += lineTotal;
    totalTax += tax;
  });

  return {
    subtotal,
    totalTax,
    total: subtotal + totalTax,
  };
};