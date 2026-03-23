/* @see Vorlesung Persistenz Vorlesung - Tobias Hiep */
import { DatabaseSync } from "node:sqlite";

let _db;

/* initialisierung der datenbank vor serverstart */
export const initConnection = () => {
  _db = new DatabaseSync("data/products.sqlite");
  console.log("Datenbank verbunden: data/products.sqlite");
};

/* gibt datenbankverbindung zurück */
export const connection = () => {
  if (!_db) {
    throw new Error("DB nicht initialisiert – initConnection() fehlt");
  }
  return _db;
};

/* schließt datenbankverbindung */
export const close = () => {
  if (_db) {
    _db.close();
    _db = null;
  }
};
