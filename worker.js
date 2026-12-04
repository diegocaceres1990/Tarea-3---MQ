import {Worker} from 'bullmq';
import { connection } from './redis.js';

const sleep = (ms) => new Promise((resolved) => setTimeout(resolved, ms));

const emailWorker = new Worker(
    'email-queue',
    async (job) => {
        console.log(`[Worker] Iniciando job ${job.id} para ${job.data.email}`)

        // simulo el envio del correo que tarda un rato
        await sleep(2500)

        // si el nombre es error simulo que falla el SMTP para ver los reintentos
        if(job.data.name == 'error'){
            throw new Error('Fallo Critico en SMTP')
        }
        console.log('[Worker] Correo enviado exitosamente')
        return {delivered: true, timestamp: Date.now()};
    },
    {
        connection,
        concurrency: 5
    }
);

emailWorker.on('completed', (job) => {
    console.log(`[Evento: Success] Job ${job.id} finalizado`)
})

emailWorker.on('failed', (job) => {
    console.log(`[Evento: Error] Job ${job.id} Fallo`)
})
