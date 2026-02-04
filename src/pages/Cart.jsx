import { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { Trash2, Plus, Minus } from 'lucide-react';
import axios from '../api/axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import PaymentModal from '../components/PaymentModal';

const Cart = () => {
  const { cart, restaurant, updateQuantity, removeFromCart, getTotal, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPay, setShowPay] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setLoading(true);
    try {
      const orderData = {
        restaurant: restaurant._id,
        items: cart.map(item => ({
          menuItem: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        totalAmount: getTotal(),
        deliveryType: 'dine-in',
      };

      const { data: order } = await axios.post('/orders', orderData);
      setCreatedOrder(order);
      setShowPay(true);
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <button
            onClick={() => navigate('/')}
            className="bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700"
          >
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Cart</h1>

        {restaurant && (
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <h2 className="font-semibold text-gray-900">{restaurant.name}</h2>
            <p className="text-sm text-gray-600">{restaurant.location}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm">
          {cart.map((item) => (
            <div key={item._id} className="flex items-center p-4 border-b last:border-b-0">
              <img
                src={(() => {
                  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                  const SERVER_BASE = API_BASE.replace(/\/?api\/?$/, '');
                  if (!item?.image) return `${SERVER_BASE}/uploads/placeholder.png`;
                  if (/^https?:\/\//i.test(item.image)) return item.image;
                  const path = item.image.startsWith('/') ? item.image : `/${item.image}`;
                  return `${SERVER_BASE}${path}`;
                })()}
                alt={item.name}
                className="w-20 h-20 object-cover rounded"
              />
              <div className="flex-1 ml-4">
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="text-orange-600 font-medium">₹{item.price}</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                  className="p-1 border border-gray-300 rounded hover:bg-gray-50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-medium">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  className="p-1 border border-gray-300 rounded hover:bg-gray-50"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  onClick={() => removeFromCart(item._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded ml-2"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}

          <div className="p-6 bg-gray-50">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-orange-600">₹{getTotal().toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-orange-600 text-white py-3 rounded-md hover:bg-orange-700 font-medium disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Proceed to Checkout'}
            </button>
          </div>
        </div>
      </div>
      {showPay && createdOrder && (
        <PaymentModal
          isOpen={showPay}
          onClose={() => setShowPay(false)}
          amount={getTotal()}
          type="order"
          referenceId={createdOrder.orderId}
          restaurant={restaurant}
          items={cart.map(i => ({ name: i.name, price: i.price, quantity: i.quantity }))}
          onSuccess={() => {
            clearCart();
            navigate('/my-bookings');
          }}
        />
      )}
    </div>
  );
};

export default Cart;
