import { contactSchema, parse } from "../../shared/domain.js";
import * as defaultRepo from "./contact.repository.js";

export type ContactRepository = typeof defaultRepo;

export async function submitContactMessage(rawBody: unknown, repo: ContactRepository = defaultRepo): Promise<{ id: string }> {
  const body = parse(contactSchema, rawBody ?? {});
  const id = await repo.insertContactMessage({ ...body, createdAt: new Date() });
  return { id };
}
