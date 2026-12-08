import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Faqat JPG, PNG va WEBP rasmlar mumkin"));
    }
  },
});

router.post("/", upload.array("images", 5), async (req, res) => {
  try {
    if (!process.env.IMGBB_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "ImgBB API kaliti sozlanmagan",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Rasm tanlanmagan",
      });
    }

    const imageUrls = [];

    for (const file of req.files) {
      const form = new FormData();

      form.append("image", file.buffer.toString("base64"));

      const response = await axios.post(
        `https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`,
        form,
        {
          headers: form.getHeaders(),
          timeout: 30000,
        }
      );

      imageUrls.push(response.data.data.url);
    }

    return res.status(200).json({
      success: true,
      message: "Rasmlar yuklandi",
      images: imageUrls,
    });

  } catch (error) {
    console.error(
      "ImgBB xatosi:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Rasmlarni yuklashda xatolik",
    });
  }
});

router.use((error, req, res, next) => {
  return res.status(400).json({
    success: false,
    message: error.message || "Rasm yuklashda xatolik",
  });
});

export default router;
