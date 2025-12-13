import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { verifyPhoneOTP } from "../../redux/slices/authSlice";
import { HelpCircle } from "lucide-react";

export default function VerifyOTP({ phone, onClose, onVerified }) {
  const [otp, setOtp] = useState("");
  const dispatch = useDispatch();

  const handleVerify = () => {
    if (otp.length !== 6) {
      alert("Enter a valid 6 digit OTP");
      return;
    }

    dispatch(verifyPhoneOTP({ phone: `+91${phone}`, otp }))
      .unwrap()
      .then((res) => {
        // ✅ USER LOGIN SUCCESS
        localStorage.setItem("userAuthToken", res?.data?.token || "user-token");
        onVerified();
      })
      .catch(() => {
        alert("Invalid OTP");
      });
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">
      <div className="bg-white w-[90%] max-w-sm rounded-2xl shadow-lg p-5">

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-[#00ADB5]">Verify OTP</h2>
          <button onClick={onClose}>✕</button>
        </div>

        <p className="text-gray-500 mb-4">
          OTP sent to +91 {phone}
        </p>

        <input
          type="number"
          value={otp}
          onChange={(e) => setOtp(e.target.value.slice(0, 6))}
          placeholder="Enter 6-digit OTP"
          className="border p-3 rounded-xl w-full mb-5 outline-none"
        />

        <button
          onClick={handleVerify}
          className="bg-[#00ADB5] text-white py-3 rounded-xl font-semibold w-full"
        >
          Verify OTP
        </button>
      </div>
    </div>
  );
}
