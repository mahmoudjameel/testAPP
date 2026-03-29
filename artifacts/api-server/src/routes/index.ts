import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import matchesRouter from "./matches.js";
import chatRouter from "./chat.js";
import roomsRouter from "./rooms.js";
import giftsRouter from "./gifts.js";
import walletRouter from "./wallet.js";
import vipRouter from "./vip.js";
import livestreamRouter from "./livestream.js";
import reportsRouter from "./reports.js";
import notificationsRouter from "./notifications.js";
import agenciesRouter from "./agencies.js";
import gamesRouter from "./games.js";
import adminRouter from "./admin.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/matches", matchesRouter);
router.use("/chat", chatRouter);
router.use("/rooms", roomsRouter);
router.use("/gifts", giftsRouter);
router.use("/wallet", walletRouter);
router.use("/vip", vipRouter);
router.use("/livestream", livestreamRouter);
router.use("/reports", reportsRouter);
router.use("/notifications", notificationsRouter);
router.use("/agencies", agenciesRouter);
router.use("/games", gamesRouter);
router.use("/admin", adminRouter);

export default router;
