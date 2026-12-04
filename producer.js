import express from 'express'
import { Queue } from 'bullmq'
import { connection } from './redis.js'

const app = express();
app.use(express.json())

const emailQueue = new Queue('email-queue', {connection});

app.post('/send-welcome', async (req, res) => {
    const {email, name} = req.body

    // no mando el correo aqui, solo lo encolo
    const job = await emailQueue.add(
        'sendEmail',
        {email, name, createdAt: new Date().toISOString()},
        {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 2000 // milisegundos
            },
            removeOnComplete: true
        }
    );

    // respondo de una vez con 202 y el id del job
    return res.status(202).json({
        status: 'Queued',
        jobId: job.id,
        message: 'Correo programado para envio'
    })
});

app.listen(3001, () => {console.log('Producer escuchando en el puerto 3001')})
