


// Create a new router for hotel-related routes
import Router from 'express';
import { createHotel, 
    getAllHotels,
     getHotelById, 
     updateHotelById,
    deleteHotelById } from '../controllers/hotelController.js';
const hotelRoutes = Router();

// Hotel Routes
hotelRoutes.get("/hotels", getAllHotels);
hotelRoutes.get("/hotels/:id", getHotelById);
hotelRoutes.post("/hotels", createHotel);
hotelRoutes.put("/hotels/:id", updateHotelById);
hotelRoutes.delete("/hotels/:id", deleteHotelById);

export default hotelRoutes