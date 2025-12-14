'use client';

import { useState } from 'react';

export default function Chat() {
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<Array<{role: 'user' | 'bot', content: string}>>([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim()) return;
    
    setChat([...chat, { role: 'user', content: message }]);
    setLoading(true);
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      
      const data = await res.json();
      setChat(prev => [...prev, { role: 'bot', content: data.answer }]);
    } catch (error) {
      setChat(prev => [...prev, { role: 'bot', content: 'AI服务异常，请检查配置' }]);
    }
    
    setLoading(false);
    setMessage('');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>RAG知识库对话系统</h1>
      <div style={{ border: '1px solid #ccc', height: '400px', overflowY: 'auto', padding: '10px', marginBottom: '20px' }}>
        {chat.map((msg, idx) => (
          <div key={idx} style={{ marginBottom: '10px', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
            <strong>{msg.role === 'user' ? '您' : 'AI'}：</strong>
            <span style={{ marginLeft: '10px' }}>{msg.content}</span>
          </div>
        ))}
        {loading && <div style={{ textAlign: 'center' }}>AI思考中...</div>}
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={message}
          onChange={e => setMessage(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && sendMessage()}
          style={{ flex: 1, padding: '10px' }}
          placeholder="请输入问题..."
        />
        <button onClick={sendMessage} style={{ padding: '10px 20px' }}>发送</button>
      </div>
    </div>
  );
}