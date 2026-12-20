import mongoose from "mongoose";
import Event from "../models/Event.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find()
    .populate("createdBy", "name email")
    .sort({ date: 1 });
  res.json(events);
});

export const getEventById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid event ID");
  }

  const event = await Event.findById(req.params.id).populate("createdBy", "name email");
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  res.json(event);
});

export const createEvent = asyncHandler(async (req, res) => {
  const { title, description, venue, date, price, totalSeats } = req.body;

  if (!title || !venue || !date || price === undefined || !totalSeats) {
    res.status(400);
    throw new Error("title, venue, date, price, and totalSeats are required");
  }

  const event = await Event.create({
    title,
    description: description || "",
    venue,
    date,
    price,
    totalSeats,
    availableSeats: totalSeats,
    createdBy: req.user._id,
  });

  res.status(201).json(event);
});

export const updateEvent = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid event ID");
  }

  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to update this event");
  }

  const { title, description, venue, date, price, totalSeats } = req.body;
  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (venue !== undefined) event.venue = venue;
  if (date !== undefined) event.date = date;
  if (price !== undefined) event.price = price;
  if (totalSeats !== undefined) {
    const bookedSeats = event.totalSeats - event.availableSeats;
    if (totalSeats < bookedSeats) {
      res.status(400);
      throw new Error(`totalSeats cannot be less than already booked seats (${bookedSeats})`);
    }
    event.totalSeats = totalSeats;
    event.availableSeats = totalSeats - bookedSeats;
  }

  const updated = await event.save();
  res.json(updated);
});

export const deleteEvent = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(400);
    throw new Error("Invalid event ID");
  }

  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to delete this event");
  }

  await event.deleteOne();
  res.json({ message: "Event deleted successfully" });
});
