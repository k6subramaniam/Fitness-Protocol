import React from 'react';
import { motion } from 'motion/react';
import { User, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: any;
}

interface ChatBubbleProps {
  msg: Message;
  isLast: boolean;
}

export const ChatBubble = ({ msg, isLast }: ChatBubbleProps) => {
  const isUser = msg.role === 'user';
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex gap-3 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg ${
          isUser ? 'bg-brand-orange text-white' : 'bg-brand-surface border border-white/10 text-white'
        }`}>
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
        </div>
        
        <div className={`relative p-4 rounded-2xl text-sm leading-relaxed shadow-xl ${
          isUser 
            ? 'bg-brand-orange text-white rounded-tr-none' 
            : 'bg-brand-surface text-gray-200 border border-white/5 rounded-tl-none'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{msg.content}</p>
          ) : (
            <div className="prose prose-invert prose-xs max-w-none prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:p-3 prose-pre:rounded-xl">
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          )}
          <div className={`text-[8px] mt-2 opacity-50 font-bold uppercase tracking-widest ${isUser ? 'text-right' : 'text-left'}`}>
            {msg.timestamp instanceof Date ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
