/* @see https://developer.mozilla.org/de/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries */
/* @see https://developer.mozilla.org/de/docs/Web/API/FormData */ 
/* @see VL Formmulare Folie 50+ Tobies Hiep  */
/* @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status */

import { renderPage, renderFormError } from "../service/render.js"; 
import * as model from "./model.js";
import { 
  validateProductData, 
  validateLoginData, 
  validateRegistrationData,
  validateCheckoutData 
} from "../service/validation.js";
import { verifyPassword, hashPassword } from "../service/auth.js";


/* --- Authentifizierung & User-Management --- */

/* GET Login - Zeigt das Formular */
export const loginPage = (ctx) => {
  if (ctx.session.user) {
    ctx.status = 303;
    ctx.headers.set("Location", "/");
    return;
  }
  renderPage(ctx, "login.html");
};

/* POST Login - Verarbeitet den Login */
export const login = async (ctx) => {
  const body = await ctx.request.formData();
  const email = body.get("email")?.trim();
  const password = body.get("password")?.trim();
  const validationError = validateLoginData(email, password);
  
  if (validationError) {
    return renderPage(ctx, "login.html", { error: validationError, email });
  }

  const user = model.getUserByEmail(email);
  const isValid = user && await verifyPassword(password, user.password_hash);

  if (!isValid) {
    return renderPage(ctx, "login.html", { 
      error: "E-Mail oder Passwort falsch.", 
      email 
    });
  }

  ctx.session.user = { id: user.id, email: user.email, role: user.role };
  ctx.status = 303;
  ctx.headers.set("Location", "/");
};

/* Logout - Löscht User UND Warenkorb aus der Session */
export const logout = (ctx) => {
  if (ctx.session) {
    // 1. User entfernen
    ctx.session.user = null;

    // 2. Warenkorb leeren 
    ctx.session.cart = { 
      items: [], 
      shipping: 2.99, 
      subtotal: 0, 
      total: 0 
    };
  }
  
  ctx.status = 303;
  ctx.headers.set("Location", "/");
};

/* GET Register - Zeigt Registrierungs-Formular */
export const registerPage = (ctx) => {
  if (ctx.session.user) {
    ctx.status = 303;
    ctx.headers.set("Location", "/");
    return;
  }
  renderPage(ctx, "register.html");
};

/* POST Register - Erstellt neuen User */
export const register = async (ctx) => {
  const body = await ctx.request.formData();
  const email = body.get("email")?.trim();
  const password = body.get("password")?.trim();
  const passwordRepeat = body.get("passwordRepeat")?.trim();
  const error = validateRegistrationData(email, password, passwordRepeat);
  
  if (error) {
    return renderPage(ctx, "register.html", { error, email });
  }

  const passwordHash = await hashPassword(password);

  try {
    model.createUser(email, passwordHash);
    ctx.status = 303;
    ctx.headers.set("Location", "/login");
  } catch (err) {
    return renderPage(ctx, "register.html", { error: "Fehler: E-Mail vermutlich bereits vergeben.", email });
  }
};


/* --- Produkt Ansichten (Public) --- */

// index.html
export const homePage = (ctx) => {
  const products = model.list();
  renderPage(ctx, "index.html", { products: products });
};

// productgrid.html
export const productGridPage = (ctx) => {
  const category = ctx.url.searchParams.get("category");
  let products;

  if (category) {
    products = model.listByCategory(category);
  } else {
    products = model.list();
  }

  renderPage(ctx, "productgrid.html", { 
    products: products,
    currentFilter: category 
  });
};

// singleproduct.html
export const productDetailPage = (ctx, id) => {
  const product = model.get(id);

  if (product) {
    renderPage(ctx, "singleproduct.html", { product: product });
  } else {
    notFoundPage(ctx);
  }
};


/* --- Admin / CRUD Operationen --- */

// Artikel löschen
export const removeProduct = (ctx, id) => {
  model.remove(id);
  ctx.status = 303;
  ctx.headers.set("Location", "/productgrid.html");
};

// Artikel hinzufügen - Formular (GET)
export const addProductPage = (ctx) => {
  renderPage(ctx, "product_form.html", {
    formAction: "/product/add", 
    formData: {},               
    errors: {}                  
  });
};

// Artikel hinzufügen - Formular (POST)
export const createProduct = async (ctx) => {
  const body = await ctx.request.formData();
  const formData = Object.fromEntries(body.entries());
  const { errors, data } = validateProductData(formData);

  if (Object.keys(errors).length > 0) {
    renderFormError(ctx, "product_form.html", {
      formAction: "/product/add",
      formData, 
      errors
    });
    return;
  }

  const id = model.createProduct(data); 
  ctx.status = 303;
  ctx.headers.set("Location", `/product/${id}`);
};

// Artikel bearbeiten - Formular (GET)
export const editProductPage = (ctx, id) => {
  const product = model.get(id);

  if (!product) {
    return notFoundPage(ctx);
  }

  renderPage(ctx, "product_form.html", {
    formAction: `/product/${id}/edit`, 
    formData: product,               
    errors: {}
  });
};

// Artikel bearbeiten - Formular (POST)
export const updateProduct = async (ctx, id) => {
  const body = await ctx.request.formData();
  const formData = Object.fromEntries(body.entries());
  const { errors, data } = validateProductData(formData);

  if (Object.keys(errors).length > 0) {
    renderFormError(ctx, "product_form.html", {
      formAction: `/product/${id}/edit`, 
      formData,
      errors
    });
    return;
  }

  model.update(id, data);
  ctx.status = 303;
  ctx.headers.set("Location", "/productgrid.html"); 
};


/* --- Warenkorb Logik --- */

// Warenkorb (GET)
export const cartPage = (ctx) => {
  const cart = ctx.session.cart;
  let subtotal = 0;

  for (const item of cart.items) {
    subtotal += item.product.price * item.quantity;
  }
  
  cart.subtotal = subtotal;
  cart.total = subtotal + cart.shipping;

  renderPage(ctx, "cart.html", { cart: cart });
};

/* Artikel hinzufügen (MIT MENGENANGABE) */
export const addToCart = async (ctx, id) => {
  const product = model.get(id);
  
  if (product) {
    const body = await ctx.request.formData();
    let quantity = parseInt(body.get("menge"));
    
    if (!quantity || quantity < 1) {
      quantity = 1;
    }

    const cart = ctx.session.cart;
    const existingItem = cart.items.find(item => item.product.id == id);   
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: product,
        quantity: quantity
      });
    }
  }

  ctx.status = 303;
  ctx.headers.set("Location", "/cart.html");
};

// Warenkorb - Artikel entfernen (POST)
export const removeCartItem = (ctx, id) => {
  const cart = ctx.session.cart;
  cart.items = cart.items.filter(item => item.product.id != id);
  
  ctx.status = 303;
  ctx.headers.set("Location", "/cart.html");
};


/* --- Checkout Prozess (Kasse) --- */

/* GET Checkout - Formular anzeigen */
export const checkoutPage = (ctx) => {
  const cart = ctx.session.cart;
  
  // Leeren Warenkorb abfangen
  if (!cart || !cart.items || cart.items.length === 0) {
    return renderPage(ctx, "cart.html", { error: "Dein Warenkorb ist leer." });
  }
  
  const user = ctx.session.user || {};
  renderPage(ctx, "checkout.html", { cart, user });
};

/* POST Checkout - Bestellung abschließen */
export const completeOrder = async (ctx) => {
  const cart = ctx.session.cart;
  
  // 1. Daten aus dem Formular lesen
  const body = await ctx.request.formData();
  const rawData = Object.fromEntries(body.entries());

  // 2. VALIDIERUNG: PLZ, Pflichtfelder etc.
  const { errors, data } = validateCheckoutData(rawData);

  // 3. Wenn Fehler da sind -> Zurück zum Formular
  if (Object.keys(errors).length > 0) {
    return renderPage(ctx, "checkout.html", { 
      cart, 
      errors, 
      formData: rawData,
      user: ctx.session.user // Falls User eingeloggt ist
    });
  }

  // 4. Wenn alles OK ist -> Speichern
  const userId = ctx.session.user ? ctx.session.user.id : null;

  try {
    const orderId = model.createOrder(userId, cart, data);

    // Warenkorb leeren
    ctx.session.cart = { items: [], shipping: 2.99, subtotal: 0, total: 0 };

    ctx.status = 303;
    ctx.headers.set("Location", `/checkout/success/${orderId}`);

  } catch (error) {
    console.error("Order Error:", error);
    renderPage(ctx, "checkout.html", { cart, error: "Fehler beim Bestellen." });
  }
};

/* GET Success - Danke Seite */
export const orderSuccessPage = (ctx, orderId) => {
  const order = model.getOrder(orderId);
  if (!order) return notFoundPage(ctx);

  renderPage(ctx, "order_success.html", { order });
};


/* --- Footer-Content & Error Handling --- */

export const documentationPage = (ctx) => renderPage(ctx, "documentation.html"); 
export const aboutPage = (ctx) => renderPage(ctx, "about.html");
export const contactPage = (ctx) => renderPage(ctx, "contact.html");
export const datenschutzPage = (ctx) => renderPage(ctx, "datenschutz.html");
export const impressumPage = (ctx) => renderPage(ctx, "impressum.html");
export const kollophonPage = (ctx) => renderPage(ctx, "kollophon.html");

export const notFoundPage = (ctx) => {
  ctx.status = 404;
  ctx.body = "<h1>404 Not Found</h1><p>Produkt oder Seite nicht gefunden.</p>";
  ctx.headers.set("content-type", "text/html; charset=utf-8");
};