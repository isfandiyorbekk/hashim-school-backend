import express from "express";
import jwt from "jsonwebtoken";
import Banner from "../models/Banner.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// ADMIN LOGIN
router.post("/admin/login", (req, res) => {
  try {
    const { login, password } = req.body;

    if (
      login !== process.env.ADMIN_LOGIN ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.status(401).json({
        success: false,
        message: "Login yoki parol noto'g'ri!",
      });
    }

    const token = jwt.sign(
      { role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Admin tizimga kirdi!",
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server xatosi",
    });
  }
});

// BARCHA BANNERLARNI OLISH — OCHIQ
router.get("/", async (req, res) => {
  try {
    const banners = await Banner.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      banners,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Bannerlarni olishda xatolik!",
    });
  }
});

// YANGI BANNER QO'SHISH — FAQAT ADMIN
router.post("/", adminAuth, async (req, res) => {
  try {
    const { image, title, link } = req.body;

    if (!image || !image.trim()) {
      return res.status(400).json({
        success: false,
        message: "Banner rasmi kerak!",
      });
    }

    const banner = await Banner.create({
      image: image.trim(),
      title: title || "",
      link: link || "",
    });

    res.status(201).json({
      success: true,
      message: "Banner muvaffaqiyatli qo'shildi!",
      banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Banner qo'shishda xatolik!",
    });
  }
});

// BANNERNI O'CHIRISH — FAQAT ADMIN
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner topilmadi!",
      });
    }

    res.json({
      success: true,
      message: "Banner o'chirildi!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Banner o'chirishda xatolik!",
    });
  }
});

export default router;
