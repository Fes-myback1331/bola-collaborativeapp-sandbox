/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    resolveAlias: {
      // Semua modul backend yang berpotensi bikin eror kita arahkan sekaligus ke file kosong
      async_hooks: { browser: "./src/app/empty.js" },
      child_process: { browser: "./src/app/empty.js" },
      fs: { browser: "./src/app/empty.js" },
      net: { browser: "./src/app/empty.js" },
      dns: { browser: "./src/app/empty.js" },
      tls: { browser: "./src/app/empty.js" },
    },
  },

  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "://net-space.com", // Contoh domain buatan
    "*.168.*",         // Mengizinkan semua IP dalam jaringan Wi-Fi lokalmu,
    "10.159.*.*"
  ]
};

export default nextConfig;

