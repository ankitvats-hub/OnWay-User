import React, { useRef, useState, useEffect } from "react";
import rider from "../assets/rider.svg";
import locationSvg from "../assets/location.svg";
import driver from "../assets/pilot.jpg";
import { useLoadScript, Autocomplete } from "@react-google-maps/api";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getFareEstimate, setRideLocations } from "../redux/slices/rideSlice";

const libraries = ["places"];

const Home = () => {
  const [mode, setMode] = useState("");
  const { pickup: savedPickup, drop: savedDrop } = useSelector((state) => state.ride);

  const [pickup, setPickup] = useState(savedPickup || "");
  const [drop, setDrop] = useState(savedDrop || "");


  const [pickupLatLng, setPickupLatLng] = useState(null);

  //  control flags
  const [isPickupManual, setIsPickupManual] = useState(false);
  const [locationFetched, setLocationFetched] = useState(false);


  const pickupRef = useRef();
  const dropRef = useRef();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
  });
  // location fetch krne k liye
  useEffect(() => {
    if (locationFetched || isPickupManual) return;

    if (!navigator.geolocation) {
      console.log("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setPickupLatLng({ lat, lng });
        reverseGeocode(lat, lng);

        setLocationFetched(true);
      },
      (error) => {
        console.log("Location permission denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }, [locationFetched, isPickupManual]);

  //reverse geocoding function
  const reverseGeocode = async (lat, lng) => {
    const geocoder = new window.google.maps.Geocoder();

    geocoder.geocode(
      { location: { lat, lng } },
      (results, status) => {
        if (status === "OK" && results[0]) {
          setPickup(results[0].formatted_address);
        }
      }
    );
  };



  useEffect(() => {
    // preload redux values into state if returning from dashboard
    setPickup(savedPickup);
    setDrop(savedDrop);
  }, [savedPickup, savedDrop]);

  if (!isLoaded) return <p>Loading Google Maps...</p>;

  async function handleBookRide() {
    if (!mode) {
      setMode("ride");
      return;
    }
    if (mode === "ride" && (!pickup || !drop)) {
      alert("Please enter both pickup and drop locations!");
      return;
    }

    // Save pickup & drop to redux
    dispatch(setRideLocations({ pickup, drop }));

    // Call API
    await dispatch(getFareEstimate({ pickup, drop }));

    // Navigate to dashboard
    navigate("/dashboard");
  }

  const handleSelect = (type) => {
    const place =
      type === "pickup" ? pickupRef.current.getPlace() : dropRef.current.getPlace();
    if (place?.formatted_address) {
      if (type === "pickup") setPickup(place.formatted_address);
      else setDrop(place.formatted_address);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900">
      {/* Navbar */}
      <header className="flex justify-between items-center p-4 bg-white shadow-sm sticky top-0">
        <h1 className="text-2xl font-bold text-[#194244]">OnWay</h1>
        <button className="px-4 py-2 bg-[#00ADB5] text-white rounded-lg text-sm font-medium hover:bg-[#0099A5] transition">
          Join Now
        </button>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col md:flex-row items-center text-center md:text-left px-6 py-12 bg-gradient-to-b from-[#00ADB5]/10 to-white">
        <div className="md:w-1/2">
          <h2 className="text-3xl md:text-3xl font-bold mb-4 leading-tight">
           The easier way to  <span className="text-[#00ADB5]">move locally</span>
          </h2>

          <form className="w-full max-w-md mb-4">
            <Autocomplete
              onLoad={(ref) => (pickupRef.current = ref)}
              onPlaceChanged={() => handleSelect("pickup")}
            >
              <input
                type="text"
                placeholder="Enter your current location"
                value={pickup}
                onChange={(e) => {
                  setPickup(e.target.value);
                  setIsPickupManual(true);
                }}
                className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
              />
            </Autocomplete>


            {mode === "ride" && (
              <Autocomplete
                onLoad={(ref) => (dropRef.current = ref)}
                onPlaceChanged={() => handleSelect("drop")}
              >
                <input
                  type="text"
                  placeholder="Enter drop location"
                  value={drop}
                  onChange={(e) => setDrop(e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
                />
              </Autocomplete>
            )}
          </form>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleBookRide}
              className={`px-6 py-3 rounded-xl font-medium transition ${mode === "ride"
                ? "bg-[#00ADB5] text-white"
                : "border border-[#00ADB5] text-[#00ADB5] hover:bg-[#00ADB5]/10"
                }`}
            >
              {mode === "ride" ? "Confirm Ride" : "Book a Ride"}
            </button>

            <button
              onClick={() => setMode("delivery")}
              className={`px-6 py-3 rounded-xl font-medium transition ${mode === "delivery"
                ? "bg-[#00ADB5] text-white"
                : "border border-[#00ADB5] text-[#00ADB5] hover:bg-[#00ADB5]/10"
                }`}
            >
              Request a Delivery
            </button>

            <button  onClick={() => window.location.href = "http://localhost:5174"} className="px-6 py-3 border border-[#00ADB5] bg-[#00ADB5] text-white rounded-xl font-medium hover:bg-[#12686d] transition">
              Become a OnWay Pilot
            </button>
          </div>
        </div>

        <div className="md:w-1/2 mt-8 md:mt-0">
          <img src={rider} alt="Rider" className="w-full max-w-md mx-auto" />
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-10 text-center bg-[#00ADB5] text-white">
        <h3 className="text-2xl font-bold mb-3">Ready to get started with OnWay?</h3>
        <p className="text-white/90 mb-6">
          Join the growing network of local riders and customers.
        </p>
        <button  onClick={() => window.location.href = "http://localhost:5174"} className="px-6 py-3 bg-white text-[#00ADB5] rounded-xl font-semibold hover:bg-gray-100 transition">
          Get Started
        </button>
      </section>

      <footer className="py-6 text-center text-sm text-gray-600 bg-gray-50 border-t">
        © {new Date().getFullYear()} OnWay. Made with ❤️ for Rural India.
      </footer>
    </div>
  );
};

export default Home;
