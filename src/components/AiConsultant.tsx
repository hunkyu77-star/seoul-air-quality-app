import React, { useState, useRef, useEffect } from 'react';
import { Room, Equipment, SafetyItem } from '../types';
import { 
  Sparkles, 
  Send, 
  HelpCircle, 
  Loader2, 
  MessageSquare, 
  Bot, 
  User 
} from 'lucide-react';

interface AiConsultantProps {
  rooms: Room[];
  equipment: Equipment[];
  safetyItems: SafetyItem[];
}

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

export default function AiConsultant({
  rooms,
  equipment,
  safetyItems,
}: AiConsultantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `안녕하세요! 🧼 **친환경 수제비누 공방 전문 GMP 컨설턴트 AI**입니다.\n\n대한민국 식약처 고시 CGMP 화장품 제조소 기준안 및 소방법, 산업안전보건법에 근거하여 귀하의 2D 평면도를 실시간으로 검증하고 전문 조언을 드릴 수 있습니다.\n\n우측의 프리셋 질문을 클릭하시거나 아래 입력창에 궁금한 점을 질문해 보세요!`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const presetQueries = [
    {
      label: '식약처 공방 허가 요건',
      query: '식약처에 수제비누 공방을 제조업으로 정식 등록 및 허가받기 위해 평면도와 시설 부문에서 갖추어야 할 필수 3대 조건이 무엇인가요?',
    },
    {
      label: '세척실·혼합실 위생 대책',
      query: '습식 가성소다 작업대와 세척실의 위생 관리를 강화하고 곰팡이나 세균 교차오염을 막기 위한 바닥 및 배수벽체 마감 공법을 추천해 주세요.',
    },
    {
      label: '생산성 2배 미래 확장 팁',
      query: '현재 8mx6m 평면도 구조를 유지하면서 향후 설비 투자를 늘려 비누 생산 및 숙성 용량을 2배로 확장하는 팁을 알려주세요.',
    },
    {
      label: '바닥 논슬립 및 접지 설계',
      query: '작업자 2명의 낙상 사고를 방지하고 화학물 교반 시 정전기 화재를 예방하기 위한 산업안전 바닥재 규격 및 시공 가이드는 어떻게 되나요?',
    }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          currentLayout: {
            roomSizes: rooms.map(r => ({ id: r.id, name: r.name, size: r.size, target: r.targetSize })),
            equipmentCount: equipment.length,
            equipmentList: equipment.map(e => ({ name: e.name, type: e.type, room: rooms.find(r => r.id === e.roomId)?.name })),
            safetyItems: safetyItems.map(s => ({ name: s.name, type: s.type, x: s.x, y: s.y })),
          }
        }),
      });

      const data = await response.json();
      
      const botMsg: Message = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'bot',
        text: data.text || '죄송합니다. 컨설팅 내용을 생성하지 못했습니다. 다시 시도해 주세요.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const botErrorMsg: Message = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'bot',
        text: '⚠️ 현재 네트워크 연결이 유효하지 않거나 서버 요청에 실패했습니다. 데모 모드로 전환하여 자체적인 솔루션을 제안해 드릴 수 있습니다.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botErrorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Safe simple Markdown formatter for chat display
  const formatText = (rawText: string) => {
    return rawText.split('\n').map((line, idx) => {
      // Headers ###
      if (line.startsWith('###')) {
        return (
          <h4 key={idx} className="font-display font-bold text-slate-800 text-sm mt-3 mb-1 flex items-center gap-1.5 border-b border-slate-100 pb-1">
            <Sparkles size={14} className="text-blue-500" />
            {line.replace('###', '').trim()}
          </h4>
        );
      }
      // Bold and list combination
      let content: React.ReactNode = line;
      
      // Handle list bullet
      const isBullet = line.trim().startsWith('-') || line.trim().startsWith('*');
      const cleanLine = isBullet ? line.replace(/^[-*]\s*/, '') : line;

      // Handle bold **text**
      if (cleanLine.includes('**')) {
        const parts = cleanLine.split('**');
        content = parts.map((part, pIdx) => {
          if (pIdx % 2 === 1) {
            return <strong key={pIdx} className="font-bold text-blue-800 bg-blue-50/70 px-1 rounded">{part}</strong>;
          }
          return part;
        });
      }

      if (isBullet) {
        return (
          <li key={idx} className="text-xs text-slate-600 ml-4 list-disc pl-1 py-0.5 leading-relaxed">
            {content}
          </li>
        );
      }

      return (
        <p key={idx} className="text-xs text-slate-600 leading-relaxed mb-1.5 min-h-[1em]">
          {content}
        </p>
      );
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[520px]">
      {/* Consultant header */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl text-white">
            <Sparkles size={16} />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm text-slate-800 leading-tight">AI GMP 산업설계 컨설턴트</h3>
            <p className="text-[10px] text-slate-400 font-medium">GMP 건축 설계 & 공정동선 최적화 자문</p>
          </div>
        </div>
        <div className="text-[10px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full select-none">
          Gemini Pro Active
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Chat Feed */}
        <div className="md:col-span-8 flex flex-col h-full overflow-hidden bg-slate-50/50">
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5">
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div 
                  key={msg.id}
                  className={`flex gap-2.5 max-w-[85%] ${isBot ? 'self-start' : 'self-end flex-row-reverse'}`}
                >
                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${
                    isBot ? 'bg-slate-800 text-white' : 'bg-blue-600 text-white'
                  }`}>
                    {isBot ? <Bot size={14} /> : <User size={14} />}
                  </div>

                  {/* Bubble */}
                  <div className={`p-3.5 rounded-2xl text-xs shadow-sm ${
                    isBot 
                      ? 'bg-white text-slate-800 border border-slate-100 rounded-tl-none' 
                      : 'bg-blue-600 text-white rounded-tr-none'
                  }`}>
                    {isBot ? (
                      <div className="space-y-0.5">{formatText(msg.text)}</div>
                    ) : (
                      <p className="leading-relaxed">{msg.text}</p>
                    )}
                    <span className={`text-[9px] block mt-1.5 text-right ${isBot ? 'text-slate-400' : 'text-blue-200'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            {isLoading && (
              <div className="flex gap-2.5 self-start items-center text-xs text-slate-400 p-2">
                <Loader2 className="animate-spin text-blue-500" size={14} />
                <span>GMP 컨설팅 리포트 생성 중...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input control */}
          <div className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(input); }}
              placeholder="예: 식약처 허가 시 슬라이딩 도어가 유리한가요?"
              className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white text-slate-800"
              disabled={isLoading}
            />
            <button
              onClick={() => handleSendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl shadow-sm transition shrink-0"
            >
              <Send size={14} />
            </button>
          </div>
        </div>

        {/* Preset Side list */}
        <div className="md:col-span-4 bg-white border-t md:border-t-0 md:border-l border-slate-100 p-4 flex flex-col overflow-y-auto">
          <div className="flex items-center gap-1 text-slate-400 mb-2.5">
            <HelpCircle size={13} />
            <span className="text-[10px] font-bold uppercase tracking-wider">추천 컨설팅 프리셋</span>
          </div>
          <div className="flex flex-col gap-2">
            {presetQueries.map((preset, pIdx) => (
              <button
                key={pIdx}
                onClick={() => handleSendMessage(preset.query)}
                className="text-left p-2.5 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 text-slate-700 hover:text-blue-800 rounded-xl text-[11px] font-medium leading-normal transition shadow-sm bg-slate-50/50"
                disabled={isLoading}
              >
                <div className="font-bold flex items-center gap-1 mb-0.5">
                  <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                  {preset.label}
                </div>
                <div className="text-slate-400 text-[10px] line-clamp-2">
                  {preset.query}
                </div>
              </button>
            ))}
          </div>
          <div className="mt-auto pt-4 border-t border-slate-100 text-[10px] text-slate-400 leading-relaxed text-center font-mono">
            * GMP 기준안 2026 개정판 자문 반영
          </div>
        </div>
      </div>
    </div>
  );
}
