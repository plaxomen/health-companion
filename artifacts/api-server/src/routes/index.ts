import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import appointmentsRouter from "./appointments";
import labsRouter from "./labs";
import prescriptionsRouter from "./prescriptions";
import adherenceRouter from "./adherence";
import pharmaciesRouter from "./pharmacies";
import careTeamRouter from "./careTeam";
import emergencyRouter from "./emergency";
import metricsRouter from "./metrics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(appointmentsRouter);
router.use(labsRouter);
router.use(prescriptionsRouter);
router.use(adherenceRouter);
router.use(pharmaciesRouter);
router.use(careTeamRouter);
router.use(emergencyRouter);
router.use(metricsRouter);

export default router;
