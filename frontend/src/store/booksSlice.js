import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authFetch } from "../authService";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";
if (process.env.NODE_ENV !== "production" && !process.env.REACT_APP_API_URL) {
  console.warn("REACT_APP_API_URL is not defined; defaulting to http://127.0.0.1:8000");
}

export const fetchBooks = createAsyncThunk(
  "books/fetchBooks",
  async (page = 1, { rejectWithValue }) => {
    try {
      const url = `${API_BASE}/api/books/?page=${page}`;
      const response = await authFetch(url);
      if (!response.ok) {
        return rejectWithValue(`HTTP error: ${response.status}`);
      }
      const data = await response.json();
      const items = Array.isArray(data) ? data : data.results || [];
      const count = Array.isArray(data) ? items.length : data.count ?? items.length;
      const pageSize = 5;
      const totalPages =
        !Array.isArray(data) && data.total_pages
          ? data.total_pages
          : Math.max(1, Math.ceil(count / pageSize));
      const hasMore = !Array.isArray(data)
        ? Boolean(data.next) || page < totalPages
        : false;

      return {
        items,
        page,
        totalPages,
        count,
        hasMore,
      };
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch /api/books/");
    }
  }
);

const booksSlice = createSlice({
  name: "books",
  initialState: {
    items: [],
    page: 1,
    totalPages: 1,
    count: 0,
    hasMore: false,
    loading: false,
    error: null,
  },
  reducers: {
    resetBooks: (state) => {
      state.items = [];
      state.page = 1;
      state.totalPages = 1;
      state.count = 0;
      state.hasMore = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        const { items, page, totalPages, count, hasMore } = action.payload;
        if (page === 1) {
          state.items = items;
        } else {
          const existingIds = new Set(state.items.map((b) => b.id));
          const merged = [...state.items];
          for (const item of items) {
            if (!item.id || !existingIds.has(item.id)) {
              merged.push(item);
            }
          }
          state.items = merged;
        }
        state.page = page;
        state.totalPages = totalPages;
        state.count = count;
        state.hasMore = hasMore;
        state.error = null;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load books";
      });
  },
});

export const { resetBooks } = booksSlice.actions;
export default booksSlice.reducer;