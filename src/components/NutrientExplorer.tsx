import { useMemo, useState } from "react";
import { NUTRIENTS, type NutrientCategory } from "../data/nutritionData";
import { ArrowRight, Calculator, Stethoscope } from "lucide-react";

interface NutrientExplorerProps {
  onAskAiAboutNutrient: (question: string) => void;
}

type FilterOption = "all" | NutrientCategory;
type ActivityLevel = "sedentary" | "moderate" | "clinical_active";
type GoalMode = "maintain" | "fat_loss" | "muscle_recovery";

export function NutrientExplorer({ onAskAiAboutNutrient }: NutrientExplorerProps) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [selectedId, setSelectedId] = useState<string>(NUTRIENTS[0].id);

  // Interactive BMR & Macro Simulator state
  const [gender, setGender] = useState<"female" | "male">("female");
  const [weightKg, setWeightKg] = useState<number>(54);
  const [heightCm, setHeightCm] = useState<number>(160);
  const [age, setAge] = useState<number>(21);
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [goal, setGoal] = useState<GoalMode>("maintain");

  const filteredNutrients = useMemo(() => {
    if (filter === "all") return NUTRIENTS;
    return NUTRIENTS.filter((n) => n.category === filter);
  }, [filter]);

  const activeNutrient = useMemo(() => {
    return (
      filteredNutrients.find((n) => n.id === selectedId) ??
      filteredNutrients[0] ??
      NUTRIENTS[0]
    );
  }, [filteredNutrients, selectedId]);

  const nutritionCalc = useMemo(() => {
    // Mifflin-St Jeor Equation
    const baseBmr =
      10 * weightKg + 6.25 * heightCm - 5 * age + (gender === "male" ? 5 : -161);
    const activityMultiplier =
      activity === "sedentary" ? 1.25 : activity === "moderate" ? 1.45 : 1.65;
    const tdee = Math.round(baseBmr * activityMultiplier);

    const targetKcal =
      goal === "fat_loss"
        ? Math.max(1250, tdee - 350)
        : goal === "muscle_recovery"
          ? tdee + 250
          : tdee;

    // Macro ratios tailored to goal
    const ratios =
      goal === "muscle_recovery"
        ? { proteinPct: 25, carbPct: 50, fatPct: 25 }
        : goal === "fat_loss"
          ? { proteinPct: 28, carbPct: 44, fatPct: 28 }
          : { proteinPct: 20, carbPct: 53, fatPct: 27 };

    const proteinG = Math.round((targetKcal * (ratios.proteinPct / 100)) / 4);
    const carbsG = Math.round((targetKcal * (ratios.carbPct / 100)) / 4);
    const fatG = Math.round((targetKcal * (ratios.fatPct / 100)) / 9);
    const waterMl = Math.round(weightKg * 35);
    const bmi = Number((weightKg / ((heightCm / 100) ** 2)).toFixed(1));

    return {
      bmr: Math.round(baseBmr),
      tdee,
      targetKcal,
      proteinG,
      carbsG,
      fatG,
      waterMl,
      bmi,
      ratios,
    };
  }, [weightKg, heightCm, age, gender, activity, goal]);

  const filterButtons: Array<{ id: FilterOption; label: string }> = [
    { id: "all", label: "Tất cả (8)" },
    { id: "macro", label: "Đa lượng" },
    { id: "micro", label: "Vi lượng" },
    { id: "hydration", label: "Nước & Chất xơ" },
  ];

  return (
    <section id="nutrients" className="py-16 lg:py-24 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 mb-2">
              01. Kiến thức nền tảng &amp; Sinh lý dinh dưỡng
            </p>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 balance-text">
              Tìm hiểu thành phần dinh dưỡng thiết yếu
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Hiểu đúng vai trò sinh hoá, dấu hiệu thiếu hụt trên lâm sàng và cách tính nhu cầu năng lượng theo thể trạng thực tế.
            </p>
          </div>

          {/* Interactive Segmented Filter Control */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F4] rounded-lg border border-slate-200 self-start"
            role="tablist"
            aria-label="Lọc nhóm chất dinh dưỡng"
          >
            {filterButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                role="tab"
                aria-selected={filter === btn.id}
                onClick={() => {
                  setFilter(btn.id);
                  const first =
                    btn.id === "all"
                      ? NUTRIENTS[0]
                      : NUTRIENTS.find((n) => n.category === btn.id);
                  if (first) setSelectedId(first.id);
                }}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === btn.id
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-column Directory + Detailed Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left list */}
          <div className="lg:col-span-5 border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden bg-white">
            {filteredNutrients.map((item) => {
              const isSelected = item.id === activeNutrient.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left px-5 py-4 transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? "bg-[#F1F5F4]"
                      : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <span>{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.dailyTarget}</span>
                    </div>
                    <p
                      className={`text-base font-semibold truncate ${
                        isSelected ? "text-emerald-800" : "text-slate-900"
                      }`}
                    >
                      {item.name}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? "text-emerald-700 translate-x-0.5" : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right detail panel */}
          <div className="lg:col-span-7 bg-[#F8FAFB] border border-slate-200 rounded-xl p-6 lg:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                  <span>{activeNutrient.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeNutrient.englishName}</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  {activeNutrient.name}
                </h3>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-500">Nhu cầu tham khảo</p>
                <p className="text-lg font-mono font-semibold text-emerald-800 tabular-nums">
                  {activeNutrient.dailyTarget}
                  {activeNutrient.kcalPerGram ? ` (${activeNutrient.kcalPerGram})` : ""}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-b border-slate-200">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-2">
                  Vai trò sinh lý học
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeNutrient.physiologicalRole}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-2">
                  Dấu hiệu thiếu hụt / rối loạn
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeNutrient.clinicalSignDeficiency}
                </p>
              </div>
            </div>

            <div className="py-6 border-b border-slate-200">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 mb-2">
                <Stethoscope className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Lưu ý thực hành Điều dưỡng &amp; Dinh dưỡng lâm sàng</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeNutrient.nursingPearl}
              </p>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Nguồn thực phẩm giàu chất: </span>
                <span>{activeNutrient.topSources.join(" · ")}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onAskAiAboutNutrient(
                    `Hãy giải thích sâu hơn về ${activeNutrient.name}, cách phối hợp thực phẩm để hấp thu tối ưu và những lưu ý quan trọng khi chăm sóc người bệnh.`
                  )
                }
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Hỏi AI chuyên sâu</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Energy & Macro Ratio Simulator */}
        <div className="mt-12 bg-[#F1F5F4] border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/90">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 mb-1">
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>Công cụ tính toán trực quan (Công thức Mifflin-St Jeor)</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Ước tính BMR, TDEE và tỷ lệ Đa lượng cá nhân
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGender("female")}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  gender === "female"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                Nữ giới
              </button>
              <button
                type="button"
                onClick={() => setGender("male")}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  gender === "male"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                Nam giới
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
            {/* Controls */}
            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                    <label htmlFor="calc-weight">Cân nặng</label>
                    <span className="font-mono tabular-nums text-slate-900">{weightKg} kg</span>
                  </div>
                  <input
                    id="calc-weight"
                    type="range"
                    min={38}
                    max={110}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                    <label htmlFor="calc-height">Chiều cao</label>
                    <span className="font-mono tabular-nums text-slate-900">{heightCm} cm</span>
                  </div>
                  <input
                    id="calc-height"
                    type="range"
                    min={145}
                    max={195}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                    <label htmlFor="calc-age">Độ tuổi</label>
                    <span className="font-mono tabular-nums text-slate-900">{age} tuổi</span>
                  </div>
                  <input
                    id="calc-age"
                    type="range"
                    min={16}
                    max={75}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="calc-activity" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Mức độ vận động hàng ngày
                  </label>
                  <select
                    id="calc-activity"
                    value={activity}
                    onChange={(e) => setActivity(e.target.value as ActivityLevel)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="sedentary">Ngồi học nhiều, ít vận động</option>
                    <option value="moderate">Đi bộ, thực hành bệnh viện (Vừa)</option>
                    <option value="clinical_active">Trực lâm sàng nhiều &amp; tập thể thao</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="calc-goal" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Mục tiêu dinh dưỡng
                  </label>
                  <select
                    id="calc-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as GoalMode)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="maintain">Duy trì cân nặng &amp; tập trung học</option>
                    <option value="fat_loss">Giảm mỡ an toàn (giữ khối cơ)</option>
                    <option value="muscle_recovery">Tăng cơ / Phục hồi thể lực</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Live Tabular Output */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Năng lượng mục tiêu</p>
                  <p className="text-2xl font-mono font-bold text-emerald-800 tabular-nums mt-0.5">
                    {nutritionCalc.targetKcal}
                  </p>
                  <p className="text-xs text-slate-500">kcal / ngày</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Chuyển hoá cơ bản</p>
                  <p className="text-xl font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {nutritionCalc.bmr}
                  </p>
                  <p className="text-xs text-slate-500">BMR (kcal)</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Nước khuyến nghị</p>
                  <p className="text-xl font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {nutritionCalc.waterMl}
                  </p>
                  <p className="text-xs text-slate-500">ml / ngày</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Chỉ số BMI</p>
                  <p className="text-xl font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                    {nutritionCalc.bmi}
                  </p>
                  <p className="text-xs text-slate-500">kg/m²</p>
                </div>
              </div>

              {/* Stacked Macro Bar */}
              <div className="pt-5">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                  <span>Phân bổ Đa lượng khuyến nghị</span>
                  <span className="font-mono tabular-nums">
                    {nutritionCalc.ratios.carbPct}% Carb · {nutritionCalc.ratios.proteinPct}% Đạm · {nutritionCalc.ratios.fatPct}% Béo
                  </span>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100">
                  <div
                    style={{ width: `${nutritionCalc.ratios.carbPct}%` }}
                    className="bg-sky-600 transition-all duration-200"
                    title="Carbohydrate"
                  />
                  <div
                    style={{ width: `${nutritionCalc.ratios.proteinPct}%` }}
                    className="bg-emerald-700 transition-all duration-200"
                    title="Protein"
                  />
                  <div
                    style={{ width: `${nutritionCalc.ratios.fatPct}%` }}
                    className="bg-amber-500 transition-all duration-200"
                    title="Lipid"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4 text-xs">
                  <div>
                    <span className="text-sky-700 font-semibold">Carb: </span>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {nutritionCalc.carbsG} g/ngày
                    </span>
                  </div>
                  <div>
                    <span className="text-emerald-800 font-semibold">Đạm: </span>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {nutritionCalc.proteinG} g/ngày
                    </span>
                  </div>
                  <div>
                    <span className="text-amber-700 font-semibold">Béo: </span>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {nutritionCalc.fatG} g/ngày
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
