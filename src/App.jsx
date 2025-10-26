import { useState } from 'react'
import Home from './pages/Home'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import './index.css'; 

import { Routes, Route } from "react-router-dom";



export default function App() {

  return (
    <>
    <Routes>
          
        <Route path="/" element={<Home />} />

      
         <Route path="/login" element={<Login />} />
         <Route path="/signup" element={<Signup />} />
        

      </Routes>
    
    </>
 

  );
}
