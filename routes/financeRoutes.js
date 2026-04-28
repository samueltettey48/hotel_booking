
import { Router } from "express";

import { getFinanceOverview } from "../controllers/financeController.js";
import { isAuthenticated, isAdmin } from "../middlewares/authMiddleware.js";


const financeRouter = Router();
// Finance Routes
financeRouter.get("/overview", isAuthenticated, isAdmin, getFinanceOverview);

export default financeRouter;