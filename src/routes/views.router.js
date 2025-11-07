import express from "express";
import { products } from "../data/products.js";

const viewsRouter = express.Router();

//get
viewsRouter.get("/", (req, res) => {
  res.render("index");
});

viewsRouter.get("/realtimeproducts", (req, res) => {
  res.render("realTimeProducts");
});


//post
viewsRouter.post("/api/products", (req, res) => {
  const { title, price } = req.body;
  const newProduct = {
    id: products.length + 1,
    title,
    price: parseFloat(price),
  };

  products.push(newProduct);

  
  const io = req.app.get("io");
  io.emit("updateProducts", products);

  res.status(201).json({ message: "Producto agregado", product: newProduct });
});


//delete
viewsRouter.delete("/api/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  products.splice(index, 1);

  
  const io = req.app.get("io");
  io.emit("updateProducts", products);

  res.json({ message: "Producto eliminado" });
});

export default viewsRouter;