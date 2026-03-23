import * as db from "../service/db.js";

/* --- BESTELLUNGEN --- */

/* Bestellung anlegen (Mit Transaktion, Adressdaten & Rundungs-Fix) */
export const createOrder = (userId, cart, customerData) => {
  const dbConn = db.connection();
  
  // 1. Transaktion starten
  dbConn.prepare("BEGIN").run();

  try {
    // 2. Bestellung anlegen (Kopfdaten + Adresse)
    const orderSql = `
      INSERT INTO orders (
        user_id, 
        total_price, 
        first_name, 
        last_name, 
        address, 
        zip_code, 
        city, 
        email
      )
      VALUES (:userId, :totalPrice, :firstName, :lastName, :address, :zipCode, :city, :email)
    `;
    
    const info = dbConn.prepare(orderSql).run({
      userId: userId || null,
      
      totalPrice: Math.round(cart.total * 100) / 100,
      
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      address: customerData.address,
      zipCode: customerData.zipCode,
      city: customerData.city,
      email: customerData.email
    });
    
    const orderId = info.lastInsertRowid;

    // 3. Produkte einfügen (Positionen)
    const itemSql = `
      INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
      VALUES (:orderId, :productId, :quantity, :price)
    `;
    
    const insertItem = dbConn.prepare(itemSql);

    for (const item of cart.items) {
      insertItem.run({
        orderId: orderId,
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      });
    }

    // 4. Speichern (Commit)
    dbConn.prepare("COMMIT").run();
    
    return orderId;

  } catch (error) {
    // 5. Bei Fehler alles rückgängig machen
    dbConn.prepare("ROLLBACK").run();
    throw error;
  }
};

/* Einzelne Bestellung laden (für Danke-Seite) */
export const getOrder = (id) => {
  return db.connection().prepare("SELECT * FROM orders WHERE id = ?").get(id);
};



/** Ruft alle Produkte ab (sortiert nach ID). */
export const list = () => {
  const sql = `SELECT * FROM products ORDER BY id`;
  return db.connection().prepare(sql).all();
};

/** Lädt ein einzelnes Produkt anhand der ID. */
export const get = (id) => {
  const sql = `SELECT * FROM products WHERE id = :id`;
  return db.connection().prepare(sql).get({ id });
};

/** Sucht einen Benutzer anhand der E-Mail-Adresse. */
export const getUserByEmail = (email) => {
  const sql = `SELECT * FROM users WHERE email = :email`;
  return db.connection().prepare(sql).get({ email });
};

/** Filtert Produkte nach einer bestimmten Kategorie. */
export const listByCategory = (category) => {
  const sql = `SELECT * FROM products WHERE category = :category ORDER BY id`;
  return db.connection().prepare(sql).all({ category });
};

/** Erstellt einen neuen Produkteintrag. */
export const createProduct = (data) => {
  const sql = `
    INSERT INTO products (name, category, description, price, image, imageBack)
    VALUES (:name, :category, :description, :price, :image, :imageBack)
  `;

  const result = db.connection().prepare(sql).run({
    name:        data.name,
    category:    data.category, 
    description: data.description,
    price:       data.price,
    image:       data.image,
    imageBack:   data.imageBack,
  });

  return result.lastInsertRowid;
};

/* Neuen User erstellen (Registrierung) */
export const createUser = (email, passwordHash) => {
  const sql = `
    INSERT INTO users (email, password_hash, role)
    VALUES (:email, :passwordHash, 'user');
  `;
  
  const result = db.connection().prepare(sql).run({
    email,
    passwordHash
  });
  
  return result.lastInsertRowid;
};

/** Aktualisiert ein bestehendes Produkt. */
export const update = (id, data) => {
  const sql = `
    UPDATE products SET
      name = :name,
      category = :category,
      description = :description,
      price = :price,
      image = :image,
      imageBack = :imageBack
    WHERE id = :id
  `;

  const result = db.connection().prepare(sql).run({
    id,
    name:        data.name,
    category:    data.category,
    description: data.description,
    price:       data.price,
    image:       data.image,
    imageBack:   data.imageBack, 
  });

  return result.changes; 
};

/** Löscht ein Produkt aus der Datenbank. */
export const remove = (id) => {
  const sql = `DELETE FROM products WHERE id = :id`;
  const result = db.connection().prepare(sql).run({ id });
  return result.changes;
};