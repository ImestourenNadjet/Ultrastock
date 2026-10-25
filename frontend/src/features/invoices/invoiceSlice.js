import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// GET ALL INVOICES
export const getInvoices = createAsyncThunk(
  "invoices/getInvoices",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/invoices");
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Erreur" );
    }
  }
);

// GET ONE INVOICE
export const getInvoiceById = createAsyncThunk(
  "invoices/getInvoiceById",
  async (id, thunkAPI) => {
    try {
      const response = await api.get(`/invoices/${id}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Erreur");
    }
  }
);

// GET STATS
export const getInvoiceStats = createAsyncThunk(
  "invoices/getInvoiceStats",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/invoices/stats");
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Erreur");
    }
  }
);

// CREATE FROM QUOTE
export const createInvoiceFromQuote = createAsyncThunk(
  "invoices/createInvoiceFromQuote",
  async (quoteId, thunkAPI) => {
    try {
      const response = await api.post(`/invoices/from-quote/${quoteId}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Erreur");
    }
  }
);

// UPDATE INVOICE STATUS
export const updateInvoiceStatus = createAsyncThunk(
  "invoices/updateInvoiceStatus",
  async ({ id, status }, thunkAPI) => {
    try {
      const response = await api.patch(`/invoices/${id}/status`, { status });
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Erreur");
    }
  }
);

const initialState = {
  invoices: [],
  invoiceDetails: null,
  stats: null,
  loading: false,
  statsLoading: false,
  error: null,
};

const invoiceSlice = createSlice({
  name: "invoices",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getInvoices.pending, (state) => {
        state.loading = true;
      })
      .addCase(getInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices = action.payload;
      })
      .addCase(getInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getInvoiceStats.pending, (state) => {
        state.statsLoading = true;
      })
      .addCase(getInvoiceStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.stats = action.payload;
      })
      .addCase(getInvoiceStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.error = action.payload;
      })
      .addCase(getInvoiceById.fulfilled, (state, action) => {
        state.invoiceDetails = action.payload;
      })
      .addCase(createInvoiceFromQuote.fulfilled, (state, action) => {
        state.invoices.unshift(action.payload);
      })
      .addCase(updateInvoiceStatus.fulfilled, (state, action) => {
        state.invoiceDetails = action.payload;
        state.invoices = state.invoices.map((invoice) =>
          invoice._id === action.payload._id ? action.payload : invoice
        );
      });
  },
});

export default invoiceSlice.reducer;