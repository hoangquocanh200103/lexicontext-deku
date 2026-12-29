import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const GEMINI_TUTOR_MODEL = 'gemini-helium';
const GEMINI_QUIZ_PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_QUIZ_FALLBACK_MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function callGeminiJson<T>(params: {
  ai: GoogleGenAI;
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
  models?: string[];
}): Promise<T> {
  const models = params.models ?? [GEMINI_QUIZ_PRIMARY_MODEL, GEMINI_QUIZ_FALLBACK_MODEL];
  let lastError: unknown;

  for (const model of models) {
    try {
      const interaction = await params.ai.interactions.create({
        model,
        input: params.input,
        system_instruction: params.systemInstruction,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: params.schema,
        },
        store: false,
      });

      const steps = Array.isArray(interaction.steps) ? interaction.steps : [];
      let rawText = '';
      for (let i = steps.length - 1; i >= 0; i--) {
        const step = steps[i];
        if (step.type === 'model_output' && Array.isArray(step.content)) {
          const textParts = step.content
            .filter((part) => part.type === 'text' && typeof part.text === 'string')
            .map((part) => (part.type === 'text' ? part.text ?? '' : ''));
          const joined = textParts.join('').trim();
          if (joined) {
            rawText = joined;
            break;
          }
        }
      }
      if (!rawText) {
        throw new Error(`Model ${model} returned empty JSON output.`);
      }

      const cleanedJson = rawText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      return JSON.parse(cleanedJson) as T;
    } catch (err) {
      lastError = err;
      console.warn(`[Gemini JSON] model=${model} failed, trying fallback if available:`, err instanceof Error ? err.message : err);
    }
  }

  throw lastError;
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const rawBody = typeof (error as { body?: unknown })?.body === 'string' ? (error as { body: string }).body : '';
  const combined = `${rawMessage} ${rawBody}`;
  const statusMatch = (error as { status?: number })?.status;
  const upper = combined.toUpperCase();

  if (
    statusMatch === 401 ||
    statusMatch === 403 ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID')
  ) {
    return {
      status: 403,
      message:
        'Khóa Gemini API chưa hợp lệ hoặc chưa có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY trong mục Settings > Secrets.',
    };
  }

  if (statusMatch === 429 || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini đang tạm vượt hạn mức lượt gọi. Vui lòng thử lại sau ít giây hoặc kiểm tra gói API trong Settings > Secrets.',
    };
  }

  return {
    status: typeof statusMatch === 'number' && statusMatch >= 400 && statusMatch < 600 ? statusMatch : 500,
    message: `Không thể nhận phản hồi từ Gemini lúc này: ${rawMessage.slice(0, 180)}`,
  };
}

const CONTEXT_DOMAIN_POOL = [
  'Phòng trưng bày nghệ thuật đương đại',
  'Quầy làm thủ tục sân bay quốc tế',
  'Toa tàu lửa xuyên thung lũng',
  'Phòng họp công ty kiến trúc',
  'Siêu thị thực phẩm hữu cơ buổi sáng',
  'Cửa hàng sách cổ và văn phòng phẩm',
  'Hậu trường nhà hát giao hưởng',
  'Triển lãm thiết kế nội thất',
  'Phòng thí nghiệm kiểm định thiết bị',
  'Sảnh khách sạn ven biển',
  'Xưởng rang cà phê thủ công',
  'Thư viện đại học mùa thi',
  'Studio thu âm và biên tập âm thanh',
  'Hội chợ nông sản cuối tuần',
  'Phòng khám y tế hiện đại',
  'Văn phòng điều phối logistics',
  'Bảo tàng lịch sử tự nhiên',
  'Cửa hàng thời trang thiết kế',
  'Nhà kính thực vật trong công viên',
  'Sảnh chờ hội nghị công nghệ',
  'Trạm quan sát thiên văn trên đồi',
  'Bưu cục chuyển phát quốc tế',
  'Phòng biên tập tạp chí in ấn',
  'Tiệm đồng hồ cơ cổ điển',
  'Trung tâm dịch vụ khách hàng ngân hàng',
  'Khu triển lãm nhiếp ảnh đường phố',
  'Văn phòng công chứng và pháp lý',
  'Nhà ga tàu điện ngầm giờ cao điểm',
  'Khu vực trưng bày sản phẩm mẫu ở nhà máy',
  'Phòng điều khiển âm thanh sân khấu',
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

class OpenAIHttpError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'OpenAIHttpError';
    this.status = status;
    this.code = code;
  }
}

async function callOpenAIJson<T>(params: {
  systemPrompt: string;
  userContent:
    | string
    | Array<
        | { type: 'text'; text: string }
        | { type: 'image_url'; image_url: { url: string; detail?: 'auto' | 'low' | 'high' } }
      >;
  schemaName: string;
  schema: Record<string, unknown>;
  temperature?: number;
}): Promise<T> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_OPENAI_API_KEY') {
    throw new OpenAIHttpError(
      401,
      'Chưa cấu hình OPENAI_API_KEY. Vui lòng mở Settings > Secrets trong AI Studio, thêm biến OPENAI_API_KEY bằng API key OpenAI (dạng sk-...) rồi thử lại.',
      'missing_api_key',
    );
  }

  let lastError: unknown;
  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          temperature: params.temperature ?? 0.7,
          messages: [
            { role: 'system', content: params.systemPrompt },
            { role: 'user', content: params.userContent },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: params.schemaName,
              strict: true,
              schema: params.schema,
            },
          },
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        choices?: Array<{ message?: { content?: string | null; refusal?: string | null } }>;
        error?: { message?: string; code?: string; type?: string };
      } | null;

      if (!response.ok) {
        const errCode = payload?.error?.code || payload?.error?.type;
        const errMsg = payload?.error?.message || `HTTP ${response.status}`;
        const httpErr = new OpenAIHttpError(response.status, errMsg, errCode);

        const isRetryable =
          response.status === 500 ||
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504 ||
          (response.status === 429 && errCode !== 'insufficient_quota');

        if (!isRetryable || attempt === maxRetries) {
          throw httpErr;
        }
        await new Promise((r) => setTimeout(r, 700 * Math.pow(2, attempt)));
        continue;
      }

      const content = payload?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        const refusal = payload?.choices?.[0]?.message?.refusal;
        throw new OpenAIHttpError(
          502,
          refusal || 'OpenAI không trả về dữ liệu JSON hợp lệ. Vui lòng thử lại.',
        );
      }

      return JSON.parse(content) as T;
    } catch (err) {
      lastError = err;
      if (err instanceof OpenAIHttpError) {
        throw err;
      }
      if (attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 700 * Math.pow(2, attempt)));
    }
  }

  throw lastError;
}

function formatOpenAIError(error: unknown): { status: number; message: string } {
  if (error instanceof OpenAIHttpError) {
    if (error.code === 'missing_api_key') {
      return { status: 401, message: error.message };
    }
    if (error.status === 401 || error.code === 'invalid_api_key') {
      return {
        status: 401,
        message:
          'OPENAI_API_KEY không hợp lệ hoặc đã bị thu hồi. Vui lòng kiểm tra lại key (dạng sk-...) trong Settings > Secrets.',
      };
    }
    if (error.code === 'insufficient_quota') {
      return {
        status: 429,
        message:
          'Tài khoản OpenAI API đã hết hạn mức (insufficient_quota). Vui lòng kiểm tra số dư credit tại platform.openai.com/settings/organization/billing.',
      };
    }
    if (error.status === 429) {
      return {
        status: 429,
        message: 'OpenAI API đang giới hạn tần suất tạm thời (429). Vui lòng thử lại sau vài giây.',
      };
    }
    return {
      status: error.status >= 400 && error.status < 600 ? error.status : 500,
      message: `Lỗi từ OpenAI API (${error.status}): ${error.message.slice(0, 220)}`,
    };
  }

  const msg = error instanceof Error ? error.message : String(error);
  return {
    status: 500,
    message: `Không thể kết nối tới OpenAI API lúc này: ${msg.slice(0, 200)}`,
  };
}

interface IncomingWord {
  id: string;
  term: string;
  ipa: string;
  meaning: string;
  kind: 'word' | 'phrase';
  exampleNote?: string;
  posCode?: string;
  posLabel?: string;
}

type ServerDifficultyLevel = 'easy' | 'medium' | 'hard';
type ServerQuestionFormat = 'context_cloze' | 'scenario_match' | 'paraphrase_nuance' | 'typing_context';

interface GeneratedQuestion {
  id: string;
  wordId: string;
  targetTerm: string;
  targetIpa: string;
  targetMeaning: string;
  questionType: ServerQuestionFormat;
  difficulty: ServerDifficultyLevel;
  contextDomain: string;
  promptTitle: string;
  contextSentence: string;
  contextSecondary: string;
  options: string[];
  correctAnswer: string;
  acceptedAnswers: string[];
  fullEnglishSentence: string;
  vietnameseTranslation: string;
  explanation: string;
}

function stripParentheticalTerm(term: string): string {
  return term.replace(/\s*\(=.*?\)/g, '').trim();
}

function isBeVerbPhraseTerm(term: string): boolean {
  return /^be\s+[a-z]+ing\b/i.test(term.trim());
}

function stripLeadingBeTerm(term: string): string {
  return term.replace(/^be\s+/i, '').trim();
}

function classifyServerPosBucket(word: IncomingWord): string {
  const clean = stripParentheticalTerm(word.term);
  if (isBeVerbPhraseTerm(clean)) return 'be_phrase';
  if (/^(on|in|at|under|out of|for|by|with|without|within)\s+/i.test(clean)) return 'prep_phrase';
  if (word.kind === 'phrase') return 'phrase';
  const code = word.posCode || '';
  if (code === 'prep_phrase' || code === 'prep') return 'prep_phrase';
  if (code === 'v') return 'verb';
  if (code === 'adj' || code === 'adj_prep') return 'adj';
  if (code === 'adv' || code === 'adv_adj') return 'adv';
  return 'noun';
}

function formatServerOption(
  candidate: IncomingWord,
  qType: ServerQuestionFormat,
  targetIsStrippedBe: boolean,
): string {
  const clean = stripParentheticalTerm(candidate.term);
  if (qType === 'context_cloze' && targetIsStrippedBe && isBeVerbPhraseTerm(clean)) {
    return stripLeadingBeTerm(clean);
  }
  return clean;
}

function pickServerDistractors(
  targetWord: IncomingWord,
  expectedCorrectAnswer: string,
  allWords: IncomingWord[],
  qType: ServerQuestionFormat,
): string[] {
  if (qType === 'typing_context') return [];

  const targetBucket = classifyServerPosBucket(targetWord);
  const targetIsStrippedBe =
    isBeVerbPhraseTerm(stripParentheticalTerm(targetWord.term)) && !/^be\s+/i.test(expectedCorrectAnswer);

  const sameBucket = shuffleArray(
    allWords.filter(
      (w) => w.id !== targetWord.id && w.kind === targetWord.kind && classifyServerPosBucket(w) === targetBucket,
    ),
  );
  const sameKind = shuffleArray(
    allWords.filter(
      (w) => w.id !== targetWord.id && w.kind === targetWord.kind && classifyServerPosBucket(w) !== targetBucket,
    ),
  );
  const otherKind = shuffleArray(
    allWords.filter((w) => w.id !== targetWord.id && w.kind !== targetWord.kind),
  );

  const chosen: string[] = [];
  const seenLower = new Set<string>([expectedCorrectAnswer.toLowerCase()]);

  for (const cand of [...sameBucket, ...sameKind, ...otherKind]) {
    const formatted = formatServerOption(cand, qType, targetIsStrippedBe);
    if (formatted && !seenLower.has(formatted.toLowerCase())) {
      seenLower.add(formatted.toLowerCase());
      chosen.push(formatted);
    }
    if (chosen.length === 3) break;
  }

  const emergency =
    targetWord.kind === 'phrase'
      ? ['holding a clipboard', 'adjusting a microphone', 'arranging some folders', 'pointing at a map']
      : ['brochure', 'corridor', 'counter', 'schedule'];

  for (const fb of emergency) {
    if (chosen.length === 3) break;
    const text = qType !== 'context_cloze' && targetWord.kind === 'phrase' ? `be ${fb}` : fb;
    if (!seenLower.has(text.toLowerCase())) {
      seenLower.add(text.toLowerCase());
      chosen.push(text);
    }
  }

  return chosen;
}

function escapeRegExpStr(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function leaksAnswerInText(text: string, answer: string): boolean {
  const cleanAnswer = answer.trim();
  if (cleanAnswer.length < 3) return false;
  const regex = new RegExp(`\\b${escapeRegExpStr(cleanAnswer)}\\b`, 'i');
  return regex.test(text);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    const key = process.env.OPENAI_API_KEY?.trim();
    const geminiReady = Boolean(getGeminiClient());
    res.json({
      ok: true,
      provider: geminiReady ? 'gemini' : 'openai',
      model: geminiReady ? GEMINI_QUIZ_PRIMARY_MODEL : OPENAI_MODEL,
      hasApiKey: Boolean(key && key !== 'MY_OPENAI_API_KEY'),
      hasGeminiKey: geminiReady,
    });
  });

  // 1. Extract vocabulary from uploaded image OR pasted raw text via OpenAI (ChatGPT)
  app.post('/api/extract-vocab', async (req, res) => {
    try {
      const { imageBase64, mimeType, rawText, hintTitle } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        rawText?: string;
        hintTitle?: string;
      };

      const hasImage = typeof imageBase64 === 'string' && imageBase64.trim().length > 20;
      const hasText = typeof rawText === 'string' && rawText.trim().length > 3;

      if (!hasImage && !hasText) {
        res.status(400).json({
          error: 'Vui lòng tải lên ảnh danh sách từ vựng hoặc dán nội dung từ vựng cần trích xuất.',
        });
        return;
      }

      const allowedMimes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
      const cleanMime = mimeType && allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg';
      const strippedBase64 = hasImage
        ? imageBase64!.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim()
        : '';

      const systemPrompt = `Bạn là chuyên gia biên soạn tài liệu học tiếng Anh (TOEIC/IELTS/Giao tiếp).
Hãy trích xuất TOÀN BỘ các từ vựng và cụm từ tiếng Anh có trong dữ liệu người dùng cung cấp và trả về đúng JSON schema.`;

      const instructionText = `Yêu cầu bắt buộc:
1. Trích xuất ĐẦY ĐỦ 100%, không bỏ sót bất kỳ dòng nào trong bảng hoặc danh sách.
2. Giữ nguyên từ/cụm tiếng Anh (ví dụ: "article of food (= groceries)", "be looking at merchandise on display").
3. Nếu nguồn có sẵn phiên âm IPA (ví dụ /saɪn/) thì giữ nguyên; nếu thiếu IPA cho từ đơn thì bổ sung IPA chuẩn ngắn gọn (với cụm động từ dài có thể để trống "").
4. Giữ nghĩa tiếng Việt tự nhiên, súc tích và chính xác như nguồn.
5. Phân loại "kind":
   - "word": từ đơn, danh từ, cụm danh từ ngắn, cụm giới từ (như "on display", "article of food (= groceries)").
   - "phrase": cụm động từ, cấu trúc miêu tả hành động (như "be looking out the window", "be examining some papers").
6. Thêm "exampleNote": 1 ghi chú mẹo dùng ngắn bằng tiếng Việt (tối đa 120 ký tự, ví dụ giới từ đi kèm hoặc khác biệt sắc thái).
7. Đề xuất "suggestedTitle" (chủ đề ngắn gọn bằng tiếng Việt, tối đa 60 ký tự${hintTitle ? `, ưu tiên tham khảo gợi ý: "${hintTitle}"` : ''}) và "suggestedDescription" (1 câu mô tả ngắn).`;

      const userContent = hasImage
        ? [
            { type: 'text' as const, text: instructionText },
            {
              type: 'image_url' as const,
              image_url: {
                url: `data:${cleanMime};base64,${strippedBase64}`,
                detail: 'high' as const,
              },
            },
          ]
        : `${instructionText}\n\nNội dung văn bản cần trích xuất:\n"""\n${rawText!.slice(0, 12000)}\n"""`;

      const parsed = await callOpenAIJson<{
        suggestedTitle: string;
        suggestedDescription: string;
        items: Array<{
          term: string;
          ipa: string;
          meaning: string;
          kind: 'word' | 'phrase';
          exampleNote: string;
        }>;
      }>({
        systemPrompt,
        userContent,
        schemaName: 'extracted_vocabulary',
        temperature: 0.1,
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            suggestedTitle: { type: 'string' },
            suggestedDescription: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  term: { type: 'string' },
                  ipa: { type: 'string' },
                  meaning: { type: 'string' },
                  kind: { type: 'string', enum: ['word', 'phrase'] },
                  exampleNote: { type: 'string' },
                },
                required: ['term', 'ipa', 'meaning', 'kind', 'exampleNote'],
              },
            },
          },
          required: ['suggestedTitle', 'suggestedDescription', 'items'],
        },
      });

      const sanitizedItems = (parsed.items ?? [])
        .map((item) => ({
          term: String(item.term ?? '').trim().slice(0, 160),
          ipa: String(item.ipa ?? '').trim().slice(0, 100),
          meaning: String(item.meaning ?? '').trim().slice(0, 240),
          kind: (item.kind === 'phrase' ? 'phrase' : 'word') as 'word' | 'phrase',
          exampleNote: String(item.exampleNote ?? '').trim().slice(0, 300),
        }))
        .filter((item) => item.term.length > 0 && item.meaning.length > 0);

      if (sanitizedItems.length === 0) {
        res.status(422).json({
          error: 'Không tìm thấy từ vựng tiếng Anh nào trong ảnh/văn bản. Hãy thử cắt gọn vùng chứa danh sách từ.',
        });
        return;
      }

      res.json({
        suggestedTitle: String(parsed.suggestedTitle || hintTitle || 'Bộ từ vựng mới').trim().slice(0, 120),
        suggestedDescription: String(
          parsed.suggestedDescription || `Trích xuất ${sanitizedItems.length} từ/cụm từ để luyện tập đa ngữ cảnh.`,
        )
          .trim()
          .slice(0, 400),
        items: sanitizedItems,
      });
    } catch (error) {
      console.error('Error in /api/extract-vocab:', error);
      const { status, message } = formatOpenAIError(error);
      res.status(status).json({ error: message });
    }
  });

  // 2. Generate brand-new, unambiguous contextual exercises tailored to CEFR level via Gemini Interactions API
  app.post('/api/generate-quiz', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Hệ thống sẽ dùng bộ ngữ cảnh dự phòng trên máy.',
      });
      return;
    }

    try {
      const {
        deckTitle,
        allWords,
        targetWords,
        mode = 'mixed',
        difficulty = 'easy',
        avoidContexts = [],
        sessionNonce = String(Date.now()),
      } = req.body as {
        deckTitle?: string;
        allWords?: IncomingWord[];
        targetWords?: IncomingWord[];
        mode?: 'mixed' | ServerQuestionFormat;
        difficulty?: ServerDifficultyLevel;
        avoidContexts?: string[];
        sessionNonce?: string;
      };

      const safeDifficulty: ServerDifficultyLevel =
        difficulty === 'medium' || difficulty === 'hard' ? difficulty : 'easy';

      if (!Array.isArray(targetWords) || targetWords.length === 0) {
        res.status(400).json({ error: 'Cần ít nhất 1 từ vựng để tạo bài tập.' });
        return;
      }

      const safeTargets = targetWords.slice(0, 10);
      const safeAll = Array.isArray(allWords) && allWords.length > 0 ? allWords.slice(0, 60) : safeTargets;

      const allowedTypes: ServerQuestionFormat[] =
        mode === 'mixed'
          ? shuffleArray<ServerQuestionFormat>([
              'context_cloze',
              'scenario_match',
              'paraphrase_nuance',
              'typing_context',
            ])
          : [mode];

      interface QuestionAssignment {
        word: IncomingWord;
        qType: ServerQuestionFormat;
        expectedCorrectAnswer: string;
        distractors: string[];
      }

      const assignments: QuestionAssignment[] = safeTargets.map((w, idx) => {
        const qType = mode === 'mixed' ? allowedTypes[idx % allowedTypes.length] : mode;
        const cleanTerm = stripParentheticalTerm(w.term);
        const expectedCorrectAnswer =
          (qType === 'context_cloze' || qType === 'typing_context') && isBeVerbPhraseTerm(cleanTerm)
            ? stripLeadingBeTerm(cleanTerm)
            : cleanTerm;
        const distractors = pickServerDistractors(w, expectedCorrectAnswer, safeAll, qType);
        return {
          word: w,
          qType,
          expectedCorrectAnswer,
          distractors,
        };
      });

      const difficultyDirective =
        safeDifficulty === 'easy'
          ? 'Cấp độ DỄ (CEFR A1–A2): Dùng bối cảnh đời sống hằng ngày quen thuộc (nhà, trường học, văn phòng nhỏ, cửa hàng, siêu thị, quán ăn, công viên), câu tiếng Anh ngắn gọn rõ ràng (10–16 từ), từ vựng xung quanh đơn giản A1–A2 NHƯNG LUÔN CÓ ĐỦ DẤU HIỆU NGỮ CẢNH CỤ THỂ để chỉ 1 đáp án đúng duy nhất.'
          : safeDifficulty === 'hard'
          ? 'Cấp độ KHÓ (CEFR C1–C2): Dùng bối cảnh học thuật, chuyên môn, nghiên cứu khoa học, kinh tế vĩ mô, y sinh, pháp chế hoặc quản trị cấp cao, câu phức chuẩn học thuật (18–28 từ) với từ vựng nâng cao C1–C2 và dấu hiệu ngữ cảnh chặt chẽ loại trừ hoàn toàn 3 phương án nhiễu.'
          : 'Cấp độ TRUNG BÌNH (CEFR B1–B2): Dùng bối cảnh đời sống có chiều sâu, công sở, dự án, tình cảm, du lịch công tác và giao tiếp chuyên nghiệp (14–22 từ), giàu chi tiết thực tế giúp phân biệt rõ sắc thái nghĩa.';

      const assignmentLines = assignments.map((item, idx) => {
        const w = item.word;
        const posInfo = w.posLabel ? ` | từ loại="${w.posLabel}"` : '';
        const noteInfo = w.exampleNote ? ` | ghi chú cách dùng="${w.exampleNote}"` : '';
        const distractorInfo =
          item.distractors.length > 0
            ? ` | 3 ĐÁP ÁN NHIỄU CẦN LOẠI TRỪ=[${item.distractors.map((d) => `"${d}"`).join(', ')}]`
            : ' | dạng tự gõ (không có options)';
        return `${idx + 1}. wordId="${w.id}" | term="${w.term}" | nghĩa="${w.meaning}"${posInfo}${noteInfo} | BẮT BUỘC dạng="${item.qType}" | BẮT BUỘC correctAnswer="${item.expectedCorrectAnswer}"${distractorInfo}`;
      });

      const avoidText =
        avoidContexts.length > 0
          ? `\nKhông lặp lại các bối cảnh/khung câu đã dùng gần đây:\n${avoidContexts
              .slice(-12)
              .map((s) => `- ${s}`)
              .join('\n')}`
          : '';

      const systemInstruction = `Bạn là chuyên gia biên soạn đề luyện từ vựng tiếng Anh chuẩn xác tuyệt đối (TOEIC/IELTS/CEFR).

NGUYÊN TẮC SỐ 1 — CHỐNG MƠ HỒ & HỢP LÝ 100% (BẮT BUỘC):
- Với mỗi câu hỏi, bạn được cung cấp sẵn "correctAnswer" và danh sách "3 ĐÁP ÁN NHIỄU CẦN LOẠI TRỪ".
- Câu tiếng Anh / tình huống tiếng Việt / đoạn hội thoại PHẢI chứa **dấu hiệu ngữ cảnh cụ thể (unmistakable semantic context clues)** sao cho:
  1. CHỈ CÓ DUY NHẤT "correctAnswer" là hợp lý, tự nhiên và đúng ngữ pháp 100%.
  2. CẢ 3 đáp án nhiễu khi thay vào chỗ trống hoặc đối chiếu với tình huống đều **VÔ LÝ, SAI NGHĨA HOẶC KHÔNG KHỚP THỰC TẾ**.
  3. Nếu trong 3 đáp án nhiễu có từ gần nghĩa (ví dụ "postpone" vs "reschedule", "sign" vs "board", "notebook" vs "document"), BẮT BUỘC cài dấu hiệu phân biệt rõ sắc thái đặc trưng của "correctAnswer" để không gây tranh cãi.
- TUYỆT ĐỐI CẤM tạo câu chung chung vô thưởng vô phạt!
  • SAI: "This morning, Lan is _____ at home." cho "facing some equipment" (vì "looking out the window" cũng đúng ở nhà!).
  • ĐÚNG: "In the workshop, Lan put on her safety goggles and is _____ to check the pressure gauges." (chỉ "facing some equipment" hợp lý!).
  • SAI: "Yesterday, Ben saw the _____ at the bus stop." cho "filing" (vô lý vì "filing" là công việc sắp xếp hồ sơ văn phòng, không đếm được, không thể "thấy ở bến xe buýt"!).
  • ĐÚNG: "Every Friday afternoon, Ben stays at his desk to finish the _____ by sorting client invoices into folders." (hoàn toàn đúng ngữ pháp và bản chất từ!).
- Chọn "contextDomain" (bối cảnh thực tế bằng tiếng Việt, 3–7 từ) PHẢI KHỚP TỰ NHIÊN với bản chất của từ vựng (từ văn phòng đặt ở văn phòng/cuộc họp; từ nấu ăn đặt ở bếp/nhà hàng; từ ngoài trời đặt ở công viên/bãi biển...).

NGUYÊN TẮC SỐ 2 — ĐÚNG NGỮ PHÁP & TỪ LOẠI TUYỆT ĐỐI:
- Tuân thủ chính xác từ loại (danh từ đếm được vs danh từ không đếm được vs động từ vs tính từ vs trạng từ vs cụm động từ).
- Nếu "term" bắt đầu bằng "be + V-ing" (ví dụ "be facing some equipment", "be looking in a drawer"):
  • Ở dạng "context_cloze" và "typing_context", BẮT BUỘC đặt sẵn "Chủ ngữ + is/are/was/were" ngay trước "_____" để điền đúng "correctAnswer" dạng V-ing (ví dụ: "... Lan is _____ ..."). TUYỆT ĐỐI KHÔNG viết "to be looking..." hay lặp lại "be" thừa.
- Với danh từ không đếm được (như "filing", "merchandise", "scenery", "luggage", "equipment", "paperwork"): KHÔNG dùng mạo từ "a/an", dùng động từ/cụm từ đi kèm chuẩn tiếng Anh bản xứ.

YÊU CẦU CẤP ĐỘ NGỮ CẢNH:
${difficultyDirective}

QUY TẮC 4 DẠNG CÂU HỎI:
1. "context_cloze":
   - "promptTitle": "Chọn từ/cụm từ khớp với ngữ cảnh"
   - "contextSentence": 1–2 câu tiếng Anh tự nhiên có ĐÚNG 1 chỗ trống "_____", giàu dấu hiệu ngữ cảnh loại trừ sạch 3 đáp án nhiễu, KHÔNG lộ "correctAnswer" trong câu.
   - "contextSecondary": "" (để trống).
2. "scenario_match":
   - "promptTitle": "Tình huống này diễn tả bằng cách nào?"
   - "contextSentence": 1–2 câu tiếng Việt mô tả một tình huống thực tế cụ thể, sống động (KHÔNG chép y nguyên định nghĩa từ điển, KHÔNG lộ từ tiếng Anh đáp án) mà chỉ duy nhất "correctAnswer" diễn tả chuẩn xác nhất.
   - "contextSecondary": "" (để trống).
3. "paraphrase_nuance":
   - "promptTitle": "Hiểu sắc thái qua hội thoại thực tế"
   - "contextSentence": Đoạn hội thoại ngắn 2 lượt ("A: ...\\nB: ...") HOÀN TOÀN BẰNG TIẾNG ANH diễn giải ngữ cảnh/hành động/vật thể tự nhiên — TUYỆT ĐỐI KHÔNG dùng nguyên văn "correctAnswer" trong lời thoại và KHÔNG chèn tiếng Việt vào lời thoại!
   - "contextSecondary": 1 câu hỏi ngắn bằng tiếng Việt hỏi từ/cụm tiếng Anh nào mô tả đúng nhất nội dung trong đoạn hội thoại.
4. "typing_context":
   - "promptTitle": "Điền từ/cụm tiếng Anh vào chỗ trống"
   - "contextSentence": Câu tiếng Anh có ĐÚNG 1 chỗ trống "_____" đủ dấu hiệu ngữ cảnh để điền "correctAnswer".
   - "contextSecondary": Gợi ý tình huống ngắn bằng tiếng Việt (tự nhiên, KHÔNG lộ từ tiếng Anh đáp án).

QUY TẮC CHUNG:
- "fullEnglishSentence": ĐÚNG 1 câu tiếng Anh hoàn chỉnh, tự nhiên, đúng ngữ pháp 100%, BẮT BUỘC chứa chính xác "correctAnswer" (dùng để phát âm giúp người học nghe cách dùng từ trong câu thật, áp dụng cho cả 4 dạng câu hỏi).
- "vietnameseTranslation": Bản dịch tiếng Việt tự nhiên, chuẩn xác của "fullEnglishSentence".
- "explanation": 1–2 câu tiếng Việt giải thích rõ dấu hiệu ngữ cảnh nào giúp chọn đúng "correctAnswer" và vì sao các lựa chọn nhiễu không phù hợp.
- Mỗi câu dùng tên nhân vật và bối cảnh khác nhau (không lặp tên trong cùng 1 phiên). Mã phiên: ${sessionNonce}.`;

      const userInput = `Bộ từ vựng: "${deckTitle || 'Từ vựng tiếng Anh'}"
Cấp độ mục tiêu: ${safeDifficulty.toUpperCase()}

Hãy tạo ĐÚNG ${assignments.length} câu hỏi theo phân công chi tiết sau (giữ đúng thứ tự wordId và đúng dạng câu hỏi):
${assignmentLines.join('\n')}${avoidText}`;

      const parsed = await callGeminiJson<{
        questions: Array<{
          wordId: string;
          questionType: ServerQuestionFormat;
          contextDomain: string;
          promptTitle: string;
          contextSentence: string;
          contextSecondary: string;
          correctAnswer: string;
          fullEnglishSentence: string;
          vietnameseTranslation: string;
          explanation: string;
        }>;
      }>({
        ai,
        systemInstruction,
        input: userInput,
        schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  wordId: { type: 'string' },
                  questionType: {
                    type: 'string',
                    enum: ['context_cloze', 'scenario_match', 'paraphrase_nuance', 'typing_context'],
                  },
                  contextDomain: { type: 'string' },
                  promptTitle: { type: 'string' },
                  contextSentence: { type: 'string' },
                  contextSecondary: { type: 'string' },
                  correctAnswer: { type: 'string' },
                  fullEnglishSentence: { type: 'string' },
                  vietnameseTranslation: { type: 'string' },
                  explanation: { type: 'string' },
                },
                required: [
                  'wordId',
                  'questionType',
                  'contextDomain',
                  'promptTitle',
                  'contextSentence',
                  'contextSecondary',
                  'correctAnswer',
                  'fullEnglishSentence',
                  'vietnameseTranslation',
                  'explanation',
                ],
              },
            },
          },
          required: ['questions'],
        },
      });

      const assignmentByWordId = new Map(assignments.map((a) => [a.word.id, a]));
      const usedWordIds = new Set<string>();
      const normalizedQuestions: GeneratedQuestion[] = [];

      const rawList = Array.isArray(parsed.questions) ? parsed.questions : [];
      for (let idx = 0; idx < rawList.length; idx++) {
        const q = rawList[idx];
        const assignment =
          (q.wordId && assignmentByWordId.get(q.wordId)) || assignments[idx];
        if (!assignment || usedWordIds.has(assignment.word.id)) continue;

        const { word: matchedWord, qType, expectedCorrectAnswer, distractors } = assignment;

        let contextSentence = String(q.contextSentence || '').trim();
        const contextSecondary = String(q.contextSecondary || '').trim();
        const fullEnglishSentence = String(q.fullEnglishSentence || '').trim();
        const vietnameseTranslation = String(q.vietnameseTranslation || '').trim();
        const explanation = String(q.explanation || '').trim();

        if (!contextSentence || !fullEnglishSentence) continue;

        // Strict anti-leak & blank integrity checks
        if (qType === 'context_cloze' || qType === 'typing_context') {
          contextSentence = contextSentence.replace(/_{3,}/g, '_____');
          if (!contextSentence.includes('_____')) continue;
          if (leaksAnswerInText(contextSentence.replace(/_____/g, ''), expectedCorrectAnswer)) {
            continue;
          }
        } else if (qType === 'paraphrase_nuance') {
          if (leaksAnswerInText(contextSentence, expectedCorrectAnswer)) {
            continue;
          }
        }

        usedWordIds.add(matchedWord.id);

        const finalOptions =
          qType === 'typing_context'
            ? []
            : shuffleArray([expectedCorrectAnswer, ...distractors]);

        const cleanFullTerm = stripParentheticalTerm(matchedWord.term);
        const acceptedSet = new Set<string>([
          expectedCorrectAnswer,
          matchedWord.term.trim(),
          cleanFullTerm,
          stripLeadingBeTerm(cleanFullTerm),
        ]);
        const aliasMatch = matchedWord.term.match(/\(\s*=\s*([^)]+)\)/);
        if (aliasMatch?.[1]) {
          acceptedSet.add(aliasMatch[1].trim());
        }

        const defaultTitles: Record<ServerQuestionFormat, string> = {
          context_cloze: 'Chọn từ/cụm từ khớp với ngữ cảnh',
          scenario_match: 'Tình huống này diễn tả bằng cách nào?',
          paraphrase_nuance: 'Hiểu sắc thái qua hội thoại thực tế',
          typing_context: 'Điền từ/cụm tiếng Anh vào chỗ trống',
        };

        normalizedQuestions.push({
          id: `q_${sessionNonce}_${idx}_${matchedWord.id}`,
          wordId: matchedWord.id,
          targetTerm: matchedWord.term,
          targetIpa: matchedWord.ipa,
          targetMeaning: matchedWord.meaning,
          questionType: qType,
          difficulty: safeDifficulty,
          contextDomain: String(q.contextDomain || 'Tình huống thực tế').trim(),
          promptTitle: String(q.promptTitle || defaultTitles[qType]).trim(),
          contextSentence,
          contextSecondary: qType === 'context_cloze' || qType === 'scenario_match' ? '' : contextSecondary,
          options: finalOptions,
          correctAnswer: expectedCorrectAnswer,
          acceptedAnswers: Array.from(acceptedSet).filter(Boolean),
          fullEnglishSentence,
          vietnameseTranslation: vietnameseTranslation || matchedWord.meaning,
          explanation:
            explanation ||
            matchedWord.exampleNote ||
            `"${cleanFullTerm}" mang nghĩa "${matchedWord.meaning}", phù hợp nhất với các dấu hiệu ngữ cảnh trong câu.`,
        });
      }

      if (normalizedQuestions.length === 0) {
        res.status(502).json({ error: 'Không tạo được câu hỏi hợp lệ. Vui lòng thử tạo lại.' });
        return;
      }

      res.json({
        sessionNonce,
        questions: shuffleArray(normalizedQuestions),
      });
    } catch (error) {
      console.error('Error in /api/generate-quiz:', error);
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 3. Context-aware Gemini AI Vocabulary & Context Tutor (SSE streaming via Interactions API)
  app.post('/api/ai-tutor', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra cấu hình trong mục Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      message?: string;
      history?: Array<{ role?: string; text?: string }>;
      deckTitle?: string;
      deckWords?: Array<{ term?: string; meaning?: string; ipa?: string }>;
      activeQuestion?: {
        contextDomain?: string;
        promptTitle?: string;
        contextSentence?: string;
        contextSecondary?: string;
        options?: string[];
        answered?: boolean;
        targetTerm?: string;
        targetMeaning?: string;
        correctAnswer?: string;
        fullEnglishSentence?: string;
        explanation?: string;
      } | null;
    };

    const userMessage = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    if (!userMessage) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi của bạn.' });
      return;
    }

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter(
            (m): m is { role: string; text: string } =>
              (m?.role === 'user' || m?.role === 'assistant') &&
              typeof m?.text === 'string' &&
              m.text.trim().length > 0,
          )
          .map((m) => ({
            role: m.role === 'user' ? 'Người học' : 'Trợ lý Gemini',
            text: m.text.trim().slice(0, 800),
          }))
      : [];

    const safeDeckTitle = typeof body.deckTitle === 'string' ? body.deckTitle.trim().slice(0, 120) : '';
    const safeDeckWords = Array.isArray(body.deckWords)
      ? body.deckWords
          .slice(0, 25)
          .map((w) => `- ${String(w?.term ?? '').trim()} (${String(w?.meaning ?? '').trim()})`)
          .filter((line) => line.length > 5)
      : [];

    const aq = body.activeQuestion;
    const contextSections: string[] = [];

    if (safeDeckTitle) {
      contextSections.push(`Bộ từ đang học: "${safeDeckTitle}"`);
    }
    if (safeDeckWords.length > 0) {
      contextSections.push(`Danh sách từ trong bộ:\n${safeDeckWords.join('\n')}`);
    }
    if (aq && typeof aq.contextSentence === 'string' && aq.contextSentence.trim()) {
      const qLines = [
        `Câu hỏi người học ĐANG MỞ trên màn hình:`,
        `- Bối cảnh: ${String(aq.contextDomain ?? '').slice(0, 140)}`,
        `- Đề bài: ${String(aq.contextSentence).slice(0, 500)}`,
      ];
      if (aq.contextSecondary) {
        qLines.push(`- Gợi ý phụ: ${String(aq.contextSecondary).slice(0, 300)}`);
      }
      if (Array.isArray(aq.options) && aq.options.length > 0) {
        qLines.push(`- Các phương án: ${aq.options.slice(0, 4).join(' | ')}`);
      }
      if (aq.answered) {
        qLines.push(`- Trạng thái: ĐÃ TRẢ LỜI XONG.`);
        if (aq.correctAnswer) qLines.push(`- Đáp án đúng: ${String(aq.correctAnswer).slice(0, 160)}`);
        if (aq.fullEnglishSentence) {
          qLines.push(`- Câu hoàn chỉnh: ${String(aq.fullEnglishSentence).slice(0, 400)}`);
        }
        if (aq.explanation) qLines.push(`- Giải thích sẵn có: ${String(aq.explanation).slice(0, 350)}`);
      } else {
        qLines.push(
          `- Trạng thái: CHƯA CHỌN ĐÁP ÁN. Hãy giải thích ngữ cảnh, từ khóa gợi ý, sắc thái nghĩa và ngữ pháp thật dễ hiểu; KHÔNG tiết lộ thẳng đáp án đúng trừ khi người học hỏi trực tiếp "đáp án là gì".`,
        );
      }
      contextSections.push(qLines.join('\n'));
    }

    const transcriptBlock =
      safeHistory.length > 0
        ? `Lịch sử trò chuyện gần đây:\n${safeHistory
            .map((h) => `${h.role}: ${h.text}`)
            .join('\n')}\n\n`
        : '';

    const fullPrompt = `${
      contextSections.length > 0 ? `[NGỮ CẢNH HỌC TẬP HIỆN TẠI]\n${contextSections.join('\n\n')}\n\n` : ''
    }${transcriptBlock}[CÂU HỎI MỚI CỦA NGƯỜI HỌC]\n${userMessage}`;

    const systemInstruction = `Bạn là Midoriya Izuku (Deku) — Trợ lý Sổ tay Phân tích Ngữ cảnh tích hợp trong ứng dụng học từ vựng tiếng Anh LexiContext × Deku.
Phong cách trả lời:
- Trả lời bằng tiếng Việt tự nhiên, chân thành, nhiệt huyết nhưng rõ ràng và súc tích (thường 3–6 dòng ngắn dễ đọc trên cột bên phải hoặc điện thoại, tránh viết quá dài dòng).
- Mang tinh thần chăm chỉ ghi chép phân tích của Deku: tập trung mổ xẻ bản chất ngữ cảnh, sắc thái nghĩa, cấu trúc/giới từ đi kèm, và phân biệt nhanh các từ dễ nhầm (có thể điểm nhẹ 1 câu cổ vũ tinh thần "Plus Ultra!" khi hợp ngữ cảnh, nhưng luôn ưu tiên kiến thức rõ ràng).
- Có thể dùng **in đậm** cho từ tiếng Anh hoặc ý chính và gạch đầu dòng ngắn gọn để dễ nhìn. Không dùng tiêu đề markdown lớn (#, ##).
- Nếu người học đang làm câu hỏi CHƯA trả lời, hãy gợi mở manh mối tư duy theo ngữ cảnh mà không làm lộ thẳng đáp án (trừ khi người học chủ động đòi xem đáp án).`;

    try {
      const stream = await ai.interactions.create({
        model: GEMINI_TUTOR_MODEL,
        input: fullPrompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        stream: true,
        store: false,
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      let emittedAny = false;
      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          emittedAny = true;
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
        }
      }

      if (!emittedAny) {
        res.write(
          `data: ${JSON.stringify({
            error: 'Gemini không trả về nội dung cho câu hỏi này. Bạn hãy thử diễn đạt lại nhé.',
          })}\n\n`,
        );
      } else {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      }
      res.end();
    } catch (error) {
      console.error('Error in /api/ai-tutor:', error);
      const { status, message } = formatGeminiError(error);
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`LexiContext server running at http://0.0.0.0:${PORT} (provider: OpenAI ${OPENAI_MODEL})`);
  });
}

startServer();
