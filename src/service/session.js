/* 
 * @see https://docs.deno.com/api/web/~/Crypto.randomUUID
 * @see https://www.youtube.com/watch?v=GihQAC1I39Q (Erklärung: Cookies & Sessions)
 * @see https://www.youtube.com/watch?v=UBUNrFtufWo (Vergleich Sessions & Tokens)
 * Nutzt die native Web Crypto API von Deno für kryptografisch sichere UUIDs.
 */
const sessionStore = new Map();
const SESSION_COOKIE_NAME = "session_id";

export const handleSession = (ctx) => {
  const cookieHeader = ctx.request.headers.get("cookie");
  
  // Session ID via Regex direkt aus dem String holen
  // Sucht nach "session_id=XYZ" und nimmt den Teil nach dem Gleichzeichen
  let sessionId = cookieHeader?.match(new RegExp(`${SESSION_COOKIE_NAME}=([^;]+)`))?.[1];

  if (sessionId && sessionStore.has(sessionId)) {
    ctx.session = sessionStore.get(sessionId);
  } else {
    
    // Native UUID Generierung (Deno Standard Library)
    sessionId = crypto.randomUUID(); 
    
    // Leeres Start-Objekt
    const sessionData = {
      cart: { items: [], shipping: 2.99, subtotal: 0, total: 0 } 
    };
    
    // In den Store speichern
    sessionStore.set(sessionId, sessionData);
    
    // Daten an den Context hängen (für den Controller)
    ctx.session = sessionData;

    // Cookie im Browser setzen
    ctx.headers.set(
      "Set-Cookie", 
      `${SESSION_COOKIE_NAME}=${sessionId}; Path=/; HttpOnly; SameSite=Lax`
    );
  }
};