import prisma from "../config/prismaClient.js";

// ---------------- CREATE ROOM ----------------
export const createRoom = async (req, res) => {
  try {
    const { hotelId, number, price, type } = req.body;

    if (!hotelId || !number || !price || !type) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const room = await prisma.room.create({
      data: {
        hotelId,
        number,
        price,
        type,
      },
    });

    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



// ---------------- GET ALL ROOMS ----------------
export const getAllRooms = async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        hotel: true,
        bookings: {
          include: {
            user: true,
            payment: true
          }
        }
      }
    });

    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ---------------- GET ROOM BY ID ----------------
export const getRoomsById = async (req, res) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        hotel: true,
        booking: true,
      },
    });

    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ---------------- UPDATE ROOM ----------------
export const updateRoomById = async (req, res) => {
  try {
    const { id } = req.params;
    const { hotelId, number, price, type } = req.body;

    const existingRoom = await prisma.room.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingRoom) {
      return res.status(404).json({ error: "Room not found" });
    }

    const updatedRoom = await prisma.room.update({
      where: { id: parseInt(id) },
      data: {
        hotelId,
        number,
        price,
        type,
      },
    });

    res.status(200).json(updatedRoom);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ---------------- DELETE ROOM ----------------
export const deleteRoomById = async (req, res) => {
  try {
    const { id } = req.params;

    const existingRoom = await prisma.room.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingRoom) {
      return res.status(404).json({ error: "Room not found" });
    }

    await prisma.room.delete({
      where: { id: parseInt(id) },
    });

    res.status(200).json({ message: "Room deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};