import React, { useState } from "react";
import { ArrowLeft, HelpCircle, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { sendPhoneOTP } from "../../redux/slices/authSlice";

export default function PhoneLogin({ onClose, onOtpSent }) {
  const dispatch = useDispatch();
  const [phone, setPhone] = useState("");

  const handleProceed = () => {
    if (!phone || phone.length !== 10) {
      alert("Enter a valid 10-digit phone number");
      return;
    }

    const contactNumber = `+91${phone}`;

    dispatch(sendPhoneOTP(contactNumber)).then((res) => {
      if (res.meta.requestStatus === "fulfilled") {
        onOtpSent(phone);   // 👈 dashboard ko batao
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

        {/* CONTENT (same as before) */}
        <div className="flex flex-col items-center mt-6 px-5">

          <div className="bg-[#00ADB5]/10 p-5 rounded-full">
            <Phone size={40} className="text-[#00ADB5]" />
          </div>

          <h2 className="text-xl font-bold text-gray-800 mt-4">
            Enter your phone number to book a ride
          </h2>

          <div className="mt-6 w-full">
            <label className="text-gray-700 text-sm">Phone Number</label>

            <div className="flex items-center mt-2 bg-white p-3 rounded-xl shadow-sm border">
              <span className="font-semibold text-gray-700 pr-2 border-r">
                +91
              </span>
              <input
                type="number"
                className="w-full pl-3 outline-none"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.slice(0, 10))}
              />
            </div>
          </div>

          <button
            onClick={handleProceed}
            className="my-6 w-full py-3 bg-[#00ADB5] text-white font-semibold rounded-xl"
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
}
