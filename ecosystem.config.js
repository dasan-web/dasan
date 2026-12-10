module.exports = {
  apps: [
    {
      name: 'dasan-homepage',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      instances: 'max', // Runs in cluster mode using all CPU cores
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: process.env.PORT || 3000,
        DB_HOST: process.env.DB_HOST || 'localhost',
        DB_PORT: process.env.DB_PORT || 3306,
        DB_USER: process.env.DB_USER || '',
        DB_PASSWORD: process.env.DB_PASSWORD || '',
        DB_DATABASE: process.env.DB_DATABASE || 'dasan_homepage',
      },
    },
  ],
};
