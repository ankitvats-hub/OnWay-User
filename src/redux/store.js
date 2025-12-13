import { configureStore } from "@reduxjs/toolkit";
import { default as rideSliceReducer } from "./slices/rideSlice";
import{ default as authSliceReducer} from"./slices/authSlice";
 const store = configureStore({
  reducer: {
    ride: rideSliceReducer,
    auth:authSliceReducer,
  },
  devTools: true,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
export default store;
