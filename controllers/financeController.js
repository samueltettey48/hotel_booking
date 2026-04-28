

import prisma from "../config/prismaClient.js";

// ---------------- ADMIN FINANCE DASHBOARD ----------------
export const getFinanceOverview = async (req, res) => {
    try {
        // 1. All successful payments (earnings)
        const payments = await prisma.payment.findMany({
            where: {
                status: "PAID"
            }
        });

        const totalEarnings = payments.reduce(
            (sum, payment) => sum + payment.amount,
            0
        );

        // 2. All refunded payments
        const refunds = await prisma.payment.findMany({
            where: {
                status: "REFUNDED"
            }
        });

        const totalRefunds = refunds.reduce(
            (sum, refund) => sum + refund.amount,
            0
        );

        // 3. Net profit
        const netProfit = totalEarnings - totalRefunds;

        // 4. Booking stats
        const totalBookings = await prisma.booking.count();

        const cancelledBookings = await prisma.booking.count({
            where: { status: "CANCELLED" }
        });

        const completedBookings = await prisma.booking.count({
            where: { status: "COMPLETED" }
        });

        res.status(200).json({
            message: "Finance dashboard retrieved successfully",
            data: {
                totalEarnings,
                totalRefunds,
                netProfit,
                totalBookings,
                cancelledBookings,
                completedBookings
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};