"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_utils_1 = require("./utils/env.utils");
const redis_1 = require("./utils/redis");
const startServer = async () => {
    try {
        // Conectar ao Redis (opcional / resiliente)
        await (0, redis_1.connectRedis)();
        const PORT = env_utils_1.ENV.SERVER_PORT || 3333;
        app_1.app.listen(PORT, () => {
            console.log(`
      🚀 Server is running!
      📡 Port: ${PORT}
      🔗 URL: http://localhost:${PORT}
      `);
        });
    }
    catch (error) {
        console.error('❌ Error starting server:', error);
        process.exit(1);
    }
};
startServer();
