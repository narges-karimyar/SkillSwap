import { Router } from "express";
import { archiveBundle, createBundle, createLiveClass, enrollInBundle, listBundles, listLiveClasses, listMyBundles, publishBundle, updateBundle, updateLiveClass } from "../Controllers/courseExtrasController.js";
import { optionalAuth, protect, requirePro } from "../middleware/auth.js";

export const bundleRouter = Router();
bundleRouter.get("/", listBundles);
bundleRouter.get("/mine", protect, requirePro, listMyBundles);
bundleRouter.post("/", protect, requirePro, createBundle);
bundleRouter.patch("/:id", protect, requirePro, updateBundle);
bundleRouter.delete("/:id", protect, requirePro, archiveBundle);
bundleRouter.post("/:id/publish", protect, requirePro, publishBundle);
bundleRouter.post("/:id/enroll", protect, enrollInBundle);

export const liveClassRouter = Router();
liveClassRouter.get("/", optionalAuth, listLiveClasses);
liveClassRouter.post("/courses/:courseId", protect, requirePro, createLiveClass);
liveClassRouter.patch("/:id", protect, requirePro, updateLiveClass);
