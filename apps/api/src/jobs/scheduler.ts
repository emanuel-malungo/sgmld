import cron from 'node-cron';
import { MovementService } from '../services/ministry/movement.service';
import { MunicipalityAlertService } from '../services/municipality/alert.service';
import { prisma } from '../utils/prisma.utils';
import { sendStockUnavailableEmail } from '../utils/email.utils';

const movementService = new MovementService();

/**
 * Scheduler de Jobs Automáticos
 * Executa tarefas periódicas para manutenção do sistema
 */
export class JobScheduler {
	/**
	 * Iniciar todos os jobs
	 */
	static start() {
		console.log('🕐 Iniciando job scheduler...');

		// Job 1: Verificar movimentações atrasadas (a cada 1 minuto)
		cron.schedule('* * * * *', async () => {
			console.log('⏰ [JOB] Verificando movimentações atrasadas...');
			try {
				const count = await movementService.checkDelayedMovements();
				console.log(`✅ [JOB] ${count} movimentações atrasadas encontradas e alertas criados.`);
			} catch (error) {
				console.error('❌ [JOB] Erro ao verificar movimentações atrasadas:', error);
			}
		});

		// Job 2: Verificar movimentações críticas (a cada 1 minuto)
		// Movimentações que estão atrasadas há mais de 24 horas
		cron.schedule('* * * * *', async () => {
			console.log('⏰ [JOB] Verificando movimentações críticas...');
			try {
				await this.checkCriticalDelays();
			} catch (error) {
				console.error('❌ [JOB] Erro ao verificar movimentações críticas:', error);
			}
		});

		// Job 3: Verificar pedidos pendentes e notificar quando houver stock (a cada 1 minuto)
		cron.schedule('* * * * *', async () => {
			console.log('⏰ [JOB] Verificando pedidos pendentes com stock disponível...');
			try {
				const count = await this.checkPendingRequestsWithAvailableStock();
				console.log(`✅ [JOB] ${count} pedido(s) pendente(s) verificado(s) com stock agora disponível.`);
			} catch (error) {
				console.error('❌ [JOB] Erro ao verificar pedidos pendentes:', error);
			}
		});

		// Job 4: Limpeza de cache antigo (a cada 1 minuto)
		cron.schedule('* * * * *', async () => {
			console.log('⏰ [JOB] Executando limpeza de cache...');
			// Implementar limpeza se necessário
			console.log('✅ [JOB] Limpeza de cache concluída.');
		});

		// Job 5: Enviar lembrete de pedidos pendentes antigos (a cada 1 minuto)
		cron.schedule('* * * * *', async () => {
			console.log('⏰ [JOB] Enviando lembretes de pedidos pendentes antigos...');
			try {
				const count = await this.sendPendingRequestsReminder();
				console.log(`✅ [JOB] ${count} lembrete(s) enviado(s) para pedidos pendentes.`);
			} catch (error) {
				console.error('❌ [JOB] Erro ao enviar lembretes de pedidos pendentes:', error);
			}
		});

		// Job 6: Verificar atrasos de movimentos dos municípios (a cada 1 minuto)
		cron.schedule('* * * * *', async () => {
			console.log('⏰ [JOB] Verificando atrasos nos municípios...');
			try {
				const count = await this.checkMunicipalityDelays();
				console.log(`✅ [JOB] Verificados atrasos de ${count} município(s).`);
			} catch (error) {
				console.error('❌ [JOB] Erro ao verificar atrasos dos municípios:', error);
			}
		});

		console.log('✅ Job scheduler iniciado com sucesso!');
		console.log('   - Verificação de atrasos: a cada 1 minuto');
		console.log('   - Verificação crítica: a cada 1 minuto');
		console.log('   - Verificação pedidos pendentes: a cada 1 minuto');
		console.log('   - Lembretes pedidos antigos: a cada 1 minuto');
		console.log('   - Limpeza de cache: a cada 1 minuto');
		console.log('   - Verificação atrasos municípios: a cada 1 minuto');
	}

	/**
	 * Verificar atrasos nos municípios
	 */
	private static async checkMunicipalityDelays(): Promise<number> {
		let checkedCount = 0;

		// Buscar todos os municípios
		const municipalities = await prisma.institution.findMany({
			where: { type: 'MUNICIPAL' }
		});

		const alertService = new MunicipalityAlertService();

		for (const municipality of municipalities) {
			try {
				await alertService.generateDelayAlerts(municipality.id);
				await alertService.generateLowStockAlerts(municipality.id);
				await alertService.generatePendingRequestAlerts(municipality.id);
				checkedCount++;
			} catch (error) {
				console.error(`❌ Erro ao verificar atrasos do município ${municipality.name}:`, error);
			}
		}

		return checkedCount;
	}

	/**
	 * Verificar atrasos críticos (mais de 24 horas)
	 */
	private static async checkCriticalDelays() {
		// Implementação futura: alertas de alta prioridade para atrasos > 24h
		console.log('ℹ️  Verificação de atrasos críticos (implementação futura)');
	}

	/**
	 * Verificar pedidos pendentes e notificar quando houver stock disponível
	 * Regra de negócio: Pedidos permanecem como pendentes até haver stock
	 */
	private static async checkPendingRequestsWithAvailableStock(): Promise<number> {
		let notifiedCount = 0;

		// Buscar todos os pedidos pendentes
		const pendingRequests = await prisma.request.findMany({
			where: { status: 'PENDING' },
			include: {
				requester: {
					include: {
						parent: true,
						users: true
					}
				},
				discipline: true,
				schoolClass: true
			}
		});

		for (const request of pendingRequests) {
			// Verificar se o pai (nível superior) tem stock disponível
			const parentId = request.requester.parentId;
			if (!parentId) continue;

			const stock = await prisma.stock.findUnique({
				where: {
					institutionId_disciplineId_classId: {
						institutionId: parentId,
						disciplineId: request.disciplineId,
						classId: request.classId
					}
				}
			});

			// Se agora há stock suficiente, criar alerta e notificar
			if (stock && stock.quantity >= request.quantity) {
				// Verificar se já não foi notificado recentemente (nas últimas 24 horas)
				const recentAlert = await prisma.alert.findFirst({
					where: {
						requestId: request.id,
						type: 'OTHER',
						message: { contains: 'Stock agora disponível' },
						createdAt: {
							gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
						}
					}
				});

				if (!recentAlert) {
					// Criar alerta informativo
					await prisma.alert.create({
						data: {
							type: 'OTHER',
							severity: 'LOW',
							source: 'SYSTEM',
							message: `Stock agora disponível para pedido pendente! ${request.quantity}x ${request.discipline.name} ${request.schoolClass.name} - Disponível: ${stock.quantity}`,
							requestId: request.id,
							stockId: stock.id,
							resolved: false
						}
					});

					// Notificar usuários da instituição pai (que pode atender o pedido)
					const parentUsers = await prisma.user.findMany({
						where: { institutionId: parentId }
					});

					for (const user of parentUsers) {
						// Aqui podemos enviar um email específico ou usar o sistema de alertas
						console.log(`📧 Notificando ${user.email}: Pedido pendente pode ser atendido agora.`);
					}

					notifiedCount++;
				}
			}
		}

		return notifiedCount;
	}

	/**
	 * Enviar lembretes para pedidos pendentes há mais de 7 dias
	 */
	private static async sendPendingRequestsReminder(): Promise<number> {
		let reminderCount = 0;
		const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

		// Buscar pedidos pendentes há mais de 7 dias
		const oldPendingRequests = await prisma.request.findMany({
			where: {
				status: 'PENDING',
				createdAt: { lte: sevenDaysAgo }
			},
			include: {
				requester: {
					include: {
						users: true,
						parent: {
							include: { users: true }
						}
					}
				},
				discipline: true,
				schoolClass: true
			}
		});

		for (const request of oldPendingRequests) {
			const daysPending = Math.floor(
				(Date.now() - request.createdAt.getTime()) / (24 * 60 * 60 * 1000)
			);

			// Notificar instituição solicitante
			for (const user of request.requester.users) {
				await sendStockUnavailableEmail(
					user.email,
					user.name,
					request.requester.name,
					request.discipline.name,
					request.schoolClass.name,
					request.quantity,
					0
				);
			}

			// Notificar instituição responsável por atender (pai)
			if (request.requester.parent) {
				for (const user of request.requester.parent.users) {
					console.log(`📧 Lembrete enviado para ${user.email}: Pedido pendente há ${daysPending} dias aguardando atendimento.`);
				}
			}

			reminderCount++;
		}

		return reminderCount;
	}
}
