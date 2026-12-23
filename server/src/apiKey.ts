import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { z } from "zod";

// The dashboard comes from this server, so the browser lets it read /api. The installed G2
// app comes from the phone, so the browser asks us first (CORS). Allowing every page would
// let any website the owner visits read the emails, so a page from elsewhere needs a key.

const { G2_API_KEY } = z.object({ G2_API_KEY: z.string().min(32).optional() }).parse(process.env);

const hash = (text: string) => createHash("sha256").update(text).digest();

export const allowG2App: RequestHandler = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (G2_API_KEY === undefined) return next();

  // Before the real request, the browser asks if these headers are allowed. A page that will
  // not send a key gets no permission, so another website cannot clear the emails.
  if (req.method === "OPTIONS") {
    if (/\bauthorization\b/i.test(req.get("Access-Control-Request-Headers") ?? "")) {
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
      });
    }
    res.sendStatus(204);
    return;
  }

  const header = req.get("Authorization");
  // No key: answer without the CORS header, so only our own pages can read the answer.
  if (header === undefined) return next();

  res.set("Access-Control-Allow-Origin", "*");
  // Equal time for every wrong key, so the time says nothing about the right one.
  if (!timingSafeEqual(hash(header), hash(`Bearer ${G2_API_KEY}`))) {
    res.status(401).json({ error: "Wrong key" });
    return;
  }
  next();
};
