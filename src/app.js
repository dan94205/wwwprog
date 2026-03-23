import { serveDir } from "https://deno.land/std@0.207.0/http/file_server.ts";
import Context from "./framework/context.js";
import { router } from "./router.js";
import { handleSession } from "./service/session.js";

export const handleRequest = async (request) => {
  const response = await serveDir(request, { fsRoot: "./public", quiet: true });
  if (response.status !== 404) {
    return response;
  }

  const ctx = new Context(request);
  handleSession(ctx);

  try {
    await router(ctx);
  } catch (error) {
    console.error("APP ERROR:", error);
    ctx.status = 500;
    ctx.body = `<h1>Server Error</h1><p>${error.message}</p>`; 
  }
  return ctx.extractResponse();
};