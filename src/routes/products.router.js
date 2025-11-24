import express from "express";
import Product from "../models/product.model.js";

const productsRouter = express.Router();


productsRouter.get("/", async (req, res) => {
  try {
    let { limit = 10, page = 1, sort, query } = req.query;
    limit = parseInt(limit) || 10;
    page = parseInt(page) || 1;

    // filtro
    let filter = {};
    if (query) {
      // si viene en formato key:value
      if (query.includes(":")) {
        const [key, value] = query.split(":");
        if (key === "status") {
          filter.status = value === "true";
        } else if (key === "category") {
          filter.category = value;
        } else {
          // por si otras llaves
          filter[key] = value;
        }
      } else {
        // busqueda por titulo o categoria
        filter = {
          $or: [
            { title: { $regex: query, $options: "i" } },
            { category: { $regex: query, $options: "i" } }
          ]
        };
      }
    }

    // sort
    let sortOption = {};
    if (sort === "asc") sortOption.price = 1;
    else if (sort === "desc") sortOption.price = -1;

    const options = {
      page,
      limit,
      lean: true,
      sort: sortOption
    };

    const data = await Product.paginate(filter, options);

    // docs = productos mostrados
    const products = data.docs;
    // prevLink y nextLink
    const baseUrl = `/api/products`;
    const buildLink = (p) => {
      if (!p) return null;
      const qp = new URLSearchParams({ limit: String(limit), page: String(p) });
      if (sort) qp.set("sort", sort);
      if (query) qp.set("query", query);
      return `${baseUrl}?${qp.toString()}`;
    };

    const response = {
      status: "success",
      payload: products,
      totalPages: data.totalPages,
      prevPage: data.prevPage,
      nextPage: data.nextPage,
      page: data.page,
      hasPrevPage: data.hasPrevPage,
      hasNextPage: data.hasNextPage,
      prevLink: buildLink(data.prevPage),
      nextLink: buildLink(data.nextPage)
    };

    res.status(200).json(response);
  } catch (error) {
    res
      .status(500)
      .json({ status: "error", message: "Error al recuperar los productos" });
  }
});

productsRouter.get("/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const product = await Product.findById(pid).lean();
    if (!product)
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });

    res.status(200).json({ status: "success", payload: product });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

productsRouter.post("/", async (req, res) => {
  try {
    const newProduct = req.body;
    const product = new Product(newProduct);
    await product.save();
    res.status(201).json({ status: "success", payload: product });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al agregar el producto" });
  }
});

productsRouter.put("/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const updates = req.body;
    const updatedProduct = await Product.findByIdAndUpdate(pid, updates, {
      new: true,
      runValidators: true
    });
    if (!updatedProduct)
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });

    res.status(200).json({ status: "success", payload: updatedProduct });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al actualizar el producto" });
  }
});

productsRouter.delete("/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const deletedProduct = await Product.findByIdAndDelete(pid);
    if (!deletedProduct)
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });

    res.status(200).json({ status: "success", payload: deletedProduct });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al borrar el producto" });
  }
});

export default productsRouter;