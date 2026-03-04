import dotenv from "dotenv";
dotenv.config();

import Fastify from "fastify";
import {
    serializerCompiler,
    validatorCompiler,
} from "fastify-type-provider-zod";

import { z } from "zod";
import { ZodTypeProvider } from "fastify-type-provider-zod";

const app = Fastify({
    logger: true,
});

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

// app.get("/", async function handler(request, reply) {
//   return { hello: "world" };
// });

app.withTypeProvider<ZodTypeProvider>().route({
    method:"GET",
    url:"/",
    schema:{
        description: "Hello World",
        tags: ["hello"],
        response: {
            200: z.object({
                message: z.string(),
            }),
        },
    },
    handler: () => {
        return {
        message: "Hello World",
        }
    }
});
try {
  await app.listen({ port: Number(process.env.PORT) || 8080 });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}