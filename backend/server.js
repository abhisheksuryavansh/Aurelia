import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { isAllowedOrigin, isOriginWhitelisted } from "./lib/session.js";
import authRoutes from "./routes/auth.js";
import dataRoutes from "./routes/data.js";
import supportRoutes from "./routes/support.js";

const app = express();
const port = Number(process.env.PORT) || 4000;

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginWhitelisted(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS."));
    },
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && !isAllowedOrigin(req)) {
    return res.status(403).json({ error: "Request could not be verified." });
  }
  return next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "aurelia-2027-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/data", dataRoutes);
app.use("/api/support", supportRoutes);

app.use((err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid request." });
  }
  if (err?.message === "Origin not allowed by CORS.") {
    return res.status(403).json({ error: "Request could not be verified." });
  }
  console.error("Unhandled Express error:", err?.message || err);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(port, () => {
  console.log(`Aurelia 2027 Express backend listening on http://localhost:${port}`);
});
