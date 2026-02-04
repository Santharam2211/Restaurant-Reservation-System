import Reservation from '../models/Reservation.js';
import Table from '../models/Table.js';

const generateReservationId = () => {
  return 'RES' + Date.now() + Math.floor(Math.random() * 1000);
};

export const createReservation = async (req, res) => {
  try {
    const { restaurant, table, date, time, guests, specialRequests } = req.body;

    const reservationId = generateReservationId();

    const reservation = await Reservation.create({
      user: req.user._id,
      restaurant,
      table,
      reservationId,
      date,
      time,
      guests,
      specialRequests,
    });

    await Table.findByIdAndUpdate(table, { status: 'reserved' });

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('restaurant')
      .populate('table')
      .populate('user', 'name email phone');

    res.status(201).json(populatedReservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate('restaurant')
      .populate('table')
      .sort({ createdAt: -1 });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({})
      .populate('restaurant')
      .populate('table')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateReservationStatus = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (reservation) {
      reservation.status = req.body.status;

      if (req.body.status === 'cancelled' || req.body.status === 'completed') {
        await Table.findByIdAndUpdate(reservation.table, { status: 'available' });
      }

      const updatedReservation = await reservation.save();
      res.json(updatedReservation);
    } else {
      res.status(404).json({ message: 'Reservation not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getReservationById = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('restaurant')
      .populate('table')
      .populate('user', 'name email phone');

    if (reservation) {
      res.json(reservation);
    } else {
      res.status(404).json({ message: 'Reservation not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
