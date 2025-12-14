import { Redis } from '@upstash/redis';

export async function GET() {
  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!
  });
  
  const redisOk = await redis.ping() === 'PONG';
  
  return Response.json({
    status: redisOk ? 'healthy' : 'error',
    timestamp: new Date().toISOString()
  });
}
