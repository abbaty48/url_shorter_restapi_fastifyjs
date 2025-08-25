import fastify from "fastify";
import routesPlugin from "./routes.plugin.js";
import fastifyMongodb from "@fastify/mongodb";

const app = fastify({ logger: { level: "trace" } });
app
  .register(fastifyMongodb, {
    url: "mongodb://0.0.0.0:27017/urlShorten",
    forceClose: true,
  })
  .register(routesPlugin)
  .listen({ host: "0.0.0.0", port: 5000 });
