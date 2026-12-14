import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const maxImageBytes = 8 * 1024 * 1024;

export async function POST(request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return Response.json({ message: "Sign in to upload menu images." }, { status: 401 });
  }
  if (session.user.role !== "vendor") {
    return Response.json({ message: "Only vendors can upload menu images." }, { status: 403 });
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return Response.json({ message: "Image uploads are not configured on the server." }, { status: 503 });
  }

  const form = await request.formData();
  const image = form.get("image");
  if (!(image instanceof File) || image.size === 0 || image.size > maxImageBytes || !image.type.startsWith("image/")) {
    return Response.json({ message: "Choose an image smaller than 8 MB." }, { status: 400 });
  }

  const imageForm = new FormData();
  imageForm.append("image", image, image.name);
  const uploadResponse = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    body: imageForm,
  });
  const upload = await uploadResponse.json().catch(() => null);
  if (!uploadResponse.ok || !upload?.success || typeof upload.data?.url !== "string") {
    return Response.json(
      { message: upload?.error?.message || "Image hosting could not process this upload." },
      { status: 502 },
    );
  }

  return Response.json({ imageUrl: upload.data.url });
}
