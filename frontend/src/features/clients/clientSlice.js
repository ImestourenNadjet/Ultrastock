import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// ➕ CREATE
export const createClient = createAsyncThunk(
  "clients/createClient",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/clients", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// GET
export const getClients = createAsyncThunk(
  "clients/getClients",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/clients");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// DELETE
export const deleteClient = createAsyncThunk(
  "clients/deleteClient",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/clients/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// UPDATE
export const updateClient = createAsyncThunk(
  "clients/updateClient",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/clients/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

// STATS
export const getClientStats = createAsyncThunk(
  "clients/getClientStats", 
    async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/clients/stats");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
    }
);

const clientSlice = createSlice({
  name: "clients",
  initialState: {
    clients: [],
    loading: false,
    error: null,
    stats: {
        totalClients: 0,
    }
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      // GET
      .addCase(getClients.pending, (state) => {
        state.loading = true;
      })
      .addCase(getClients.fulfilled, (state, action) => {
        state.loading = false;
        state.clients = action.payload;
      })
      .addCase(getClients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // CREATE
      .addCase(createClient.fulfilled, (state, action) => {
        state.clients.unshift(action.payload);
      })

      // DELETE
      .addCase(deleteClient.fulfilled, (state, action) => {
        state.clients = state.clients.filter(
          (client) => client._id !== action.payload
        );
      })

      // UPDATE
      .addCase(updateClient.fulfilled, (state, action) => {
        const index = state.clients.findIndex(
          (client) => client._id === action.payload._id
        );

        if (index !== -1) {
          state.clients[index] = action.payload;
        }
      })
        // STATS
        .addCase(getClientStats.fulfilled, (state, action) => {
            state.stats.totalClients = action.payload.totalClients;

        });
  },
});

export default clientSlice.reducer;






