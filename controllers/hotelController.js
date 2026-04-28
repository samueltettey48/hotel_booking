

import prisma from "../config/@prisma/client.js";

// Create a new hotel
export const createHotel = async (req, res) => {
  try {
    const { name, location } = req.body;

    const hotel = await prisma.hotel.create({
      data: { name, location },
    });

    res.status(201).json(hotel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all hotels
export const getAllHotels = async (req, res) => {
  try {
    const hotels = await prisma.hotel.findMany({
      include: {
        room: true,
      },
    });

    res.status(200).json(hotels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get hotel by ID
export const getHotelById = async (req, res) => {
  try {
    const { id } = req.params;

    const hotel = await prisma.hotel.findUnique({
      where: { id: parseInt(id) },
      include: {
        room: true,
      },
    });

    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }

    res.status(200).json(hotel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update hotel by ID
export const updateHotelById = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location } = req.body;

    const hotel = await prisma.hotel.update({
      where: { id: parseInt(id) },
      data: { name, location },
    });

    res.status(200).json(hotel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete hotel by ID
export const deleteHotelById = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.hotel.delete({
      where: { id: parseInt(id) },
    });

    res.status(200).json({ message: "Hotel deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};