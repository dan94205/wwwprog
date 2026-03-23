import * as controller from "./pages/controller.js";

/* --- 1. Pattern Definitionen --- */
const homePattern = new URLPattern({ pathname: "/" });
const productDetailPattern = new URLPattern({ pathname: "/product/:id" });
const productAddPattern = new URLPattern({ pathname: "/product/add" });
const productEditPattern = new URLPattern({ pathname: "/product/:id/edit" });
const productDeletePattern = new URLPattern({ pathname: "/product/:id/delete" });
const cartPattern = new URLPattern({ pathname: "/cart.html" });
const cartAddPattern = new URLPattern({ pathname: "/cart/add/:id" });
const cartRemovePattern = new URLPattern({ pathname: "/cart/remove/:id" });
const loginPattern = new URLPattern({ pathname: "/login" });
const logoutPattern = new URLPattern({ pathname: "/logout" });
const registerPattern = new URLPattern({ pathname: "/register" });
const aboutPattern = new URLPattern({ pathname: "/about.html" });
const contactPattern = new URLPattern({ pathname: "/contact.html" });
const datenschutzPattern = new URLPattern({ pathname: "/datenschutz.html" });
const impressumPattern = new URLPattern({ pathname: "/impressum.html" });
const productGridPattern = new URLPattern({ pathname: "/productgrid.html" });
const kollophonPattern = new URLPattern({ pathname: "/kollophon.html" });
const documentationPattern = new URLPattern({ pathname: "/documentation.html" });

/* Checkout Patterns */
const checkoutPattern = new URLPattern({ pathname: "/checkout" });
const checkoutCompletePattern = new URLPattern({ pathname: "/checkout/complete" }); 
const orderSuccessPattern = new URLPattern({ pathname: "/checkout/success/:id" }); 

/* --- 2. Routen Array --- */
export const routes = [
  
  /* Home */
  { pattern: homePattern, GET: controller.homePage },
  
  /* --- ADMIN ROUTEN (Geschützt durch role: 'admin') --- */
  { 
    pattern: productAddPattern, 
    GET: controller.addProductPage, 
    POST: controller.createProduct,
    role: 'admin' 
  },
  { 
    pattern: productEditPattern, 
    GET: (ctx, groups) => controller.editProductPage(ctx, groups.id), 
    POST: (ctx, groups) => controller.updateProduct(ctx, groups.id),
    role: 'admin' 
  },
  { 
    pattern: productDeletePattern, 
    POST: (ctx, groups) => controller.removeProduct(ctx, groups.id),
    role: 'admin' 
  },
  
  /* --- CHECKOUT ROUTEN --- */
  { pattern: checkoutPattern, GET: controller.checkoutPage },
  { pattern: checkoutCompletePattern, POST: controller.completeOrder },
  { pattern: orderSuccessPattern, GET: (ctx, groups) => controller.orderSuccessPage(ctx, groups.id) },

  /* --- PUBLIC ROUTEN --- */

  /* Produkt Detail (öffentlich) */
  { pattern: productDetailPattern, GET: (ctx, groups) => controller.productDetailPage(ctx, groups.id) },
  
  /* Cart */
  { pattern: cartPattern, GET: controller.cartPage },
  { pattern: cartAddPattern, POST: (ctx, groups) => controller.addToCart(ctx, groups.id) },
  { pattern: cartRemovePattern, POST: (ctx, groups) => controller.removeCartItem(ctx, groups.id) },
  
  /* Auth */
  { pattern: loginPattern, GET: controller.loginPage, POST: controller.login },
  { pattern: logoutPattern, GET: controller.logout },
  { pattern: registerPattern, GET: controller.registerPage, POST: controller.register },
  
  /* Footer */
  { pattern: aboutPattern, GET: controller.aboutPage },
  { pattern: contactPattern, GET: controller.contactPage },
  { pattern: datenschutzPattern, GET: controller.datenschutzPage },
  { pattern: impressumPattern, GET: controller.impressumPage },
  { pattern: productGridPattern, GET: controller.productGridPage },
  { pattern: kollophonPattern, GET: controller.kollophonPage },
  { pattern: documentationPattern, GET: controller.documentationPage }
];