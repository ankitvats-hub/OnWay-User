import { configureStore } from "@reduxjs/toolkit";
import { default as rideSliceReducer } from "./slices/rideSlice";
 const store = configureStore({
  reducer: {
    ride: rideSliceReducer,
  },
  devTools: true,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
export default store;
