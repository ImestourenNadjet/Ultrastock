import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import clientReducer from "../features/clients/clientSlice";
import quoteReducer from "../features/quotes/quoteSlice";
import productReducer from "../features/products/productSlice";
import invoiceReducer from "../features/invoices/invoiceSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    clients: clientReducer,
    quotes: quoteReducer,
    products: productReducer,
     invoices: invoiceReducer,
  }
});

