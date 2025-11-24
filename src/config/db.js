import mongoose from "mongoose";

const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.URI_MONGODB);
    console.log("conectado a MongoDB");
  } catch (error) {
    console.log("error al conectar MongoDB", error);
  }
};

export default connectMongoDB;