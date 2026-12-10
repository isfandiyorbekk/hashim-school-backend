import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";

dotenv.config();

const app = express();

// RUXSAT BERILGAN SAYTLAR
const allowedOrigins = [
  "http://localhost:5173",
  "https://hashim-school-zeta.vercel.app",
];

// Render Environment'dagi CLIENT_URL ni ham qo'shish
if (process.env.CLIENT_URL) {
  const extraOrigins = process.env.CLIENT_URL.split(",").map((url) =>
    url.trim().replace(/\/$/, ""),
  );

  allowedOrigins.push(...extraOrigins);
}

// CORS SOZLAMASI
app.use(
  cors({
    origin: (origin, callback) => {
      // Brauzerdan tashqari so'rovlar uchun
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("CORS blokladi:", origin);

      return callback(new Error("CORS ruxsat bermadi: " + origin));
    },

    methods: ["GET", "POST", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// JSON
app.use(express.json({ limit: "2mb" }));

// BACKEND TEKSHIRISH
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Robot Shop Backend ishlayapti!",
  });
});

// API ROUTES
app.use("/api/products", productRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/banners", bannerRoutes);

// SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server ${PORT}-portda ishlayapti`);
      console.log("Ruxsat berilgan saytlar:", allowedOrigins);
    });
  } catch (error) {
    console.error("Serverni ishga tushirishda xatolik:", error);
    process.exit(1);
  }
};

startServer();
