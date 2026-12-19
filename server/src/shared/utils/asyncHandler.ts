import type { NextFunction, Request, Response } from "express";

/** Forward rejected promises from async handlers to Express error middleware. */
export function asyncH(fn: (req: Request, res: Response) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => { fn(req, res).then(() => {}).catch(next); };
}
