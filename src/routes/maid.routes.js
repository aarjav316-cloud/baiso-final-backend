import { createMaid, getAllMaids, getMyMaidListing, updateMaidListing } from "../controllers/maid.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import express from "express";

const router = express.Router();

router.get("/", authMiddleware, getAllMaids);

// Protected "my" routes — must be before /:id
router.post("/", authMiddleware, createMaid);
router.get("/me/listing", authMiddleware, getMyMaidListing);
router.put("/me/listing", authMiddleware, updateMaidListing);

export default router;
