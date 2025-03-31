import express from "express";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";


dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());


// routes go here, e.g. app.use("/auth", authRoutes);

export default app;
