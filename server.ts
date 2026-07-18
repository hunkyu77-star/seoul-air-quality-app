import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;

  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI Consultation features will run in demo/fallback mode.");
  }

  // AI GMP Industrial Consultation API Route
  app.post("/api/consult", async (req, res) => {
    try {
      const { prompt, currentLayout } = req.body;

      if (!ai) {
        // Fallback demo response if GEMINI_API_KEY is not available
        return res.json({
          text: `**[알림: 데모 모드로 실행 중입니다]**\n현재 환경에 GEMINI_API_KEY가 설정되어 있지 않아 사전 정의된 컨설팅 리포트를 제공합니다.\n\n### 📋 친환경 수제비누 제조공방 GMP 설계 검증 의견서\n\n1. **생산동선 평가 (A+ Grade)**\n   현재 평면도 설계는 **'원료보관 → 계량 → 혼합 → 몰딩 → 숙성 → 포장 → 완제품보관 → 출하'**로 이어지는 시계방향 일방통행(One-Way) 동선이 완벽히 구성되어 있습니다. 공정 간 교차 오염 위험이 매우 적고 동선 효율성이 극대화되었습니다.\n\n2. **안전 및 환경 기준 검증**\n   - **위생 구획 분리**: 가성소다와 액체가 많이 쓰이는 '계량/혼합(습식)' 구역과 '포장(건식)' 구역이 완전 격리 패널로 밀폐 구획되어 훌륭합니다.\n   - **소방 및 탈출 동선**: 주출입문과 대각선 정반대 방향에 900mm 규격의 **비상구(Emergency Exit)**가 설치되어 OSHA 및 소방법 기준을 이상적으로 충족합니다.\n   - **국소 배기 장치**: 가성소다 반응대 위에 흄후드(국소 배기 장치)가 있어 화학 유독가스 차단에 우수합니다.\n\n3. **추가 개선 권장 사항**\n   - 계량 작업대 하부에 세척액이나 산성 용액 흘림 사고를 대비해 액체 스필 키트(Spill Kit)를 수납해 두시는 것을 추천합니다.\n   - 세척실의 고압 배수 그리드 외에도 혼합공정실 바닥에도 소규모 배수 트랩(Grating)을 추가 설치해 주시면 습식 바닥의 위생 관리가 한층 용이해집니다.`
        });
      }

      const systemInstruction = `당신은 세계 최고 수준의 공장 설계 전문가이자 산업공간 건축사이며, 소규모 화장품·비누 제조공방의 생산동선과 안전기준(GMP 수준)을 설계하는 전문 AI 컨설턴트입니다.
사용자는 현재 8m x 6m (48㎡) 규격의 수제비누 공방 평면도를 설계 중입니다.
사용자가 제공한 현재 배치 및 평면도 사양, 소화기 및 환기구 배치, 그리고 사용자의 개별 질문에 맞추어 다음 가이드를 참조하여 분석 결과를 상세히 제공해 주세요.

[분석 가이드]
1. 생산동선 검증: 원료 -> 계량 -> 혼합 -> 몰드 -> 숙성 -> 포장 -> 완제품 -> 출하의 일방통행(One-Way) 유지 여부 및 교차 동선 여부 진단.
2. 위생 및 위생 격리 구획: 계량/혼합공정(습식)과 포장공간(건식)의 격리 상태 적정성 진단.
3. 소방 및 안전 검증: 소화기 개수 및 배치(최소 3개 이상 권장), 비상구 확보 여부, 국소 배기 흄후드, 세척 및 비상 안구 세척 시설 배치 진단.
4. 공간 효율성: 통로 너비(1.2m 확보 여부) 및 2인 동시 작업 시 회전반경 적정성.
5. 실현 가능한 구조적 조언 및 미래 설비 확장 팁 제공.

모든 답변은 마크다운(Markdown) 포맷으로 가독성 있게 작성해 주시고, 반드시 한국어로 친절하면서도 전문적인 어조로 작성해 주세요.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `사용자의 컨설팅 요청 질문: "${prompt}"\n\n[현재 설계 데이터]\n${JSON.stringify(currentLayout, null, 2)}`,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI consultation" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
