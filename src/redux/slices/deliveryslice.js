import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axios";

/* ===========================
   CREATE DELIVERY THUNK
=========================== */

export const createDelivery = createAsyncThunk(
  "delivery/createDelivery",
  async (
    {
      pickup,
      drop,
      contactNumber,
      itemDescription,
      itemWeightKg,
      totalOrderValue,
      deliveryFee,
      paymentMode,
    },
    { rejectWithValue }
  ) => {
    const token = localStorage.getItem("authToken");
    if (!token || token.split(".").length !== 3) {
      return rejectWithValue("Please login again before creating delivery");
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload?.exp && payload.exp * 1000 <= Date.now()) {
        localStorage.removeItem("authToken");
        localStorage.setItem("isLoggedIn", "false");
        return rejectWithValue("Session expired. Please login again.");
      }
    } catch {
      localStorage.removeItem("authToken");
      localStorage.setItem("isLoggedIn", "false");
      return rejectWithValue("Invalid session. Please login again.");
    }

    try {
      const res = await axiosInstance.post("/delivery/create", {
        pickup,
        drop,
        contactNumber,
        itemDescription,
        itemWeightKg,
        totalOrderValue,
        deliveryFee,
        paymentMode,
      });

      return res.data; // { message, delivery }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.setItem("isLoggedIn", "false");
        return rejectWithValue("Session expired. Please login again.");
      }
      return rejectWithValue(
        err.response?.data?.message || err.message || "Delivery failed"
      );
    }
  }
);

/* ===========================
   DELIVERY SLICE
=========================== */

const deliverySlice = createSlice({
  name: "delivery",

  initialState: {
    delivery: null,          // created delivery object
    pilot: null,             // assigned pilot
    pilotLocation: null,     // live location
    deliveryOtp: null,       // OTP shown to user for completion
    isCompleted: false,      // delivery completed via OTP

    status: "idle",          // idle | loading | succeeded | failed
    error: null,
  },

  reducers: {
    setPilotAssigned: (state, action) => {
      state.pilot = action.payload;
    },

    setPilotLiveLocation: (state, action) => {
      state.pilotLocation = action.payload;
    },

    setDeliveryOtp: (state, action) => {
      state.deliveryOtp = action.payload || null;
    },

    markDeliveryCompleted: (state) => {
      state.isCompleted = true;
    },

    resetDeliveryState: (state) => {
      state.delivery = null;
      state.pilot = null;
      state.pilotLocation = null;
      state.deliveryOtp = null;
      state.isCompleted = false;
      state.status = "idle";
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(createDelivery.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createDelivery.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.delivery = action.payload.delivery;
        state.pilot = null;
        state.pilotLocation = null;
        state.deliveryOtp = null;
        state.isCompleted = false;
      })
      .addCase(createDelivery.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload || "Failed to create delivery";
      });
  },
});

/* ===========================
   EXPORTS
=========================== */

export const {
  setPilotAssigned,
  setPilotLiveLocation,
  setDeliveryOtp,
  markDeliveryCompleted,
  resetDeliveryState,
} = deliverySlice.actions;

export default deliverySlice.reducer;
