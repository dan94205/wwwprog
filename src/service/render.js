/* @see Vorlesung 07-Templating Folie 45 Tobias Hiep */
import nunjucks from "npm:nunjucks@3.2.4";

nunjucks.configure("templates", {
  autoescape: true,
  noCache: true
});

export const render = (template, data) => nunjucks.render(template, data);

/* --- EXPORTIERTE FUNKTIONEN --- */

/* Funktion für erfolgreichen Render-Aufruf (Status 200) */
export const renderPage = (ctx, template, data = {}) => {
  const globalData = getGlobalData(ctx);
  
  ctx.body = render(template, { ...data, ...globalData });
  ctx.status = 200;
  ctx.headers.set("content-type", "text/html; charset=utf-8");
};

/* Funktion für Error-Rendering (Status 422) */
export const renderFormError = (ctx, template, data) => {
  const globalData = getGlobalData(ctx);

  ctx.body = render(template, { ...data, ...globalData });
  ctx.status = 422;
  ctx.headers.set("content-type", "text/html; charset=utf-8");
};

/* --- HILFSFUNKTION (DRY) --- */
/* Extrahiert Daten, die auf JEDER Seite gebraucht werden (Header, Badge) */
const getGlobalData = (ctx) => {
  let cartCount = 0;
  let user = null;

  if (ctx.session) {
    // 1. Warenkorb zählen
    if (ctx.session.cart && ctx.session.cart.items) {
      cartCount = ctx.session.cart.items.reduce((sum, item) => sum + item.quantity, 0);
    }
    // 2. User laden
    if (ctx.session.user) {
      user = ctx.session.user;
    }
  }

  return { cartCount, user };
};