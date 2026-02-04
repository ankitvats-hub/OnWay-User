import React, { useState, useCallback, useEffect, useRef } from "react";
import { MapPin, Navigation, Bike, Car, Truck } from "lucide-react";
import {
  GoogleMap,
  useLoadScript,
  DirectionsRenderer, Marker

} from "@react-google-maps/api";
import { useDispatch, useSelector } from "react-redux";
import {
  getFareEstimate,
  setPickup,
  setDrop,
  createRide,
} from "../redux/slices/rideSlice";



import PhoneLogin from "./auth/otpLogin.jsx";
import VerifyOTP from "./auth/otpVerify.jsx";
import logout from "../redux/slices/authSlice"
import { useNavigate } from "react-router-dom";
import socket from "../socket";

const mapContainerStyle = {
  width: "100%",
  maxWidth: "400px",
  height: "300px",
  borderRadius: "20px",
  margin: "0 auto",
};

const center = { lat: 28.6139, lng: 77.209 };

export default function UserDashboard() {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ["places"],
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pickup: savedPickup, drop: savedDrop, fare } = useSelector(
    (state) => state.ride
  );

  let userData = null;

  try {
    const raw = localStorage.getItem("data");
    console.log("Raw user data from localStorage:", raw);
    userData = raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("Invalid user data in localStorage", e);
    userData = null;
  }

  const userId = userData?._id ||userData?.id;


  const [pickup, setPickupInput] = useState("");
  const [drop, setDropInput] = useState("");
  const [selectedRide, setSelectedRide] = useState("bike");

  const [fareData, setFareData] = useState({
    bikefare: 0,
    carfare: 0,
    autofare: 0,
  });

  const [directions, setDirections] = useState(null);


  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [pendingRide, setPendingRide] = useState(false);
  const [loginPhone, setLoginPhone] = useState("");


  const [searchingPilot, setSearchingPilot] = useState(false);
  const [assignedPilot, setAssignedPilot] = useState(null);
  const [pilotLocation, setPilotLocation] = useState(null);


  const mapRef = useRef();


  useEffect(() => {
    console.log("userId in socket useEffect:", userId);
    if (!userId) return;

    socket.connect();

    socket.on("connect", () => {
      socket.emit("user_join", userId);
    });

    socket.on("ride_accepted", (data) => {
      setSearchingPilot(false);
      setAssignedPilot(data.pilot);
      setPilotLocation(data.pilot.location);
      console.log("pilot location update received:", data.pilot.location);
    });

    socket.on("disconnect", () => { });

    return () => {
      socket.off("connect");
      socket.off("ride_accepted");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [userId]);



  useEffect(() => {
    if (savedPickup) setPickupInput(savedPickup);
    if (savedDrop) setDropInput(savedDrop);
  }, []);

  const handlePickupChange = (e) => {
    const value = e.target.value;
    setPickupInput(value);
    dispatch(setPickup(value));
  };

  const handleDropChange = (e) => {
    const value = e.target.value;
    setDropInput(value);
    dispatch(setDrop(value));
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (pickup && drop) {
        dispatch(getFareEstimate({ pickup, drop })).then((res) => {
          if (res.meta.requestStatus === "fulfilled") {
            setFareData(res.payload);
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
    if (pickup && drop) {
      const service = new google.maps.DirectionsService();
      service.route(
        {
          origin: pickup,
          destination: drop,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === "OK" && result) {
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

  if (!isLoaded) return <p className="text-center mt-20 text-gray-600">Loading Map...</p>;

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-linear-to-b from-[#00ADB5]/10 to-white pb-10">

      <div className="w-full px-5 py-3 bg-white shadow-md flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-[#00ADB5]">OnWay Dashboard</h1>
        <h2 className="text-l font-bold text-[#00ADB5] hover:text-[#066065] cursor-pointer" onClick={handleLogout}> logout</h2>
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
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          zoom={12}
          center={center}
          onLoad={(map) => (mapRef.current = map)}
        >
          {directions && <DirectionsRenderer directions={directions} />}

          {pilotLocation && (
  <Marker
    position={{
      lat: Number(pilotLocation.lat),
      lng: Number(pilotLocation.lng),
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
          <p className="font-semibold text-green-600">
            🚖 Pilot Assigned
          </p>
          <p>Name: {assignedPilot.name}</p>
          <p>Vehicle: {assignedPilot.vehicleType}</p>
          <p>Phone: {assignedPilot.phone}</p>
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
            localStorage.setItem("authToken", "verified-user");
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
      className={`flex justify-between items-center p-3 rounded-xl border cursor-pointer ${selected === id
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
