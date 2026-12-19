import { Router } from "express";
import { asyncH } from "../../middleware/index.js";
import { getDonorSearchResults } from "./donor-search.controller.js";

export const donorSearchRouter = Router();

donorSearchRouter.get("/donors/search", asyncH(getDonorSearchResults));
