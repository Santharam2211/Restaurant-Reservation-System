import { useState, useEffect } from 'react';
import axios from '../api/axios';
import { Calendar, Clock, Users, MapPin } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';

const MyBookings = () => {
  const [activeTab, setActiveTab] = useState('reservations');
  const [reservations, setReservations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [hallBookings, setHallBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payContext, setPayContext] = useState({ open: false });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const [resData, ordersData, hallsData, paymentsData] = await Promise.all([
        axios.get('/reservations/user'),
        axios.get('/orders/user'),
        axios.get('/hall-bookings/user'),
        axios.get('/payments/user'),
      ]);

      // Filter out any reservations/orders/bookings with missing restaurant data
      const validReservations = resData.data.filter(reservation => 
        reservation.restaurant && reservation.restaurant.name
      );
      const validOrders = ordersData.data.filter(order => 
        order.restaurant && order.restaurant.name
      );
      const validHallBookings = hallsData.data.filter(booking => 
        booking.restaurant && booking.restaurant.name && booking.hall && booking.hall.name
      );

      setReservations(validReservations);
      setOrders(validOrders);
      setHallBookings(validHallBookings);
      setPayments(paymentsData.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      // Set empty arrays on error to prevent further issues
      setReservations([]);
      setOrders([]);
      setHallBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentFor = (type, referenceId) => payments.find(p => p.type === type && p.referenceId === referenceId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Bookings</h1>

        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {['reservations', 'orders', 'halls'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-orange-600 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'reservations' && (
              <div className="space-y-4">
                {reservations.length === 0 ? (
                  <p className="text-gray-600 text-center py-8">No reservations found</p>
                ) : (
                  reservations.map((reservation) => (
                    <div key={reservation._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {reservation.restaurant?.name || 'Restaurant Not Found'}
                          </h3>
                          <p className="text-sm text-gray-600 flex items-center mt-1">
                            <MapPin className="h-4 w-4 mr-1" />
                            {reservation.restaurant?.location || 'Location not available'}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                          {reservation.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-700">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-orange-600" />
                          {new Date(reservation.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2 text-orange-600" />
                          {reservation.time}
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-orange-600" />
                          {reservation.guests} guests
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Reservation ID:</span> {reservation.reservationId}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Table:</span> {reservation.table?.tableNumber || 'Table not available'}
                        </p>
                        {reservation.isPaid && (() => {
                          const pay = getPaymentFor('reservation', reservation.reservationId);
                          if (!pay) return null;
                          const filename = `receipt-${pay.paymentId}.pdf`;
                          const href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payments/receipt/${filename}`;
                          return (
                            <div className="mt-3">
                              <a href={href} download={filename} className="inline-flex px-3 py-2 text-xs bg-green-600 text-white rounded-md hover:bg-green-700">Download Receipt</a>
                            </div>
                          );
                        })()}
                      </div>
                      {!reservation.isPaid && (
                        <div className="mt-3">
                          <button
                            className="px-4 py-2 text-sm bg-orange-600 text-white rounded-md hover:bg-orange-700"
                            onClick={() => setPayContext({
                              open: true,
                              amount: 0,
                              type: 'reservation',
                              referenceId: reservation.reservationId,
                              restaurant: reservation.restaurant,
                              items: [{ name: `Table Reservation (${reservation.table?.tableNumber || ''})`, price: 0, quantity: 1 }],
                            })}
                          >
                            Pay
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-gray-600 text-center py-8">No orders found</p>
                ) : (
                  orders.map((order) => (
                    <div key={order._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {order.restaurant?.name || 'Restaurant Not Found'}
                          </h3>
                          <p className="text-sm text-gray-600">Order ID: {order.orderId}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="space-y-2 mb-3">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-gray-700">
                              {item?.name || 'Unknown Item'} x {item?.quantity || 0}
                            </span>
                            <span className="text-gray-900 font-medium">
                              ₹{((item?.price || 0) * (item?.quantity || 0)).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                        <span className="text-sm text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-lg font-bold text-orange-600">
                          ₹{order.totalAmount.toFixed(2)}
                        </span>
                      </div>
                      {order.isPaid && (() => {
                        const pay = getPaymentFor('order', order.orderId);
                        if (!pay) return null;
                        const filename = `receipt-${pay.paymentId}.pdf`;
                        const href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payments/receipt/${filename}`;
                        return (
                          <div className="mt-3">
                            <a href={href} download={filename} className="inline-flex px-3 py-2 text-xs bg-green-600 text-white rounded-md hover:bg-green-700">Download Receipt</a>
                          </div>
                        );
                      })()}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'halls' && (
              <div className="space-y-4">
                {hallBookings.length === 0 ? (
                  <p className="text-gray-600 text-center py-8">No hall bookings found</p>
                ) : (
                  hallBookings.map((booking) => (
                    <div key={booking._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {booking.hall?.name || 'Hall Not Found'}
                          </h3>
                          <p className="text-sm text-gray-600">{booking.restaurant?.name || 'Restaurant Not Found'}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-700 mb-3">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-orange-600" />
                          {new Date(booking.eventDate).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2 text-orange-600" />
                          {booking.eventTime}
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-orange-600" />
                          {booking.guests} guests
                        </div>
                      </div>
                      <div className="pt-3 border-t border-gray-100">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Booking ID:</span> {booking.bookingId}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Event:</span> {booking.eventType}
                            </p>
                          </div>
                          <span className="text-lg font-bold text-orange-600">
                            ₹{booking.totalAmount}
                          </span>
                        </div>
                        {booking.isPaid && (() => {
                          const pay = getPaymentFor('hallBooking', booking.bookingId);
                          if (!pay) return null;
                          const filename = `receipt-${pay.paymentId}.pdf`;
                          const href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payments/receipt/${filename}`;
                          return (
                            <div className="mt-3">
                              <a href={href} download={filename} className="inline-flex px-3 py-2 text-xs bg-green-600 text-white rounded-md hover:bg-green-700">Download Receipt</a>
                            </div>
                          );
                        })()}
                        </div>
                        {!booking.isPaid && (
                          <div className="mt-3">
                            <button
                              className="px-4 py-2 text-sm bg-orange-600 text-white rounded-md hover:bg-orange-700"
                              onClick={() => setPayContext({
                                open: true,
                                amount: booking.totalAmount,
                                type: 'hallBooking',
                                referenceId: booking.bookingId,
                                restaurant: booking.restaurant,
                                items: [{ name: `${booking.hall?.name || 'Hall'} Booking`, price: booking.totalAmount, quantity: 1 }],
                              })}
                            >
                              Pay
                            </button>
                          </div>
                        )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {payContext.open && (
        <PaymentModal
          isOpen={payContext.open}
          onClose={() => setPayContext({ open: false })}
          amount={payContext.amount}
          type={payContext.type}
          referenceId={payContext.referenceId}
          restaurant={payContext.restaurant}
          items={payContext.items}
          onSuccess={() => {
            setPayContext({ open: false });
            fetchBookings();
          }}
        />
      )}
    </div>
  );
};

export default MyBookings;
