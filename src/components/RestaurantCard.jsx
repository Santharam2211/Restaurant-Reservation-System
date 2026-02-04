import { MapPin, Star, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

const RestaurantCard = ({ restaurant }) => {
  const imageUrl = restaurant.image.startsWith('http')
    ? restaurant.image
    : `http://localhost:5000${restaurant.image}`;

  return (
    <Link to={`/restaurant/${restaurant._id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
        <div className="h-48 overflow-hidden">
          <img
            src={imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <h3 className="text-xl font-bold text-gray-900 mb-2">{restaurant.name}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{restaurant.description}</p>

          <div className="flex items-center text-gray-600 text-sm mb-2">
            <MapPin className="h-4 w-4 mr-1 text-orange-600" />
            <span>{restaurant.location}</span>
          </div>

          <div className="flex items-center text-gray-600 text-sm mb-2">
            <Phone className="h-4 w-4 mr-1 text-orange-600" />
            <span>{restaurant.phone}</span>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center">
              <Star className="h-5 w-5 text-yellow-500 fill-current" />
              <span className="ml-1 text-gray-700 font-medium">{restaurant.rating}</span>
            </div>
            <span className="text-sm text-gray-500">{restaurant.cuisine}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
