import React, { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Bike, Car, Truck } from "lucide-react";
import {
  GoogleMap,
  useLoadScript,
  DirectionsRenderer,
  Marker
} from "@react-google-maps/api";
import { useDispatch, useSelector } from "react-redux";
import {
  getFareEstimate,
  setPickup,
  setDrop,
  createRide
} from "../redux/slices/rideSlice";

import PhoneLogin from "./auth/otpLogin.jsx";
import VerifyOTP from "./auth/otpVerify.jsx";
import { useNavigate } from "react-router-dom";
import socket from "../socket";

const mapContainerStyle = {
  width: "100%",
  maxWidth: "400px",
  height: "300px",
  borderRadius: "20px",
  margin: "0 auto",
};

const GOOGLE_MAP_LIBRARIES = ["places"];
const center = { lat: 28.6139, lng: 77.209 };

export default function UserDashboard() {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pickup: savedPickup, drop: savedDrop, fare } =
    useSelector((state) => state.ride);

  const raw = localStorage.getItem("data");
  const userData = raw ? JSON.parse(raw) : null;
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

  const [pickup, setPickupInput] = useState("");
  const [drop, setDropInput] = useState("");
  const [selectedRide, setSelectedRide] = useState("bike");

  const [fareData, setFareData] = useState({
    bikefare: 0,
    carfare: 0,
    autofare: 0,
  });

  const [directions, setDirections] = useState(null);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);

  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [pendingRide, setPendingRide] = useState(false);
  const [loginPhone, setLoginPhone] = useState("");

  const [searchingPilot, setSearchingPilot] = useState(false);
  const [assignedPilot, setAssignedPilot] = useState(null);
  const [pilotAddress, setPilotAddress] = useState("");
  const [pilotMarker, setPilotMarker] = useState(null);

  const mapRef = useRef();

  /* ---------------- SOCKET SECTION ---------------- */

  useEffect(() => {
    if (!userId) return;

    socket.connect();

    socket.on("connect", () => {
      socket.emit("user_join", userId);
    });

    socket.on("ride_accepted", (data) => {
      setAssignedPilot(data.pilot);
      setSearchingPilot(false);

      const { lat, lng } = data.pilot.location;
      setPilotMarker({ lat, lng });

      if (window.google) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode(
          { location: { lat, lng } },
          (results, status) => {
            if (status === "OK" && results[0]) {
              setPilotAddress(results[0].formatted_address);
            } else {
              setPilotAddress("Location unavailable");
            }
          }
        );
      }
    });

    socket.on("pilot_live_location", ({ lat, lng }) => {
      setPilotMarker({ lat, lng });

      if (mapRef.current) {
        mapRef.current.panTo({ lat, lng });
      }
    });

    socket.on("ride_not_found", () => {
      setSearchingPilot(false);
      alert("No pilot available nearby. Try again.");
    });

    return () => {
      socket.off("connect");
      socket.off("ride_accepted");
      socket.off("pilot_live_location");
      socket.off("ride_not_found");
      socket.disconnect();
    };
  }, [userId]);

  /* ---------------- REST OF LOGIC ---------------- */

  useEffect(() => {
    if (savedPickup) setPickupInput(savedPickup);
    if (savedDrop) setDropInput(savedDrop);
  }, [savedPickup, savedDrop]);

  const handlePickupChange = (e) => {
    setPickupInput(e.target.value);
    dispatch(setPickup(e.target.value));
  };

  const handleDropChange = (e) => {
    setDropInput(e.target.value);
    dispatch(setDrop(e.target.value));
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (pickup && drop) {
        dispatch(getFareEstimate({ pickup, drop })).then((res) => {
          if (res.meta.requestStatus === "fulfilled") {
            setFareData(res.payload);
            setDistance(res.payload.distance);
            setDuration(res.payload.duration);
          }
        });
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [pickup, drop, dispatch]);

  useEffect(() => {
    if (fare) setFareData(fare);
  }, [fare]);

  useEffect(() => {
    if (pickup && drop && window.google) {
      const service = new window.google.maps.DirectionsService();
      service.route(
        {
          origin: pickup,
          destination: drop,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === "OK") {
            setDirections(result);
          }
        }
      );
    }
  }, [pickup, drop]);

  const confirmRide = () => {
    setSearchingPilot(true);

    dispatch(
      createRide({
        pickup,
        drop,
        vehicleType: selectedRide,
        assignedDriverId: null,
        userId,
      })
    );

    setPendingRide(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate("/");
  };

  const handleBook = () => {
    if (!pickup || !drop) {
      alert("Please enter both pickup and drop locations!");
      return;
    }

    const token = localStorage.getItem("authToken");

    if (!token) {
      setPendingRide(true);
      setShowLoginPopup(true);
      return;
    }

    confirmRide();
  };

  if (!isLoaded)
    return <p className="text-center mt-20 text-gray-600">Loading Map...</p>;

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-linear-to-b from-[#00ADB5]/10 to-white pb-10">

      <div className="w-full px-5 py-3 bg-white shadow-md flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-[#00ADB5]">
          OnWay Dashboard
        </h1>
        <h2
          className="font-bold text-[#00ADB5] cursor-pointer"
          onClick={handleLogout}
        >
          logout
        </h2>
      </div>

      <div className="w-[90%] bg-white mt-4 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center mb-3">
          <MapPin className="text-green-500 mr-2" />
          <input
            placeholder="Pickup Location"
            className="w-full border-b p-2 outline-none"
            value={pickup}
            onChange={handlePickupChange}
          />
        </div>

        <div className="flex items-center">
          <Navigation className="text-red-500 mr-2" />
          <input
            placeholder="Drop Location"
            className="w-full border-b p-2 outline-none"
            value={drop}
            onChange={handleDropChange}
          />
        </div>
      </div>

      <div className="mt-4 w-[90%] rounded-2xl overflow-hidden shadow-lg">
        {distance && duration && (
          <p className="p-3 bg-white text-center font-semibold">
            Distance: {distance} | Duration: {duration}
          </p>
        )}

        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          zoom={12}
          center={center}
          onLoad={(map) => (mapRef.current = map)}
        >
          {directions && <DirectionsRenderer directions={directions} />}

          {pilotMarker && (
            <Marker
              position={pilotMarker}
              icon={{
                url:
                  "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
              }}
            />
          )}
        </GoogleMap>
      </div>

      <div className="w-[90%] mt-4 space-y-3">
        <RideOption id="bike" name="Bike" fare={fareData.bikefare}
          selected={selectedRide} setSelected={setSelectedRide} icon={<Bike size={20} />} />
        <RideOption id="car" name="Car" fare={fareData.carfare}
          selected={selectedRide} setSelected={setSelectedRide} icon={<Car size={20} />} />
        <RideOption id="auto" name="Auto" fare={fareData.autofare}
          selected={selectedRide} setSelected={setSelectedRide} icon={<Truck size={20} />} />
      </div>

      <button
        onClick={handleBook}
        className="mt-5 w-[90%] py-3 bg-[#00ADB5] text-white rounded-2xl font-semibold"
      >
        Confirm Ride
      </button>

      {searchingPilot && (
        <p className="mt-4 text-[#00ADB5] font-semibold">
          🔍 Searching for nearby pilot...
        </p>
      )}

      {assignedPilot && (
        <div className="mt-4 bg-white p-4 rounded-xl shadow-sm w-[90%]">
          <p className="font-semibold text-green-600">Pilot Assigned</p>
          <p>Name: {assignedPilot.name}</p>
          <p>Vehicle: {assignedPilot.vehicleType}</p>
          <p>Phone: {assignedPilot.phone}</p>
          <p>Location: {pilotAddress || "Fetching location..."}</p>
        </div>
      )}

      {showLoginPopup && (
        <PhoneLogin
          onClose={() => setShowLoginPopup(false)}
          onOtpSent={(phone) => {
            setLoginPhone(phone);
            setShowLoginPopup(false);
            setShowOtpPopup(true);
          }}
        />
      )}

      {showOtpPopup && (
        <VerifyOTP
          phone={loginPhone}
          onClose={() => setShowOtpPopup(false)}
          onVerified={() => {
            setShowOtpPopup(false);
            const token = localStorage.getItem("authToken");
            if (!token) {
              alert("Login token missing. Please try again.");
              return;
            }
            if (pendingRide) confirmRide();
          }}
        />
      )}
    </div>
  );
}

function RideOption({ id, name, fare, selected, setSelected, icon }) {
  return (
    <div
      onClick={() => setSelected(id)}
      className={`flex justify-between items-center p-3 rounded-xl border cursor-pointer ${
        selected === id
          ? "border-[#00ADB5] bg-[#00ADB5]/10"
          : "border-gray-200"
      }`}
    >
      <div className="flex items-center gap-3">
        {icon}
        <p className="font-semibold">{name}</p>
      </div>
      <p>₹{fare || "---"}</p>
    </div>
  );
}
