import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

//root route check
app.get("/", (req, res) => {
  res.send("API running");
});


app.listen(5000, () => {
  console.log("Server running on port 5000");
});