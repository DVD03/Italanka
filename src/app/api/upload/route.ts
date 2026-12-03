import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function getCloudinaryConfig(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} | null {
  const rawUrl = process.env.CLOUDINARY_URL?.trim();
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      // Fallback to individual env vars
    }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

export async function POST(request: NextRequest) {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is missing CLOUDINARY_CLOUD_NAME. Add your Cloud Name in .env.local (and Vercel Environment Variables).",
      },
      { status: 503 }
    );
  }

  try {
    const incoming = await request.formData();
    const file = incoming.get("file");
    const folderInput = String(incoming.get("folder") || "italanka/products").replace(
      /[^a-zA-Z0-9/_-]/g,
      ""
    );
    const folder = folderInput || "italanka/products";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files (JPG, PNG, WEBP, SVG) are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds the 10 MB upload limit." },
        { status: 413 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000).toString();
    // Cloudinary signature parameters must be sorted alphabetically
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${cfg.apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("api_key", cfg.apiKey);
    uploadForm.append("timestamp", timestamp);
    uploadForm.append("folder", folder);
    uploadForm.append("signature", signature);

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
      {
        method: "POST",
        body: uploadForm,
      }
    );

    const payload = (await cloudRes.json()) as {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      error?: { message?: string };
    };

    if (!cloudRes.ok || !payload.secure_url) {
      return NextResponse.json(
        {
          error: payload.error?.message || "Cloudinary rejected the image upload.",
        },
        { status: cloudRes.status || 502 }
      );
    }

    return NextResponse.json({
      url: payload.secure_url,
      publicId: payload.public_id,
      width: payload.width,
      height: payload.height,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
