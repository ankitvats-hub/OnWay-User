import { useState } from 'react'
import Home from './pages/Home'

import UserDashboard from './pages/userDashboard.jsx';
import PhoneLogin from './pages/auth/otpLogin.jsx';
import VerifyOTP from './pages/auth/otpVerify.jsx';
import './index.css'; 

import { Routes, Route } from "react-router-dom";
import EmailPasswordLogin from './pages/auth/login.jsx';
import UserDelivery from './pages/delivery.jsx';




export default function App() {

  return (
    <>
    <Routes>
          
        <Route path="/" element={<Home />} />

      
         <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/phone-otp-login" element={<PhoneLogin/>} />
          <Route path="/phone-verify-otp" element={<VerifyOTP/>} />
          <Route path="/login" element={<EmailPasswordLogin/>} />
          <Route path="/delivery" element={<UserDelivery />} />

      </Routes>
    
    </>
  );
}


