import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, MessageSquareText, Volume2, VolumeX, X } from "lucide-react";
import { NutrientExplorer } from "./components/NutrientExplorer";
import { FoodLabelAnalyzer } from "./components/FoodLabelAnalyzer";
import { BalancedMealPlanner } from "./components/BalancedMealPlanner";
import { NursingStudyHub } from "./components/NursingStudyHub";
import { NutriChatAssistant } from "./components/NutriChatAssistant";
import { BackgroundMusicPlayer } from "./components/BackgroundMusicPlayer";

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const bannerVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = bannerVideoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;

    const ensurePlay = () => {
      if (video.paused) {
        video.play().catch(() => {
          // Retry muted playback if browser blocked unmuted autoplay
          video.muted = true;
          setIsMuted(true);
          void video.play().catch(() => {});
        });
      }
    };

    ensurePlay();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        ensurePlay();
      }
    };

    video.addEventListener("loadeddata", ensurePlay);
    video.addEventListener("canplay", ensurePlay);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      video.removeEventListener("loadeddata", ensurePlay);
      video.removeEventListener("canplay", ensurePlay);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const toggleMute = () => {
    const video = bannerVideoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (video.paused) {
      void video.play().catch(() => {});
    }
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const openAiAssistant = () => {
    scrollToSection("ai-assistant");
    window.setTimeout(() => {
      const input = document.getElementById("chat-input");
      if (input instanceof HTMLInputElement) {
        input.focus({ preventScroll: true });
      }
    }, 350);
  };

  const handleAskAiAboutNutrient = (question: string) => {
    setQueuedPrompt(question);
    scrollToSection("ai-assistant");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-slate-900">
      {/* Top Bar Contract: Single row, 3 distinct zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            NutriGuide AI
          </a>

          {/* Zone 2: 4 single-line text nav links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#nutrients"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Thành phần dinh dưỡng
            </a>
            <a
              href="#label-reader"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Đọc nhãn thực phẩm
            </a>
            <a
              href="#meal-plans"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Thực đơn cân bằng
            </a>
            <a
              href="#nursing-study"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Học tốt Điều dưỡng
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection("ai-assistant")}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hỏi Trợ lý AI
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
              className="lg:hidden p-2 text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="lg:hidden border-t border-slate-200 bg-white px-6 py-4 flex flex-col gap-3 text-sm font-medium text-slate-700"
          >
            <button
              type="button"
              onClick={() => scrollToSection("nutrients")}
              className="text-left py-1.5 hover:text-emerald-800 cursor-pointer"
            >
              Thành phần dinh dưỡng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("label-reader")}
              className="text-left py-1.5 hover:text-emerald-800 cursor-pointer"
            >
              Đọc nhãn thực phẩm
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("meal-plans")}
              className="text-left py-1.5 hover:text-emerald-800 cursor-pointer"
            >
              Thực đơn cân bằng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("nursing-study")}
              className="text-left py-1.5 hover:text-emerald-800 cursor-pointer"
            >
              Học tốt Điều dưỡng
            </button>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section: Full-Width Video Banner + Clean Action Strip */}
        <section className="py-8 lg:py-12 bg-[#F8FAFB]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-video max-h-[620px] w-full">
              <video
                ref={bannerVideoRef}
                src="/assets/aistudio/1796915659441_4389210978365837096_4389210978365837096__1__cb673d0a.mp4"
                poster="/src/assets/images/hero_nutriguide_editorial_1796914351614.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onEnded={(e) => {
                  e.currentTarget.currentTime = 0;
                  void e.currentTarget.play().catch(() => {});
                }}
                className="w-full h-full object-cover"
                aria-label="Video giới thiệu NutriGuide AI — Trợ lý kiến thức dinh dưỡng"
              />

              {/* Subtle bottom-right audio control */}
              <div className="absolute bottom-4 right-4">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Bật âm thanh video" : "Tắt âm thanh video"}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-900 bg-white/90 backdrop-blur-xs border border-slate-200 rounded-lg hover:bg-white transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{isMuted ? "Bật tiếng" : "Tắt tiếng"}</span>
                </button>
              </div>
            </div>

            {/* Primary Heading & Action Bar below Video Banner */}
            <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 balance-text">
                  Hiểu đúng dinh dưỡng, làm chủ kiến thức Khoa học Sức khoẻ
                </h1>
                <p className="mt-2 text-sm lg:text-base text-slate-600 leading-relaxed">
                  Tra cứu thành phần dinh dưỡng, giải mã nhãn bao bì thực phẩm, thiết kế thực đơn cân bằng và ôn luyện các môn chuyên ngành Điều dưỡng.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToSection("label-reader")}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Phân tích nhãn thực phẩm</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("nursing-study")}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Phương pháp học Điều dưỡng</span>
                </button>
              </div>
            </div>

            {/* Full-width 4-Column Quantitative Overview Strip */}
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 border-t border-slate-200 pt-8">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">8 nhóm</p>
                <p className="text-xs font-medium text-slate-600 mt-1">
                  Đa lượng, vi lượng &amp; điện giải lâm sàng
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">4 bước</p>
                <p className="text-xs font-medium text-slate-600 mt-1">
                  Đọc nhanh Serving Size, %DV &amp; đường ẩn
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">50-25-25</p>
                <p className="text-xs font-medium text-slate-600 mt-1">
                  Tỷ lệ đĩa thức ăn cân bằng hàng ngày
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums">4 môn</p>
                <p className="text-xs font-medium text-slate-600 mt-1">
                  Lộ trình học Giải phẫu, Dược, Dinh dưỡng, OSCE
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 01: Nutrient Explorer & TDEE Simulator */}
        <NutrientExplorer onAskAiAboutNutrient={handleAskAiAboutNutrient} />

        {/* Section 02: Food Label Reader & Multimodal Gemini Analysis */}
        <FoodLabelAnalyzer />

        {/* Section 03: Balanced Meal Templates & AI Generator */}
        <BalancedMealPlanner />

        {/* Section 04: Health Sciences & Nursing Study Mastery Hub */}
        <NursingStudyHub />

        {/* Section 05: Multi-Turn AI Assistant */}
        <NutriChatAssistant
          queuedPrompt={queuedPrompt}
          onConsumeQueuedPrompt={() => setQueuedPrompt(null)}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#F1F5F4] border-t border-slate-200 pt-10 pb-20 md:pb-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-base font-bold text-slate-900">NutriGuide AI</p>
            <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
              Tài nguyên hỗ trợ kiến thức dinh dưỡng, đọc nhãn thực phẩm và phương pháp học tập cho sinh viên Khoa Khoa học Sức khoẻ. Thông tin mang tính tham khảo giáo dục, không thay thế chẩn đoán hay phác đồ điều trị của bác sĩ.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <a href="#nutrients" className="hover:text-slate-900 whitespace-nowrap">
              Thành phần dinh dưỡng
            </a>
            <a href="#label-reader" className="hover:text-slate-900 whitespace-nowrap">
              Đọc nhãn
            </a>
            <a href="#meal-plans" className="hover:text-slate-900 whitespace-nowrap">
              Thực đơn
            </a>
            <a href="#nursing-study" className="hover:text-slate-900 whitespace-nowrap">
              Học Điều dưỡng
            </a>
          </div>
        </div>
      </footer>

      <BackgroundMusicPlayer />

      {/* Bottom-right 24/7 AI Assistant quick link */}
      <button
        type="button"
        onClick={openAiAssistant}
        aria-label="Mở Trợ lý AI hỗ trợ 24/7"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-800 bg-emerald-700 text-white text-xs font-semibold shadow-sm hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>24/7 · Trợ lý AI</span>
      </button>
    </div>
  );
}
