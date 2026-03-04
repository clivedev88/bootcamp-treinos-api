import Fastify from "fastify";
import dotenv from "dotenv";
dotenv.config();

const fastify = Fastify({
  logger: true,
});

fastify.get("/", async function handler(request, reply) {
  return { hello: "world" };
});

try {
  await fastify.listen({ port: Number(process.env.PORT) || 8080 });
} catch (error) {
  fastify.log.error(error);
  process.exit(1);
}
