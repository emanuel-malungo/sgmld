import { app } from './app';
import { ENV } from './utils/env.utils';
import { connectRedis } from './utils/redis';
import { JobScheduler } from './jobs/scheduler';

const startServer = async () => {
	try {
		// Conectar ao Redis (opcional / resiliente)
		await connectRedis();

		// Iniciar job scheduler para tarefas automáticas
		JobScheduler.start();

		const PORT = ENV.SERVER_PORT || 3333;

		app.listen(PORT, () => {
			console.log(`
      🚀 Server is running!
      📡 Port: ${PORT}
      🔗 URL: http://localhost:${PORT}
      `);
		});

	} catch (error) {
		console.error('❌ Error starting server:', error);
		process.exit(1);
	}
};

startServer();
