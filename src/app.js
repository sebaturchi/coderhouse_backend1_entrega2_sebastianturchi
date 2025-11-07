import express from "express";
import http from "http";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import viewsRouter from "./routes/views.router.js";
import { products } from "./data/products.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

//handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", "./src/views");

//socket
io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);
  socket.emit("updateProducts", products);
});


app.set("io", io);


app.use("/", viewsRouter);


server.listen(8080, () => console.log("servidor iniciado enpuerto 8080"));