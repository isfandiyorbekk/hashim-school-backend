import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const router = express.Router();

// BARCHA E'LONLARNI OLISH
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "E'lonlarni olishda xatolik",
    });
  }
});

// BITTA E'LONNI OLISH
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID noto'g'ri",
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "E'lon topilmadi",
      });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server xatosi",
    });
  }
});

// E'LON JOYLASH
router.post("/", async (req, res) => {
  try {
    const { title, price, description, images } = req.body;

    if (
      !title?.trim() ||
      price === undefined ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Barcha maydonlarni to'ldiring",
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: "Narx noto'g'ri",
      });
    }

    if (
      images !== undefined &&
      (
        !Array.isArray(images) ||
        !images.every((image) => typeof image === "string")
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Rasmlar ro'yxati noto'g'ri",
      });
    }

    const product = await Product.create({
      title,
      price: Number(price),
      description,
      images: images || [],
    });

    res.status(201).json({
      success: true,
      message: "E'lon joylandi",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "E'lon joylashda xatolik",
    });
  }
});

// E'LONNI O'CHIRISH
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID noto'g'ri",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "E'lon topilmadi",
      });
    }

    res.json({
      success: true,
      message: "E'lon o'chirildi",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "E'lonni o'chirishda xatolik",
    });
  }
});

export default router;
