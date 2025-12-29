import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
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
      console.log("userData from verify otp thunk", userData);

      if (token) {
        localStorage.setItem("authToken", token);
      }
      localStorage.setItem("data", JSON.stringify(userData));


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
      .addCase(login.fulfilled, (state, action) => {
        
        state.isLoggedIn = true;
        state.role = action?.payload?.data?.data?.userRole,
          state.data = action?.payload?.data?.data?.userData

        localStorage.setItem('isLoggedIn', true);
        localStorage.setItem('role', action?.payload?.data?.data?.userRole);
        localStorage.setItem('data', JSON.stringify(action?.payload?.data?.data?.userData));
      })
      .addCase(logout.fulfilled, (state) => {
        // reducer which will execute when the logout thunk is fulfilled
        localStorage.setItem('isLoggedIn', false);
        localStorage.setItem('role', '');
        localStorage.setItem('data', JSON.stringify({}));
        state.isLoggedIn = false;
        state.role = '';
        state.data = {};
      })
  }
});

export default AuthSlice.reducer;