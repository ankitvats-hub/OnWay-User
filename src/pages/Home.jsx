import React from "react";
import rider from "../assets/rider.svg";
import locationSvg from "../assets/location.svg"; 
import driver from "../assets/pilot.jpg";
import { useState } from "react";


const Home = () => {
    const [mode, setMode] = useState("");
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900">
      {/* Navbar */}
      <header className="flex justify-between items-center p-4 bg-white shadow-sm sticky top-0">
        <h1 className="text-2xl font-bold text-[#00ADB5]">OnWay</h1>
        <button className="px-4 py-2 bg-[#00ADB5] text-white rounded-lg text-sm font-medium hover:bg-[#0099A5] transition">
          Join Now
        </button>
      </header>

      {/* Hero Section */}
      <section className=" flex flex-col md:flex-row items-center text-center md:text-left px-6 py-12 bg-gradient-to-b from-[#00ADB5]/10 to-white">
        <div className="md:w-1/2">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            Ride Deliver  <span className="text-[#00ADB5]">Earn !</span>
          </h2>

          
          <form className="w-full max-w-md mb-4">
            <input
              type="text"
              placeholder="Enter your current location"
              className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
            />

           
            {mode === "ride" && (
              <input
                type="text"
                placeholder="Enter drop location"
                className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
              />
            )}

            {mode === "delivery" && (
              <input
                type="text"
                placeholder="Enter pickup location for delivery"
                className="border border-gray-300 rounded-lg p-2 mb-4 w-full"
              />
            )}
          </form>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setMode("ride")}
              className={`px-6 py-3 rounded-xl font-medium transition ${mode === "ride"
                  ? "bg-[#00ADB5] text-white"
                  : "border border-[#00ADB5] text-[#00ADB5] hover:bg-[#00ADB5]/10"
                }`}
            >
              Book a Ride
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

            <button className="px-6 py-3 border border-[#00ADB5] bg-[#00ADB5] text-white rounded-xl font-medium hover:bg-[#12686d] transition">
              Become a onway sathi
            </button>
          </div>
        </div>

        {/* Illustration */}
        <div className="md:w-1/2 mt-8 md:mt-0">
          <img
            src={rider}
            alt="Rider Illustration"
            className="w-full max-w-md mx-auto"
          />
        </div>
      </section>


      {/* Services */}
      <section className="py-10 px-6 bg-white">
        <h3 className="text-2xl font-semibold text-center mb-8">
           Our Services
        </h3>
        <div className="grid gap-8 sm:grid-cols-3 text-center">
          <div className="p-4 bg-gray-100 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="text-4xl mb-3">🚗</div>
            <h4 className="font-semibold mb-2"> Get Affordable Rides</h4>
            <p className="text-gray-600 text-sm">
              Enter your pickup and drop location and reach your destination hassle-free.
            </p>
          </div>
          <div className="p-4 bg-gray-100 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="text-4xl mb-3">📦</div>
            <h4 className="font-semibold mb-2">Delivery</h4>
            <p className="text-gray-600 text-sm">
              Get matched with nearby riders and ask them to deliver your packages.
            </p>
          </div>
          <div className="p-4 bg-gray-100 rounded-2xl shadow-sm  hover:shadow-md transition">
            <div className="text-4xl mb-3">🚗  </div>
            <h4 className="font-semibold mb-2">OnWay Rental </h4>
            <p className="text-gray-600 text-sm">
              Rent bikes and scooters at affordable rates for your daily commute.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose OnWay Section */}
      <section className="py-10 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-8">


          <div className="flex-1">
            <img src={locationSvg} alt="Why OnWay Illustration" className="w-full h-auto" />
          </div>


          <div className="flex-1">
            <h3 className="text-2xl font-semibold mb-6 text-center md:text-left">
              Why Choose OnWay?
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">

                <p className="text-gray-700">
                  Fast & Reliable: Connect with local riders instantly for quick rides or deliveries.
                </p>
              </li>
              <li className="flex items-start gap-3">

                <p className="text-gray-700">
                  Affordable: Get services at pocket-friendly rates compared to traditional platforms.
                </p>
              </li>
              <li className="flex items-start gap-3">

                <p className="text-gray-700">
                  Community Driven: Supports local youth & builds a self-sustaining network.
                </p>
              </li>
            </ul>
          </div>
        </div>
      </section>


      <section className="bg-[#F8FAFB] py-16 px-6 md:px-12 lg:px-24">
  <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-10">


    <h2 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
        Become an <span className="text-[#00ADB5]">OnWay Pilot</span>
      </h2>
    
    {/* Left Side - Image */}
    <div className="md:w-1/2">
      <img
        src={driver}
        alt="OnWay Pilot"
        className="rounded-2xl shadow-lg h-full w-full object-cover"
      />
    </div>

    {/* Right Side - Content */}
    <div className="md:w-1/2">
      
      <p className="text-gray-600 mb-6 text-lg">
        Turn your free time into income! Join the OnWay network as a Pilot and help 
        your local community by delivering packages or giving rides — all while earning 
        on your schedule.
      </p>

      {/* Benefits */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-[#00ADB5] mb-2">💸 Earn More</h3>
          <p className="text-gray-600 text-sm">
            Get paid for every ride or delivery. The more you drive, the more you earn.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-[#00ADB5] mb-2">🕒 Flexible Hours</h3>
          <p className="text-gray-600 text-sm">
            Work whenever you want — mornings, evenings, or weekends.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-[#00ADB5] mb-2">🤝 Community Impact</h3>
          <p className="text-gray-600 text-sm">
            Help locals send goods faster, supporting businesses and families nearby.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition">
          <h3 className="font-semibold text-[#00ADB5] mb-2">🎁 Exclusive Perks</h3>
          <p className="text-gray-600 text-sm">
            Access special discounts, priority rides, and rewards for top performers.
          </p>
        </div>
      </div>

      <button className="px-8 py-4 bg-[#00ADB5] text-white font-semibold rounded-xl hover:bg-[#0099A5] transition">
        Apply to Become a Pilot
      </button>
    </div>
  </div>
</section>




      {/* Demo Video Section */}
      {/* <section className="py-10 px-6 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
          <h3 className="text-2xl font-semibold mb-6">Watch OnWay in Action</h3>
          <p className="text-gray-600 mb-6 max-w-xl">
            See how easy it is to book a ride or delivery with OnWay. Watch a demo of the app connecting users with local riders instantly.
          </p>
          <div className="w-full aspect-video max-w-3xl">
            <iframe
              className="w-full h-full rounded-2xl shadow-lg"
              src="https://www.youtube.com/embed/udv6G4obUW4?si=4ULZrljo9PE6B8ZX"
              title="OnWay Demo Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </section> */}




      {/* CTA */}
      <section className="py-10 text-center bg-[#00ADB5] text-white">
        <h3 className="text-2xl font-bold mb-3">
          Ready to get started with OnWay?
        </h3>
        <p className="text-white/90 mb-6">
          Join the growing network of local riders and customers.
        </p>
        <button className="px-6 py-3 bg-white text-[#00ADB5] rounded-xl font-semibold hover:bg-gray-100 transition">
          Get Started
        </button>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-gray-600 bg-gray-50 border-t">
        © {new Date().getFullYear()} OnWay. Made with ❤️ for Rural India.
      </footer>
    </div>
  );
};

export default Home;




