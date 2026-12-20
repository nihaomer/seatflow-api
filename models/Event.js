import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, default: "" },
    venue: { type: String, required: [true, "Venue is required"], trim: true },
    date: { type: Date, required: [true, "Date is required"] },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    totalSeats: { type: Number, required: [true, "Total seats required"], min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
