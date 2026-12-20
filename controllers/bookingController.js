import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createBooking = asyncHandler(async (req, res) => {
  const { eventId, seatsCount } = req.body;
  const count = Number(seatsCount);

  if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
    res.status(400);
    throw new Error("Valid eventId is required");
  }

  if (!Number.isInteger(count) || count < 1) {
    res.status(400);
    throw new Error("seatsCount must be a positive integer");
  }

  const event = await Event.findById(eventId);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  if (event.availableSeats < count) {
    res.status(400);
    throw new Error("Not enough seats available");
  }

  const totalAmount = event.price * count;
  event.availableSeats -= count;
  await event.save();

  const booking = await Booking.create({
    user: req.user._id,
    event: event._id,
    seatsCount: count,
    totalAmount,
    status: "booked",
  });

  const populated = await booking.populate("event", "title venue date price");
  res.status(201).json(populated);
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("event", "title venue date price")
    .sort({ createdAt: -1 });
  res.json(bookings);
});

export const cancelBooking = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid booking ID");
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to cancel this booking");
  }

  if (booking.status === "cancelled") {
    res.status(400);
    throw new Error("Booking is already cancelled");
  }

  booking.status = "cancelled";
  await booking.save();

  const event = await Event.findById(booking.event);
  if (event) {
    event.availableSeats += booking.seatsCount;
    await event.save();
  }

  res.json(booking);
});
