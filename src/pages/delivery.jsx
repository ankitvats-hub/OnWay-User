import React, { useEffect, useState } from "react";
import { MapPin, Package, IndianRupee } from "lucide-react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createDelivery,
  markDeliveryCompleted,
  resetDeliveryState,
  setDeliveryOtp,
  setPilotAssigned,
  setPilotLiveLocation,
} from "../redux/slices/deliveryslice";
import socket from "../socket";
import axiosInstance from "../api/axios";

const PILOT_MAP_CONTAINER_STYLE = {
  width: "100%",
  height: "220px",
  borderRadius: "14px",
};
const GOOGLE_MAP_LIBRARIES = ["places"];

export default function UserDelivery() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    status,
    error,
    delivery,
    pilot,
    pilotLocation,
    deliveryOtp,
    isCompleted,
  } = useSelector((state) => state.delivery);

  const { isLoaded: isMapLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemWeight, setItemWeight] = useState("");
  const [orderValue, setOrderValue] = useState("");
  const [deliveryFee, setDeliveryFee] = useState("");
  const [paymentMode, setPaymentMode] = useState("CASH");
  const [searchingPilot, setSearchingPilot] = useState(false);

  let userData = null;
  try {
    userData = JSON.parse(localStorage.getItem("data") || "{}");
  } catch {
    userData = {};
  }

  const getUserIdFromToken = () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return null;
      const payload = token.split(".")[1];
      if (!payload) return null;
      const decoded = JSON.parse(atob(payload));
      return decoded?.id || null;
    } catch {
      return null;
    }
  };

  const userId = userData?._id || userData?.id || getUserIdFromToken();

  const hasValidToken = () => {
    const token = localStorage.getItem("authToken");
    if (!token || token.split(".").length !== 3) return false;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (!payload?.exp) return true;
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (!userId) return undefined;

    const handleConnect = () => {
      socket.emit("user_join", userId);
    };

    const handleDeliveryAssigned = async ({
      deliveryId,
      pilotId,
      pilot: assignedPilot,
      deliveryOtp: assignedOtp,
    }) => {
      const localDeliveryId = delivery?._id?.toString();
      const incomingDeliveryId = deliveryId?.toString();

      if (
        localDeliveryId &&
        incomingDeliveryId &&
        incomingDeliveryId !== localDeliveryId
      ) {
        return;
      }

      let pilotInfo = assignedPilot || null;

      if (!pilotInfo && pilotId) {
        try {
          const response = await axiosInstance.get(`/rider/${pilotId}`);
          const rider = response?.data || {};
          pilotInfo = {
            id: rider._id || pilotId,
            name: rider.fullName || "Pilot",
            phone: rider.phoneNumber || "",
            location: {
              lat: rider?.currentLocation?.lat ?? 0,
              lng: rider?.currentLocation?.lng ?? 0,
            },
          };
        } catch {
          pilotInfo = { id: pilotId, name: "Pilot", phone: "" };
        }
      }

      dispatch(setPilotAssigned(pilotInfo || { id: pilotId }));
      dispatch(setDeliveryOtp(assignedOtp || null));

      if (pilotInfo?.location?.lat != null && pilotInfo?.location?.lng != null) {
        dispatch(
          setPilotLiveLocation({
            lat: Number(pilotInfo.location.lat),
            lng: Number(pilotInfo.location.lng),
          })
        );
      }

      setSearchingPilot(false);
    };

    const handleDeliveryLiveLocation = (locationData) => {
      dispatch(setPilotLiveLocation(locationData));
    };

    const handleDeliveryCompleted = ({ deliveryId }) => {
      const localDeliveryId = delivery?._id?.toString();
      const incomingDeliveryId = deliveryId?.toString();

      if (
        localDeliveryId &&
        incomingDeliveryId &&
        incomingDeliveryId !== localDeliveryId
      ) {
        return;
      }

      setSearchingPilot(false);
      dispatch(markDeliveryCompleted());
    };

    socket.on("connect", handleConnect);
    socket.on("delivery_assigned", handleDeliveryAssigned);
    socket.on("delivery_live_location", handleDeliveryLiveLocation);
    socket.on("delivery_completed", handleDeliveryCompleted);

    if (!socket.connected) {
      socket.connect();
    } else {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("delivery_assigned", handleDeliveryAssigned);
      socket.off("delivery_live_location", handleDeliveryLiveLocation);
      socket.off("delivery_completed", handleDeliveryCompleted);
    };
  }, [dispatch, userId, delivery?._id]);

  useEffect(() => {
    if (status === "succeeded" && delivery?._id && !pilot) {
      setSearchingPilot(true);
    }
  }, [status, delivery?._id, pilot]);

  useEffect(() => {
    if (isCompleted) {
      alert("Delivery completed successfully.");
    }
  }, [isCompleted]);

  const handleCreateDelivery = () => {
    if (!hasValidToken()) {
      localStorage.removeItem("authToken");
      localStorage.setItem("isLoggedIn", "false");
      alert("Please log in before creating a delivery request.");
      navigate("/dashboard");
      return;
    }

    const normalizedContactNumber = contactNumber.trim();

    if (
      !pickup ||
      !drop ||
      !normalizedContactNumber ||
      !itemDescription ||
      !orderValue ||
      !deliveryFee
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (!/^\d{10,15}$/.test(normalizedContactNumber)) {
      alert("Please enter a valid contact number");
      return;
    }

    dispatch(
      createDelivery({
        pickup,
        drop,
        contactNumber: normalizedContactNumber,
        itemDescription,
        itemWeightKg: Number(itemWeight),
        totalOrderValue: Number(orderValue),
        deliveryFee: Number(deliveryFee),
        paymentMode,
      })
    );
  };

  const handleBack = () => {
    dispatch(resetDeliveryState());
    socket.disconnect();
    navigate("/dashboard");
  };

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-linear-to-b from-[#00ADB5]/10 to-white pb-10">
      <div className="w-full px-5 py-3 bg-white shadow-md flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-[#00ADB5]">OnWay Delivery</h1>
        <button onClick={handleBack} className="text-[#00ADB5] font-semibold">
          Back
        </button>
      </div>

      {!delivery && (
        <>
          <div className="w-[90%] bg-white mt-4 p-4 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center">
              <MapPin className="text-green-500 mr-2" />
              <input
                placeholder="Pickup location"
                className="w-full border-b p-2 outline-none"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
              />
            </div>

            <div className="flex items-center">
              <MapPin className="text-red-500 mr-2" />
              <input
                placeholder="Drop location"
                className="w-full border-b p-2 outline-none"
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
              />
            </div>

            <input
              type="tel"
              placeholder="Contact number"
              className="w-full border-b p-2 outline-none"
              value={contactNumber}
              onChange={(e) =>
                setContactNumber(e.target.value.replace(/\D/g, "").slice(0, 15))
              }
            />
          </div>

          <div className="w-[90%] bg-white mt-4 p-4 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center">
              <Package className="text-[#00ADB5] mr-2" />
              <input
                placeholder="Item description"
                className="w-full border-b p-2 outline-none"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
              />
            </div>

            <input
              type="number"
              placeholder="Item weight (kg)"
              className="w-full border-b p-2 outline-none"
              value={itemWeight}
              onChange={(e) => setItemWeight(e.target.value)}
            />
          </div>

          <div className="w-[90%] bg-white mt-4 p-4 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center">
              <IndianRupee className="text-gray-500 mr-2" />
              <input
                type="number"
                placeholder="Order value (Rs)"
                className="w-full border-b p-2 outline-none"
                value={orderValue}
                onChange={(e) => setOrderValue(e.target.value)}
              />
            </div>

            <div className="flex items-center">
              <IndianRupee className="text-green-600 mr-2" />
              <input
                type="number"
                placeholder="Delivery fee (Rs)"
                className="w-full border-b p-2 outline-none"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
              />
            </div>
          </div>

          <div className="w-[90%] bg-white mt-4 p-4 rounded-2xl shadow-sm">
            <p className="font-semibold mb-2">Payment Mode</p>
            <div className="flex gap-3">
              <button
                onClick={() => setPaymentMode("CASH")}
                className={`px-4 py-2 rounded-xl border ${
                  paymentMode === "CASH"
                    ? "bg-[#00ADB5]/10 border-[#00ADB5]"
                    : "border-gray-200"
                }`}
              >
                Cash
              </button>
              <button
                onClick={() => setPaymentMode("UPI")}
                className={`px-4 py-2 rounded-xl border ${
                  paymentMode === "UPI"
                    ? "bg-[#00ADB5]/10 border-[#00ADB5]"
                    : "border-gray-200"
                }`}
              >
                UPI
              </button>
            </div>
          </div>

          <button
            onClick={handleCreateDelivery}
            disabled={status === "loading"}
            className={`mt-6 w-[90%] py-3 rounded-2xl font-semibold transition ${
              status === "loading"
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-[#00ADB5] text-white hover:bg-[#066065]"
            }`}
          >
            {status === "loading" ? "Creating..." : "Confirm Delivery"}
          </button>
        </>
      )}

      {searchingPilot && (
        <p className="mt-4 text-[#00ADB5] font-semibold">
          Searching for nearby pilot...
        </p>
      )}

      {pilot && (
        <div className="mt-4 bg-white p-4 rounded-xl shadow w-[90%]">
          <h2 className="font-bold text-lg mb-2">Pilot Assigned</h2>
          <p>Name: {pilot.name}</p>
          <p>Phone: {pilot.phone}</p>

          {deliveryOtp && !isCompleted && (
            <div className="mt-3 p-3 rounded-lg bg-[#00ADB5]/10 border border-[#00ADB5]/30">
              <p className="text-sm font-semibold text-[#066065]">
                Delivery OTP: {deliveryOtp}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Delivery complete hone par ye OTP pilot ko batayein.
              </p>
            </div>
          )}

          {isCompleted && (
            <p className="text-green-600 text-sm font-semibold mt-3">
              Delivery completed and OTP verified.
            </p>
          )}

          {pilotLocation && isMapLoaded && (
            <div className="mt-3">
              <GoogleMap
                mapContainerStyle={PILOT_MAP_CONTAINER_STYLE}
                zoom={14}
                center={{
                  lat: Number(pilotLocation.lat),
                  lng: Number(pilotLocation.lng),
                }}
              >
                <Marker
                  position={{
                    lat: Number(pilotLocation.lat),
                    lng: Number(pilotLocation.lng),
                  }}
                />
              </GoogleMap>
            </div>
          )}
        </div>
      )}

      {pilotLocation && (
        <div className="mt-3 text-sm text-gray-600">
          Pilot Location: {pilotLocation.lat}, {pilotLocation.lng}
        </div>
      )}

      {status === "failed" && (
        <p className="mt-3 text-red-500 font-medium">{error}</p>
      )}
    </div>
  );
}
