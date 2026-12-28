import { timingSafeEqual } from 'node:crypto'
import { defineEventHandler, getHeader, createError } from 'h3'

/** Chamado pelo cron da Vercel, que envia "Authorization: Bearer <CRON_SECRET>". */
export default defineEventHandler(async (event) => {
  const secret = process.env.CRON_SECRET
  const received = Buffer.from(getHeader(event, 'authorization') || '')
  const expected = Buffer.from(`Bearer ${secret}`)
  if (!secret || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    throw createError({ statusCode: 401, statusMessage: 'Não autorizado.' })
  }
  return await runTranscriptionQueue()
})
