# OnWay — Local Rides and Delivery Platform

OnWay is a web and mobile platform connecting local users with nearby riders (called **OnWay Pilots**) for rides and small deliveries.  
It aims to serve rural and semi-urban areas where popular ride-hailing and delivery apps are unavailable or expensive.

---

## Problem

In villages and tier-3 towns, ride-sharing and local delivery options are either unavailable or costly.  
At the same time, many local youths own bikes or autos and are looking for part-time earning opportunities.  
People in these areas often need small deliveries or quick transport from nearby towns, but there is no easy system for it.

---

## Solution

OnWay provides a simple and scalable solution by connecting both sides:
- Users can **book rides** or **request deliveries** through the app.
- Local youths can register as **OnWay Pilots**, go online, and start earning by accepting nearby requests.
- The system works in real-time, showing available pilots on a live map with location-based matching.

---

## Key Features

### For Users
- Book a Ride for nearby transport.
- Request Delivery for small items (e.g., groceries, medicines, parcels).
- Real-time map to view available pilots.
- Live ride tracking and notifications.

### For Pilots
- Go Online/Offline anytime.
- Share live location automatically.
- Receive nearby ride or delivery requests in real-time.
- View earnings and ride history.

---

## Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | React.js / React Native |
| Backend | Node.js + Express |
| Database | MongoDB (GeoJSON + 2dsphere index) |
| Real-time updates | Socket.io |
| Maps & Location | Google Maps API / Leaflet.js |
| Authentication | Firebase Auth / JWT |
| Deployment | Render / Vercel (frontend) + Railway / AWS (backend) |


Core Modules
1. Location Tracking (Pilots)

Each pilot shares GPS coordinates using the browser or mobile geolocation API.
The backend stores these coordinates as GeoJSON objects in MongoDB with a 2dsphere index for efficient proximity queries.

2. Nearby Driver Fetching

Example MongoDB query:

db.pilots.find({
  location: {
    $near: {
      $geometry: { type: "Point", coordinates: [userLng, userLat] },
      $maxDistance: 5000
    }
  },
  isAvailable: true
})

3. Real-time Updates

Socket.io is used to update the frontend instantly when:

A pilot goes online or offline.

A new ride or delivery request is created.

A request is accepted.

4. Distance and ETA Calculation

Distance and ETA are calculated using Google Maps Distance Matrix API or the Haversine formula.

Future Plans

Payment integration (UPI, Paytm)

Pilot rating and feedback system

Multi-language support (Hindi, English, etc.)

Offline mode for low network areas

Expansion to city-level ride and delivery operations

Team
Role	Name
Founder & Developer	Ashish Kaushik
Co-developer	Shaurya Mittal
License

This project is licensed under the MIT License.
You are free to use, modify, and distribute it with attribution.

Vision

To empower rural and semi-urban India by creating local earning opportunities through technology and community-driven mobility.
