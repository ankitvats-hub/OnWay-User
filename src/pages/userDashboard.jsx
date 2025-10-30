import React, { useState, useCallback, useEffect, useRef } from "react";
import { MapPin, Navigation, Bike, Car, Truck } from "lucide-react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import { useDispatch, useSelector } from "react-redux";
import { getFareEstimate, setPickup, setDrop } from "../redux/slices/rideSlice";

const mapContainerStyle = {
  width: "100%",
  maxWidth: "400px",
  height: "300px",
  borderRadius: "20px",
  margin: "0 auto",
};

const center = { lat: 28.6139, lng: 77.209 }; // Default Delhi

export default function UserDashboard() {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ["places"],
  });

  const dispatch = useDispatch();
  const { pickup: savedPickup, drop: savedDrop, fare } = useSelector(
    (state) => state.ride
  );

  const [pickup, setPickupInput] = useState("");
  const [drop, setDropInput] = useState("");
  const [pickupPos, setPickupPos] = useState(null);
  const [dropPos, setDropPos] = useState(null);
  const [selectedRide, setSelectedRide] = useState("bike");
  const [fareData, setFareData] = useState({
    bikefare: 0,
    carfare: 0,
    autofare: 0,
  });

  const mapRef = useRef();

  // 🟢 Run only once on mount to initialize input fields
  useEffect(() => {
    if (savedPickup) setPickupInput(savedPickup);
    if (savedDrop) setDropInput(savedDrop);
  }, []); // ← empty deps so no re-render loop

  // 🟢 Sync redux when user changes input manually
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

  // 🟢 Fetch fare when pickup/drop changes (debounced behavior)
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (pickup && drop) {
        dispatch(getFareEstimate({ pickup, drop })).then((res) => {
          if (res.meta.requestStatus === "fulfilled") {
            setFareData(res.payload);
          }
        });
      }
    }, 500); // small delay to avoid spam
    return () => clearTimeout(timeout);
  }, [pickup, drop, dispatch]);

  useEffect(() => {
    if (fare) setFareData(fare);
  }, [fare]);

  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  const handleMapClick = useCallback(
    (event) => {
      if (!pickupPos) {
        setPickupPos({ lat: event.latLng.lat(), lng: event.latLng.lng() });
      } else if (!dropPos) {
        setDropPos({ lat: event.latLng.lat(), lng: event.latLng.lng() });
      } else {
        alert("Pickup and Drop already selected!");
      }
    },
    [pickupPos, dropPos]
  );

  const handleBook = () => {
    if (!pickup || !drop) {
      alert("Please enter both pickup and drop locations!");
      return;
    }

    const fareToShow =
      selectedRide === "bike"
        ? fareData.bikefare
        : selectedRide === "car"
        ? fareData.carfare
        : fareData.autofare;

    alert(
      `✅ Ride booked successfully!\n\nVehicle: ${selectedRide.toUpperCase()}\nFrom: ${pickup}\nTo: ${drop}\nFare: ₹${fareToShow}`
    );
  };

  if (!isLoaded)
    return <p className="text-center mt-20 text-gray-600">Loading Map...</p>;

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gradient-to-b from-[#00ADB5]/10 to-white pb-10">
      {/* Navbar */}
      <div className="w-full flex items-center justify-between px-5 py-3 bg-white shadow-md">
        <h1 className="text-2xl font-bold text-[#00ADB5]">OnWay Dashboard</h1>
      </div>

      {/* Location Inputs */}
      <div className="w-[90%] bg-white mt-4 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center mb-3">
          <MapPin className="text-green-500 mr-2" />
          <input
            type="text"
            placeholder="Pickup Location"
            className="w-full border-b border-gray-300 outline-none p-2"
            value={pickup}
            onChange={handlePickupChange}
          />
        </div>

        <div className="flex items-center">
          <Navigation className="text-red-500 mr-2" />
          <input
            type="text"
            placeholder="Drop Location"
            className="w-full border-b border-gray-300 outline-none p-2"
            value={drop}
            onChange={handleDropChange}
          />
        </div>

        <button
          onClick={() => dispatch(getFareEstimate({ pickup, drop }))}
          className="mt-4 w-full bg-[#00ADB5] text-white py-2 rounded-xl hover:bg-[#00ADB5]/90 transition"
        >
          Get Fare Estimate
        </button>
      </div>

      {/* Google Map */}
      <div className="mt-4 rounded-2xl overflow-hidden shadow-lg w-[90%]">
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          zoom={12}
          center={pickupPos || center}
          onClick={handleMapClick}
          onLoad={onMapLoad}
        >
          {pickupPos && <Marker position={pickupPos} label="P" />}
          {dropPos && <Marker position={dropPos} label="D" />}
        </GoogleMap>
      </div>

      {/* Ride Options */}
      <div className="w-[90%] mt-4 space-y-3">
        <RideOption
          id="bike"
          name="Bike"
          fare={fareData.bikefare}
          selected={selectedRide}
          setSelected={setSelectedRide}
          icon={<Bike size={20} />}
        />
        <RideOption
          id="car"
          name="Car"
          fare={fareData.carfare}
          selected={selectedRide}
          setSelected={setSelectedRide}
          icon={<Car size={20} />}
        />
        <RideOption
          id="auto"
          name="Auto"
          fare={fareData.autofare}
          selected={selectedRide}
          setSelected={setSelectedRide}
          icon={<Truck size={20} />}
        />
      </div>

      {/* Book Button */}
      <button
        onClick={handleBook}
        className="mt-5 w-[90%] py-3 bg-[#00ADB5] hover:bg-[#00ADB5]/80 rounded-2xl font-semibold text-white shadow-md"
      >
        Book {selectedRide === "bike" ? "Ride" : "Vehicle"}
      </button>
    </div>
  );
}

function RideOption({ id, name, fare, selected, setSelected, icon }) {
  return (
    <div
      onClick={() => setSelected(id)}
      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition ${
        selected === id
          ? "border-[#00ADB5] bg-[#00ADB5]/10"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center space-x-3">
        {icon}
        <p className="font-semibold">{name}</p>
      </div>
      <p className="text-gray-700 font-medium">
        ₹{fare ? fare.toFixed(0) : "---"}
      </p>
    </div>
  );
}
