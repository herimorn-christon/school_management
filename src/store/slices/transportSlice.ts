import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Vehicle {
  id: string;
  vehicleNumber: string;
  vehicleType: 'bus' | 'van' | 'car';
  capacity: number;
  driverId: string;
  driverName: string;
  routeId: string;
  routeName: string;
  status: 'active' | 'maintenance' | 'inactive';
  insuranceExpiry: string;
  fitnessExpiry: string;
  pollutionExpiry: string;
  gpsDeviceId: string;
  fuelType: string;
  model: string;
  year: number;
}

interface Route {
  id: string;
  routeName: string;
  routeCode: string;
  startLocation: string;
  endLocation: string;
  distance: number;
  estimatedTime: number;
  stops: Array<{
    stopName: string;
    location: { lat: number; lng: number };
    arrivalTime: string;
    pickupCount: number;
  }>;
  fee: number;
  status: 'active' | 'inactive';
}

interface TransportAssignment {
  id: string;
  studentId: string;
  studentName: string;
  routeId: string;
  routeName: string;
  vehicleId: string;
  vehicleNumber: string;
  stopName: string;
  pickupTime: string;
  dropTime: string;
  status: 'active' | 'inactive';
  startDate: string;
  endDate?: string;
}

interface TransportState {
  vehicles: Vehicle[];
  routes: Route[];
  assignments: TransportAssignment[];
  currentVehicle: Vehicle | null;
  currentRoute: Route | null;
  transportStats: any;
  isLoading: boolean;
  error: string | null;
  filters: {
    routeId: string;
    vehicleType: string;
    status: string;
  };
}

const initialState: TransportState = {
  vehicles: [],
  routes: [],
  assignments: [],
  currentVehicle: null,
  currentRoute: null,
  transportStats: null,
  isLoading: false,
  error: null,
  filters: {
    routeId: '',
    vehicleType: '',
    status: 'active',
  },
};

export const fetchVehicles = createAsyncThunk(
  'transport/fetchVehicles',
  async (params: { status?: string; vehicleType?: string } = {}) => {
    const response = await api.get('/transport/vehicles', { params });
    return response.data;
  }
);

export const createVehicle = createAsyncThunk(
  'transport/createVehicle',
  async (vehicleData: Partial<Vehicle>) => {
    const response = await api.post('/transport/vehicles', vehicleData);
    return response.data;
  }
);

export const updateVehicle = createAsyncThunk(
  'transport/updateVehicle',
  async ({ id, data }: { id: string; data: Partial<Vehicle> }) => {
    const response = await api.put(`/transport/vehicles/${id}`, data);
    return response.data;
  }
);

export const fetchRoutes = createAsyncThunk(
  'transport/fetchRoutes',
  async (params: { status?: string } = {}) => {
    const response = await api.get('/transport/routes', { params });
    return response.data;
  }
);

export const createRoute = createAsyncThunk(
  'transport/createRoute',
  async (routeData: Partial<Route>) => {
    const response = await api.post('/transport/routes', routeData);
    return response.data;
  }
);

export const updateRoute = createAsyncThunk(
  'transport/updateRoute',
  async ({ id, data }: { id: string; data: Partial<Route> }) => {
    const response = await api.put(`/transport/routes/${id}`, data);
    return response.data;
  }
);

export const fetchAssignments = createAsyncThunk(
  'transport/fetchAssignments',
  async (params: { routeId?: string; studentId?: string; status?: string } = {}) => {
    const response = await api.get('/transport/assignments', { params });
    return response.data;
  }
);

export const assignStudent = createAsyncThunk(
  'transport/assignStudent',
  async (data: {
    studentId: string;
    routeId: string;
    stopName: string;
    startDate: string;
  }) => {
    const response = await api.post('/transport/assignments', data);
    return response.data;
  }
);

export const unassignStudent = createAsyncThunk(
  'transport/unassignStudent',
  async (assignmentId: string) => {
    const response = await api.delete(`/transport/assignments/${assignmentId}`);
    return assignmentId;
  }
);

export const trackVehicle = createAsyncThunk(
  'transport/trackVehicle',
  async (vehicleId: string) => {
    const response = await api.get(`/transport/track/${vehicleId}`);
    return response.data;
  }
);

export const recordPickupDrop = createAsyncThunk(
  'transport/recordPickupDrop',
  async (data: {
    assignmentId: string;
    type: 'pickup' | 'drop';
    timestamp: string;
    location: { lat: number; lng: number };
    notes?: string;
  }) => {
    const response = await api.post('/transport/pickup-drop', data);
    return response.data;
  }
);

export const getTransportStats = createAsyncThunk(
  'transport/getTransportStats',
  async () => {
    const response = await api.get('/transport/stats');
    return response.data;
  }
);

const transportSlice = createSlice({
  name: 'transport',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentVehicle: (state) => {
      state.currentVehicle = null;
    },
    clearCurrentRoute: (state) => {
      state.currentRoute = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.vehicles = action.payload.vehicles;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch vehicles';
      })
      .addCase(createVehicle.fulfilled, (state, action) => {
        state.vehicles.unshift(action.payload);
      })
      .addCase(updateVehicle.fulfilled, (state, action) => {
        const index = state.vehicles.findIndex(v => v.id === action.payload.id);
        if (index !== -1) {
          state.vehicles[index] = action.payload;
        }
      })
      .addCase(fetchRoutes.fulfilled, (state, action) => {
        state.routes = action.payload.routes;
      })
      .addCase(createRoute.fulfilled, (state, action) => {
        state.routes.unshift(action.payload);
      })
      .addCase(updateRoute.fulfilled, (state, action) => {
        const index = state.routes.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.routes[index] = action.payload;
        }
      })
      .addCase(fetchAssignments.fulfilled, (state, action) => {
        state.assignments = action.payload.assignments;
      })
      .addCase(assignStudent.fulfilled, (state, action) => {
        state.assignments.unshift(action.payload);
      })
      .addCase(unassignStudent.fulfilled, (state, action) => {
        state.assignments = state.assignments.filter(a => a.id !== action.payload);
      })
      .addCase(getTransportStats.fulfilled, (state, action) => {
        state.transportStats = action.payload;
      });
  },
});

export const { setFilters, clearCurrentVehicle, clearCurrentRoute, clearError } = transportSlice.actions;
export default transportSlice.reducer;