import { useState, type FormEvent } from "react";
import { BALANCED_MEAL_TEMPLATES } from "../data/nutritionData";
import { ResilientImage } from "./ResilientImage";
import { Droplets, Loader2, ShieldAlert, UtensilsCrossed } from "lucide-react";

interface AiMealPlanResponse {
  planTitle: string;
  dailySummary: string;
  totalKcal: number;
  macroBreakdown: {
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
  };
  meals: Array<{
    mealTime: string;
    dishName: string;
    portionDetails: string;
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    benefitNote: string;
  }>;
  hydrationTip: string;
}

export function BalancedMealPlanner() {
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    BALANCED_MEAL_TEMPLATES[0].id
  );

  // AI Custom Generator state
  const [calories, setCalories] = useState<number>(1850);
  const [goal, setGoal] = useState<string>("Tăng tập trung học tập & duy trì cân nặng");
  const [preferences, setPreferences] = useState<string>(
    "Món Việt dễ nấu, không dị ứng, hạn chế chiên rán"
  );
  const [budgetLevel, setBudgetLevel] = useState<string>("Tiết kiệm cho sinh viên");

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiPlan, setAiPlan] = useState<AiMealPlanResponse | null>(null);

  const activeTemplate =
    BALANCED_MEAL_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
    BALANCED_MEAL_TEMPLATES[0];

  const handleGeneratePlan = async (e: FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          calories,
          goal,
          preferences,
          budgetLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo thực đơn.");
      }
      setAiPlan(data as AiMealPlanResponse);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo thực đơn AI."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section id="meal-plans" className="py-16 lg:py-24 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 mb-2">
              03. Thực hành dinh dưỡng hàng ngày &amp; Đĩa thức ăn 50-25-25
            </p>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 balance-text">
              Tham khảo thực đơn cân bằng khoa học
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Khám phá mẫu thực đơn chuẩn Việt Nam cho lịch học bận rộn, hoặc tuỳ chỉnh thực đơn 1 ngày cá nhân hoá bằng Gemini AI.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F4] rounded-lg border border-slate-200 self-start"
            role="tablist"
            aria-label="Chọn mẫu thực đơn tham khảo"
          >
            {BALANCED_MEAL_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                role="tab"
                aria-selected={selectedTemplateId === tpl.id}
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTemplateId === tpl.id
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tpl.id === "nursing-shift" ? "Lịch trực sinh viên" : "Kiểm soát đường huyết"}
              </button>
            ))}
          </div>
        </div>

        {/* Curated Balanced Meal Showcase (2-Column Balanced Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-14">
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative rounded-xl overflow-hidden border border-slate-200 flex-1 min-h-[280px]">
              <ResilientImage
                src={activeTemplate.image}
                alt={activeTemplate.title}
                fallbackTitle={activeTemplate.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3 text-center bg-[#F8FAFB] border border-slate-200 rounded-xl p-4">
              <div>
                <p className="text-xs text-slate-500">Năng lượng</p>
                <p className="text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  {activeTemplate.totalKcal}
                </p>
                <p className="text-[11px] text-slate-500">kcal</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Đạm</p>
                <p className="text-base font-mono font-bold text-emerald-800 tabular-nums mt-0.5">
                  {activeTemplate.proteinG}g
                </p>
                <p className="text-[11px] text-slate-500">Protein</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Bột đường</p>
                <p className="text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  {activeTemplate.carbsG}g
                </p>
                <p className="text-[11px] text-slate-500">Carbs</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Chất xơ</p>
                <p className="text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  {activeTemplate.fiberG}g
                </p>
                <p className="text-[11px] text-slate-500">Fiber</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#F8FAFB] border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">{activeTemplate.targetAudience}</p>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">
                {activeTemplate.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {activeTemplate.rationale}
              </p>

              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {activeTemplate.meals.map((meal, idx) => (
                  <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold">
                        <span>{meal.time}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {meal.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{meal.detail}</p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                      {meal.kcal} kcal
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Quy tắc Bàn tay nhanh: </span>
              1 lòng bàn tay đạm (thịt/cá/đậu) · 1 nắm tay tinh bột nguyên cám · 2 nắm tay rau xanh · 1 đốt ngón cái chất béo tốt.
            </div>
          </div>
        </div>

        {/* AI Custom Meal Plan Generator */}
        <div className="bg-[#F1F5F4] border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 mb-1">
            <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
            <span>Trình tạo thực đơn cá nhân hoá bằng Gemini AI</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-6">
            Tạo thực đơn 1 ngày phù hợp mục tiêu và ngân sách của bạn
          </h3>

          <form onSubmit={handleGeneratePlan} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label htmlFor="meal-kcal" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mục tiêu năng lượng (kcal)
              </label>
              <input
                id="meal-kcal"
                type="number"
                min={1200}
                max={3200}
                step={50}
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="meal-goal" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mục tiêu sức khoẻ
              </label>
              <select
                id="meal-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="Tăng tập trung học tập & duy trì cân nặng">
                  Tập trung học tập &amp; giữ cân
                </option>
                <option value="Giảm mỡ lành mạnh, no lâu">Giảm mỡ lành mạnh</option>
                <option value="Tăng cơ, giàu đạm cho người vận động">Tăng cơ &amp; giàu đạm</option>
                <option value="Hỗ trợ ổn định đường huyết (Low GI)">Kiểm soát đường huyết</option>
                <option value="Bồi bổ phục hồi sức khoẻ sau ốm">Phục hồi thể lực</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="meal-budget" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ngân sách &amp; Thói quen
              </label>
              <select
                id="meal-budget"
                value={budgetLevel}
                onChange={(e) => setBudgetLevel(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="Tiết kiệm cho sinh viên">Tiết kiệm cho sinh viên</option>
                <option value="Linh hoạt, nguyên liệu siêu thị">Linh hoạt, đa dạng món</option>
                <option value="Ăn chay có trứng sữa (Lacto-ovo)">Ăn chay (trứng &amp; sữa)</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Đang lập thực đơn...</span>
                  </>
                ) : (
                  <span>Tạo thực đơn AI</span>
                )}
              </button>
            </div>

            <div className="md:col-span-12">
              <label htmlFor="meal-pref" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ghi chú dị ứng hoặc sở thích món ăn
              </label>
              <input
                id="meal-pref"
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                placeholder="Ví dụ: Không ăn hải sản, thích món luộc hấp, cần mang cơm hộp đi trực..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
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

          {aiPlan && (
            <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <h4 className="text-xl font-bold text-slate-900">{aiPlan.planTitle}</h4>
                  <p className="text-sm text-slate-600 mt-1">{aiPlan.dailySummary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums shrink-0">
                  <span className="font-bold text-emerald-800 text-base">{aiPlan.totalKcal} kcal</span>
                  <span className="text-slate-600">Đạm {aiPlan.macroBreakdown.proteinG}g</span>
                  <span className="text-slate-600">Carb {aiPlan.macroBreakdown.carbsG}g</span>
                  <span className="text-slate-600">Béo {aiPlan.macroBreakdown.fatG}g</span>
                  <span className="text-slate-600">Xơ {aiPlan.macroBreakdown.fiberG}g</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {aiPlan.meals.map((m, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFB] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs mb-2">
                        <span className="font-semibold text-emerald-800">{m.mealTime}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {m.kcal} kcal
                        </span>
                      </div>
                      <h5 className="text-base font-bold text-slate-900">{m.dishName}</h5>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {m.portionDetails}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5">
                      <p className="text-xs text-slate-700">{m.benefitNote}</p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500">
                        Đạm {m.proteinG}g · Carb {m.carbsG}g · Béo {m.fatG}g
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2.5 text-sm text-slate-700 pt-2">
                <Droplets className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <span className="font-semibold text-slate-900">Bù nước &amp; thói quen: </span>
                  {aiPlan.hydrationTip}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
