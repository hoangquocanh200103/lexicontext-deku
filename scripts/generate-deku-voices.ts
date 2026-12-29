/**
 * Batch-generates all 67 Midoriya Izuku (Deku) Vietnamese MP4 voice clips
 * using Google AI Studio's Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`)
 * and converts each 24kHz WAV to 24kHz mono AAC MP4 via FFmpeg.
 *
 * Usage:
 *   $env:GEMINI_API_KEY="AIza..."
 *   npm run generate:voices
 *
 * Optional env vars:
 *   DEKU_VOICE_ID   - Reuse a specific prebuilt voice (e.g. "Puck", "Fenrir") or custom voice_<id>
 *   DEKU_TTS_MODEL  - Defaults to "gemini-3.8-flash-tts" (fallback: "gemini-3.8-flash-lite-tts")
 *   FORCE_REGEN=1   - Overwrite existing MP4 files instead of resuming
 */
import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { CAT_VOICE_ENTRIES } from '../src/data/catVoiceManifest';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'audio', 'deku');
const VOICE_CACHE_PATH = path.join(OUT_DIR, '.deku-voice-id.json');
const MANIFEST_OUT_PATH = path.join(OUT_DIR, 'manifest.json');

const TTS_MODEL = process.env.DEKU_TTS_MODEL || 'gemini-3.8-flash-tts';
const FORCE_REGEN = process.env.FORCE_REGEN === '1';

const DEKU_VOICE_PROMPT =
  'Young earnest Japanese-anime-style 16-year-old boy speaking natural, clear Vietnamese. ' +
  'Bright youthful tenor voice like Midoriya Izuku (Deku) — warm, sincere, slightly breathy when excited, ' +
  'energetic and heartfelt with heroic shonen determination, crisp articulation, never deep or gravelly.';

function ensureApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    console.error(
      '\n[ERROR] Thiếu GEMINI_API_KEY hợp lệ để gọi Google AI Studio TTS (gemini-3.8-flash-tts).\n' +
        'Hãy đặt biến môi trường GEMINI_API_KEY hoặc điền vào file .env rồi chạy lại:\n' +
        '  $env:GEMINI_API_KEY="YOUR_GOOGLE_AI_STUDIO_KEY"; npm run generate:voices\n',
    );
    process.exit(1);
  }
  return key;
}

function resolveFfmpegBin(): string {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    console.error('[ERROR] Không tìm thấy ffmpeg trong PATH.');
    process.exit(1);
  }
}

async function resolveDekuVoice(client: GoogleGenAI): Promise<string> {
  if (process.env.DEKU_VOICE_ID?.trim()) {
    return process.env.DEKU_VOICE_ID.trim();
  }

  if (fs.existsSync(VOICE_CACHE_PATH)) {
    try {
      const cached = JSON.parse(fs.readFileSync(VOICE_CACHE_PATH, 'utf8')) as { voiceId?: string };
      if (cached.voiceId) {
        console.log(`[Voice] Tái sử dụng custom Deku voice đã lưu: ${cached.voiceId}`);
        return cached.voiceId;
      }
    } catch {
      // Ignore corrupt cache
    }
  }

  // Try designing a signature Midoriya Izuku Vietnamese voice via Google AI Studio Voice Design
  try {
    console.log('[Voice] Đang thiết kế giọng Midoriya Izuku tùy chỉnh trên Google AI Studio...');
    const voicesApi = (client as unknown as {
      voices?: {
        create?: (req: Record<string, unknown>) => Promise<{ id?: string; name?: string }>;
      };
    }).voices;

    if (voicesApi?.create) {
      const created = await voicesApi.create({
        store: true,
        voice: {
          type: 'prompted',
          display_name: 'LexiContext Deku VI',
          language_code: 'vi-VN',
          prompted: {
            input: DEKU_VOICE_PROMPT,
          },
        },
      });
      const voiceId = created?.id || created?.name;
      if (voiceId) {
        fs.mkdirSync(OUT_DIR, { recursive: true });
        fs.writeFileSync(
          VOICE_CACHE_PATH,
          JSON.stringify({ voiceId, prompt: DEKU_VOICE_PROMPT, createdAt: new Date().toISOString() }, null, 2),
        );
        console.log(`[Voice] Đã tạo thành công custom Deku voice: ${voiceId}`);
        return voiceId;
      }
    }
  } catch (err) {
    console.warn(
      '[Voice] Không thể tạo custom voice (có thể do giới hạn tier/quota), chuyển sang prebuilt voice "Puck" (trẻ trung, năng lượng):',
      err instanceof Error ? err.message : err,
    );
  }

  return 'Puck';
}

function extractAudioBase64(interaction: unknown): string | null {
  const obj = interaction as {
    output_audio?: { data?: string };
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string }>;
    }>;
  };
  if (obj?.output_audio?.data) return obj.output_audio.data;
  if (Array.isArray(obj?.steps)) {
    for (let i = obj.steps.length - 1; i >= 0; i--) {
      const step = obj.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (let j = step.content.length - 1; j >= 0; j--) {
          const item = step.content[j];
          if (item?.type === 'audio' && typeof item.data === 'string' && item.data.length > 0) {
            return item.data;
          }
        }
      }
    }
  }
  return null;
}

async function synthesizeLine(
  client: GoogleGenAI,
  voice: string,
  text: string,
  style: string,
): Promise<Buffer> {
  const interaction = await client.interactions.create({
    model: TTS_MODEL,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice }],
    },
    store: false,
  } as Parameters<typeof client.interactions.create>[0]);

  const b64 = extractAudioBase64(interaction);
  if (!b64) {
    throw new Error('Google AI Studio TTS trả về audio rỗng.');
  }
  return Buffer.from(b64, 'base64');
}

function convertToMp4(ffmpegBin: string, wavBuffer: Buffer, outMp4Path: string): void {
  const tmpWav = path.join(os.tmpdir(), `deku_${Date.now()}_${Math.random().toString(36).slice(2)}.wav`);
  try {
    fs.writeFileSync(tmpWav, wavBuffer);
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-i',
        tmpWav,
        '-c:a',
        'aac',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '64k',
        '-movflags',
        '+faststart',
        outMp4Path,
      ],
      { stdio: 'ignore' },
    );
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const apiKey = ensureApiKey();
  const ffmpegBin = resolveFfmpegBin();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1beta', timeout: 120_000 },
  });

  const voice = await resolveDekuVoice(client);
  console.log(`\n[Start] Tổng hợp ${CAT_VOICE_ENTRIES.length} file MP4 giọng Midoriya Izuku (model=${TTS_MODEL}, voice=${voice})\n`);

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < CAT_VOICE_ENTRIES.length; i++) {
    const entry = CAT_VOICE_ENTRIES[i];
    const outPath = path.join(OUT_DIR, `${entry.id}.mp4`);
    const tag = `[${String(i + 1).padStart(2, '0')}/${CAT_VOICE_ENTRIES.length}] ${entry.id}`;

    if (!FORCE_REGEN && fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) {
      skipped++;
      continue;
    }

    let ok = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const audioBuf = await synthesizeLine(client, voice, entry.text, entry.style);
        convertToMp4(ffmpegBin, audioBuf, outPath);
        const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
        console.log(`${tag} -> OK (${kb} KB)`);
        generated++;
        ok = true;
        break;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`${tag} (lần ${attempt}/3) lỗi: ${msg}`);
        if (attempt < 3) {
          await sleep(1500 * attempt);
        }
      }
    }
    if (!ok) failed++;

    // Gentle pacing to avoid rate-limit bursts
    await sleep(350);
  }

  fs.writeFileSync(
    MANIFEST_OUT_PATH,
    JSON.stringify(
      {
        character: 'Midoriya Izuku (Deku)',
        model: TTS_MODEL,
        voice,
        total: CAT_VOICE_ENTRIES.length,
        generatedAt: new Date().toISOString(),
        files: CAT_VOICE_ENTRIES.map((e) => ({
          id: e.id,
          file: `${e.id}.mp4`,
          audioUrl: e.audioUrl,
          style: e.style,
          text: e.text,
        })),
      },
      null,
      2,
    ),
    'utf8',
  );

  console.log(`\n[Done] Đã tạo mới: ${generated} | Giữ nguyên: ${skipped} | Lỗi: ${failed}`);
  console.log(`Manifest lưu tại: ${MANIFEST_OUT_PATH}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
