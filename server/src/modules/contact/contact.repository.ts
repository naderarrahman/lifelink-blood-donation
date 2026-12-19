import { getDb } from "../../config/database.js";

export type ContactMessageDoc = {
  name: string;
  email: string;
  message: string;
  createdAt: Date;
};

export async function insertContactMessage(doc: ContactMessageDoc): Promise<string> {
  const db = await getDb();
  const r = await db.collection<ContactMessageDoc>("contactMessages").insertOne(doc);
  return String(r.insertedId);
}
