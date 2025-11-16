
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axios";


export const getFareEstimate = createAsyncThunk(
  "ride/getFareEstimate",
  async ({ pickup, drop }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/ride/calculate", { pickup, drop });
    
      return res.data; 
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const rideSlice = createSlice({
  name: "ride",
  initialState: {
    pickup: "",
    drop: "",
    fare: null,
    status: "idle",
    error: null,
  },
  reducers: {
   
    setPickup: (state, action) => {
      state.pickup = action.payload;
    },
    setDrop: (state, action) => {
      state.drop = action.payload;
    },
    
    setRideLocations: (state, action) => {
      state.pickup = action.payload.pickup;
      state.drop = action.payload.drop;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getFareEstimate.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getFareEstimate.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.fare = action.payload;
      })
      .addCase(getFareEstimate.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { setPickup, setDrop, setRideLocations } = rideSlice.actions;
export default rideSlice.reducer;
