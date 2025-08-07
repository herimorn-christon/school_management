import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  twoFactorEnabled?: boolean;
  profile?: any;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  requiresTwoFactor: boolean;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  error: null,
  requiresTwoFactor: false,
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { username: string; password: string; twoFactorToken?: string }) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  }
);

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
);

export const setup2FA = createAsyncThunk(
  'auth/setup2FA',
  async () => {
    const response = await api.post('/auth/setup-2fa');
    return response.data;
  }
);

export const verify2FA = createAsyncThunk(
  'auth/verify2FA',
  async (token: string) => {
    const response = await api.post('/auth/verify-2fa', { token });
    return response.data;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.requiresTwoFactor = false;
      localStorage.removeItem('token');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.requiresTwoFactor) {
          state.requiresTwoFactor = true;
        } else {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.requiresTwoFactor = false;
          localStorage.setItem('token', action.payload.token);
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Login failed';
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(setup2FA.fulfilled, (state, action) => {
        // Handle 2FA setup success
      })
      .addCase(verify2FA.fulfilled, (state) => {
        if (state.user) {
          state.user.twoFactorEnabled = true;
        }
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;