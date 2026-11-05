import express from 'express'
import { getCarsdata, getCardetails, registerUser, loginUser, carBooking,getBookings } from '../controller/userController.js'
import isLoggedin from '../middleWares/isLoggedIn.js'
import {createPaymentOrder,verifyPayment} from '../controller/paymentController.js'
const userRoute = express.Router()

userRoute.get('/get-carsdata', getCarsdata)
userRoute.get('/get-cardetils', getCardetails)
userRoute.post('/register', registerUser)
userRoute.post('/login', loginUser)
userRoute.post('/booking', isLoggedin, carBooking)
userRoute.get('/bookings', isLoggedin, getBookings)
userRoute.post('/bookings/payment-orders',isLoggedin,createPaymentOrder)
userRoute.post('/bookings/verify-payment',isLoggedin,verifyPayment)
export default userRoute