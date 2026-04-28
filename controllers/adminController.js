
import prisma from "../config/prismaClient.js";

// Admin Dashboard 
export const adminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalBookings,
      totalRooms,
      availableRooms,
      activeUsers,
      recentBookings,
      revenue
    ] = await Promise.all([
      prisma.user.count(),
      prisma.booking.count(),
      prisma.room.count(),
      prisma.room.count({ where: { isAvailable: true } }),
      prisma.user.count({ where: { isOnline: true } }),
      prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: true,
          room: true
        }
      }),
      prisma.booking.aggregate({
        _sum: { totalPrice: true }
      })
    ]);

    res.status(200).json({
      message: "Admin Dashboard",
      stats: {
        totalUsers,
        totalBookings,
        totalRooms,
        availableRooms,
        activeUsers,
        revenue: revenue._sum.totalPrice || 0
      },
      recentBookings
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Get all users with profile details
export const getAllUsersProfile = async (req, res) => {
  try {
    // 🔹 Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // 🔹 Filtering
    const role = req.query.role;

    // 1. Get users (paginated)
    const users = await prisma.user.findMany({
      skip,
      take: limit,

      where: {
        ...(role && { role })
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,

        bookings: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            status: true,
            totalPrice: true,

            room: {
              select: {
                id: true,
                number: true,
                type: true,

                hotel: {
                  select: {
                    id: true,
                    name: true,
                    location: true
                  }
                }
              }
            },

            payment: {
              select: {
                id: true,
                amount: true,
                status: true
              }
            }
          }
        }
      }
    });

    // 2. Get total users (for pagination metadata)
    const totalUsers = await prisma.user.count({
      where: {
        ...(role && { role })
      }
    });

    res.status(200).json({
      message: "Users retrieved successfully",
      page,
      limit,

      total: totalUsers,
      totalPages: Math.ceil(totalUsers / limit),

      users
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};




// Get updateUserProfileById


export const updateUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const userId = parseInt(id);

    // 1. Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // 2. 🔐 Only SUPER_ADMIN can change roles
    if (role && req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({
        message: "Only SUPER_ADMIN can change roles"
      });
    }

    // 3. Prevent user from changing their own role
    if (req.user.id === userId && role && role !== existingUser.role) {
      return res.status(400).json({
        message: "You cannot change your own role"
      });
    }

    // 4. Check for duplicate email
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email }
      });

      if (emailExists) {
        return res.status(400).json({
          message: "Email already in use"
        });
      }
    }

    // 5. Validate role
    const validRoles = [
      "SUPER_ADMIN",
      "ADMIN",
      "MANAGER",
      "RECEPTIONIST",
      "HOUSEKEEPING",
      "STAFF",
      "GUEST"
    ];

    if (role && !validRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role provided"
      });
    }

    // 6. Update with SELECT (no password returned)
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(role && { role })
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



/// Delete user by ID
export const deleteUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // 1. Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        bookings: true
      }
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 2. Prevent deleting yourself
    if (req.user.id === userId) {
      return res.status(400).json({
        message: "You cannot delete your own account"
      });
    }

    // 3. Prevent deleting SUPER_ADMIN
    if (user.role === "SUPER_ADMIN") {
      return res.status(403).json({
        message: "Cannot delete SUPER_ADMIN"
      });
    }

    // 4. Prevent deleting users with bookings
    if (user.bookings.length > 0) {
      return res.status(400).json({
        message: "Cannot delete user with existing bookings"
      });
    }

    // 5. Delete user
    await prisma.user.delete({
      where: { id: userId }
    });

    res.status(200).json({
      message: "User deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};


///
export const getUsersReport = async (req, res) => {
  try {
    // 1. Total users
    const totalUsers = await prisma.user.count();

    // 2. Users by role
    const usersByRole = await prisma.user.groupBy({
      by: ["role"],
      _count: {
        role: true
      }
    });

    // 3. Date calculations
    const now = new Date();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date();
    weekStart.setDate(now.getDate() - 7);

    const monthStart = new Date();
    monthStart.setMonth(now.getMonth() - 1);

    // 4. New users stats
    const newUsersToday = await prisma.user.count({
      where: {
        createdAt: {
          gte: todayStart
        }
      }
    });

    const newUsersThisWeek = await prisma.user.count({
      where: {
        createdAt: {
          gte: weekStart
        }
      }
    });

    const newUsersThisMonth = await prisma.user.count({
      where: {
        createdAt: {
          gte: monthStart
        }
      }
    });

    // 5. Response
    res.status(200).json({
      message: "Users report generated successfully",

      data: {
        totalUsers,

        usersByRole: usersByRole.map(item => ({
          role: item.role,
          count: item._count.role
        })),

        newUsers: {
          today: newUsersToday,
          thisWeek: newUsersThisWeek,
          thisMonth: newUsersThisMonth
        }
      }
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};


//get users analytics

export const getUsersAnalytics = async (req, res) => {
  try {
    // 🔹 Optional: range filter (7 days default)
    const days = parseInt(req.query.days) || 7;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // =========================
    // 1. USER GROWTH (DAILY)
    // =========================
    const users = await prisma.user.findMany({
      where: {
        createdAt: {
          gte: startDate
        }
      },
      select: {
        createdAt: true
      }
    });

    // Group by date manually (Prisma groupBy on dates is limited)
    const growthMap = {};

    users.forEach(user => {
      const date = user.createdAt.toISOString().split("T")[0];

      if (!growthMap[date]) {
        growthMap[date] = 0;
      }

      growthMap[date]++;
    });

    // Convert to array (for charts)
    const userGrowth = Object.keys(growthMap).map(date => ({
      date,
      count: growthMap[date]
    }));

    // =========================
    // 2. USERS BY ROLE
    // =========================
    const usersByRole = await prisma.user.groupBy({
      by: ["role"],
      _count: {
        role: true
      }
    });

    const roleDistribution = usersByRole.map(item => ({
      role: item.role,
      count: item._count.role
    }));

    // =========================
    // 3. ACTIVE USERS (optional)
    // =========================
    const activeUsers = await prisma.user.count({
      where: {
        bookings: {
          some: {} // users with at least one booking
        }
      }
    });

    // =========================
    // RESPONSE
    // =========================
    res.status(200).json({
      message: "User analytics generated successfully",

      data: {
        rangeInDays: days,

        userGrowth,        // 📈 for line chart
        roleDistribution,  // 🥧 for pie chart
        activeUsers        // 🔢 KPI metric
      }
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
};



// HOTEL MANAGEMENT
export const createHotel = async (req, res) => {
  try {
    const { name, location } = req.body;

    // Basic validation
    if (!name || !location) {
      return res.status(400).json({
        message: "Name and location are required",
      });
    }

    const hotel = await prisma.hotel.create({
  data: {
    name,
    location,
  },
  select: {
    id: true,
    name: true,
    location: true,
    createdAt: true,
  },
});

    res.status(201).json({message: "Hotel created successfully", hotel})} catch (error) {
    res.status(500).json({ message: error.message });
  } };

  
  // Get all hotels
  export const getAllHotels = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const hotels = await prisma.hotel.findMany({
      where: {
        name: {
          contains: search,
          mode: "insensitive",
        },
      },
      skip: (page - 1) * limit,
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    });

    const total = await prisma.hotel.count({
      where: {
        name: {
          contains: search,
          mode: "insensitive",
        },
      },
    });

    res.status(200).json({
      message: "Hotels retrieved successfully",
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      totalHotels: total,
      hotels,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// Update hotel by ID
export const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location } = req.body;  
    if (!name || !location) {
      return res.status(400).json({
        message: "Name and location are required",
      });
    } 

    // Check if hotel exists
    const existingHotel = await prisma.hotel.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingHotel) {
      return res.status(404).json({
        message: "Hotel not found",
      });
    }

    // Update hotel
    const updatedHotel = await prisma.hotel.update({
      where: { id: parseInt(id) },
      data: {
        name: name ?? existingHotel.name,
        location: location ?? existingHotel.location,
      },
    });

    res.status(200).json({
      message: "Hotel updated successfully",
      hotel: updatedHotel,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};



// Deleting hotel by admin 
export const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if hotel exists
    const existingHotel = await prisma.hotel.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingHotel) {
      return res.status(404).json({
        message: "Hotel not found",
      });
    }

    // Delete hotel
    await prisma.hotel.delete({
      where: { id: parseInt(id) },
    });

    res.status(200).json({
      message: "Hotel deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


