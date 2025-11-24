import Cart from "../models/cart.model.js";
import express from "express";

const cartsRouter = express.Router();

// crear cart vacio
cartsRouter.post("/", async (req, res) => {
  try {
    const cart = new Cart();
    await cart.save();
    res.status(201).json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// agregar (push) product
cartsRouter.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity = 1 } = req.body;
    const updatedCart = await Cart.findByIdAndUpdate(
      cid,
      { $push: { products: { product: pid, quantity } } },
      { new: true, runValidators: true }
    );
    res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// GET cart con populate
cartsRouter.get("/:cid", async (req, res) => {
  try {
    const cid = req.params.cid;
    const cart = await Cart.findById(cid).populate("products.product").lean();
    if (!cart)
      return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

    res.status(200).json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// DELETE producto seleccionado del carrito
cartsRouter.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await Cart.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

    cart.products = cart.products.filter((p) => p.product.toString() !== pid);
    await cart.save();

    const populated = await Cart.findById(cid).populate("products.product");
    res.status(200).json({ status: "success", payload: populated });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// reemplazar todos los productos con un array { products: [{ product, quantity }] }
cartsRouter.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body;

    // validacion
    if (!Array.isArray(products)) {
      return res.status(400).json({ status: "error", message: "Products debe ser un arreglo" });
    }

    const updatedCart = await Cart.findByIdAndUpdate(
      cid,
      { products },
      { new: true, runValidators: true }
    ).populate("products.product");

    if (!updatedCart) return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

    res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// actualizar solo la cantidad del producto
cartsRouter.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;
    if (typeof quantity !== "number" && typeof quantity !== "string") {
      return res.status(400).json({ status: "error", message: "Quantity faltante o invalida" });
    }

    const parsedQuantity = parseInt(quantity);
    if (isNaN(parsedQuantity)) {
      return res.status(400).json({ status: "error", message: "Quantity debe ser numerico" });
    }

    const cart = await Cart.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

    const prodIndex = cart.products.findIndex((p) => p.product.toString() === pid);
    if (prodIndex === -1) {
      return res.status(404).json({ status: "error", message: "Producto no encontrado en el carrito" });
    }

    cart.products[prodIndex].quantity = parsedQuantity;
    await cart.save();

    const populated = await Cart.findById(cid).populate("products.product");
    res.status(200).json({ status: "success", payload: populated });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// eliminar todos los productos del carrito
cartsRouter.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await Cart.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

    cart.products = [];
    await cart.save();

    res.status(200).json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

export default cartsRouter;