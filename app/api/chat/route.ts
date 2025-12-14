import { NextRequest, NextResponse } from 'next/server';
import { Client } from 'pg';

export async function POST(req: NextRequest) {
  const { message } = await req.json();
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });
  
  try {
    await client.connect();
    const result = await client.query(
      'SELECT 1 as id, $1 as query, \'这是关于该主题的示例知识条目\' as content',
      [message]
    );
    await client.end();
    
    // 检查API密钥
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey || apiKey === 'sk-your-bailian-key') {
      return NextResponse.json({
        answer: `📝 检索结果：${result.rows[0].content}\n\n⚠️ 提示：LLM生成功能待配置API密钥`,
        sources: result.rows,
        query: message,
        note: '请在环境变量中配置DASHSCOPE_API_KEY'
      });
    }
    
    // 调用DashScope LLM
    const llmResponse = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'qwen-turbo',
        input: {
          messages: [
            { 
              role: 'system', 
              content: `你是一个知识助手。基于以下知识回答用户问题：\n${result.rows[0].content}` 
            },
            { role: 'user', content: message }
          ]
        }
      })
    });
    
    const llmData = await llmResponse.json();
    
    // 处理API错误
    if (llmData.code === 'InvalidApiKey') {
      return NextResponse.json({
        answer: `📝 检索结果：${result.rows[0].content}\n\n⚠️ API密钥无效，请检查配置`,
        sources: result.rows,
        query: message
      });
    }
    
    const answer = llmData.output?.text || '抱歉，无法生成回答';
    
    return NextResponse.json({
      answer,
      sources: result.rows,
      query: message
    });
    
  } catch (error) {
    await client.end();
    return NextResponse.json({
      answer: '😔 服务异常：' + (error instanceof Error ? error.message : '未知错误'),
      query: message
    }, { status: 500 });
  }
}