import type { NextConfig } from 'next';
const securityHeaders=[
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'X-Frame-Options',value:'DENY'},
  {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
  {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
  {key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: blob:; media-src 'self' https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; font-src 'self' data:; object-src 'none'; frame-src https://www.youtube-nocookie.com; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https://*.supabase.co"},
];
const nextConfig:NextConfig={poweredByHeader:false,reactStrictMode:true,allowedDevOrigins:['*.e2b.app'],async headers(){return [{source:'/:path*',headers:securityHeaders}];}};
export default nextConfig;
