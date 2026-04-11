import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Send, 
  Sparkles, 
  User, 
  Bot,
  Brain,
  Zap,
  Target,
  Info,
  Loader2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, limit, serverTimestamp } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: any;
}

const ChatBubble = ({ msg, isLast }: { msg: Message; isLast: boolean }) => {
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

export default function AICoach({ onBack }: { onBack: () => void }) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  const [recentWorkouts, setRecentWorkouts] = useState<any[]>([]);
  const [recentMeals, setRecentMeals] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // Fetch recent workouts for context
    const workoutsRef = collection(db, 'users', user.uid, 'workouts');
    const workoutsQ = query(workoutsRef, orderBy('date', 'desc'), limit(5));
    const unsubscribeWorkouts = onSnapshot(workoutsQ, (snapshot) => {
      setRecentWorkouts(snapshot.docs.map(doc => doc.data()));
    });

    // Fetch recent meals for context
    const mealsRef = collection(db, 'users', user.uid, 'meals');
    const mealsQ = query(mealsRef, orderBy('createdAt', 'desc'), limit(10));
    const unsubscribeMeals = onSnapshot(mealsQ, (snapshot) => {
      setRecentMeals(snapshot.docs.map(doc => doc.data()));
    });

    return () => {
      unsubscribeWorkouts();
      unsubscribeMeals();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const chatsRef = collection(db, 'users', user.uid, 'chats');
    const q = query(chatsRef, orderBy('timestamp', 'asc'), limit(50));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setMessages([
          {
            id: 'welcome',
            role: 'model',
            content: "Hello! I'm your Protocol AI Coach. I can help you with your workout form, nutrition strategy, or explain your readiness data. What's on your mind today?",
            timestamp: new Date()
          }
        ]);
      } else {
        const chatsData = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate() || new Date()
        } as Message));
        setMessages(chatsData);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, chatsRef.path);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !user) return;

    const userMessageContent = input;
    setInput('');
    setIsLoading(true);

    try {
      // 1. Save user message to Firestore
      const chatsRef = collection(db, 'users', user.uid, 'chats');
      try {
        await addDoc(chatsRef, {
          role: 'user',
          content: userMessageContent,
          timestamp: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, chatsRef.path);
      }

      // 2. Prepare context from profile and recent data
      const userContext = profile ? `
        User Profile:
        - Age: ${profile.age}
        - Sex: ${profile.sex}
        - Height: ${profile.height}cm
        - Weight: ${profile.weight}kg
        - Goal: ${profile.goal}
        - Diet Plan: ${profile.dietPlan || 'Standard'}
        - Advanced Workout Features: ${profile.advancedWorkoutFeatures ? 'Enabled' : 'Disabled'}
        - Nutrition Goals: ${JSON.stringify(profile.preferences?.nutritionGoals)}
        
        Recent Workouts:
        ${recentWorkouts.map(w => `- ${new Date(w.date?.toDate?.() || w.date).toLocaleDateString()}: ${w.exercises?.length} exercises, ${w.totalVolume}kg total volume`).join('\n')}
        
        Recent Meals:
        ${recentMeals.map(m => `- ${m.name}: ${m.cals} cals`).join('\n')}
      ` : '';

      // 3. Get AI response
      const chatHistory = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...chatHistory,
          {
            role: "user",
            parts: [{ text: userMessageContent }]
          }
        ],
        config: {
          systemInstruction: `You are 'Protocol AI', a high-performance fitness and nutrition coach. 
          Your tone is professional, scientific, yet encouraging. 
          You specialize in:
          1. Progressive overload and workout programming.
          2. Evidence-based nutrition (macros, micros, timing).
          3. Recovery and readiness (HRV, sleep, stress).
          4. Technical form cues for compound lifts.
          
          ${userContext}
          
          Keep responses concise and actionable. Use bullet points for lists. 
          If asked about medical advice, give a standard disclaimer but provide general fitness guidance.`
        }
      });

      const aiContent = response.text || "I'm sorry, I couldn't process that. Could you try rephrasing?";

      // 4. Save AI response to Firestore
      const aiChatsRef = collection(db, 'users', user.uid, 'chats');
      try {
        await addDoc(aiChatsRef, {
          role: 'model',
          content: aiContent,
          timestamp: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, aiChatsRef.path);
      }

    } catch (error) {
      console.error("AI Error:", error);
      // Fallback local message if firestore or AI fails
      setMessages(prev => [...prev, {
        id: 'error',
        role: 'model',
        content: "I'm having a bit of trouble. Please check your connection and try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute inset-0 z-50 bg-black flex flex-col"
    >
      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-between border-b border-white/5 bg-black/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              Protocol AI
              <Sparkles className="w-4 h-4 text-brand-orange" />
            </h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-green animate-pulse" />
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Online</span>
            </div>
          </div>
        </div>
        <button className="p-2 text-gray-400">
          <Info className="w-5 h-5" />
        </button>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
      >
        {messages.map((msg, idx) => (
          <ChatBubble 
            key={msg.id} 
            msg={msg} 
            isLast={idx === messages.length - 1} 
          />
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-xl bg-brand-surface border border-white/10 flex items-center justify-center shadow-lg">
                <Loader2 className="w-4 h-4 text-brand-orange animate-spin" />
              </div>
              <div className="bg-brand-surface p-4 rounded-2xl rounded-tl-none border border-white/5 flex gap-1.5 items-center">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-2">Coach is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-2 flex gap-2 overflow-x-auto scrollbar-hide">
        {[
          { icon: <Brain className="w-3 h-3" />, label: "Form Check" },
          { icon: <Zap className="w-3 h-3" />, label: "Recovery Tips" },
          { icon: <Target className="w-3 h-3" />, label: "Macro Advice" },
          { icon: <Sparkles className="w-3 h-3" />, label: "Diet Protocol" }
        ].map((action, i) => (
          <button 
            key={i}
            onClick={() => setInput(action.label)}
            className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 bg-brand-surface border border-white/5 rounded-full text-[10px] font-bold text-gray-400 hover:text-white hover:border-white/20 transition-all"
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-6 pt-2 pb-10">
        <div className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything..."
            className="w-full bg-brand-surface border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-sm text-white focus:border-brand-orange outline-none transition-all placeholder:text-gray-600"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`absolute right-2 top-2 bottom-2 w-10 rounded-xl flex items-center justify-center transition-all ${
              input.trim() && !isLoading ? 'bg-brand-orange text-white' : 'bg-white/5 text-gray-600'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
