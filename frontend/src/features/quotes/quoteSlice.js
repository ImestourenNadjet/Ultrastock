import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// GET QUOTES
export const getQuotes = createAsyncThunk(
  "quotes/getQuotes",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/quotes");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// CREATE QUOTE
export const createQuote = createAsyncThunk(
  "quotes/createQuote",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/quotes", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// DELETE QUOTE
export const deleteQuote = createAsyncThunk(
  "quotes/deleteQuote",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/quotes/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// UPDATE QUOTE
export const updateQuote = createAsyncThunk(
  "quotes/updateQuote",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/quotes/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);
// QUOTE sTATS
export const getQuoteStats = createAsyncThunk(
  "quotes/getQuoteStats",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/quotes/stats");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);
//updatequotestate 
export const updateQuoteStatus = createAsyncThunk(
  "quotes/updateStatus",
  async ({ id, status }, thunkAPI) => {
    try {
      const res = await api.patch(
        `/quotes/${id}/status`,
        { status }
      );

      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message
      );
    }
  }
);

//detail de devis
export const getQuoteById = createAsyncThunk(
  "quotes/getQuoteById",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`/quotes/${id}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message
      );
    }
  }
);

// DUPLICATE QUOTE
export const duplicateQuote = createAsyncThunk(
  "quotes/duplicateQuote",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.post(
        `/quotes/${id}/duplicate`
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message
      );
    }
  }
);

const quoteSlice = createSlice({
  name: "quotes",

  initialState: {
    quotes: [],
    quoteDetails: null,
    loading: false,
    error: null,
    stats: {
  totalQuotes: 0,
  totalRevenue: 0,
  acceptedQuotes: 0,
  draftQuotes: 0,
}
  },
  
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(getQuotes.pending, (state) => {
        state.loading = true;
      })

      .addCase(getQuotes.fulfilled, (state, action) => {
        state.loading = false;
        state.quotes = action.payload;
      })

      .addCase(getQuotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(createQuote.fulfilled, (state, action) => {
        state.quotes.unshift(action.payload);
      })
      .addCase(deleteQuote.fulfilled, (state, action) => {
        state.quotes = state.quotes.filter(
       (quote) => quote._id !== action.payload
  );
})
.addCase(updateQuote.fulfilled, (state, action) => {
  const index = state.quotes.findIndex(
    (quote) => quote._id === action.payload._id
  );

  if (index !== -1) {
    state.quotes[index] = action.payload;
  }
})
.addCase(getQuoteStats.fulfilled, (state, action) => {
  state.stats = action.payload;
})
.addCase(updateQuoteStatus.fulfilled,
(state, action) => {
  const index = state.quotes.findIndex(
    q => q._id === action.payload._id
  );

  if(index !== -1){
    state.quotes[index] = action.payload;
  }
})
.addCase(
  getQuoteById.fulfilled,
  (state, action) => {
    state.quoteDetails = action.payload;
  }
)
.addCase(
  duplicateQuote.fulfilled,
  (state, action) => {
    state.quotes.unshift(action.payload);
  }
);
  },
});


export default quoteSlice.reducer;