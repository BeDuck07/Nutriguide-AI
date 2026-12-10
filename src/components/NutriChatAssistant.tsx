import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, MessageSquareText, RotateCcw, Send, ShieldAlert } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

interface NutriChatAssistantProps {
  queuedPrompt: string | null;
  onConsumeQueuedPrompt: () => void;
}

const STARTER_QUESTIONS = [
  "Làm sao phân biệt đường tự nhiên và đường bổ sung khi đọc nhãn sữa hộp?",
  "Sinh viên đi trực đêm nên chọn thực đơn nhẹ nào để đủ năng lượng và bảo vệ dạ dày?",
  "Cách đọc chỉ số Natri và chất béo bão hoà trên nhãn mì ăn liền để tránh vượt ngưỡng?",
  "Tại sao thiếu đạm (Albumin máu) lại ảnh hưởng đến cân bằng dịch và gây phù?",
];

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "model",
  text: "Chào bạn, tôi là trợ lý kiến thức dinh dưỡng NutriGuide AI. Tôi có thể hỗ trợ bạn tìm hiểu thành phần dinh dưỡng, đọc nhãn thực phẩm và tham khảo thực đơn cân bằng.",
};

export function NutriChatAssistant({
  queuedPrompt,
  onConsumeQueuedPrompt,
}: NutriChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setErrorMsg(null);
    setIsSending(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể nhận phản hồi từ trợ lý AI.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: "model",
          text: data.reply,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Đã xảy ra lỗi kết nối máy chủ."
      );
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (queuedPrompt && queuedPrompt.trim()) {
      const prompt = queuedPrompt;
      onConsumeQueuedPrompt();
      void sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
    setErrorMsg(null);
    setInput("");
  };

  return (
    <section id="ai-assistant" className="py-16 lg:py-24 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Context & Quick Prompts */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-xs font-medium text-emerald-700 mb-2">
                05. Hỏi đáp chuyên đề trực tiếp
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 balance-text">
                Trợ lý NutriGuide AI
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Đặt câu hỏi cụ thể về khẩu phần ăn, tương tác thuốc – thực phẩm, ca lâm sàng Điều dưỡng hoặc cách lập kế hoạch ôn thi môn chuyên ngành.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                Gợi ý câu hỏi nhanh
              </p>
              {STARTER_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => void sendMessage(q)}
                  className="w-full text-left p-3.5 text-xs text-slate-700 bg-[#F8FAFB] border border-slate-200 rounded-lg hover:bg-[#F1F5F4] hover:text-slate-900 transition-colors leading-relaxed disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Chat Thread */}
          <div className="lg:col-span-8 border border-slate-200 rounded-xl bg-[#F8FAFB] flex flex-col h-[560px]">
            {/* Thread Header */}
            <div className="px-5 py-3.5 bg-white border-b border-slate-200 rounded-t-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <MessageSquareText className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Phiên tư vấn học thuật &amp; dinh dưỡng</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Làm mới hội thoại</span>
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto p-5 space-y-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-emerald-700 text-white"
                        : "bg-white border border-slate-200 text-slate-800"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-700" aria-hidden="true" />
                    <span>NutriGuide AI đang tổng hợp câu trả lời...</span>
                  </div>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mx-5 mb-3 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 flex items-center gap-2.5 text-xs text-red-800"
              >
                <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="p-4 bg-white border-t border-slate-200 rounded-b-xl flex items-center gap-3"
            >
              <label htmlFor="chat-input" className="sr-only">
                Nhập câu hỏi cho NutriGuide AI
              </label>
              <input
                id="chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi về thành phần dinh dưỡng, nhãn thực phẩm hoặc cách học môn Điều dưỡng..."
                className="flex-1 bg-[#F8FAFB] border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Gửi câu hỏi</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
