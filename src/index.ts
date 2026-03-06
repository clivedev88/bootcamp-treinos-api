import dotenv from "dotenv";
dotenv.config();

import Fastify, { fastify } from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";

import { z } from "zod";
import { ZodTypeProvider } from "fastify-type-provider-zod";

import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

import fastifyApiReference from "@scalar/fastify-api-reference";

import { auth } from "./lib/auth.js";
import fastifyCors from "@fastify/cors";
import { tr } from "zod/locales";

const app = Fastify({
  logger: true,
});

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

// app.get("/", async function handler(request, reply) {
//   return { hello: "world" };
// });

await app.register(swagger, {
  openapi: {
    info: {
      title: "Bootcamp Treinos API",
      description: "API for the Bootcamp Treinos project",
      version: "1.0.0",
    },
    servers: [
      {
        description: "Localhost",
        url: "http://localhost:8080",
      },
    ],
  },
  transform: jsonSchemaTransform,
});

// await app.register(swaggerUi, {
//   routePrefix: "/docs",
//   uiConfig: {
//     docExpansion: "list",
//     deepLinking: false,
//   },
//   staticCSP: true,
//   transformStaticCSP: (header) => header,
//   transformSpecification: (swaggerObject, request, reply) => {
//     return swaggerObject;
//   },
//   transformSpecificationClone: true,
// });

await app.register(fastifyCors, {
  origin:["http://localhost:3000"],
  credentials:true,
});

await app.register(fastifyApiReference, {
  routePrefix: "/docs",
  configuration: {
    sources: [
      {
        title: "Bootcamo Treinos API",
        slug:"bootcamp-treinos-api",
        url:"/swagger.json",
      },
      {
        title: "Auth API",
        slug:"auth-api",
        url:"/api/auth/open-api/generate-schema",
      },
    ]
  }
})

app.withTypeProvider<ZodTypeProvider>().route({
  method: "GET",
  url: "/swagger.json",
  schema: {
    hide: true,
  },
  handler: async () => {
    return app.swagger();
  },
});


app.route({
  method: ["GET", "POST"],
  url: "/api/auth/*",
  async handler(request, reply) {
    try {
      // Construct request URL
      const url = new URL(request.url, `http://${request.headers.host}`);
      
      // Convert Fastify headers to standard Headers object
      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) headers.append(key, value.toString());
      });
      // Create Fetch API-compatible request
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
      });
      // Process authentication request
      const response = await auth.handler(req);
      // Forward response to client
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      reply.send(response.body ? await response.text() : null);
    } catch (error) {
      app.log.error(error);
      reply.status(500).send({ 
        error: "Internal authentication error",
        code: "AUTH_FAILURE"
      });
    }
  }
});



try {
  await app.listen({ port: Number(process.env.PORT) || 8080 });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
