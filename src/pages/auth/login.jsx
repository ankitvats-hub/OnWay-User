import React, { useState } from "react";
import { Mail, Lock } from "lucide-react";
import { useDispatch } from "react-redux";
import { login } from "../../redux/slices/authSlice";

export default function EmailPasswordLogin({ onClose, onLoginSuccess }) {
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleProceed = () => {
    if (!email || !password) {
      alert("Email and password are required");
      return;
    }

    dispatch(login({ email, password })).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        navigate("/dashboard");
        onLoginSuccess();   // 👈 dashboard ko batao
     
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">
      <div className="bg-white w-[90%] max-w-sm rounded-2xl shadow-lg overflow-hidden">

        {/* HEADER */}
        <div className="flex justify-between items-center px-4 py-3 border-b">
          <h2 className="font-semibold text-lg text-[#00ADB5]">
            Login Required
          </h2>
          <button onClick={onClose}>✕</button>
        </div>

        {/* CONTENT */}
        <div className="flex flex-col items-center mt-6 px-5">

          <div className="bg-[#00ADB5]/10 p-5 rounded-full">
            <Mail size={40} className="text-[#00ADB5]" />
          </div>

          <h2 className="text-xl font-bold text-gray-800 mt-4 text-center">
            Login with Email & Password
          </h2>

          {/* EMAIL */}
          <div className="mt-6 w-full">
            <label className="text-gray-700 text-sm">Email</label>
            <div className="flex items-center mt-2 bg-white p-3 rounded-xl shadow-sm border">
              <Mail size={18} className="text-gray-500 mr-2" />
              <input
                type="email"
                className="w-full outline-none"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="mt-4 w-full">
            <label className="text-gray-700 text-sm">Password</label>
            <div className="flex items-center mt-2 bg-white p-3 rounded-xl shadow-sm border">
              <Lock size={18} className="text-gray-500 mr-2" />
              <input
                type="password"
                className="w-full outline-none"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            onClick={handleProceed}
            className="my-6 w-full py-3 bg-[#00ADB5] text-white font-semibold rounded-xl"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}
