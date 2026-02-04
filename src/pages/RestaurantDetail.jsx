import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-hot-toast';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Phone, Clock, Plus } from 'lucide-react';
import ReservationModal from '../components/ReservationModal';
import HallBookingModal from '../components/HallBookingModal';

const RestaurantDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu');
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showHallModal, setShowHallModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedHall, setSelectedHall] = useState(null);

  useEffect(() => {
    fetchRestaurantDetails();
  }, [id]);

  const fetchRestaurantDetails = async () => {
    try {
      const { data } = await axios.get(`/restaurants/${id}/details`);
      setData(data);
    } catch (error) {
      console.error('Error fetching restaurant details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }
    addToCart(item, data.restaurant);
  };

  const handleReserveTable = (table) => {
    if (!user) {
      toast.error('Please login to reserve a table');
      return;
    }
    setSelectedTable(table);
    setShowReservationModal(true);
  };

  const handleBookHall = (hall) => {
    if (!user) {
      toast.error('Please login to book a hall');
      return;
    }
    setSelectedHall(hall);
    setShowHallModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!data) return null;

  const imageUrl = data.restaurant.image.startsWith('http')
    ? data.restaurant.image
    : `http://localhost:5000${data.restaurant.image}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-96">
        <img
          src={imageUrl}
          alt={data.restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 w-full">
            <h1 className="text-4xl font-bold text-white mb-2">{data.restaurant.name}</h1>
            <div className="flex flex-wrap gap-4 text-white text-sm">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                {data.restaurant.address}
              </div>
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-1" />
                {data.restaurant.phone}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {data.restaurant.openingHours}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {['menu', 'tables', 'halls'].map((tab) => (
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
            {activeTab === 'menu' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.menu.map((item) => (
                  <div key={item._id} className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                    <img
                      src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <span className={`px-2 py-1 text-xs rounded ${item.isVeg ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {item.isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-orange-600">₹{item.price}</span>
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 flex items-center space-x-1"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'tables' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.tables.map((table) => (
                  <div key={table._id} className="border rounded-lg overflow-hidden">
                    <img
                      src={table.image.startsWith('http') ? table.image : `http://localhost:5000${table.image}`}
                      alt={`Table ${table.tableNumber}`}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Table {table.tableNumber}</h3>
                      <p className="text-sm text-gray-600 mb-2">Capacity: {table.capacity} guests</p>
                      <p className="text-sm text-gray-600 mb-3">Type: {table.type}</p>
                      <button
                        onClick={() => handleReserveTable(table)}
                        disabled={table.status !== 'available'}
                        className={`w-full py-2 rounded-md ${
                          table.status === 'available'
                            ? 'bg-orange-600 text-white hover:bg-orange-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {table.status === 'available' ? 'Reserve Table' : 'Not Available'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'halls' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.halls.map((hall) => (
                  <div key={hall._id} className="border rounded-lg overflow-hidden">
                    <img
                      src={hall.image.startsWith('http') ? hall.image : `http://localhost:5000${hall.image}`}
                      alt={hall.name}
                      className="w-full h-64 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 text-lg mb-2">{hall.name}</h3>
                      <p className="text-sm text-gray-600 mb-3">{hall.description}</p>
                      <div className="mb-3">
                        <p className="text-sm text-gray-700">Capacity: {hall.capacity} guests</p>
                        <p className="text-sm text-gray-700">Type: {hall.type}</p>
                      </div>
                      {hall.amenities && hall.amenities.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700 mb-1">Amenities:</p>
                          <div className="flex flex-wrap gap-1">
                            {hall.amenities.map((amenity, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                {amenity}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-orange-600">₹{hall.pricePerDay}/day</span>
                        <button
                          onClick={() => handleBookHall(hall)}
                          disabled={hall.status !== 'available'}
                          className={`px-4 py-2 rounded-md ${
                            hall.status === 'available'
                              ? 'bg-orange-600 text-white hover:bg-orange-700'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {hall.status === 'available' ? 'Book Hall' : 'Not Available'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showReservationModal && (
        <ReservationModal
          restaurant={data.restaurant}
          table={selectedTable}
          onClose={() => setShowReservationModal(false)}
        />
      )}

      {showHallModal && (
        <HallBookingModal
          restaurant={data.restaurant}
          hall={selectedHall}
          onClose={() => setShowHallModal(false)}
        />
      )}
    </div>
  );
};

export default RestaurantDetail;
