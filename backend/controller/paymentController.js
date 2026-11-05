import { razorpayInstance } from "../config/razorpay.js";
import appError from '../utils/appError.js'
import crypto from 'crypto';
import booking from '../models/bookingModel.js'


//@desc Create a payment order for a booking
//@route post /user/bookings/payment-orders
//@access private
const createPaymentOrder = async (req, res) => {
    const { bookingId } = req.body
    const bookingData = await booking.findOne({ _id: bookingId, userId: req.userId })
        .populate('selectCar', 'pricePerDay')

    if (!bookingData) {
        throw new appError('Booking not found', 404)
    }
    if (bookingData.paymentStatus) {
        throw new appError('This booking has already been paid', 400)
    }

    const rentalDate = new Date(bookingData.rentalDate)
    const returnDate = new Date(bookingData.returnDate)
    const totalDays = Math.ceil((returnDate - rentalDate) / (1000 * 60 * 60 * 24))
    const amount = totalDays * bookingData.selectCar?.pricePerDay
    const amountInPaise = Math.round(amount * 100)

    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
        throw new appError('Invalid booking amount', 400)
    }

    const order = await razorpayInstance.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: {
            bookingId: bookingData._id.toString(),
            userId: req.userId.toString()
        }
    })

    return res.status(200).json({ success: true, order })
}

//@desc Verify payment and update booking payment status
//@route post /user/bookings/verify-payment
//@access private
const verifyPayment = async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        throw new appError('Payment details are missing', 400)
    }

    const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest()
    const receivedSignature = Buffer.from(razorpay_signature, 'hex')

    if (
        receivedSignature.length !== generatedSignature.length ||
        !crypto.timingSafeEqual(generatedSignature, receivedSignature)
    ) {
        throw new appError('Payment verification failed', 400)
    }

    const [order, payment] = await Promise.all([
        razorpayInstance.orders.fetch(razorpay_order_id),
        razorpayInstance.payments.fetch(razorpay_payment_id)
    ])

    if (
        order.notes?.userId !== req.userId.toString() ||
        !order.notes?.bookingId ||
        order.status !== 'paid' ||
        order.amount_paid !== order.amount ||
        payment.order_id !== razorpay_order_id ||
        payment.status !== 'captured'
    ) {
        throw new appError('Payment has not been completed for this booking', 400)
    }

    const updatedBooking = await booking.findOneAndUpdate(
        { _id: order.notes.bookingId, userId: req.userId },
        { paymentStatus: true },
        { new: true }
    )

    if (!updatedBooking) {
        throw new appError('Booking not found', 404)
    }

    return res.status(200).json({
        success: true,
        message: 'Payment verified successfully'
    })
}

export { createPaymentOrder,verifyPayment }