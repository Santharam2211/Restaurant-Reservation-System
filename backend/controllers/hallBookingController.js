import HallBooking from '../models/HallBooking.js';
import Hall from '../models/Hall.js';

const generateBookingId = () => {
  return 'HB' + Date.now() + Math.floor(Math.random() * 1000);
};

export const createHallBooking = async (req, res) => {
  try {
    const { restaurant, hall, eventDate, eventTime, guests, eventType, specialRequests, totalAmount } = req.body;

    const bookingId = generateBookingId();

    const booking = await HallBooking.create({
      user: req.user._id,
      restaurant,
      hall,
      bookingId,
      eventDate,
      eventTime,
      guests,
      eventType,
      specialRequests,
      totalAmount,
    });

    await Hall.findByIdAndUpdate(hall, { status: 'booked' });

    const populatedBooking = await HallBooking.findById(booking._id)
      .populate('restaurant')
      .populate('hall')
      .populate('user', 'name email phone');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserHallBookings = async (req, res) => {
  try {
    const bookings = await HallBooking.find({ user: req.user._id })
      .populate('restaurant')
      .populate('hall')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllHallBookings = async (req, res) => {
  try {
    const bookings = await HallBooking.find({})
      .populate('restaurant')
      .populate('hall')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateHallBookingStatus = async (req, res) => {
  try {
    const booking = await HallBooking.findById(req.params.id);

    if (booking) {
      booking.status = req.body.status;

      if (req.body.status === 'cancelled' || req.body.status === 'completed') {
        await Hall.findByIdAndUpdate(booking.hall, { status: 'available' });
      }

      const updatedBooking = await booking.save();
      res.json(updatedBooking);
    } else {
      res.status(404).json({ message: 'Hall booking not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHallBookingById = async (req, res) => {
  try {
    const booking = await HallBooking.findById(req.params.id)
      .populate('restaurant')
      .populate('hall')
      .populate('user', 'name email phone');

    if (booking) {
      res.json(booking);
    } else {
      res.status(404).json({ message: 'Hall booking not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
