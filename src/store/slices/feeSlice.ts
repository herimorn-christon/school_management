import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface FeeStructure {
  id: string;
  name: string;
  gradeLevel: string;
  academicYear: string;
  components: Array<{
    name: string;
    amount: number;
    type: 'mandatory' | 'optional';
    dueDate: string;
  }>;
  totalAmount: number;
  discounts: Array<{
    name: string;
    type: 'percentage' | 'fixed';
    value: number;
    criteria: string;
  }>;
  status: 'active' | 'inactive';
}

interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  feeStructureId: string;
  amount: number;
  paidAmount: number;
  pendingAmount: number;
  paymentDate: string;
  dueDate: string;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'online';
  transactionId: string;
  receiptNumber: string;
  notes: string;
}

interface FeeState {
  feeStructures: FeeStructure[];
  payments: FeePayment[];
  currentFeeStructure: FeeStructure | null;
  currentPayment: FeePayment | null;
  feeStats: any;
  isLoading: boolean;
  error: string | null;
  filters: {
    gradeLevel: string;
    academicYear: string;
    status: string;
    paymentStatus: string;
  };
}

const initialState: FeeState = {
  feeStructures: [],
  payments: [],
  currentFeeStructure: null,
  currentPayment: null,
  feeStats: null,
  isLoading: false,
  error: null,
  filters: {
    gradeLevel: '',
    academicYear: '',
    status: '',
    paymentStatus: '',
  },
};

export const fetchFeeStructures = createAsyncThunk(
  'fees/fetchFeeStructures',
  async (params: { gradeLevel?: string; academicYear?: string } = {}) => {
    const response = await api.get('/fees/structures', { params });
    return response.data;
  }
);

export const createFeeStructure = createAsyncThunk(
  'fees/createFeeStructure',
  async (data: Partial<FeeStructure>) => {
    const response = await api.post('/fees/structures', data);
    return response.data;
  }
);

export const updateFeeStructure = createAsyncThunk(
  'fees/updateFeeStructure',
  async ({ id, data }: { id: string; data: Partial<FeeStructure> }) => {
    const response = await api.put(`/fees/structures/${id}`, data);
    return response.data;
  }
);

export const fetchPayments = createAsyncThunk(
  'fees/fetchPayments',
  async (params: { 
    studentId?: string; 
    status?: string; 
    startDate?: string; 
    endDate?: string 
  } = {}) => {
    const response = await api.get('/fees/payments', { params });
    return response.data;
  }
);

export const processPayment = createAsyncThunk(
  'fees/processPayment',
  async (data: {
    studentId: string;
    feeStructureId: string;
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    notes?: string;
  }) => {
    const response = await api.post('/fees/payments', data);
    return response.data;
  }
);

export const generateInvoice = createAsyncThunk(
  'fees/generateInvoice',
  async ({ studentId, feeStructureId }: { studentId: string; feeStructureId: string }) => {
    const response = await api.post('/fees/invoice', { studentId, feeStructureId });
    return response.data;
  }
);

export const generateReceipt = createAsyncThunk(
  'fees/generateReceipt',
  async (paymentId: string) => {
    const response = await api.post(`/fees/receipt/${paymentId}`);
    return response.data;
  }
);

export const getFeeStats = createAsyncThunk(
  'fees/getFeeStats',
  async (params: { gradeLevel?: string; academicYear?: string } = {}) => {
    const response = await api.get('/fees/stats', { params });
    return response.data;
  }
);

export const sendPaymentReminders = createAsyncThunk(
  'fees/sendPaymentReminders',
  async (data: { studentIds: string[]; message?: string }) => {
    const response = await api.post('/fees/reminders', data);
    return response.data;
  }
);

const feeSlice = createSlice({
  name: 'fees',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentFeeStructure: (state) => {
      state.currentFeeStructure = null;
    },
    clearCurrentPayment: (state) => {
      state.currentPayment = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeStructures.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeStructures.fulfilled, (state, action) => {
        state.isLoading = false;
        state.feeStructures = action.payload.feeStructures;
      })
      .addCase(fetchFeeStructures.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch fee structures';
      })
      .addCase(createFeeStructure.fulfilled, (state, action) => {
        state.feeStructures.unshift(action.payload);
      })
      .addCase(updateFeeStructure.fulfilled, (state, action) => {
        const index = state.feeStructures.findIndex(f => f.id === action.payload.id);
        if (index !== -1) {
          state.feeStructures[index] = action.payload;
        }
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.payments = action.payload.payments;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.payments.unshift(action.payload);
      })
      .addCase(getFeeStats.fulfilled, (state, action) => {
        state.feeStats = action.payload;
      });
  },
});

export const { setFilters, clearCurrentFeeStructure, clearCurrentPayment, clearError } = feeSlice.actions;
export default feeSlice.reducer;