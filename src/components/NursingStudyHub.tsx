import { useState, type FormEvent } from "react";
import { NURSING_SUBJECTS } from "../data/nutritionData";
import { ResilientImage } from "./ResilientImage";
import {
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  XCircle,
} from "lucide-react";

interface StudyCoachResult {
  title: string;
  coreMechanism: string;
  keyPoints: Array<{ label: string; detail: string }>;
  clinicalConnection: string;
  studyAction: string;
  practiceQuestion: {
    stem: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export function NursingStudyHub() {
  const [selectedSubjectId, setSelectedSubjectId] = useState(NURSING_SUBJECTS[0].id);
  const activeSubject =
    NURSING_SUBJECTS.find((s) => s.id === selectedSubjectId) ?? NURSING_SUBJECTS[0];

  const [topicInput, setTopicInput] = useState<string>(
    NURSING_SUBJECTS[0].samplePromptTopic
  );
  const [studyMode, setStudyMode] = useState<string>(
    "Tóm tắt cơ chế & Câu hỏi ôn thi"
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<StudyCoachResult | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleSubjectSwitch = (id: string) => {
    setSelectedSubjectId(id);
    const subj = NURSING_SUBJECTS.find((s) => s.id === id);
    if (subj) {
      setTopicInput(subj.samplePromptTopic);
    }
    setCoachResult(null);
    setSelectedOption(null);
    setErrorMsg(null);
  };

  const handleGenerateStudyGuide = async (e: FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    setSelectedOption(null);

    try {
      const res = await fetch("/api/study-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: activeSubject.name,
          topic: topicInput.trim(),
          mode: studyMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo tài liệu ôn tập.");
      }
      setCoachResult(data as StudyCoachResult);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi kết nối Cố vấn AI."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="nursing-study" className="py-16 lg:py-24 border-t border-slate-200 bg-[#F8FAFB]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-medium text-emerald-700 mb-2">
            04. Phương pháp học tập Khoa Khoa học Sức khoẻ
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 balance-text">
            Cách học tốt các môn ngành Điều dưỡng &amp; Khoa học Sức khoẻ
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Chuyển từ học thuộc thụ động sang tư duy cơ chế lâm sàng: kết nối Giải phẫu – Sinh lý – Dinh dưỡng – Chăm sóc người bệnh bằng Active Recall, Concept Map và kỹ thuật Feynman.
          </p>
        </div>

        {/* Subject Filter Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F4] rounded-lg border border-slate-200 mb-8"
          role="tablist"
          aria-label="Chọn nhóm môn học Khoa học Sức khoẻ"
        >
          {NURSING_SUBJECTS.map((subj) => (
            <button
              key={subj.id}
              type="button"
              role="tab"
              aria-selected={selectedSubjectId === subj.id}
              onClick={() => handleSubjectSwitch(subj.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSubjectId === subj.id
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {subj.name}
            </button>
          ))}
        </div>

        {/* Two-column Guide & Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1.5">{activeSubject.creditsNote}</p>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">
                {activeSubject.name}
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed mb-6">
                <span className="font-semibold text-slate-900">Chiến lược cốt lõi: </span>
                {activeSubject.coreStrategy}
              </p>

              <div className="space-y-5 border-t border-slate-200 pt-5">
                {activeSubject.threeStepMethod.map((item, idx) => (
                  <div key={idx}>
                    <h4 className="text-sm font-bold text-emerald-900">{item.step}</h4>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 text-xs text-amber-900 bg-amber-50/70 rounded-lg p-4">
              <span className="font-semibold">Lỗi thường gặp cần tránh: </span>
              {activeSubject.commonMistake}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="relative rounded-xl overflow-hidden border border-slate-200 flex-1 min-h-[260px]">
              <ResilientImage
                src="/src/assets/images/nursing_study_hub_1796914355610.jpg"
                alt="Sinh viên Khoa học Sức khoẻ – Điều dưỡng học tập bằng sơ đồ tư duy và giải phẫu"
                fallbackTitle="Không gian học tập Khoa học Sức khoẻ"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-2">
                <BookOpen className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Công thức ôn thi 50/10 cho sinh viên trực viện</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Học tập trung <span className="font-mono font-semibold text-slate-900">50 phút</span> (chỉ dùng 1 tài liệu chính + tự vẽ sơ đồ), nghỉ <span className="font-mono font-semibold text-slate-900">10 phút</span> uống nước và đi lại. Sau ca trực, dành 15 phút ôn bộ thẻ Spaced Repetition thay vì thức khuya đọc lại cả chương.
              </p>
            </div>
          </div>
        </div>

        {/* AI Study Coach Interactive Workspace */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 mb-1">
            <BrainCircuit className="w-4 h-4" aria-hidden="true" />
            <span>Cố vấn học tập AI chuyên ngành Điều dưỡng &amp; Dinh dưỡng</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            Nhập một bài học khó để nhận tóm tắt cơ chế &amp; câu hỏi Active Recall
          </h3>
          <p className="text-sm text-slate-600 mb-6">
            Ví dụ: &ldquo;Cân bằng nước điện giải&rdquo;, &ldquo;Chế độ ăn bệnh nhân suy thận mạn&rdquo;, &ldquo;Quy trình 5 đúng dùng thuốc&rdquo;, &ldquo;Sốc phản vệ và xử trí ban đầu&rdquo;.
          </p>

          <form onSubmit={handleGenerateStudyGuide} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6">
              <label htmlFor="study-topic" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Chủ đề hoặc khái niệm cần nắm vững ({activeSubject.name})
              </label>
              <input
                id="study-topic"
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Nhập tên bài học, bệnh lý hoặc nhóm thuốc..."
                className="w-full bg-[#F8FAFB] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="study-mode" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hình thức hỗ trợ
              </label>
              <select
                id="study-mode"
                value={studyMode}
                onChange={(e) => setStudyMode(e.target.value)}
                className="w-full bg-[#F8FAFB] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="Tóm tắt cơ chế & Câu hỏi ôn thi">
                  Tóm tắt cơ chế &amp; Trắc nghiệm
                </option>
                <option value="Luyện ca lâm sàng Điều dưỡng">
                  Phân tích ca lâm sàng
                </option>
                <option value="Lộ trình ôn thi 7 ngày theo Spaced Repetition">
                  Lộ trình ôn thi 7 ngày
                </option>
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={isLoading || !topicInput.trim()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Đang soạn bài...</span>
                  </>
                ) : (
                  <span>Tạo hướng dẫn học</span>
                )}
              </button>
            </div>
          </form>

          {errorMsg && (
            <div
              role="alert"
              className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-sm text-red-800"
            >
              <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{errorMsg}</p>
            </div>
          )}

          {coachResult && (
            <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Mechanism & Clinical Connection */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h4 className="text-xl font-bold text-slate-900">{coachResult.title}</h4>
                  <p className="text-sm text-slate-700 leading-relaxed mt-2">
                    {coachResult.coreMechanism}
                  </p>
                </div>

                <div className="space-y-3">
                  <h5 className="text-sm font-semibold text-slate-900">
                    Điểm neo ghi nhớ trọng tâm
                  </h5>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-[#F8FAFB]">
                    {coachResult.keyPoints.map((kp, i) => (
                      <div key={i} className="p-4">
                        <p className="text-sm font-semibold text-emerald-900">{kp.label}</p>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                          {kp.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#F1F5F4] rounded-xl p-4">
                    <h5 className="text-xs font-bold text-slate-900 mb-1.5">
                      Liên hệ chăm sóc Điều dưỡng / OSCE
                    </h5>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {coachResult.clinicalConnection}
                    </p>
                  </div>
                  <div className="bg-[#F1F5F4] rounded-xl p-4">
                    <h5 className="text-xs font-bold text-slate-900 mb-1.5">
                      Bài tập tự kiểm tra (Active Recall)
                    </h5>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {coachResult.studyAction}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Multiple Choice Question */}
              <div className="lg:col-span-5 bg-[#F8FAFB] border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-800 mb-2">
                    Câu hỏi tình huống lâm sàng
                  </p>
                  <p className="text-sm font-semibold text-slate-900 leading-relaxed mb-4">
                    {coachResult.practiceQuestion.stem}
                  </p>

                  <div className="space-y-2.5">
                    {coachResult.practiceQuestion.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === coachResult.practiceQuestion.correctIndex;
                      const showFeedback = selectedOption !== null;

                      let btnStyle =
                        "bg-white border-slate-200 text-slate-800 hover:border-slate-300";
                      if (showFeedback) {
                        if (isCorrect) {
                          btnStyle = "bg-emerald-50 border-emerald-600 text-emerald-950 font-medium";
                        } else if (isPicked && !isCorrect) {
                          btnStyle = "bg-red-50 border-red-500 text-red-900";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedOption(idx)}
                          className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors flex items-start justify-between gap-3 cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {showFeedback && isCorrect && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          {showFeedback && isPicked && !isCorrect && (
                            <XCircle
                              className="w-4 h-4 text-red-700 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedOption !== null && (
                  <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900">Giải thích đáp án: </span>
                    {coachResult.practiceQuestion.explanation}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
