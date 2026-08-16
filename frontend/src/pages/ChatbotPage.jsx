import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import AIChatbotWidget from '../components/AIChatbotWidget';

export default function ChatbotPage() {
  return (
    <DashboardLayout>
      <div style={{ marginBottom: 20 }}>
        <h1 className="page-title">AI Study Assistant Chatbot</h1>
        <p className="page-subtitle">Module 9 · Instant Q&A, topic explainer, quiz generator, & notes generator</p>
      </div>

      <div style={{ height: 'calc(100vh - 180px)' }}>
        <AIChatbotWidget isFloating={false} />
      </div>
    </DashboardLayout>
  );
}
