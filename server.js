import fastify from "fastify";
import routesPlugin from "./routes.plugin.js";

const app = fastify({ logger: { level: "truce" } });
app.register(routesPlugin).listen({ host: "0.0.0.0", port: 5000 });
