import type { NextFunction, Request, Response } from "express";

/**
 * Minimal access log: method, path (query stripped), status, duration.
 * Never logs headers, bodies, query strings, IPs, or user data.
 */
export function requestLogger(log: (line: string) => void = (l) => console.log(l)) {
  return (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on("finish", () => {
      const path = (req.originalUrl ?? req.path).split("?")[0];
      log(`[req] ${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms`);
    });
    next();
  };
}
