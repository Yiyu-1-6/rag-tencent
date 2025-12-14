import { NextRequest, NextResponse } from 'next/server';
import { Client } from 'pg';

export async function GET(req: NextRequest) {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });
  
  await client.connect();
  const query = req.nextUrl.searchParams.get('q') || 'RAG测试';
  
  const result = await client.query(
    'SELECT 1 as id, \'您查询的内容是：\' || $1 as content, 0.95 as similarity',
    [query]
  );
  
  await client.end();
  return NextResponse.json({ results: result.rows, query });
}