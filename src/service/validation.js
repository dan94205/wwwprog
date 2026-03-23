/* --- KONFIGURATION --- */
const CONFIG = {
  MIN_NAME: 3,
  MAX_NAME: 50,
  MIN_DESC: 10,
  MAX_DESC: 1000,
  MAX_PRICE: 10000,
  ALLOWED_CATEGORIES: ["hoodie", "tshirt"],
  IMG_EXTENSIONS: /\.(png|jpg|jpeg|webp)$/i,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ZIP_REGEX: /^\d{4,5}$/
};

/* --- HAUPTFUNKTIONEN --- */

/**
 * Validiert Formulardaten für Produkte.
 * Gibt bereinigte Daten und ein Fehler-Objekt zurück.
 */
export const validateProductData = (formData) => {
  const errors = {};
  
  const data = {
    name: (formData.name || "").trim(),
    category: (formData.category || "").trim(),
    description: (formData.description || "").trim(),
    image: (formData.image || "").trim(),
    imageBack: (formData.imageBack || "").trim(),
    price: parseFloat(String(formData.price || "0").replace(",", "."))
  };

  const addError = (field, msg) => {
    if (msg) errors[field] = msg;
  };

  addError("name", checkName(data.name));
  addError("category", checkCategory(data.category));
  addError("description", checkDescription(data.description));
  addError("price", checkPrice(data.price));
  addError("image", checkImage(data.image, "Vorne"));
  addError("imageBack", checkImage(data.imageBack, "Hinten"));

  return { errors, data };
};

/**
 * Validiert Checkout-Daten (Adresse).
 */
export const validateCheckoutData = (formData) => {
  const errors = {};

  const data = {
    firstName: (formData.first_name || "").trim(),
    lastName: (formData.last_name || "").trim(),
    address: (formData.address || "").trim(),
    zipCode: (formData.zip_code || "").trim(),
    city: (formData.city || "").trim(),
    email: (formData.email || "").trim()
  };

  const addError = (field, msg) => {
    if (msg) errors[field] = msg;
  };

  addError("firstName", checkRequiredText(data.firstName, "Vorname"));
  addError("lastName", checkRequiredText(data.lastName, "Nachname"));
  addError("address", checkRequiredText(data.address, "Adresse", 5));
  addError("zipCode", checkZipCode(data.zipCode));
  addError("city", checkRequiredText(data.city, "Ort"));
  addError("email", checkEmail(data.email));

  return { errors, data };
};

/**
 * Validiert Login-Daten.
 * Gibt null zurück bei Erfolg oder einen Fehler-String.
 */
export const validateLoginData = (email, password) => {
  const emailError = checkEmail(email);
  if (emailError) return emailError;
  
  if (!password || password.trim() === "") return "Bitte Passwort eingeben.";

  return null;
};

/* Validierung für Registrierung */
export const validateRegistrationData = (email, password, passwordRepeat) => {
  const baseError = validateLoginData(email, password);
  if (baseError) return baseError;

  if (password.length < 6) {
    return "Das Passwort muss mindestens 6 Zeichen lang sein.";
  }

  if (password !== passwordRepeat) {
    return "Die Passwörter stimmen nicht überein.";
  }

  return null;
};


/* --- HILFSFUNKTIONEN (Private Checks) --- */

const checkName = (name) => {
  if (!name) return "Der Produktname darf nicht leer sein.";
  if (name.length < CONFIG.MIN_NAME) return `Der Name ist zu kurz (min. ${CONFIG.MIN_NAME} Zeichen).`;
  if (name.length > CONFIG.MAX_NAME) return `Der Name ist zu lang (max. ${CONFIG.MAX_NAME} Zeichen).`;
  return null; 
};

const checkCategory = (category) => {
  if (!category || !CONFIG.ALLOWED_CATEGORIES.includes(category)) {
    return `Kategorie ungültig. Erlaubt: ${CONFIG.ALLOWED_CATEGORIES.join(", ")}.`;
  }
  return null;
};

const checkDescription = (desc) => {
  if (!desc) return "Bitte gib eine Beschreibung ein.";
  if (desc.length < CONFIG.MIN_DESC) return "Die Beschreibung ist zu kurz.";
  if (desc.length > CONFIG.MAX_DESC) return "Die Beschreibung ist zu lang.";
  return null;
};

const checkPrice = (priceVal) => {
  if (isNaN(priceVal) || priceVal <= 0) return "Bitte einen gültigen Preis (> 0€) eingeben.";
  if (priceVal > CONFIG.MAX_PRICE) return `Der Preis ist unrealistisch hoch (Limit: ${CONFIG.MAX_PRICE}€).`;
  return null;
};

const checkImage = (path, contextName) => {
  if (!path) return `Ein Bild-Pfad (${contextName}) ist erforderlich.`;
  if (!CONFIG.IMG_EXTENSIONS.test(path)) return `Das Bild (${contextName}) braucht eine gültige Endung (.png, .jpg, .webp).`;
  return null;
};

const checkEmail = (email) => {
  if (!email) return "Bitte E-Mail eingeben.";
  if (!CONFIG.EMAIL_REGEX.test(email)) return "Ungültiges E-Mail Format.";
  return null;
};

const checkZipCode = (zip) => {
  if (!zip) return "PLZ fehlt.";
  if (!CONFIG.ZIP_REGEX.test(zip)) return "Ungültige PLZ (4-5 Ziffern erforderlich).";
  return null;
};

const checkRequiredText = (text, fieldName, minLength = 2) => {
  if (!text || text.length < minLength) {
    return `${fieldName} ist zu kurz oder fehlt.`;
  }
  return null;
};