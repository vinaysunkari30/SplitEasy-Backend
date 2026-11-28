import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

import connectDB from "./config/db.js";
import personRoutes from "./routes/personRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

app.get("/", (req, res) => {
  res.send("SplitEasy Server is running!");
});

// routes
app.use("/api/people", personRoutes);
app.use("/api/expenses", expenseRoutes);
