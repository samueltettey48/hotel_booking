import { Router } from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";

// USER
import {
  getAllUsersProfile,
  updateUserById,
  deleteUserById,
  getUsersReport,
  getUsersAnalytics
} from "../controllers/userController.js";

// HOTEL
import {
  createHotel,
  getAllHotels,
  updateHotel,
  deleteHotel
} from "../controllers/hotelController.js";

// ROOM
import {
  createRoom,
  getAllRooms,
  updateRoom,
  deleteRoom,
  updateRoomStatus
} from "../controllers/roomController.js";

// BOOKING
import {
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking
} from "../controllers/bookingController.js";

// PAYMENT
import {
  getAllPayments,
  getPaymentById,
  refundPayment
} from "../controllers/paymentController.js";

// FINANCE
import {
  getFinanceOverview,
  getRevenueAnalytics
} from "../controllers/financeController.js";

// DASHBOARD
import { getAdminDashboardStats } from "../controllers/dashboardController.js";

const adminRouter = Router();

// 🔐 Protect all admin routes
adminRouter.use(isAuthenticated, authorizeRoles("ADMIN", "SUPER_ADMIN"));

// ---------------- DASHBOARD ----------------
adminRouter.get("/dashboard", getAdminDashboardStats);

// ---------------- USER MANAGEMENT ----------------
adminRouter.get("/users", getAllUsersProfile);
adminRouter.put("/users/:id", updateUserById);
adminRouter.delete("/users/:id", deleteUserById);
adminRouter.get("/users/report", getUsersReport);
adminRouter.get("/analytics/users", getUsersAnalytics);

// ---------------- HOTEL MANAGEMENT ----------------
adminRouter.post("/hotels", createHotel);
adminRouter.get("/hotels", getAllHotels);
adminRouter.put("/hotels/:id", updateHotel);
adminRouter.delete("/hotels/:id", deleteHotel);

// ---------------- ROOM MANAGEMENT ----------------
adminRouter.post("/rooms", createRoom);
adminRouter.get("/rooms", getAllRooms);
adminRouter.put("/rooms/:id", updateRoom);
adminRouter.delete("/rooms/:id", deleteRoom);
adminRouter.put("/rooms/:id/status", updateRoomStatus);

// ---------------- BOOKING MANAGEMENT ----------------
adminRouter.get("/bookings", getAllBookings);
adminRouter.get("/bookings/:id", getBookingById);
adminRouter.put("/bookings/:id/status", updateBookingStatus);
adminRouter.put("/bookings/:id/cancel", cancelBooking);

// ---------------- PAYMENT MANAGEMENT ----------------
adminRouter.get("/payments", getAllPayments);
adminRouter.get("/payments/:id", getPaymentById);
adminRouter.post("/payments/:id/refund", refundPayment);

// ---------------- FINANCE ----------------
adminRouter.get("/finance", getFinanceOverview);
adminRouter.get("/analytics/revenue", getRevenueAnalytics);

export default adminRouter;