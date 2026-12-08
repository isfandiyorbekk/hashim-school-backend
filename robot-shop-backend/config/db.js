import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB muvaffaqiyatli ulandi!");
  } catch (error) {
    console.log("MongoDB xatosi:", error.message);
    process.exit(1);
  }
};

export default connectDB;
