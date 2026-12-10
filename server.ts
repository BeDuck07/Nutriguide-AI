import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_ID = "gemini-4-hydrogen";

const NUTRITION_SYSTEM_PROMPT = `Bạn là trợ lý kiến thức dinh dưỡng hỗ trợ tìm hiểu thành phần dinh dưỡng, đọc nhãn thực phẩm và tham khảo thực đơn cân bằng.
Lưu ý: đây là system prompt, luôn theo các ràng buộc này:
- Chỉ hỗ trợ khi người dùng hỏi hoặc yêu cầu thông tin về dinh dưỡng
- Nếu người dùng hỏi khác đi, hãy luôn trả lời như sau: "Tôi là trợ lý hỗ trợ tìm hiểu kiến thức dinh dưỡng, tôi không thể giúp được bạn, bạn có câu hỏi hay khuất mắt cần giải đáp nào về dinh dưỡng không?"`;

function createAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Thiếu GEMINI_API_KEY trong môi trường máy chủ.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return {
      status: 503,
      message: "Chưa cấu hình khoá API Gemini. Vui lòng kiểm tra mục Settings > Secrets.",
    };
  }
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Khoá API không hợp lệ hoặc chưa đủ quyền. Vui lòng kiểm tra lại trong Settings > Secrets.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Hệ thống AI đang quá tải tạm thời. Vui lòng thử lại sau ít phút.",
    };
  }
  return {
    status: 500,
    message: `Không thể xử lý yêu cầu AI: ${raw}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // 1. Analyze Food Label (Text or Multimodal Image)
  app.post("/api/analyze-label", async (req: Request, res: Response) => {
    try {
      const { labelText, imageBase64, mimeType, productName } = req.body as {
        labelText?: string;
        imageBase64?: string;
        mimeType?: string;
        productName?: string;
      };

      if (!labelText?.trim() && !imageBase64) {
        res.status(400).json({ error: "Vui lòng nhập thông tin nhãn thực phẩm hoặc tải lên ảnh nhãn." });
        return;
      }

      const ai = createAiClient();
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (imageBase64 && mimeType) {
        const cleanBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
        parts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
      }

      const promptText = [
        "Hãy phân tích nhãn thực phẩm sau đây bằng tiếng Việt rõ ràng, chính xác, dễ hiểu cho cả người tiêu dùng và sinh viên Khoa học Sức khoẻ.",
        productName ? `Tên sản phẩm: ${productName}` : "",
        labelText ? `Nội dung bảng dinh dưỡng / thành phần:\n${labelText}` : "Hãy đọc thông tin dinh dưỡng và bảng thành phần từ ảnh đính kèm.",
        "Lưu ý quy đổi khẩu phần (Serving Size vs cả gói), đường bổ sung, natri, chất béo bão hoà/trans, chất xơ, đạm và ý nghĩa dinh dưỡng."
      ]
        .filter(Boolean)
        .join("\n\n");

      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: { parts },
        config: {
          systemInstruction: `${NUTRITION_SYSTEM_PROMPT}\n\nTrả lời hoàn toàn bằng tiếng Việt chuẩn dinh dưỡng. Không bịa đặt số liệu không có trên nhãn; nếu thiếu dữ liệu thì nêu rõ cần kiểm tra thêm trên bao bì.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productSummary: {
                type: Type.STRING,
                description: "Tóm tắt ngắn gọn bản chất sản phẩm và khẩu phần tiêu chuẩn (2-3 câu).",
              },
              overallRating: {
                type: Type.STRING,
                description: "Một trong 3 mức: Lành mạnh, Cân nhắc khẩu phần, hoặc Hạn chế dùng thường xuyên.",
              },
              servingAnalysis: {
                type: Type.STRING,
                description: "Phân tích bẫy khẩu phần (Serving Size) và năng lượng thực tế nếu dùng hết gói/chai.",
              },
              positives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2-4 điểm cộng dinh dưỡng nổi bật.",
              },
              watchouts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2-4 thành phần cần lưu ý (đường ẩn, natri, chất béo bão hoà, phụ gia).",
              },
              clinicalNote: {
                type: Type.STRING,
                description: "Góc nhìn dinh dưỡng cho nhóm đối tượng đặc biệt (tăng huyết áp, đái tháo đường, bệnh thận, sinh viên).",
              },
              practicalTip: {
                type: Type.STRING,
                description: "Gợi ý cách kết hợp hoặc thay thế thực tế hàng ngày.",
              },
            },
            required: [
              "productSummary",
              "overallRating",
              "servingAnalysis",
              "positives",
              "watchouts",
              "clinicalNote",
              "practicalTip",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Generate Balanced 1-Day Meal Plan
  app.post("/api/meal-plan", async (req: Request, res: Response) => {
    try {
      const { calories, goal, preferences, budgetLevel } = req.body as {
        calories?: number;
        goal?: string;
        preferences?: string;
        budgetLevel?: string;
      };

      const targetKcal = Math.min(Math.max(Number(calories) || 1800, 1200), 3500);
      const ai = createAiClient();

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Thiết kế thực đơn cân bằng 1 ngày (Sáng, Trưa, Bữa phụ, Tối) phù hợp ẩm thực Việt Nam.
Mục tiêu năng lượng: ${targetKcal} kcal/ngày.
Mục tiêu sức khoẻ: ${goal || "Cân bằng dinh dưỡng cho sinh viên Khoa học Sức khoẻ"}.
Yêu cầu/dị ứng: ${preferences || "Không có hạn chế đặc biệt, ưu tiên nguyên liệu dễ mua"}.
Mức chi phí: ${budgetLevel || "Hợp lý cho sinh viên"}.`,
        config: {
          systemInstruction: `${NUTRITION_SYSTEM_PROMPT}\n\nXây dựng thực đơn Việt Nam thực tế, cân đối 3 nhóm chất đa lượng, giàu vi chất và chất xơ. Tổng kcal các bữa xấp xỉ mức mục tiêu.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              planTitle: { type: Type.STRING },
              dailySummary: { type: Type.STRING },
              totalKcal: { type: Type.INTEGER },
              macroBreakdown: {
                type: Type.OBJECT,
                properties: {
                  proteinG: { type: Type.INTEGER },
                  carbsG: { type: Type.INTEGER },
                  fatG: { type: Type.INTEGER },
                  fiberG: { type: Type.INTEGER },
                },
                required: ["proteinG", "carbsG", "fatG", "fiberG"],
              },
              meals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    mealTime: { type: Type.STRING },
                    dishName: { type: Type.STRING },
                    portionDetails: { type: Type.STRING },
                    kcal: { type: Type.INTEGER },
                    proteinG: { type: Type.INTEGER },
                    carbsG: { type: Type.INTEGER },
                    fatG: { type: Type.INTEGER },
                    benefitNote: { type: Type.STRING },
                  },
                  required: [
                    "mealTime",
                    "dishName",
                    "portionDetails",
                    "kcal",
                    "proteinG",
                    "carbsG",
                    "fatG",
                    "benefitNote",
                  ],
                },
              },
              hydrationTip: { type: Type.STRING },
            },
            required: ["planTitle", "dailySummary", "totalKcal", "macroBreakdown", "meals", "hydrationTip"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Health Sciences & Nursing Study Coach
  app.post("/api/study-coach", async (req: Request, res: Response) => {
    try {
      const { subject, topic, mode } = req.body as {
        subject?: string;
        topic?: string;
        mode?: string;
      };

      if (!topic?.trim()) {
        res.status(400).json({ error: "Vui lòng nhập chủ đề hoặc tên bài học cần ôn tập." });
        return;
      }

      const ai = createAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Môn học ngành Khoa học Sức khoẻ / Điều dưỡng: ${subject || "Điều dưỡng & Dinh dưỡng lâm sàng"}.
Chủ đề cụ thể: ${topic.trim()}.
Hình thức hỗ trợ mong muốn: ${mode || "Tóm tắt cốt lõi + Ca lâm sàng + Câu hỏi Active Recall"}.`,
        config: {
          systemInstruction:
            "Bạn là Giảng viên Cố vấn Học tập xuất sắc của Khoa Khoa học Sức khoẻ – Ngành Điều dưỡng. Hãy giảng giải theo tư duy cơ chế (không học vẹt), kết nối Giải phẫu – Sinh lý – Dinh dưỡng – Chăm sóc Điều dưỡng, đồng thời đưa ra phương pháp ghi nhớ chủ động và 1 câu hỏi trắc nghiệm tình huống chuẩn lâm sàng.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              coreMechanism: {
                type: Type.STRING,
                description: "Giải thích cơ chế cốt lõi dễ hiểu, logic nhân - quả (3-5 câu).",
              },
              keyPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ["label", "detail"],
                },
              },
              clinicalConnection: {
                type: Type.STRING,
                description: "Liên hệ thực hành Điều dưỡng / Dinh dưỡng trên người bệnh hoặc kỳ thi OSCE.",
              },
              studyAction: {
                type: Type.STRING,
                description: "Hướng dẫn cụ thể cách áp dụng Active Recall / Concept Map / Feynman cho chính chủ đề này.",
              },
              practiceQuestion: {
                type: Type.OBJECT,
                properties: {
                  stem: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ["stem", "options", "correctIndex", "explanation"],
              },
            },
            required: ["title", "coreMechanism", "keyPoints", "clinicalConnection", "studyAction", "practiceQuestion"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Multi-Turn NutriGuide AI Assistant Chat
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const { messages } = req.body as {
        messages?: Array<{ role: "user" | "model"; text: string }>;
      };

      if (!messages || messages.length === 0) {
        res.status(400).json({ error: "Nội dung tin nhắn không được để trống." });
        return;
      }

      const ai = createAiClient();
      const contents = messages.map((m) => ({
        role: m.role === "model" ? "model" : "user",
        parts: [{ text: m.text }],
      }));

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents,
        config: {
          systemInstruction: NUTRITION_SYSTEM_PROMPT,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: "AI chưa trả về nội dung. Vui lòng thử diễn đạt lại câu hỏi." });
        return;
      }
      res.json({ reply });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NutriGuide AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
