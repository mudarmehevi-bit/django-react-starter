import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../authService";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";
if (!process.env.REACT_APP_API_URL) {
  console.warn("REACT_APP_API_URL is not defined; defaulting to http://127.0.0.1:8000");
}

export const fetchBooks = createAsyncThunk(
  "books/fetchBooks",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authFetch(`${API_BASE}/api/books/`);
      if (!response.ok) {
        return rejectWithValue(`HTTP error: ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : data.results || [];
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch /api/books/");
    }
  }
);

const booksSlice = createSlice({
  name: "books",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load books";
      });
  },
});

export default booksSlice.reducer;