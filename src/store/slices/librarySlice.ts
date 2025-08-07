import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publishedYear: number;
  category: string;
  subject: string;
  language: string;
  totalCopies: number;
  availableCopies: number;
  location: string;
  description: string;
  coverImage: string;
  status: 'available' | 'maintenance' | 'lost' | 'damaged';
}

interface BookIssue {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'issued' | 'returned' | 'overdue' | 'lost';
  fineAmount: number;
  notes: string;
}

interface LibraryState {
  books: Book[];
  bookIssues: BookIssue[];
  currentBook: Book | null;
  currentIssue: BookIssue | null;
  libraryStats: any;
  isLoading: boolean;
  error: string | null;
  filters: {
    category: string;
    subject: string;
    status: string;
    search: string;
  };
}

const initialState: LibraryState = {
  books: [],
  bookIssues: [],
  currentBook: null,
  currentIssue: null,
  libraryStats: null,
  isLoading: false,
  error: null,
  filters: {
    category: '',
    subject: '',
    status: 'available',
    search: '',
  },
};

export const fetchBooks = createAsyncThunk(
  'library/fetchBooks',
  async (params: { 
    category?: string; 
    subject?: string; 
    status?: string; 
    search?: string;
    page?: number;
    limit?: number;
  } = {}) => {
    const response = await api.get('/library/books', { params });
    return response.data;
  }
);

export const createBook = createAsyncThunk(
  'library/createBook',
  async (bookData: Partial<Book>) => {
    const response = await api.post('/library/books', bookData);
    return response.data;
  }
);

export const updateBook = createAsyncThunk(
  'library/updateBook',
  async ({ id, data }: { id: string; data: Partial<Book> }) => {
    const response = await api.put(`/library/books/${id}`, data);
    return response.data;
  }
);

export const deleteBook = createAsyncThunk(
  'library/deleteBook',
  async (id: string) => {
    await api.delete(`/library/books/${id}`);
    return id;
  }
);

export const issueBook = createAsyncThunk(
  'library/issueBook',
  async (data: { bookId: string; studentId: string; dueDate: string; notes?: string }) => {
    const response = await api.post('/library/issue', data);
    return response.data;
  }
);

export const returnBook = createAsyncThunk(
  'library/returnBook',
  async ({ issueId, condition, notes }: { 
    issueId: string; 
    condition: string; 
    notes?: string 
  }) => {
    const response = await api.post(`/library/return/${issueId}`, { condition, notes });
    return response.data;
  }
);

export const fetchBookIssues = createAsyncThunk(
  'library/fetchBookIssues',
  async (params: { 
    studentId?: string; 
    bookId?: string; 
    status?: string;
    overdue?: boolean;
  } = {}) => {
    const response = await api.get('/library/issues', { params });
    return response.data;
  }
);

export const calculateFine = createAsyncThunk(
  'library/calculateFine',
  async (issueId: string) => {
    const response = await api.get(`/library/fine/${issueId}`);
    return response.data;
  }
);

export const payFine = createAsyncThunk(
  'library/payFine',
  async ({ issueId, amount, paymentMethod }: { 
    issueId: string; 
    amount: number; 
    paymentMethod: string 
  }) => {
    const response = await api.post(`/library/pay-fine/${issueId}`, { amount, paymentMethod });
    return response.data;
  }
);

export const searchBooks = createAsyncThunk(
  'library/searchBooks',
  async (query: string) => {
    const response = await api.get(`/library/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }
);

export const getLibraryStats = createAsyncThunk(
  'library/getLibraryStats',
  async () => {
    const response = await api.get('/library/stats');
    return response.data;
  }
);

export const generateLibraryReport = createAsyncThunk(
  'library/generateLibraryReport',
  async (params: { 
    type: 'inventory' | 'issues' | 'overdue' | 'fines';
    startDate?: string;
    endDate?: string;
    format: 'pdf' | 'excel';
  }) => {
    const response = await api.post('/library/report', params);
    return response.data;
  }
);

const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentBook: (state) => {
      state.currentBook = null;
    },
    clearCurrentIssue: (state) => {
      state.currentIssue = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.books = action.payload.books;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch books';
      })
      .addCase(createBook.fulfilled, (state, action) => {
        state.books.unshift(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        const index = state.books.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.books[index] = action.payload;
        }
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.books = state.books.filter(b => b.id !== action.payload);
      })
      .addCase(issueBook.fulfilled, (state, action) => {
        state.bookIssues.unshift(action.payload);
        // Update book availability
        const book = state.books.find(b => b.id === action.payload.bookId);
        if (book) {
          book.availableCopies -= 1;
        }
      })
      .addCase(returnBook.fulfilled, (state, action) => {
        const index = state.bookIssues.findIndex(i => i.id === action.payload.id);
        if (index !== -1) {
          state.bookIssues[index] = action.payload;
        }
        // Update book availability
        const book = state.books.find(b => b.id === action.payload.bookId);
        if (book) {
          book.availableCopies += 1;
        }
      })
      .addCase(fetchBookIssues.fulfilled, (state, action) => {
        state.bookIssues = action.payload.issues;
      })
      .addCase(getLibraryStats.fulfilled, (state, action) => {
        state.libraryStats = action.payload;
      });
  },
});

export const { setFilters, clearCurrentBook, clearCurrentIssue, clearError } = librarySlice.actions;
export default librarySlice.reducer;