

// create routes for rooms

import Router from 'express';
import { createRoom,getAllRooms,
    getRoomsById,
    updateRoomById,
    deleteRoomById} from "../controllers/roomController.js"
const roomRoutes = Router();

// Room Routes
roomRoutes.get("/rooms", getAllRooms);
roomRoutes.get("/rooms/:id", getRoomById);
roomRoutes.post("/rooms", createRoom);
roomRoutes.put("/rooms/:id", updateRoomById);
roomRoutes.delete("/rooms/:id", deleteRoomById);

export default roomRoutes