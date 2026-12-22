import { getAuth } from "@/lib/auth";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export async function POST(req: Request) {
  const session = await getAuth().api.getSession({ headers: req.headers }).catch(() => null);
  if (!session) return Response.json({ message: "Please log in to upload an avatar" }, { status: 401 });
  const key = process.env.IMGBB_API_KEY;
  if (!key) return Response.json({ message: "Image upload is not configured (IMGBB_API_KEY missing)" }, { status: 503 });
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!(file instanceof File)) return Response.json({ message: "No image file provided" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return Response.json({ message: "Only JPG, PNG, WebP or GIF images are allowed" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return Response.json({ message: "Image must be under 5 MB" }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  const body = new FormData();
  body.append("image", buf.toString("base64"));
  body.append("name", `lifelink-avatar-${Date.now()}`);
  const r = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
  const j = await r.json().catch(() => null) as { data?: { display_url?: string; url?: string } } | null;
  const url = j?.data?.display_url || j?.data?.url;
  if (!r.ok || !url) return Response.json({ message: "ImgBB upload failed" }, { status: 502 });
  return Response.json({ url });
}
