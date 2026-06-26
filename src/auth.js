// Simple shared-password lock for Gandum OS.
//
// Set the GANDUM_PASSWORD environment variable on your host and the whole app
// asks for it once (browser login box). If GANDUM_PASSWORD is NOT set (e.g. on
// your own laptop), the app stays open — handy for local use.
//
// Username is always "gandum"; the password is whatever you set.
export function passwordGate(req, res, next) {
  const expected = process.env.GANDUM_PASSWORD;
  if (!expected) return next(); // no password configured → open (local mode)

  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const [, pass] = Buffer.from(encoded, "base64").toString().split(":");
    if (pass === expected) return next();
  }

  res.set("WWW-Authenticate", 'Basic realm="Gandum OS", charset="UTF-8"');
  res.status(401).send("Gandum OS — password required.");
}
