import express from "express";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import connectMongoDB from "./config/db.js";
import dotenv from "dotenv";
import exphbs from "express-handlebars";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectMongoDB();

// helper handlebars
const hbs = exphbs.create({
  helpers: {
    multiply: (a, b) => a * b,
  },
});

app.engine("handlebars", hbs.engine);
app.set("view engine", "handlebars");
app.set("views", "./src/views");


app.use(express.static("public"));


app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

app.listen(8080, () => {
  console.log("servidor iniciado en http://localhost:8080");
});