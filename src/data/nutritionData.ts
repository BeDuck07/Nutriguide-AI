export type NutrientCategory = "macro" | "micro" | "hydration";

export interface NutrientItem {
  id: string;
  name: string;
  englishName: string;
  category: NutrientCategory;
  categoryLabel: string;
  dailyTarget: string;
  kcalPerGram?: string;
  physiologicalRole: string;
  clinicalSignDeficiency: string;
  nursingPearl: string;
  topSources: string[];
}

export const NUTRIENTS: NutrientItem[] = [
  {
    id: "protein",
    name: "Chất đạm (Protein)",
    englishName: "Amino Acids & Polypeptides",
    category: "macro",
    categoryLabel: "Đa lượng",
    dailyTarget: "0.8 – 1.2 g/kg",
    kcalPerGram: "4 kcal/g",
    physiologicalRole:
      "Cấu tạo mô cơ, enzym, kháng thể (globulin miễn dịch), hormone và duy trì áp lực keo huyết tương qua Albumin.",
    clinicalSignDeficiency:
      "Phù ngoại biên do giảm albumin máu, teo cơ, chậm lành vết thương, giảm sức đề kháng.",
    nursingPearl:
      "Bệnh nhân hậu phẫu, bỏng hoặc loét tỳ đè cần tăng đạm lên 1.2–1.5 g/kg/ngày (trừ trường hợp suy thận chưa lọc máu).",
    topSources: ["Ức gà, cá hồi, trứng", "Đậu phụ, sữa chua Hy Lạp", "Thịt nạc, đậu lăng"],
  },
  {
    id: "carb",
    name: "Chất bột đường (Carbohydrate)",
    englishName: "Complex & Simple Glycans",
    category: "macro",
    categoryLabel: "Đa lượng",
    dailyTarget: "45 – 60% tổng kcal",
    kcalPerGram: "4 kcal/g",
    physiologicalRole:
      "Nguồn nhiên liệu chính cho não bộ (tiêu thụ ~120g glucose/ngày) và hoạt động cơ bắp; tiết kiệm đạm không bị dị hoá.",
    clinicalSignDeficiency:
      "Hạ đường huyết (run tay, vã mồ hôi, lơ mơ), mệt mỏi, tăng sinh thể ceton nếu thiếu kéo dài.",
    nursingPearl:
      "Ưu tiên carb phức hợp (GI thấp như gạo lứt, yến mạch, khoai lang) để ổn định đường huyết và tránh tăng insulin đột ngột.",
    topSources: ["Gạo lứt, yến mạch", "Khoai lang, bắp ngô", "Các loại đậu nguyên hạt"],
  },
  {
    id: "lipid",
    name: "Chất béo (Lipid)",
    englishName: "Unsaturated & Saturated Fatty Acids",
    category: "macro",
    categoryLabel: "Đa lượng",
    dailyTarget: "20 – 30% tổng kcal",
    kcalPerGram: "9 kcal/g",
    physiologicalRole:
      "Cấu trúc màng tế bào phospholipid, tổng hợp hormone steroid và dung môi hấp thu 4 vitamin tan trong dầu (A, D, E, K).",
    clinicalSignDeficiency:
      "Khô da, rối loạn hấp thu vitamin A-D-E-K, suy giảm miễn dịch và nội tiết.",
    nursingPearl:
      "Giới hạn chất béo bão hoà < 10% tổng năng lượng và tránh chất béo chuyển hoá (Trans fat) để bảo vệ nội mạc mạch máu.",
    topSources: ["Cá thu, cá hồi (Omega-3)", "Quả bơ, dầu ô-liu", "Hạt óc chó, hạnh nhân"],
  },
  {
    id: "iron",
    name: "Sắt & Folate (Fe / B9)",
    englishName: "Heme & Non-heme Iron",
    category: "micro",
    categoryLabel: "Vi lượng",
    dailyTarget: "8 – 18 mg/ngày",
    physiologicalRole:
      "Thành phần nhân Heme trong Hemoglobin vận chuyển oxy đến mô và tham gia chuỗi hô hấp tế bào.",
    clinicalSignDeficiency:
      "Thiếu máu hồng cầu nhỏ nhược sắc: da xanh, niêm mạc mắt nhợt, mệt mỏi, nhịp tim nhanh khi gắng sức.",
    nursingPearl:
      "Sắt từ thực vật (Non-heme) hấp thu tốt hơn gấp 2–3 lần khi dùng cùng Vitamin C; tránh uống chung với trà đặc hoặc canxi liều cao.",
    topSources: ["Thịt bò nạc, gan (vừa phải)", "Rau bina, bông cải xanh", "Đậu đỏ kết hợp cam/ổi"],
  },
  {
    id: "calcium-vitd",
    name: "Canxi & Vitamin D",
    englishName: "Calcium + Cholecalciferol",
    category: "micro",
    categoryLabel: "Vi lượng",
    dailyTarget: "1000 mg Ca · 600 IU Vit D",
    physiologicalRole:
      "Khoáng hoá xương răng, dẫn truyền xung thần kinh, co cơ tim – cơ vân và tham gia dòng thác đông máu.",
    clinicalSignDeficiency:
      "Loãng xương, chuột rút, dấu hiệu Chvostek/Trousseau dương tính khi hạ canxi máu cấp.",
    nursingPearl:
      "Vitamin D kích thích tổng hợp protein gắn canxi tại ruột non; thiếu Vitamin D khiến cơ thể chỉ hấp thu được 10–15% lượng canxi ăn vào.",
    topSources: ["Sữa ít đường, sữa chua", "Cá mòi ăn cả xương, đậu phụ", "Nắng sáng 15 phút & lòng đỏ trứng"],
  },
  {
    id: "potassium-sodium",
    name: "Cân bằng Natri – Kali",
    englishName: "Electrolyte Homeostasis (Na+ / K+)",
    category: "micro",
    categoryLabel: "Vi lượng",
    dailyTarget: "< 2000 mg Na · 3500 mg K",
    physiologicalRole:
      "Duy trì bơm Na+/K+-ATPase tạo điện thế nghỉ màng tế bào, điều hoà thể tích tuần hoàn và huyết áp.",
    clinicalSignDeficiency:
      "Thừa Natri gây giữ nước, tăng huyết áp; thiếu/thừa Kali gây rối loạn nhịp tim nguy hiểm trên ECG.",
    nursingPearl:
      "Khi đọc nhãn thực phẩm, lưu ý 1g muối ăn (NaCl) chứa khoảng 400mg Natri (Sodium). Nhiều gia vị Việt chứa natri ẩn rất cao.",
    topSources: ["Chuối, bơ, khoai lang (giàu K+)", "Rau lá xanh đậm", "Giảm nước mắm/bột nêm công nghiệp"],
  },
  {
    id: "fiber",
    name: "Chất xơ hoà tan & không hoà tan",
    englishName: "Dietary Fiber & Prebiotics",
    category: "hydration",
    categoryLabel: "Nước & Chất xơ",
    dailyTarget: "25 – 30 g/ngày",
    physiologicalRole:
      "Làm chậm hấp thu glucose sau ăn, gắn kết acid mật giúp giảm LDL-cholesterol, nuôi lợi khuẩn đường ruột và tạo khuôn phân.",
    clinicalSignDeficiency:
      "Táo bón, rối loạn hệ vi sinh ruột, dao động đường huyết nhanh sau bữa ăn.",
    nursingPearl:
      "Bệnh nhân nằm lâu tại viện rất dễ táo bón; cần phối hợp tăng chất xơ từ từ kèm uống đủ nước để tránh tắc nghẽn phân.",
    topSources: ["Yến mạch, hạt chia (hoà tan)", "Rau xanh, vỏ trái cây", "Đậu đen, đậu xanh nguyên vỏ"],
  },
  {
    id: "water",
    name: "Nước & Dịch cơ thể",
    englishName: "Total Body Water (TBW)",
    category: "hydration",
    categoryLabel: "Nước & Chất xơ",
    dailyTarget: "35 – 40 ml/kg/ngày",
    physiologicalRole:
      "Chiếm ~60% trọng lượng cơ thể người trưởng thành; điều hoà thân nhiệt, vận chuyển dưỡng chất và đào thải urê qua thận.",
    clinicalSignDeficiency:
      "Môi khô, mắt trũng, dấu véo da dương tính, nước tiểu sẫm màu, tụt huyết áp tư thế và giảm tập trung khi học tập.",
    nursingPearl:
      "Theo dõi cân bằng xuất – nhập (Intake/Output) là kỹ năng cốt lõi của Điều dưỡng; sốt tăng 1°C làm mất thêm ~10–15% nhu cầu dịch.",
    topSources: ["Nước lọc chia đều cả ngày", "Canh rau thanh đạm", "Dưa hấu, cam, dưa leo"],
  },
];

export interface FoodLabelPreset {
  id: string;
  name: string;
  brandNote: string;
  servingSize: string;
  servingsPerPack: number;
  caloriesPerServing: number;
  carbsG: number;
  addedSugarG: number;
  proteinG: number;
  fatG: number;
  saturatedFatG: number;
  sodiumMg: number;
  fiberG: number;
  ingredients: string;
  statusLevel: "good" | "caution" | "limit";
  statusLabel: string;
}

export const FOOD_LABEL_PRESETS: FoodLabelPreset[] = [
  {
    id: "yogurt",
    name: "Sữa chua uống lên men ít đường",
    brandNote: "Chai 180ml · 1 khẩu phần",
    servingSize: "180 ml",
    servingsPerPack: 1,
    caloriesPerServing: 105,
    carbsG: 14,
    addedSugarG: 5,
    proteinG: 5.5,
    fatG: 2.8,
    saturatedFatG: 1.6,
    sodiumMg: 65,
    fiberG: 1.5,
    ingredients:
      "Sữa bò tươi tách béo một phần (75%), nước, đường mía (3.2%), chất xơ hoà tan inulin, men sống Lactobacillus paracasei.",
    statusLevel: "good",
    statusLabel: "Lựa chọn cân bằng",
  },
  {
    id: "instant-noodle",
    name: "Mì ăn liền vị bò cay (cả gói gia vị)",
    brandNote: "Gói 85g · Đóng gói dễ hiểu nhầm 2 khẩu phần",
    servingSize: "42.5 g (nửa gói)",
    servingsPerPack: 2,
    caloriesPerServing: 195,
    carbsG: 26,
    addedSugarG: 2,
    proteinG: 4.5,
    fatG: 8.2,
    saturatedFatG: 4.1,
    sodiumMg: 890,
    fiberG: 1.1,
    ingredients:
      "Bột mì tinh chế, dầu cọ, tinh bột khoai mì, muối i-ốt, chất điều vị (E621, E627, E631), đường, gia vị tổng hợp.",
    statusLevel: "limit",
    statusLabel: "Natri & chất béo bão hoà cao",
  },
  {
    id: "oat-bar",
    name: "Thanh ngũ cốc yến mạch hạt dinh dưỡng",
    brandNote: "Thanh 40g · 1 khẩu phần",
    servingSize: "40 g",
    servingsPerPack: 1,
    caloriesPerServing: 175,
    carbsG: 21,
    addedSugarG: 7,
    proteinG: 6.2,
    fatG: 7.4,
    saturatedFatG: 1.4,
    sodiumMg: 95,
    fiberG: 4.5,
    ingredients:
      "Yến mạch cán dẹt (38%), hạnh nhân, hạt bí, mật ong (10%), siro gạo lứt, dầu dừa ép lạnh, muối biển.",
    statusLevel: "caution",
    statusLabel: "Tốt nhưng lưu ý đường lỏng",
  },
  {
    id: "energy-drink",
    name: "Nước tăng lực hương trái cây (Lon 330ml)",
    brandNote: "Lon 330ml · Thường ghi 1.5 khẩu phần",
    servingSize: "220 ml",
    servingsPerPack: 1.5,
    caloriesPerServing: 110,
    carbsG: 27,
    addedSugarG: 26,
    proteinG: 0,
    fatG: 0,
    saturatedFatG: 0,
    sodiumMg: 140,
    fiberG: 0,
    ingredients:
      "Nước bão hoà CO2, đường mía, siro ngô giàu fructose (HFCS), taurine, caffeine (80mg/lon), vitamin B3, B6, hương liệu tổng hợp.",
    statusLevel: "limit",
    statusLabel: "Đường bổ sung rất cao",
  },
];

export interface BalancedMealTemplate {
  id: string;
  title: string;
  targetAudience: string;
  image: string;
  totalKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  rationale: string;
  meals: Array<{
    time: string;
    name: string;
    detail: string;
    kcal: number;
  }>;
}

export const BALANCED_MEAL_TEMPLATES: BalancedMealTemplate[] = [
  {
    id: "nursing-shift",
    title: "Thực đơn năng lượng bền cho sinh viên trực lâm sàng",
    targetAudience: "Sinh viên Điều dưỡng / Y khoa · 1950 kcal",
    image: "/src/assets/images/meal_student_balanced_1796914353925.jpg",
    totalKcal: 1950,
    proteinG: 105,
    carbsG: 235,
    fatG: 62,
    fiberG: 31,
    rationale:
      "Cung cấp carb giải phóng chậm giúp duy trì sự tỉnh táo trong ca trực 8–12 giờ mà không gây buồn ngủ sau ăn, kết hợp đủ đạm bảo vệ khối cơ.",
    meals: [
      {
        time: "Sáng (06:30)",
        name: "Yến mạch sữa chua Hy Lạp + 1 trứng luộc + chuối",
        detail: "50g yến mạch, 100g sữa chua ít đường, 1 quả chuối vừa",
        kcal: 460,
      },
      {
        time: "Trưa (12:00)",
        name: "Cơm gạo lứt + Ức gà hấp gừng + Cải thìa cà rốt + Canh thanh",
        detail: "1.5 chén gạo lứt, 140g ức gà, 200g rau củ đa màu",
        kcal: 640,
      },
      {
        time: "Phụ chiều (16:00)",
        name: "Sữa đậu nành không đường + 20g hạt hạnh nhân",
        detail: "250ml sữa đậu nành ấm, 1 nắm nhỏ hạt nguyên vị",
        kcal: 250,
      },
      {
        time: "Tối (19:30)",
        name: "Cá hồi hoặc cá basa áp chảo + Khoai lang + Salad rau trộn",
        detail: "130g phi-lê cá, 120g khoai lang, 150g rau xanh dầu ô-liu",
        kcal: 600,
      },
    ],
  },
  {
    id: "low-gi",
    title: "Thực đơn chuẩn Đĩa thức ăn 50-25-25 & Kiểm soát đường huyết",
    targetAudience: "Ổn định đường huyết (Low GI) · 1750 kcal",
    image: "/src/assets/images/meal_low_gi_1796914353849.jpg",
    totalKcal: 1750,
    proteinG: 98,
    carbsG: 190,
    fatG: 64,
    fiberG: 34,
    rationale:
      "50% thể tích đĩa là rau không tinh bột giàu chất xơ, 25% đạm nạc giàu Omega-3, 25% tinh bột nguyên cám giúp làm phẳng đỉnh đường huyết sau ăn.",
    meals: [
      {
        time: "Sáng (07:00)",
        name: "Bánh mì nguyên cám kẹp trứng ốp la + Cà chua & dưa leo",
        detail: "2 lát bánh mì đen/nguyên cám, 2 quả trứng, 100g rau sống",
        kcal: 410,
      },
      {
        time: "Trưa (12:00)",
        name: "Cá thu áp chảo chanh thảo mộc + Bông cải xanh + Khoai lang nướng",
        detail: "140g cá thu, 180g bông cải xanh, 100g khoai lang, salad",
        kcal: 590,
      },
      {
        time: "Phụ chiều (15:30)",
        name: "Ổi ít hạt + Sữa chua không đường hạt chia",
        detail: "1 quả ổi vừa (150g), 1 hũ sữa chua không đường, 5g hạt chia",
        kcal: 210,
      },
      {
        time: "Tối (18:45)",
        name: "Đậu phụ non hấp nấm + Thịt heo nạc luộc + Canh bầu tôm tươi",
        detail: "150g đậu phụ, 80g thịt nạc thăn, 1/2 chén cơm gạo lứt",
        kcal: 540,
      },
    ],
  },
];

export interface NursingSubjectGuide {
  id: string;
  name: string;
  creditsNote: string;
  difficultyFocus: string;
  coreStrategy: string;
  threeStepMethod: Array<{
    step: string;
    detail: string;
  }>;
  commonMistake: string;
  samplePromptTopic: string;
}

export const NURSING_SUBJECTS: NursingSubjectGuide[] = [
  {
    id: "anatomy",
    name: "Giải phẫu – Sinh lý học",
    creditsNote: "Môn nền tảng năm 1–2 · Khối lượng thuật ngữ lớn",
    difficultyFocus: "Ghi nhớ cấu trúc không gian kết hợp cơ chế vận hành sinh lý của từng hệ cơ quan.",
    coreStrategy: "Học theo cặp Cấu trúc – Chức năng (Form follows Function) và vẽ lại sơ đồ dòng chảy thay vì đọc thuộc chữ.",
    threeStepMethod: [
      {
        step: "01. Đọc hình trước, đọc chữ sau",
        detail: "Quan sát atlas giải phẫu (mạch máu, dây thần kinh, các lớp mô) và tự gọi tên trước khi đọc đoạn mô tả.",
      },
      {
        step: "02. Vẽ sơ đồ dòng chảy (Flowchart)",
        detail: "Ví dụ: Vẽ vòng tuần hoàn máu qua 4 buồng tim hoặc cung phản xạ tuỷ sống từ thụ thể đến cơ quan đáp ứng.",
      },
      {
        step: "03. Tự kiểm tra bằng Blank Sheet (Active Recall)",
        detail: "Đóng sách lại, lấy tờ giấy trắng tự vẽ lại cấu trúc và giải thích thành tiếng bằng ngôn ngữ đời thường (kỹ thuật Feynman).",
      },
    ],
    commonMistake: "Chỉ tô highlight sặc sỡ trên giáo trình và đọc đi đọc lại thụ động khiến vào phòng thi dễ nhầm giữa các nhánh tương tự.",
    samplePromptTopic: "Cơ chế lọc cầu thận (GFR) và tái hấp thu nước – điện giải ở ống thận",
  },
  {
    id: "clinical-nutrition",
    name: "Dinh dưỡng & Tiết chế lâm sàng",
    creditsNote: "Môn cốt lõi Điều dưỡng & Dinh dưỡng · Ứng dụng cao",
    difficultyFocus: "Chuyển đổi kiến thức sinh hoá thành khẩu phần thực tế và chỉ định chế độ ăn theo bệnh lý.",
    coreStrategy: "Gắn mỗi bệnh lý với 3 câu hỏi: Cơ quan nào suy giảm? Chất nào tích tụ gây độc? Chất nào mất đi cần bù?",
    threeStepMethod: [
      {
        step: "01. Lập ma trận Bệnh lý – Chất cần tăng/giảm",
        detail: "So sánh trực tiếp: Suy thận mạn chưa lọc (giảm đạm, K+, P, Na+) vs Hội chứng thận hư (tăng đạm bù mất qua nước tiểu, giảm muối).",
      },
      {
        step: "02. Thực hành đọc nhãn thực phẩm thật",
        detail: "Cầm 5 sản phẩm siêu thị mỗi tuần để tính toán lượng Natri, Kali, đường ẩn quy đổi sang khẩu phần bệnh nhân.",
      },
      {
        step: "03. Tập tư vấn 60 giây cho người nhà bệnh nhân",
        detail: "Thay vì nói 'giảm Natri xuống 1500mg', hãy tập hướng dẫn cụ thể: 'giảm nửa thìa nước mắm, bỏ đồ hộp và mì gói'.",
      },
    ],
    commonMistake: "Học thuộc lòng bảng số mg/ngày một cách rời rạc mà không hiểu lý do sinh lý bệnh đằng sau.",
    samplePromptTopic: "Nguyên tắc dinh dưỡng cho bệnh nhân tăng huyết áp và đái tháo đường type 2",
  },
  {
    id: "pharmacology",
    name: "Dược lý học Điều dưỡng",
    creditsNote: "Môn trọng tâm an toàn người bệnh · Dễ nhầm tên thuốc",
    difficultyFocus: "Phân biệt nhóm thuốc, tác dụng phụ nguy hiểm, tương tác thuốc – thức ăn và dấu hiệu cần báo bác sĩ trước khi cho thuốc.",
    coreStrategy: "Học theo Nhóm thuốc (Drug Class) thông qua đuôi tên gốc (-pril, -olol, -statin, -sartan) thay vì học từng biệt dược đơn lẻ.",
    threeStepMethod: [
      {
        step: "01. Nhóm hoá theo hậu tố & cơ chế thụ thể",
        detail: "Nhớ chung 1 cơ chế cho cả họ (ví dụ: nhóm ức chế men chuyển '-pril' gây giãn mạch + tăng Kali + có thể gây ho khan do bradykinin).",
      },
      {
        step: "02. Thẻ flashcard '3 điều Điều dưỡng phải kiểm tra'",
        detail: "Mặt trước: Tên nhóm thuốc. Mặt sau: (1) Chỉ số sinh tồn/xét nghiệm cần kiểm tra trước khi dùng; (2) Tương tác thức ăn; (3) Dấu hiệu ngộ độc.",
      },
      {
        step: "03. Ôn tập ngắt quãng (Spaced Repetition)",
        detail: "Ôn lại bộ thẻ sau 1 ngày – 3 ngày – 7 ngày – 14 ngày để giữ trí nhớ dài hạn trước kỳ thi lâm sàng.",
      },
    ],
    commonMistake: "Cố học thuộc hàng trăm tên thuốc thương mại riêng lẻ, không gắn với việc theo dõi sinh hiệu của Điều dưỡng.",
    samplePromptTopic: "Thuốc lợi tiểu quai (Furosemide) và theo dõi điện giải Kali máu ở người bệnh suy tim",
  },
  {
    id: "osce-clinical",
    name: "Điều dưỡng cơ sở & Thực hành OSCE",
    creditsNote: "Thực hành tiền lâm sàng & bệnh viện · Yêu cầu chuẩn quy trình",
    difficultyFocus: "Thực hiện đúng bảng kiểm vô khuẩn, giao tiếp SBAR và xử trí tình huống thời gian thực dưới áp lực.",
    coreStrategy: "Tách mỗi thủ thuật thành 3 giai đoạn cố định: Chuẩn bị & Xác nhận – Thực hiện đúng nguyên tắc an toàn – Đánh giá & Ghi hồ sơ.",
    threeStepMethod: [
      {
        step: "01. Hiểu 'Tại sao' của từng bước trong bảng kiểm",
        detail: "Nếu hiểu vì sao phải rửa tay hay kiểm tra 5 đúng, bạn sẽ không bao giờ quên bước dù run trong phòng thi OSCE.",
      },
      {
        step: "02. Diễn tập thành tiếng theo cặp (Peer Simulation)",
        detail: "Một bạn đóng vai người bệnh có câu hỏi khó, một bạn thực hiện kỹ thuật và giải thích từng thao tác rõ ràng.",
      },
      {
        step: "03. Sổ tay phản chiếu sau ca trực (Clinical Reflection)",
        detail: "Mỗi tối ghi 3 dòng: Hôm nay gặp ca gì? Điều dưỡng đã làm gì tốt? Kiến thức môn nào giải thích được triệu chứng đó?",
      },
    ],
    commonMistake: "Học vẹt thứ tự từng gạch đầu dòng trong bảng kiểm như đọc thơ mà bỏ qua tương tác an toàn với người bệnh.",
    samplePromptTopic: "Giao tiếp bàn giao ca trực theo mô hình SBAR và đánh giá nguy cơ té ngã",
  },
];
