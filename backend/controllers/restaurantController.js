import Restaurant from '../models/Restaurant.js';
import Table from '../models/Table.js';
import Menu from '../models/Menu.js';
import Hall from '../models/Hall.js';
import { extractImageUrl } from '../utils/imageUtils.js';

export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({});
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (restaurant) {
      res.json(restaurant);
    } else {
      res.status(404).json({ message: 'Restaurant not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createRestaurant = async (req, res) => {
  try {
    const { name, description, address, location, phone, cuisine, openingHours, image } = req.body;
    
    // Use image URL from request body if provided, otherwise use uploaded file
    const imageUrl = image ? extractImageUrl(image) : (req.file ? `/uploads/restaurants/${req.file.filename}` : '');

    const restaurant = await Restaurant.create({
      name,
      description,
      image: imageUrl,
      address,
      location,
      phone,
      cuisine,
      openingHours,
      createdBy: req.user._id,
    });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (restaurant) {
      restaurant.name = req.body.name || restaurant.name;
      restaurant.description = req.body.description || restaurant.description;
      restaurant.address = req.body.address || restaurant.address;
      restaurant.location = req.body.location || restaurant.location;
      restaurant.phone = req.body.phone || restaurant.phone;
      restaurant.cuisine = req.body.cuisine || restaurant.cuisine;
      restaurant.openingHours = req.body.openingHours || restaurant.openingHours;
      restaurant.rating = req.body.rating || restaurant.rating;

      // Update image if provided in request body or uploaded file
      if (req.body.image) {
        restaurant.image = extractImageUrl(req.body.image);
      } else if (req.file) {
        restaurant.image = `/uploads/restaurants/${req.file.filename}`;
      }

      const updatedRestaurant = await restaurant.save();
      res.json(updatedRestaurant);
    } else {
      res.status(404).json({ message: 'Restaurant not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (restaurant) {
      await Restaurant.deleteOne({ _id: req.params.id });
      res.json({ message: 'Restaurant removed' });
    } else {
      res.status(404).json({ message: 'Restaurant not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRestaurantDetails = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    const tables = await Table.find({ restaurant: req.params.id });
    const menu = await Menu.find({ restaurant: req.params.id });
    const halls = await Hall.find({ restaurant: req.params.id });

    res.json({
      restaurant,
      tables,
      menu,
      halls,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
