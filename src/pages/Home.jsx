import React, { useRef, useState, useEffect } from "react";
import rider from "../assets/rider.svg";
import { useLoadScript } from "@react-google-maps/api";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getFareEstimate, setRideLocations } from "../redux/slices/rideSlice";

const libraries = ["places"];

function PlaceAutocompleteInput({
  value,
  onChange,
  onPlaceSelect,
  placeholder,
  className,
}) {
  const hostRef = useRef(null);
  const elementRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onPlaceSelectRef = useRef(onPlaceSelect);

  const supportsPlaceAutocompleteElement =
    typeof window !== "undefined" &&
    window.google?.maps?.places?.PlaceAutocompleteElement;

  useEffect(() => {
    onChangeRef.current = onChange;
    onPlaceSelectRef.current = onPlaceSelect;
  }, [onChange, onPlaceSelect]);

  useEffect(() => {
    if (!supportsPlaceAutocompleteElement || !hostRef.current) return;

    const PlaceAutocompleteElement =
      window.google.maps.places.PlaceAutocompleteElement;

    const element = new PlaceAutocompleteElement({});
    element.setAttribute("placeholder", placeholder);
    element.style.width = "100%";

    if (typeof element.value === "string") {
      element.value = value || "";
    }

    const handleInput = (event) => {
      onChangeRef.current(event?.target?.value || "");
    };

    const handlePlaceSelect = async (event) => {
      let place = event?.place || null;

      if (!place && event?.placePrediction?.toPlace) {
        place = event.placePrediction.toPlace();
      }

      if (!place) return;

      try {
        if (place.fetchFields) {
          await place.fetchFields({
            fields: ["formattedAddress", "displayName"],
          });
        }
      } catch (_error) {
        // Ignore fetchFields error and fallback to available place text.
      }

      const selectedAddress =
        place.formattedAddress || place.displayName || "";

      if (selectedAddress) {
        onPlaceSelectRef.current(selectedAddress);
      }
    };

    element.addEventListener("input", handleInput);
    element.addEventListener("gmp-placeselect", handlePlaceSelect);
    element.addEventListener("gmp-select", handlePlaceSelect);

    hostRef.current.innerHTML = "";
    hostRef.current.appendChild(element);
    elementRef.current = element;

    return () => {
      element.removeEventListener("input", handleInput);
      element.removeEventListener("gmp-placeselect", handlePlaceSelect);
      element.removeEventListener("gmp-select", handlePlaceSelect);

      if (hostRef.current && hostRef.current.contains(element)) {
        hostRef.current.removeChild(element);
      }

      elementRef.current = null;
    };
  }, [
    supportsPlaceAutocompleteElement,
    placeholder,
  ]);

  useEffect(() => {
    if (
      elementRef.current &&
      typeof elementRef.current.value === "string" &&
      elementRef.current.value !== value
    ) {
      elementRef.current.value = value || "";
    }
  }, [value]);

  if (!supportsPlaceAutocompleteElement) {
    return (
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={className}
      />
    );
  }

  return <div ref={hostRef} className={className} />;
}

const Home = () => {
  const [mode, setMode] = useState(""); // ride | delivery
  const { pickup: savedPickup, drop: savedDrop } = useSelector(
    (state) => state.ride
  );

  const [pickup, setPickup] = useState(savedPickup || "");
  const [drop, setDrop] = useState(savedDrop || "");

  const [isPickupManual, setIsPickupManual] = useState(false);
  const [locationFetched, setLocationFetched] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
    version: "beta",
  });

  /* ========================
     AUTO LOCATION FETCH
  ========================= */
  useEffect(() => {
    if (locationFetched || isPickupManual) return;
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
          if (status === "OK" && results[0]) {
            setPickup(results[0].formatted_address);
          }
        });

        setLocationFetched(true);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [locationFetched, isPickupManual]);

  useEffect(() => {
    setPickup(savedPickup || "");
    setDrop(savedDrop || "");
  }, [savedPickup, savedDrop]);

  if (!isLoaded) return <p>Loading Google Maps...</p>;

  /* ========================
     RIDE FLOW
  ========================= */
  async function handleBookRide() {
    if (!pickup || !drop) {
      alert("Please enter both pickup and drop locations!");
      return;
    }

    dispatch(setRideLocations({ pickup, drop }));
    await dispatch(getFareEstimate({ pickup, drop }));

    navigate("/dashboard");
  }

  /* ========================
     DELIVERY FLOW
  ========================= */
  function handleDelivery() {
    if (!pickup) {
      alert("Please enter pickup location!");
      return;
    }

    navigate("/delivery", { state: { pickup } });
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900">
      <header className="flex justify-between items-center p-4 bg-white shadow-sm sticky top-0">
        <h1 className="text-2xl font-bold text-[#194244]">OnWay</h1>
        <button className="px-4 py-2 bg-[#00ADB5] text-white rounded-lg text-sm font-medium hover:bg-[#0099A5] transition">
          Join Now
        </button>
      </header>

      <section className="flex flex-col md:flex-row items-center text-center md:text-left px-6 py-12 bg-gradient-to-b from-[#00ADB5]/10 to-white">
        <div className="md:w-1/2">
          <h2 className="text-3xl font-bold mb-4 leading-tight">
            The easier way to{" "}
            <span className="text-[#00ADB5]">move locally</span>
          </h2>

          <form className="w-full max-w-md mb-4">
            <PlaceAutocompleteInput
              value={pickup}
              onChange={(nextValue) => {
                setPickup(nextValue);
                setIsPickupManual(true);
              }}
              onPlaceSelect={(address) => {
                setPickup(address);
                setIsPickupManual(true);
              }}
              placeholder="Enter pickup location"
              className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
            />

            {mode === "ride" && (
              <PlaceAutocompleteInput
                value={drop}
                onChange={(nextValue) => setDrop(nextValue)}
                onPlaceSelect={(address) => setDrop(address)}
                placeholder="Enter drop location"
                className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
              />
            )}
          </form>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                if (mode !== "ride") {
                  setMode("ride");
                } else {
                  handleBookRide();
                }
              }}
              className={`px-6 py-3 rounded-xl font-medium transition ${
                mode === "ride"
                  ? "bg-[#00ADB5] text-white"
                  : "border border-[#00ADB5] text-[#00ADB5] hover:bg-[#00ADB5]/10"
              }`}
            >
              {mode === "ride" ? "Confirm Ride" : "Book a Ride"}
            </button>

            <button
              onClick={() => {
                if (mode !== "delivery") {
                  setMode("delivery");
                } else {
                  handleDelivery();
                }
              }}
              className={`px-6 py-3 rounded-xl font-medium transition ${
                mode === "delivery"
                  ? "bg-[#00ADB5] text-white"
                  : "border border-[#00ADB5] text-[#00ADB5] hover:bg-[#00ADB5]/10"
              }`}
            >
              {mode === "delivery"
                ? "Continue to Delivery"
                : "Request a Delivery"}
            </button>

            <button
              onClick={() => (window.location.href = "http://localhost:5174")}
              className="px-6 py-3 bg-[#00ADB5] text-white rounded-xl font-medium hover:bg-[#12686d] transition"
            >
              Become a OnWay Pilot
            </button>
          </div>
        </div>

        <div className="md:w-1/2 mt-8 md:mt-0">
          <img src={rider} alt="Rider" className="w-full max-w-md mx-auto" />
        </div>
      </section>

      <section className="py-10 text-center bg-[#00ADB5] text-white">
        <h3 className="text-2xl font-bold mb-3">
          Ready to get started with OnWay?
        </h3>
        <p className="text-white/90 mb-6">
          Join the growing network of local riders and customers.
        </p>
        <button
          onClick={() => (window.location.href = "http://localhost:5174")}
          className="px-6 py-3 bg-white text-[#00ADB5] rounded-xl font-semibold hover:bg-gray-100 transition"
        >
          Get Started
        </button>
      </section>

      <footer className="py-6 text-center text-sm text-gray-600 bg-gray-50 border-t">
        (c) {new Date().getFullYear()} OnWay.
      </footer>
    </div>
  );
};

export default Home;
