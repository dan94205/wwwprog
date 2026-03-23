import { DB } from "https://deno.land/x/sqlite@v3.9.1/mod.ts";
import { crypto } from "jsr:@std/crypto";

const dbPath = "data/products.sqlite";

/* --- Dummy Produkte --- */
const products = [
  /* --- TSHIRTS --- */
  {
    name: "Shroom Godess Shirt",
    category: "tshirt",
    description: "Tshirt mit Pilz",
    price: 59.99,
    image: "/images/Mockups/ShroomGodessShirtFront.png",
    imageBack: "/images/Mockups/ShroomGodessShirtBack.png",
  },
  {
    name: "Shroom Godess Shirt",
    category: "tshirt",
    description: "Tshirt mit Pilz",
    price: 59.99,
    image: "/images/Mockups/ShroomGodessShirtFront.png",
    imageBack: "/images/Mockups/ShroomGodessShirtBack.png",
  },
  {
    name: "Shroom Godess Shirt",
    category: "tshirt",
    description: "Tshirt mit Pilz",
    price: 59.99,
    image: "/images/Mockups/ShroomGodessShirtFront.png",
    imageBack: "/images/Mockups/ShroomGodessShirtBack.png",
  },
  {
    name: "Shroom Godess Shirt",
    category: "tshirt",
    description: "Tshirt mit Pilz",
    price: 59.99,
    image: "/images/Mockups/ShroomGodessShirtFront.png",
    imageBack: "/images/Mockups/ShroomGodessShirtBack.png",
  },
  /* --- HOODIES --- */
  {
    name: "Shroom Godess Hoodie",
    category: "hoodie",
    description: "Hoodie mit Pilz",
    price: 89.99,
    image: "/images/Mockups/AdditionalToadFrontHoodie2.png",
    imageBack: "/images/Mockups/BackLogoColorfulHoodie.png",
  },
  {
    name: "Shroom Godess Hoodie",
    category: "hoodie",
    description: "Hoodie mit Pilz",
    price: 89.99,
    image: "/images/Mockups/AdditionalToadFrontHoodie2.png",
    imageBack: "/images/Mockups/BackLogoColorfulHoodie.png",
  },
  {
    name: "Shroom Godess Hoodie",
    category: "hoodie",
    description: "Hoodie mit Pilz",
    price: 89.99,
    image: "/images/Mockups/AdditionalToadFrontHoodie2.png",
    imageBack: "/images/Mockups/BackLogoColorfulHoodie.png",
  },
  {
    name: "Shroom Godess Hoodie",
    category: "hoodie",
    description: "Hoodie mit Pilz",
    price: 89.99,
    image: "/images/Mockups/AdditionalToadFrontHoodie2.png",
    imageBack: "/images/Mockups/BackLogoColorfulHoodie.png",
  }
];

/* --- Dummy User --- */
const usersToCreate = [
  { email: "admin@trippy.com", pass: "admin123", role: "admin" },
  { email: "bananenmoss@email.com", pass: "hallo123+", role: "user" }
];

/* --- Helfer: Hashen --- */
async function hashPassword(plainPassword) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plainPassword);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/* --- Funktion: Alles neu aufsetzen --- */
async function runSetup() {
  console.log("%c\n[!] Datenbank wird neu erstellt...", "color: orange; font-weight: bold");
  try {
    const db = new DB(dbPath);

    // WICHTIG: Zuerst die Tabellen löschen, die Abhängigkeiten haben!
    // order_items hängt von products & orders ab -> Muss zuerst weg.
    // orders hängt von users ab -> Muss als nächstes weg.
    db.execute(`DROP TABLE IF EXISTS order_items`);
    db.execute(`DROP TABLE IF EXISTS orders`);

    /* 1. PRODUKTE (Jetzt sicher löschbar) */
    db.execute(`DROP TABLE IF EXISTS products`);
    db.execute(`
      CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT NOT NULL,
        imageBack TEXT NOT NULL
      )
    `);

    for (const p of products) {
      db.query(
        "INSERT INTO products (name, category, description, price, image, imageBack) VALUES (?, ?, ?, ?, ?, ?)",
        [p.name, p.category, p.description, p.price, p.image, p.imageBack]
      );
    }

    /* 2. USER (Jetzt sicher löschbar) */
    db.execute(`DROP TABLE IF EXISTS users`);
    db.execute(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user'
      )
    `);

    for (const u of usersToCreate) {
      const hash = await hashPassword(u.pass);
      db.query(
        "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)",
        [u.email, hash, u.role]
      );
    }

    /* 3. BESTELLUNGEN (Tabellen neu erstellen) */
    db.execute(`
      CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER, 
        total_price REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        
        -- Detaillierte Adressdaten
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        address TEXT NOT NULL,
        zip_code TEXT NOT NULL,
        city TEXT NOT NULL,
        email TEXT NOT NULL,
        
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    db.execute(`
      CREATE TABLE order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price_at_purchase REAL NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
      )
    `);

    console.log("%c[✔] Setup abgeschlossen.", "color: green");
    db.close();
  } catch (err) {
    console.log("%c[X] Fehler beim Setup: " + err.message, "color: red");
  }
}

/* --- Anzeige Funktionen --- */

function showProducts() {
  try {
    const db = new DB(dbPath);
    const rawEntries = [...db.queryEntries("SELECT id, name, category, price FROM products")];
    
    if (rawEntries.length === 0) {
      console.log("\nDatenbank ist leer.");
    } else {
      console.log("\n--- AKTUELLE PRODUKTE ---");
      console.table(rawEntries);
    }
    db.close();
  } catch (_e) {
    console.log("%c[X] DB Error.", "color: red");
  }
}

function showUserCredentials() {
  try {
    const db = new DB(dbPath);
    const dbUsers = [...db.queryEntries("SELECT email, role, password_hash FROM users")];
    
    if (dbUsers.length === 0) {
      console.log("\nKeine Nutzer.");
    } else {
      const displayList = dbUsers.map(dbU => {
        const source = usersToCreate.find(u => u.email === dbU.email);
        return {
          Email: dbU.email,
          Rolle: dbU.role,
          Passwort_Klartext: source ? source.pass : "Unbekannt",
          SHA256_Hash: dbU.password_hash.substring(0, 10) + "..."
        };
      });

      console.log("\n--- NUTZER (Credentials) ---");
      console.table(displayList);
    }
    db.close();
  } catch (_e) {
    console.log("%c[X] DB Error.", "color: red");
  }
}

function showOrders() {
  try {
    const db = new DB(dbPath);
    const orders = [...db.queryEntries("SELECT * FROM orders")];
    
    if (orders.length === 0) {
      console.log("\nNoch keine Bestellungen.");
    } else {
      console.log("\n--- BESTELLUNGEN ---");
      console.table(orders);
      
      const items = [...db.queryEntries("SELECT * FROM order_items")];
      console.log("\n--- BESTELLPOSITIONEN (Items) ---");
      console.table(items);
    }
    db.close();
  } catch (_e) {
    console.log("%c[X] DB Error (Tabelle orders fehlt?). Bitte Setup ausführen.", "color: red");
  }
}

/* --- Main Loop --- */
async function main() {
  let running = true;

  while (running) {
    console.log("%c\n=== TRIPPY TROOPERS DB MANAGEMENT ===", "color: cyan; font-weight: bold");
    console.log("1. Datenbank komplett neu erstellen (Reset)");
    console.log("2. Produkte anzeigen");
    console.log("3. Nutzer anzeigen (Login-Hilfe)");
    console.log("4. Bestellungen anzeigen");
    console.log("q. Beenden");

    const choice = prompt("\nWähle eine Option:");

    switch (choice?.toLowerCase()) {
      case "1":
        await runSetup();
        break;
      case "2":
        showProducts();
        break;
      case "3":
        showUserCredentials();
        break;
      case "4":
        showOrders();
        break;
      case "q":
        console.log("Programm beendet.");
        running = false;
        break;
      default:
        console.log("%cUngültige Eingabe.", "color: red");
        break;
    }
  }
}

await main();