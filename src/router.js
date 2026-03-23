import { routes } from "./routes.js";
import * as controller from "./pages/controller.js";

export const router = async (ctx) => {
  const url = ctx.url;

  for (const route of routes) {
    const match = route.pattern.exec(url);
    
    if (match) {
      if (route.role === 'admin') {
        // Prüfen: Admin
        if (!ctx.session.user || ctx.session.user.role !== 'admin') {
          console.warn("Unbefugter Zugriff blockiert durch Router!");
          // Redirect zum Login
          ctx.status = 303;
          ctx.headers.set("Location", "/login");
          return; // Abbruch! Controller wird gar nicht erst gerufen.
        }
      }

      const handler = route[ctx.request.method];     
      if (handler) {
        await handler(ctx, match.pathname.groups);
        return; 
      }
    }
  }

  controller.notFoundPage(ctx);
};