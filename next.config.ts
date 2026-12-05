import type { NextConfig } from "next";
import { anonCacheHeaders } from "./lib/anon-cache";

const nextConfig: NextConfig = {
  experimental: {
    // 头像、执照照片上传（单张 5MB 以内，两张一起提交）
    serverActions: { bodySizeLimit: "11mb" },
  },
  poweredByHeader: false,
  // 没登录访客的公开页面交给 Vercel CDN 缓存（见 lib/anon-cache.ts）
  async headers() {
    return anonCacheHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL);
  },
};

export default nextConfig;
