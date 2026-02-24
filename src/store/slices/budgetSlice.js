import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// Async thunks
export const fetchBudgets = createAsyncThunk(
  "budgets/fetchBudgets",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await api.get("/budgets", {
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch budgets");
    }
  }
);

export const addBudget = createAsyncThunk(
  "budgets/addBudget",
  async (budgetData, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await api.post("/budgets", budgetData, {
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to add budget");
    }
  }
);

export const updateBudget = createAsyncThunk(
  "budgets/updateBudget",
  async ({ id, data }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await api.patch(`/budgets/${id}`, data, {
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update budget");
    }
  }
);

export const deleteBudget = createAsyncThunk(
  "budgets/deleteBudget",
  async (id, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      await api.delete(`/budgets/${id}`, {
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
        },
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete budget");
    }
  }
);

const budgetSlice = createSlice({
  name: "budgets",
  initialState: {
    items: {},
    loading: false,
    error: null,
  },
  reducers: {
    clearBudgets: (state) => {
      state.items = {};
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch budgets
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add budget
      .addCase(addBudget.fulfilled, (state, action) => {
        const key = `${action.payload.year}-${action.payload.month}`;
        state.items[key] = action.payload;
      })
      .addCase(addBudget.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update budget
      .addCase(updateBudget.fulfilled, (state, action) => {
        const key = `${action.payload.year}-${action.payload.month}`;
        state.items[key] = action.payload;
      })
      .addCase(updateBudget.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete budget
      .addCase(deleteBudget.fulfilled, (state, action) => {
        // Find and remove the budget by ID
        Object.keys(state.items).forEach((key) => {
          if (state.items[key]._id === action.payload) {
            delete state.items[key];
          }
        });
      })
      .addCase(deleteBudget.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearBudgets } = budgetSlice.actions;
export default budgetSlice.reducer;

export const selectBudgets = (state) => state.budgets?.items || {};
export const selectBudgetsLoading = (state) => state.budgets?.loading || false;
export const selectBudgetsError = (state) => state.budgets?.error || null;
