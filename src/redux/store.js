import { configureStore } from "@reduxjs/toolkit";
import { default as rideSliceReducer } from "./slices/rideSlice";
import{ default as authSliceReducer} from"./slices/authSlice";
import { default as deliverySliceReducer } from "./slices/deliveryslice";
 const store = configureStore({
  reducer: {
    ride: rideSliceReducer,
    auth:authSliceReducer,
    delivery: deliverySliceReducer,
  },
  devTools: true,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
export default store;