import { useState } from 'react'
import Home from './pages/Home'

import UserDashboard from './pages/userDashboard.jsx';
import './index.css'; 

import { Routes, Route } from "react-router-dom";




export default function App() {

  return (
    <>
    <Routes>
          
        <Route path="/" element={<Home />} />

      
         <Route path="/dashboard" element={<UserDashboard />} />

      </Routes>
    
    </>
  );
}



