import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, BookOpen, HelpCircle, FileText, CheckCircle2, RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiAPI } from '../api/ai';

export default function AIChatbotWidget({ isFloating = false, onClose = null }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState('chat');
  const messagesEndRef = useRef(null);

  // Load chat history
  useEffect(() => {
    aiAPI.getChatHistory()
      .then(({ data }) => {
        if (data.history && data.history.length > 0) {
          setMessages(data.history);
        } else {
          setMessages([
            {
              _id: 'welcome',
              role: 'assistant',
              message: '👋 Welcome to **EduMentor AI Assistant**! Ask me any academic question, or click the action chips below to generate quizzes, study notes, or topic explanations.',
              action: 'chat',
            },
          ]);
        }
      })
      .catch(() => {
        setMessages([
          {
            _id: 'welcome',
            role: 'assistant',
            message: '👋 Welcome to **EduMentor AI Assistant**! Ask me any academic question, or click the action chips below to generate quizzes, study notes, or topic explanations.',
            action: 'chat',
          },
        ]);
      });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (actionType = activeAction, overrideMsg = '') => {
    const textToSend = overrideMsg || input.trim();
    if (!textToSend && actionType === 'chat') return;

    const userMsgObj = {
      _id: Date.now().toString(),
      role: 'user',
      message: textToSend || `Generate ${actionType}`,
      action: actionType,
    };

    setMessages((prev) => [...prev, userMsgObj]);
    if (!overrideMsg) setInput('');
    setLoading(true);

    try {
      const { data } = await aiAPI.sendMessage({
        message: textToSend,
        action: actionType,
        topic: textToSend,
      });

      const assistantMsgObj = {
        _id: (Date.now() + 1).toString(),
        role: 'assistant',
        message: data.message,
        action: data.action,
        metaData: data.metaData,
      };

      setMessages((prev) => [...prev, assistantMsgObj]);
    } catch (err) {
      toast.error('AI response error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="glass-card"
      style={{
        display: 'flex', flexDirection: 'column', height: isFloating ? 540 : '100%',
        maxHeight: isFloating ? '80vh' : 650, borderRadius: 20, padding: 0, overflow: 'hidden',
        border: '1px solid rgba(99,102,241,0.25)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.1) 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
          }}>
            <Bot size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
              EduMentor AI Study Assistant
            </h3>
            <p style={{ fontSize: 11, color: '#a5b4fc' }}>● Powered by Gemini & Intelligent Academic Models</p>
          </div>
        </div>

        {onClose && (
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* Quick Action Chips */}
      <div style={{ display: 'flex', gap: 8, padding: '10px 16px', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.04)', overflowX: 'auto' }}>
        {[
          { id: 'chat', label: '💬 Ask Question', icon: <Bot size={13} /> },
          { id: 'explain', label: '💡 Explain Topic', icon: <Sparkles size={13} /> },
          { id: 'quiz', label: '🎯 Generate Quiz', icon: <HelpCircle size={13} /> },
          { id: 'notes', label: '📝 Generate Notes', icon: <BookOpen size={13} /> },
          { id: 'summarize', label: '📄 Summarize PDF', icon: <FileText size={13} /> },
        ].map((chip) => (
          <button
            key={chip.id}
            onClick={() => setActiveAction(chip.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 14,
              fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', flexShrink: 0,
              background: activeAction === chip.id ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.04)',
              color: activeAction === chip.id ? '#a5b4fc' : 'var(--text-secondary)',
              border: `1px solid ${activeAction === chip.id ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.05)'}`,
            }}
          >
            {chip.icon} {chip.label}
          </button>
        ))}
      </div>

      {/* Messages Stream */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {messages.map((m, idx) => {
          const isUser = m.role === 'user';

          return (
            <div
              key={m._id || idx}
              style={{
                display: 'flex', gap: 10,
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
              }}
            >
              {!isUser && (
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                  fontSize: 12, fontWeight: 700,
                }}>
                  AI
                </div>
              )}

              <div
                style={{
                  padding: '12px 16px', borderRadius: 16, fontSize: 13, lineHeight: 1.6,
                  background: isUser ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'rgba(255,255,255,0.04)',
                  color: isUser ? 'white' : 'var(--text-primary)',
                  border: isUser ? 'none' : '1px solid rgba(255,255,255,0.06)',
                  borderTopRightRadius: isUser ? 4 : 16,
                  borderTopLeftRadius: isUser ? 16 : 4,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                }}
              >
                <div style={{ whiteSpace: 'pre-wrap' }}>{m.message}</div>

                {/* Render Interactive Quiz Meta Data */}
                {m.metaData?.questions && (
                  <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12 }}>
                    {m.metaData.questions.map((q) => (
                      <div key={q.id} style={{ background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 10 }}>
                        <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>{q.id}. {q.question}</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              onClick={() => {
                                if (opt === q.answer) toast.success('Correct Answer! 🎉');
                                else toast.error(`Incorrect. Correct answer is ${q.answer}`);
                              }}
                              style={{
                                padding: '6px 10px', borderRadius: 6, fontSize: 11, textAlign: 'left',
                                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                                color: 'var(--text-secondary)', cursor: 'pointer',
                              }}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: 10, alignSelf: 'flex-start' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Bot size={18} />
            </div>
            <div style={{ padding: '10px 16px', borderRadius: 14, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="spinner" style={{ width: 14, height: 14, borderTopColor: '#6366f1' }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Thinking & generating response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Footer */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)', display: 'flex', gap: 10 }}
      >
        <input
          type="text"
          placeholder={
            activeAction === 'quiz' ? 'Enter topic for quiz (e.g. Data Structures)...' :
            activeAction === 'notes' ? 'Enter topic for notes (e.g. Operating Systems)...' :
            activeAction === 'explain' ? 'Enter concept to explain...' :
            'Ask AI assistant any question...'
          }
          className="form-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !input.trim()}
          style={{ width: 'auto', padding: '0 18px', height: 42 }}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
