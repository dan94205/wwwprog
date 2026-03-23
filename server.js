import { handleRequest } from "./src/app.js";
import * as db from "./src/service/db.js";

const port = 8080;
db.initConnection();
Deno.serve({ port }, handleRequest);
