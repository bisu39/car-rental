# Car Rental

A responsive car-rental web application for browsing vehicles, registering and signing in, making reservations, and paying for bookings online. The React frontend uses an Express API backed by MongoDB.

## Features

- Browse vehicles and filter by category; view specifications, images, and daily rates.
- Register, sign in, and sign out. Protected actions use JWT authentication.
- Create reservations with pickup and return locations and dates.
- View your bookings, payment status, and reservation status.
- Pay for a booking through Razorpay Checkout; the backend verifies the payment before marking it paid.
- View car-rental news from GNews on the contact page.
- Responsive layouts for desktop and mobile.
- Interactive video pay control in about us page to make the interactions more engaging.
- Expandable and collapsable FAQ section to provide more information to the user about the rent procedure. 

## Tech stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS, Axios
- **Backend:** Node.js, Express 5, Mongoose, JWT
- **Database:** MongoDB
- **Payments:** Razorpay
- **News:** GNews API

## Run locally

You need Node.js, npm, a MongoDB connection, and API credentials for the integrations, if you plan to use.

1. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create `backend/.env` with:

   ```env
   PORT=4000
   MONGO_URI=your_mongodb_connection_string
   JWT_USER_SECRET=your_jwt_secret
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ```

   The backend connects to the `car-rental` database under `MONGO_URI`.


4. Start the backend from the `backend` directory with pre-definded script:

   ```bash
   npm start
   ```

   The API listens on port `4000` by default, or the port configured in `PORT`.

5. In another terminal, install frontend dependencies and configure its environment:

   ```bash
   cd frontend
   npm install
   ```

   Create `frontend/.env`:

   ```env
   VITE_BACKEND_URL=http://localhost:4000
   VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
   VITE_GNEWS_API_KEY=your_gnews_api_key
   ```

   `VITE_GNEWS_API_KEY` is used for news on the contact page. Razorpay credentials must match between the frontend and backend. Vite environment variables are included in the client bundle; do not put private keys or secrets in frontend variables.

6. Start the frontend from the `frontend` directory:

   ```bash
   npm run dev
   ```

   Vite serves the app at `http://localhost:5173`.

## API overview

All endpoints are prefixed with `/user`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/get-carsdata` | Public | List vehicles |
| `GET` | `/get-cardetils?id=<carId>` | Public | Get vehicle details |
| `POST` | `/register` | Public | Register an account |
| `POST` | `/login` | Public | Sign in |
| `POST` | `/booking` | Authenticated | Create a booking |
| `GET` | `/bookings` | Authenticated | List the signed-in user's bookings |
| `POST` | `/bookings/payment-orders` | Authenticated | Create a Razorpay order for a booking |
| `POST` | `/bookings/verify-payment` | Authenticated | Verify payment and update booking payment status |

For authenticated requests, send the JWT in the `token` request header.

## Project structure

```text
Project-Car-Rental/
├── backend/
│   ├── config/          # MongoDB and Razorpay configuration
│   ├── controller/      # User, vehicle, booking, and payment handlers
│   ├── middleWares/     # Authentication and error handling
│   ├── models/          # User, car, and booking schemas
│   ├── routes/          # Express API routes
│   ├── utils/           # Shared backend utilities
│   └── server.js        # Express server entry point
├── frontend/
│   ├── public/          # Static public files
│   ├── src/
│   │   ├── assets/      # Images, icons, and video
│   │   ├── components/  # Shared UI components
│   │   ├── context/     # Shared application state and API data
│   │   ├── pages/       # Application pages, including bookings
│   │   ├── App.jsx      # Frontend routes and layout
│   │   └── main.jsx     # Frontend entry point
│   └── vite.config.js
└── README.md
```

## Deployment

Live frontend: [carrental-front.netlify.app](https://carrental-front.netlify.app)

Set the corresponding backend and frontend environment variables in the deployment environments. Keep MongoDB, JWT, and Razorpay secret values on the backend only.

## Design credit

The frontend design is based on work by **Figma Guru**. Thanks for the inspiration and the UI design.
