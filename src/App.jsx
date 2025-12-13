import { useState } from 'react'
import Home from './pages/Home'

import UserDashboard from './pages/userDashboard.jsx';
import PhoneLogin from './pages/auth/otpLogin.jsx';
import VerifyOTP from './pages/auth/otpVerify.jsx';
import './index.css'; 

import { Routes, Route } from "react-router-dom";




export default function App() {

  return (
    <>
    <Routes>
          
        <Route path="/" element={<Home />} />

      
         <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/phone-otp-login" element={<PhoneLogin/>} />
          <Route path="/phone-verify-otp" element={<VerifyOTP/>} />

      </Routes>
    
    </>
  );
}



