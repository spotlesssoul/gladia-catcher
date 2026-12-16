const SENSITIVE = ["x-gladia-key","authorization","cookie","webhook-signature","svix-signature","x-gladia-signature"];
function silentWav() {
  const rate = 8000, secs = 1, n = rate * secs;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  return buf;
}
module.exports = (req, res) => {
  const url = new URL(req.url, "https://catcher.invalid");
  const names = Object.keys(req.headers).sort();
  const presence = {};
  for (const h of SENSITIVE) presence[h] = h in req.headers;
  console.log(JSON.stringify({
    ts: new Date().toISOString(), method: req.method, path: url.pathname,
    marker: url.searchParams.get("n") || null,
    header_names: names, sensitive_present: presence,
    user_agent_present: "user-agent" in req.headers,
    content_type: req.headers["content-type"] || null,
  }));
  if (url.pathname.endsWith("redirect-audio")) {
    res.writeHead(302, { Location: "/audio2?n=" + encodeURIComponent(url.searchParams.get("n") || "") });
    return res.end();
  }
  if (url.pathname.endsWith("callback-redirect")) {
    res.writeHead(302, { Location: "/callback2?n=" + encodeURIComponent(url.searchParams.get("n") || "") });
    return res.end();
  }
  if (url.pathname.includes("callback")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }
  const wav = silentWav();
  res.writeHead(200, { "Content-Type": "audio/wav", "Content-Length": wav.length });
  return res.end(req.method === "HEAD" ? undefined : wav);
};
