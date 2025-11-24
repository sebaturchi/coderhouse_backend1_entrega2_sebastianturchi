import express from "express";
import Product from "../models/product.model.js";
import Cart from "../models/cart.model.js";

const viewsRouter = express.Router();

// home con paginacion
viewsRouter.get("/", async (req, res) => {
  try {
    let { limit = 10, page = 1, sort, query } = req.query;
    limit = parseInt(limit) || 10;
    page = parseInt(page) || 1;

    // filter
    let filter = {};
    if (query) {
      if (query.includes(":")) {
        const [key, value] = query.split(":");
        if (key === "status") filter.status = value === "true";
        else if (key === "category") filter.category = value;
        else filter[key] = value;
      } else {
        filter = {
          $or: [
            { title: { $regex: query, $options: "i" } },
            { category: { $regex: query, $options: "i" } }
          ]
        };
      }
    }

    let sortOption = {};
    if (sort === "asc") sortOption.price = 1;
    else if (sort === "desc") sortOption.price = -1;

    const options = { page, limit, lean: true, sort: sortOption };
    const data = await Product.paginate(filter, options);

    const products = data.docs;
    const pagination = {
      status: "success",
      payload: products,
      totalPages: data.totalPages,
      prevPage: data.prevPage,
      nextPage: data.nextPage,
      page: data.page,
      hasPrevPage: data.hasPrevPage,
      hasNextPage: data.hasNextPage,
      prevLink: (() => {
        if (!data.hasPrevPage) return null;
        const qp = new URLSearchParams({ limit: String(limit), page: String(data.prevPage) });
        if (sort) qp.set("sort", sort);
        if (query) qp.set("query", query);
        return `/?${qp.toString()}`;
      })(),
      nextLink: (() => {
        if (!data.hasNextPage) return null;
        const qp = new URLSearchParams({ limit: String(limit), page: String(data.nextPage) });
        if (sort) qp.set("sort", sort);
        if (query) qp.set("query", query);
        return `/?${qp.toString()}`;
      })()
    };

    res.render("home", { products, pagination });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Vista detalle de producto
viewsRouter.get("/products/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const product = await Product.findById(pid).lean();
    if (!product) return res.status(404).send("Producto no encontrado");

    res.render("product", { product });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Vista carrito por id (muestra productos que pertenecen al carrito)
viewsRouter.get("/carts/:cid", async (req, res) => {
  try {
    const cid = req.params.cid;
    const cart = await Cart.findById(cid).populate("products.product").lean();
    if (!cart) return res.status(404).send("Carrito no encontrado");

    res.render("cart", { cart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

export default viewsRouter;