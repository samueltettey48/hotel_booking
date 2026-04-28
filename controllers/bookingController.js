


import prisma from '../config/prismaClient.js';

// ---------------- CREATE BOOKING ----------------
export const createBooking = async (req, res) => {
    try {
        const { userId, roomId, start, end } = req.body;

        const checkIn = new Date(start);
        const checkOut = new Date(end);

        const room = await prisma.room.findUnique({
            where: { id: roomId }
        });

        if (!room) {
            return res.status(404).json({ error: "Room not found" });
        }

        const days = (checkOut - checkIn) / (1000 * 60 * 60 * 24);

        if (days <= 0) {
            return res.status(400).json({ error: "Invalid booking dates" });
        }

        const totalPrice = days * room.price;

        // prevent overlap
        const overlapping = await prisma.booking.findFirst({
            where: {
                roomId,
                status: { not: "CANCELLED" },
                checkIn: { lte: checkOut },
                checkOut: { gte: checkIn }
            }
        });

        if (overlapping) {
            return res.status(400).json({ error: "Room already booked for these dates" });
        }

        const booking = await prisma.booking.create({
            data: {
                userId,
                roomId,
                checkIn,
                checkOut,
                totalPrice,
                status: "PENDING"
            }
        });

        await prisma.room.update({
            where: { id: roomId },
            data: { isAvailable: false }
        });

        res.status(201).json({
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ---------------- GET ALL BOOKINGS ----------------
export const getAllBookings = async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            include: {
                user: true,
                room: true,
                payment: true
            }
        });

        res.status(200).json({
            message: "All bookings retrieved successfully",
            bookings
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ---------------- GET BOOKING BY ID ----------------
export const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: {
                user: true,
                room: true,
                payment: true
            }
        });

        if (!booking) {
            return res.status(404).json({ error: "Booking not found" });
        }

        res.status(200).json({
            message: "Booking retrieved successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ---------------- UPDATE BOOKING (REFACTORED) ----------------
export const updateBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId, roomId, start, end, status } = req.body;

        const existingBooking = await prisma.booking.findUnique({
            where: { id: parseInt(id) }
        });

        if (!existingBooking) {
            return res.status(404).json({ error: "Booking not found" });
        }

        const checkIn = new Date(start);
        const checkOut = new Date(end);

        // get room
        const room = await prisma.room.findUnique({
            where: { id: roomId }
        });

        const days = (checkOut - checkIn) / (1000 * 60 * 60 * 24);

        if (days <= 0) {
            return res.status(400).json({ error: "Invalid booking dates" });
        }

        const totalPrice = days * room.price;

        // prevent overlap (exclude current booking)
        const overlapping = await prisma.booking.findFirst({
            where: {
                roomId,
                id: { not: parseInt(id) },
                status: { not: "CANCELLED" },
                checkIn: { lte: checkOut },
                checkOut: { gte: checkIn }
            }
        });

        if (overlapping) {
            return res.status(400).json({ error: "Room already booked for these dates" });
        }

        const booking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: {
                userId,
                roomId,
                checkIn,
                checkOut,
                totalPrice,
                status
            }
        });

        res.status(200).json({
            message: "Booking updated successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// // ---------------- CANCEL BOOKING (ADDED) ----------------


export const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Find booking with payment
        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: { payment: true }
        });

        if (!booking) {
            return res.status(404).json({ error: "Booking not found" });
        }

        // 2. Ownership check (user or admin)
        if (req.user.role !== "ADMIN" && booking.userId !== req.user.id) {
            return res.status(403).json({
                error: "You can only cancel your own booking"
            });
        }

        // 3. Prevent invalid cancellation
        if (booking.status === "CANCELLED") {
            return res.status(400).json({ error: "Booking already cancelled" });
        }

        if (booking.status === "COMPLETED") {
            return res.status(400).json({ error: "Cannot cancel completed booking" });
        }

        let refundInfo = null;

        // 4. Handle refund ONLY if payment was successful
        if (booking.payment && booking.payment.status === "SUCCESS") {
            const now = new Date();
            const checkIn = new Date(booking.checkIn);

            const hoursBeforeCheckIn = (checkIn - now) / (1000 * 60 * 60);

            let refundAmount = 0;

            // Refund policy
            if (hoursBeforeCheckIn >= 24) {
                refundAmount = booking.payment.amount; // full refund
            } else if (hoursBeforeCheckIn >= 6) {
                refundAmount = booking.payment.amount * 0.5; // partial
            } else {
                refundAmount = 0; // no refund
            }

            // Determine refund status
            let refundStatus = "NONE";

            if (refundAmount === 0) {
                refundStatus = "NONE";
            } else if (refundAmount < booking.payment.amount) {
                refundStatus = "PARTIAL";
            } else {
                refundStatus = "FULL";
            }

            // 5. Update payment (DO NOT change status enum)
            await prisma.payment.update({
                where: { id: booking.payment.id },
                data: {
                    refundedAmount: refundAmount,
                    refundStatus
                }
            });

            // 6. Log refund (only if money is returned)
            if (refundAmount > 0) {
                await prisma.refund.create({
                    data: {
                        paymentId: booking.payment.id,
                        amount: refundAmount,
                        reason: "Booking cancelled",
                        status: "SUCCESS"
                    }
                });
            }

            refundInfo = {
                refundAmount,
                refundStatus
            };
        }

        // 7. Cancel booking
        const updatedBooking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: { status: "CANCELLED" }
        });

        // 8. Free room if no other active bookings exist
        const activeBookings = await prisma.booking.findFirst({
            where: {
                roomId: booking.roomId,
                status: {
                    in: ["PENDING", "CONFIRMED"]
                }
            }
        });

        if (!activeBookings) {
            await prisma.room.update({
                where: { id: booking.roomId },
                data: { isAvailable: true }
            });
        }

        // 9. Response
        res.status(200).json({
            message: "Booking cancelled successfully",
            booking: updatedBooking,
            refund: refundInfo
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// ---------------- DELETE BOOKING ----------------
export const deleteBooking = async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await prisma.booking.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({
            message: "Booking deleted successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


