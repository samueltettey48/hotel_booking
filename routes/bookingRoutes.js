

import { Router } from "express";
import {
    createBooking,
    deleteBooking,
    getAllBookings,
    getBookingById,
    updateBooking,
    cancelBooking
} from "../controllers/bookingController.js";

import { isAuthenticated, isAdmin } from "../middlewares/authMiddleware.js";

const bookingRouter = Router();

// ---------------- BOOKING ROUTES ----------------

// Create booking (User)
bookingRouter.post("/", isAuthenticated, createBooking);

// Get all bookings (Admin)
bookingRouter.get("/", isAuthenticated, isAdmin, getAllBookings);

// Get single booking (User/Admin)
bookingRouter.get("/:id", isAuthenticated, getBookingById);

// Update booking (User/Admin)
bookingRouter.put("/:id", isAuthenticated, updateBooking);

// Cancel booking (User/Admin)
bookingRouter.patch("/:id/cancel", isAuthenticated, cancelBooking);

// Delete booking (Admin only)
bookingRouter.delete("/:id", isAuthenticated, isAdmin, deleteBooking);

export default bookingRouter;