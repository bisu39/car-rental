import { useContext, useEffect } from "react"
import { AppContext } from "../context/AppContext.jsx"
import { toast } from "react-toastify"
import axios from "axios"

const Bookings = () => {
  const { getBookings, bookings, backendUrl, token } = useContext(AppContext)
  const dateFormator = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "2-digit"
    })
  }
  const rentalPeriodCalculator = (data) => {
    const totalDays = Math.ceil((new Date(data.returnDate) - new Date(data.rentalDate)) / (1000 * 60 * 60 * 24));
    return totalDays
  }
  const totalRentCalulator = (days, rate) => {
    return days * rate
  }
  const handlePayment = async (booking) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/user/bookings/payment-orders`,
        { bookingId: booking._id },
        { headers: { token } }
      )
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Car Rental",
        description: "Car Rental Payment",
        order_id: data.order.id,
        handler: async function (response) {
          try {
            const { data: verification } = await axios.post(
              `${backendUrl}/user/bookings/verify-payment`,
              response,
              { headers: { token } }
            )

            if (verification.success) {
              toast.success('Payment successful!')
              await getBookings()
            }
          } catch (error) {
            console.error(error)
            toast.error(error.response?.data?.message || "Payment verification failed")
          }
        },
      };
      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', function (response) {
        console.error('Payment Failed:', response.error);
        toast.error(response.error?.description || 'Payment failed!');
      });
      razorpay.open();

    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Unexpected error occurred")
    }
  }
  useEffect(() => { getBookings() }, [])
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-black sm:text-3xl">My Bookings</h1>
        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Review your rental details and booking status.
        </p>
      </div>
      {bookings.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-lg">
          <table className="w-full min-w-250 border-collapse text-left">
            <thead className="bg-[#F9F9F9] text-sm text-gray-600">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold">Booked On</th>
                <th scope="col" className="px-5 py-4 font-semibold">Vehicle</th>
                <th scope="col" className="px-5 py-4 font-semibold">Rental Period</th>
                <th scope="col" className="px-5 py-4 font-semibold">Locations</th>
                <th scope="col" className="px-5 py-4 font-semibold">Total Amount</th>
                <th scope="col" className="px-5 py-4 font-semibold">Payment</th>
                <th scope="col" className="px-5 py-4 font-semibold">Status</th>
                <th scope="col" className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {bookings.map((item) => (
                <tr key={item._id} className="transition-colors hover:bg-[#FAFAFA]">
                  <td className="whitespace-nowrap px-5 py-5 text-gray-600">
                    {dateFormator(item.createdAt)}
                  </td>
                  <td className="px-5 py-5">
                    <p className="font-semibold text-gray-900">
                      {item.selectCar?.brand} {item.selectCar?.model}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      ₹{item.selectCar?.pricePerDay} / day
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-5 text-gray-600">
                    {dateFormator(item.rentalDate)} – {dateFormator(item.returnDate)}
                  </td>
                  <td className="px-5 py-5 text-gray-600">
                    <p>{item.rentalLocation}</p>
                    <p className="mt-1 text-xs text-gray-500">to {item.returnLocation}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-5 font-semibold text-theme">
                    ₹{totalRentCalulator(rentalPeriodCalculator(item), item.selectCar?.pricePerDay)}
                  </td>
                  <td className="px-5 py-5">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.paymentStatus ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                      {item.paymentStatus ? "Paid" : "Not Paid"}
                    </span>
                  </td>
                  <td className="px-5 py-5">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.status ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {item.status ? "Completed" : "Pending"}
                    </span>
                  </td>
                  <td className="px-5 py-5">
                    <button
                      onClick={() => handlePayment(item)}
                      type="button"
                      disabled={item.paymentStatus}
                      className="whitespace-nowrap rounded-xl bg-button px-4 py-2 font-semibold text-white transition-colors hover:bg-[#e88d08] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                    >
                      {item.paymentStatus ? "Paid" : "Pay Online"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-[#F9F9F9] px-6 py-12 text-center">
          <p className="text-lg font-semibold text-gray-800">No bookings yet</p>
          <p className="mt-2 text-sm text-gray-500">
            Your car reservations will appear here once you book.
          </p>
        </div>
      )}
    </section>
  )
}

export default Bookings
