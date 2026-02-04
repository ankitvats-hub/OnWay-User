import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import toast from 'react-hot-toast';
import axiosInstance from "../../api/axios";


let parsedData = {};
try {
  const storedData = localStorage.getItem('data');
  if (storedData && storedData !== "undefined") {
    parsedData = JSON.parse(storedData);
  } else {
    parsedData = {};
  }
} catch (error) {
  console.warn("Invalid JSON in localStorage for 'data'", error);
  parsedData = {};
}


const initialState = {
  isLoggedIn: localStorage.getItem('isLoggedIn') === 'true' || false,
  role: localStorage.getItem('role') || '',
  data: parsedData,
};

const toastMap = new Map();


export const createAccount = createAsyncThunk(
  '/auth/createAccount',
  async (data, { rejectWithValue }) => {
    console.log("incoming data to the thunk", data);
    try {
      const response = await axiosInstance.post('/users', data);

      console.log('Account created:', response?.data?.message || 'Account created successfully');

      return response;
    } catch (error) {
      console.log("Signup Error:", error);

     
      return rejectWithValue(
        error.response?.data || { message: "Something went wrong" }
      );
    }
  }
);


export const login = createAsyncThunk(
  '/auth/login',
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/auth/login', data);
      toast.promise(Promise.resolve(response), {
        success: (res) => res?.data?.message || "Logged in successfully",
        loading: 'Logging you in...',
        error: 'Ohh No!, Something went wrong. Please try again.',
      });
      const token = response?.data?.data?.token;
      console.log("token from login thunk", token);

      if (token) {
        localStorage.setItem("authToken", token);
      }

      console.log('Login response:', response?.data?.message || 'Logged in successfully');

      return response;
    } catch (error) {
      console.log("Login Error:", error);

      
      return rejectWithValue(
        error.response?.data || { message: "Something went wrong" }
      );
    }
  }
);

export const sendPhoneOTP = createAsyncThunk(
  '/auth/sendOTP',
  async (phone, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/auth/send-phone-otp', { contactNumber: phone });

      console.log('Send OTP response:', response?.data?.message || 'OTP sent successfully');

      return response;
    } catch (error) {
      console.log("Send OTP Error:", error);    
      return rejectWithValue(
        error.response?.data || { message: "Something went wrong" }
      );
    }
  }
);

export const verifyPhoneOTP = createAsyncThunk(
  '/auth/verify-phone-otp',
  async ({ phone, otp }, { rejectWithValue }) => {
    console.log("incoming data to the thunk", phone, otp);
    try {
      const response = await axiosInstance.post('/auth/verify-phone-otp', { contactNumber: phone, otp });
      console.log("response from verify otp thunk", response);
      const token = response?.data?.data?.token;
     
      const userData = response?.data?.data?.user;
      

      if (token) {
        localStorage.setItem("authToken", token);
      }
      console.log("Storing user data in localStorage:", userData);
      localStorage.setItem("data", userData ? JSON.stringify(userData) : JSON.stringify({}));


      console.log('Verify OTP response:', response?.data?.message || 'OTP verified successfully');

      return response;
    } catch (error) {
      console.log("Verify OTP Error:", error);    
      return rejectWithValue(
        error.response?.data || { message: "Something went wrong" }
      );
    }}
);

export const logout = createAsyncThunk('/auth/logout', async () => {
  console.log("incoming data to the thunk");
  try {
    const response = axiosInstance.post('/auth/logout');
    const apiResponse = await response;
    toast.promise(Promise.resolve(apiResponse), {   
      success: (res) => res?.data?.message || "Logged out successfully",
      loading: 'Logging you out...',
      error: 'Ohh No!, Something went wrong. Please try again.',
    });
    console.log('Logout response:', apiResponse?.data?.message || 'Logged out');
    return apiResponse;
  } catch (error) {
    console.log(error);
  }
});

const AuthSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // createAccount
      .addCase(createAccount.pending, (_state, action) => {
        const id = toast.loading('Registering account...');
        toastMap.set(action.meta.requestId, id);
      })
      .addCase(createAccount.fulfilled, (state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.success(action?.payload?.data?.message || 'Account created', { id });
        toastMap.delete(action.meta.requestId);
      })
      .addCase(createAccount.rejected, (_state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.error(action.payload?.message || action.error?.message || 'Account creation failed', { id });
        toastMap.delete(action.meta.requestId);
      })

      // login
      .addCase(login.pending, (_state, action) => {
        const id = toast.loading('Logging in...');
        toastMap.set(action.meta.requestId, id);
      })
      .addCase(login.fulfilled, (state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.success(action?.payload?.data?.message || 'Logged in successfully', { id });
        toastMap.delete(action.meta.requestId);

        state.isLoggedIn = true;
        state.role = action?.payload?.data?.data?.userRole;
        state.data = action?.payload?.data?.data?.userData;

        localStorage.setItem('isLoggedIn', true);
        localStorage.setItem('role', action?.payload?.data?.data?.userRole);
        localStorage.setItem('data', JSON.stringify(action?.payload?.data?.data?.userData));
      })
      .addCase(login.rejected, (_state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.error(action.payload?.message || action.error?.message || 'Login failed', { id });
        toastMap.delete(action.meta.requestId);
      })

      // sendPhoneOTP
      .addCase(sendPhoneOTP.pending, (_state, action) => {
        const id = toast.loading('Sending OTP...');
        toastMap.set(action.meta.requestId, id);
      })
      .addCase(sendPhoneOTP.fulfilled, (_state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.success(action?.payload?.data?.message || 'OTP sent', { id });
        toastMap.delete(action.meta.requestId);
      })
      .addCase(sendPhoneOTP.rejected, (_state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.error(action.payload?.message || action.error?.message || 'OTP send failed', { id });
        toastMap.delete(action.meta.requestId);
      })

      // verifyPhoneOTP
      .addCase(verifyPhoneOTP.pending, (_state, action) => {
        const id = toast.loading('Verifying OTP...');
        toastMap.set(action.meta.requestId, id);
      })
      .addCase(verifyPhoneOTP.fulfilled, (state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.success(action?.payload?.data?.message || 'OTP verified', { id });
        toastMap.delete(action.meta.requestId);

        state.isLoggedIn = true;
        state.role = action?.payload?.data?.data?.userRole;
        state.data = action?.payload?.data?.data?.user;

        localStorage.setItem('isLoggedIn', true);
        localStorage.setItem('role', action?.payload?.data?.data?.userRole);
        localStorage.setItem('data', JSON.stringify(action?.payload?.data?.data?.user));
      })
      .addCase(verifyPhoneOTP.rejected, (_state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.error(action.payload?.message || action.error?.message || 'OTP verification failed', { id });
        toastMap.delete(action.meta.requestId);
      })

      // logout
      .addCase(logout.pending, (_state, action) => {
        const id = toast.loading('Logging out...');
        toastMap.set(action.meta.requestId, id);
      })
      .addCase(logout.fulfilled, (state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.success(action?.payload?.data?.message || 'Logged out', { id });
        toastMap.delete(action.meta.requestId);

        localStorage.setItem('isLoggedIn', false);
        localStorage.setItem('role', '');
        localStorage.setItem('data', JSON.stringify({}));
        state.isLoggedIn = false;
        state.role = '';
        state.data = {};
      })
      .addCase(logout.rejected, (_state, action) => {
        const id = toastMap.get(action.meta.requestId);
        toast.error(action.payload?.message || action.error?.message || 'Logout failed', { id });
        toastMap.delete(action.meta.requestId);
      });
  }
});

export default AuthSlice.reducer;