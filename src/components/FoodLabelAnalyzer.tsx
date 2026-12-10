import { useState, type ChangeEvent } from "react";
import { FOOD_LABEL_PRESETS, type FoodLabelPreset } from "../data/nutritionData";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  ImagePlus,
  Loader2,
  ScanSearch,
  ShieldAlert,
  X,
} from "lucide-react";

interface LabelAnalysisResult {
  productSummary: string;
  overallRating: string;
  servingAnalysis: string;
  positives: string[];
  watchouts: string[];
  clinicalNote: string;
  practicalTip: string;
}

export function FoodLabelAnalyzer() {
  const [selectedPreset, setSelectedPreset] = useState<FoodLabelPreset>(FOOD_LABEL_PRESETS[0]);
  const [viewWholePack, setViewWholePack] = useState<boolean>(false);
  const [inputMode, setInputMode] = useState<"preset" | "custom">("preset");

  const [customProductName, setCustomProductName] = useState("");
  const [customLabelText, setCustomLabelText] = useState("");
  const [uploadedImage, setUploadedImage] = useState<{
    dataUrl: string;
    mimeType: string;
    name: string;
  } | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<LabelAnalysisResult | null>(null);

  const multiplier = viewWholePack ? selectedPreset.servingsPerPack : 1;

  const formatNum = (val: number) => {
    const scaled = val * multiplier;
    return Number.isInteger(scaled) ? scaled.toString() : scaled.toFixed(1);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setAnalysisError("Ảnh nhãn thực phẩm vượt quá 6MB. Vui lòng chọn ảnh nhẹ hơn.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedImage({
          dataUrl: reader.result,
          mimeType: file.type || "image/jpeg",
          name: file.name,
        });
        setInputMode("custom");
        setAnalysisError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runGeminiLabelAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const payload =
        inputMode === "preset"
          ? {
              productName: selectedPreset.name,
              labelText: `Khẩu phần tiêu chuẩn: ${selectedPreset.servingSize} (${selectedPreset.servingsPerPack} khẩu phần/gói).
Năng lượng/khẩu phần: ${selectedPreset.caloriesPerServing} kcal.
Carbohydrate: ${selectedPreset.carbsG}g (trong đó Đường bổ sung: ${selectedPreset.addedSugarG}g).
Chất đạm: ${selectedPreset.proteinG}g.
Chất béo: ${selectedPreset.fatG}g (Chất béo bão hoà: ${selectedPreset.saturatedFatG}g).
Chất xơ: ${selectedPreset.fiberG}g.
Natri (Sodium): ${selectedPreset.sodiumMg} mg.
Thành phần: ${selectedPreset.ingredients}`,
            }
          : {
              productName: customProductName.trim() || undefined,
              labelText: customLabelText.trim() || undefined,
              imageBase64: uploadedImage?.dataUrl,
              mimeType: uploadedImage?.mimeType,
            };

      const res = await fetch("/api/analyze-label", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể phân tích nhãn thực phẩm.");
      }

      setAnalysisResult(data as LabelAnalysisResult);
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi kết nối máy chủ AI."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sodiumDvPct = Math.round(((selectedPreset.sodiumMg * multiplier) / 2000) * 100);
  const sugarDvPct = Math.round(((selectedPreset.addedSugarG * multiplier) / 50) * 100);
  const satFatDvPct = Math.round(((selectedPreset.saturatedFatG * multiplier) / 20) * 100);

  return (
    <section id="label-reader" className="py-16 lg:py-24 border-t border-slate-200 bg-[#F8FAFB]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 mb-2">
              02. Kỹ năng đọc hiểu bao bì &amp; Phân tích AI
            </p>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 balance-text">
              Đọc và giải mã nhãn thực phẩm chính xác
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Kiểm tra bẫy khẩu phần (Serving Size), lượng đường ẩn, Natri và tải ảnh nhãn thực phẩm thật để Gemini AI phân tích góc nhìn dinh dưỡng lâm sàng.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#F1F5F4] rounded-lg border border-slate-200 self-start"
            role="tablist"
            aria-label="Chế độ nhập nhãn thực phẩm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "preset"}
              onClick={() => setInputMode("preset")}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputMode === "preset"
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mẫu nhãn phổ biến
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === "custom"}
              onClick={() => setInputMode("custom")}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputMode === "custom"
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tải ảnh / Nhập nhãn tự do
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Zone: Interactive Label Selector or Uploader */}
          <div className="lg:col-span-6 space-y-6">
            {inputMode === "preset" ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FOOD_LABEL_PRESETS.map((preset) => {
                    const active = selectedPreset.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(preset);
                          setViewWholePack(false);
                          setAnalysisResult(null);
                          setAnalysisError(null);
                        }}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? "bg-white border-emerald-700 ring-1 ring-emerald-700"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                          {preset.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">{preset.brandNote}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Standard Nutrition Facts Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-slate-900">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Bảng Thông Tin Dinh Dưỡng
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Khẩu phần đang xem:{" "}
                        <span className="font-mono font-semibold text-slate-900">
                          {viewWholePack
                            ? `Cả gói/lon (${selectedPreset.servingsPerPack} khẩu phần)`
                            : selectedPreset.servingSize}
                        </span>
                      </p>
                    </div>

                    {selectedPreset.servingsPerPack > 1 && (
                      <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F4] rounded-lg border border-slate-200 self-start">
                        <button
                          type="button"
                          onClick={() => setViewWholePack(false)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                            !viewWholePack ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                          }`}
                        >
                          1 khẩu phần
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewWholePack(true)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                            viewWholePack ? "bg-amber-600 text-white" : "text-slate-600"
                          }`}
                        >
                          Ăn hết cả gói ({selectedPreset.servingsPerPack}x)
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Calories row */}
                  <div className="flex items-baseline justify-between py-4 border-b border-slate-300">
                    <span className="text-base font-bold text-slate-900">Năng lượng (Calories)</span>
                    <span className="text-3xl font-mono font-bold text-slate-900 tabular-nums">
                      {formatNum(selectedPreset.caloriesPerServing)} kcal
                    </span>
                  </div>

                  {/* Nutrient rows */}
                  <div className="divide-y divide-slate-200 text-sm">
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="font-medium text-slate-800">Chất đạm (Protein)</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatNum(selectedPreset.proteinG)} g
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="font-medium text-slate-800">Tổng Carbohydrate</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatNum(selectedPreset.carbsG)} g
                      </span>
                    </div>
                    <div className="py-2.5 pl-4 flex justify-between items-center">
                      <span className="text-slate-600">Đường bổ sung (Added Sugar)</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono tabular-nums text-slate-900">
                          {formatNum(selectedPreset.addedSugarG)} g
                        </span>
                        <span
                          className={`text-xs font-mono tabular-nums font-semibold ${
                            sugarDvPct >= 20 ? "text-red-700" : "text-emerald-800"
                          }`}
                        >
                          {sugarDvPct >= 20 ? "▲ CAO" : "● ỔN"} ({sugarDvPct}% DV)
                        </span>
                      </div>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="font-medium text-slate-800">Chất xơ (Dietary Fiber)</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatNum(selectedPreset.fiberG)} g
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="font-medium text-slate-800">Chất béo bão hoà (Sat. Fat)</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono tabular-nums text-slate-900">
                          {formatNum(selectedPreset.saturatedFatG)} g
                        </span>
                        <span
                          className={`text-xs font-mono tabular-nums font-semibold ${
                            satFatDvPct >= 20 ? "text-amber-700" : "text-emerald-800"
                          }`}
                        >
                          {satFatDvPct >= 20 ? "▲ LƯU Ý" : "● THẤP"} ({satFatDvPct}% DV)
                        </span>
                      </div>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="font-medium text-slate-800">Natri (Sodium)</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono tabular-nums text-slate-900">
                          {formatNum(selectedPreset.sodiumMg)} mg
                        </span>
                        <span
                          className={`text-xs font-mono tabular-nums font-semibold ${
                            sodiumDvPct >= 20 ? "text-red-700" : "text-emerald-800"
                          }`}
                        >
                          {sodiumDvPct >= 20 ? "▲ CAO" : "● AN TOÀN"} ({sodiumDvPct}% DV)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-800">Thành phần liệt kê theo thứ tự khối lượng giảm dần: </span>
                    {selectedPreset.ingredients}
                  </div>
                </div>
              </>
            ) : (
              /* Custom Label Text / Photo Upload */
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div>
                  <label htmlFor="custom-product-name" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Tên sản phẩm (tuỳ chọn)
                  </label>
                  <input
                    id="custom-product-name"
                    type="text"
                    value={customProductName}
                    onChange={(e) => setCustomProductName(e.target.value)}
                    placeholder="Ví dụ: Bánh quy yến mạch, Sữa hạt không đường..."
                    className="w-full bg-[#F8FAFB] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Tải lên ảnh bảng dinh dưỡng hoặc danh sách thành phần
                  </label>
                  {uploadedImage ? (
                    <div className="relative border border-slate-200 rounded-lg p-3 bg-[#F8FAFB] flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={uploadedImage.dataUrl}
                          alt="Ảnh nhãn thực phẩm tải lên"
                          className="w-14 h-14 object-cover rounded-md border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {uploadedImage.name}
                          </p>
                          <p className="text-xs text-emerald-700">Đã sẵn sàng để AI đọc ảnh</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadedImage(null)}
                        className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                        aria-label="Xoá ảnh đã chọn"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-lg p-6 bg-[#F8FAFB] hover:bg-[#F1F5F4] transition-colors cursor-pointer">
                      <ImagePlus className="w-6 h-6 text-emerald-700 mb-2" aria-hidden="true" />
                      <span className="text-sm font-medium text-slate-800">
                        Chọn ảnh chụp mặt sau bao bì
                      </span>
                      <span className="text-xs text-slate-500 mt-1">
                        Hỗ trợ JPG, PNG, WebP (tối đa 6MB)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                <div>
                  <label htmlFor="custom-label-text" className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Hoặc dán/nhập chỉ số trên nhãn
                  </label>
                  <textarea
                    id="custom-label-text"
                    rows={5}
                    value={customLabelText}
                    onChange={(e) => setCustomLabelText(e.target.value)}
                    placeholder="Ví dụ: Khẩu phần 30g (10 khẩu phần/hộp). Năng lượng 140 kcal, Đường 12g, Natri 280mg, Chất béo bão hoà 4g. Thành phần: Bột mì, đường tinh luyện, dầu thực vật hydro hoá một phần..."
                    className="w-full bg-[#F8FAFB] border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={runGeminiLabelAnalysis}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Đang phân tích nhãn với Gemini AI...</span>
                </>
              ) : (
                <>
                  <ScanSearch className="w-4 h-4" aria-hidden="true" />
                  <span>Phân tích nhãn thực phẩm bằng AI</span>
                </>
              )}
            </button>
          </div>

          {/* Right Zone: AI Analysis Output + 4-Step Reading Guide */}
          <div className="lg:col-span-6 space-y-6">
            {analysisError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-sm text-red-800"
              >
                <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Không thể phân tích nhãn</p>
                  <p className="mt-1">{analysisError}</p>
                </div>
              </div>
            )}

            {analysisResult ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Kết quả đánh giá NutriGuide AI</p>
                    <h3 className="text-xl font-bold text-slate-900">
                      Mức độ khuyến nghị: {analysisResult.overallRating}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span>Đã kiểm tra lâm sàng</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-900 mb-1.5">Tóm tắt sản phẩm</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {analysisResult.productSummary}
                  </p>
                </div>

                <div className="bg-[#F1F5F4] rounded-lg p-4">
                  <h4 className="text-xs font-semibold text-slate-900 mb-1">
                    Lưu ý quy đổi khẩu phần (Serving Size)
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {analysisResult.servingAnalysis}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800 mb-2">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Điểm cộng dinh dưỡng</span>
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {analysisResult.positives.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-1.5 text-sm font-semibold text-amber-800 mb-2">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      <span>Thành phần cần cân nhắc</span>
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {analysisResult.watchouts.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-200 space-y-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 mb-1">
                      Góc nhìn Điều dưỡng &amp; Bệnh lý liên quan
                    </h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {analysisResult.clinicalNote}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 mb-1">
                      Mẹo sử dụng thực tế
                    </h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {analysisResult.practicalTip}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* 4-Step Reading Checklist while waiting */
              <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 pb-4 border-b border-slate-200">
                  <FileText className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>Quy tắc 4 bước đọc nhanh nhãn thực phẩm chuẩn y khoa</span>
                </div>

                <ol className="space-y-5 text-sm">
                  <li>
                    <p className="font-semibold text-slate-900">
                      01. Kiểm tra Serving Size trước khi nhìn Calories
                    </p>
                    <p className="text-slate-600 mt-1 leading-relaxed">
                      Một gói snack hoặc mì thường ghi 2–3 khẩu phần. Nếu ăn hết cả gói, mọi chỉ số calo, đường và natri phải nhân lên tương ứng.
                    </p>
                  </li>
                  <li>
                    <p className="font-semibold text-slate-900">
                      02. Áp dụng quy tắc %DV (5% Thấp – 20% Cao)
                    </p>
                    <p className="text-slate-600 mt-1 leading-relaxed">
                      Với Chất xơ, Vitamin D, Canxi, Sắt: nên chọn mức từ <span className="font-mono">20% DV</span> trở lên. Với Đường bổ sung, Natri, Chất béo bão hoà: giữ ở mức <span className="font-mono">≤ 5% DV</span> mỗi khẩu phần.
                    </p>
                  </li>
                  <li>
                    <p className="font-semibold text-slate-900">
                      03. Soi 3 thành phần đầu tiên trong bảng nguyên liệu
                    </p>
                    <p className="text-slate-600 mt-1 leading-relaxed">
                      Nguyên liệu được xếp từ nhiều nhất đến ít nhất. Nếu đường, siro ngô (HFCS) hoặc dầu cọ nằm trong top 3, sản phẩm thuộc nhóm giàu năng lượng rỗng.
                    </p>
                  </li>
                  <li>
                    <p className="font-semibold text-slate-900">
                      04. Cảnh giác với &ldquo;0g Trans Fat&rdquo; và tên gọi ẩn của đường
                    </p>
                    <p className="text-slate-600 mt-1 leading-relaxed">
                      Nhãn có thể ghi 0g Trans Fat nếu dưới 0.5g/khẩu phần; hãy tìm cụm từ &ldquo;dầu thực vật hydro hoá một phần&rdquo; (partially hydrogenated oil) trong danh sách thành phần.
                    </p>
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
