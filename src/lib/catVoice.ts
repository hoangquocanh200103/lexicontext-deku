import { getCatVoiceUrlById, getCatVoiceUrlByText } from '../data/catVoiceManifest';

export type CatVoiceState = 'idle' | 'loading' | 'speaking';

interface CatVoiceStatusEvent {
  ownerId: string | null;
  state: CatVoiceState;
}

type VoiceListener = (event: CatVoiceStatusEvent) => void;

export interface SpeakCatResult {
  ok: boolean;
  error?: string;
}

const audioBufferCache = new Map<string, AudioBuffer>();
const listeners = new Set<VoiceListener>();

let sharedAudioCtx: AudioContext | null = null;
let audioCtxPrimed = false;

let activeOwnerId: string | null = null;
let activeState: CatVoiceState = 'idle';
let activeAbort: AbortController | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let requestSeq = 0;

function getOrUnlockAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
      audioCtxPrimed = false;
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    // Play a 1-sample silent buffer synchronously inside the tap gesture so iOS Safari
    // permanently unlocks Web Audio even when playback starts asynchronously after fetch()
    if (!audioCtxPrimed) {
      const silent = sharedAudioCtx.createBuffer(1, 1, 22050);
      const src = sharedAudioCtx.createBufferSource();
      src.buffer = silent;
      src.connect(sharedAudioCtx.destination);
      src.start(0);
      audioCtxPrimed = true;
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function emitStatus(ownerId: string | null, state: CatVoiceState): void {
  activeOwnerId = ownerId;
  activeState = state;
  for (const listener of listeners) {
    listener({ ownerId, state });
  }
}

export function subscribeCatVoice(listener: VoiceListener): () => void {
  listeners.add(listener);
  listener({ ownerId: activeOwnerId, state: activeState });
  return () => {
    listeners.delete(listener);
  };
}

export function stopCatVoice(onlyOwnerId?: string): void {
  if (onlyOwnerId && activeOwnerId !== onlyOwnerId) {
    return;
  }

  requestSeq += 1;

  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }

  if (activeSource) {
    activeSource.onended = null;
    try {
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // Ignore already-stopped source errors
    }
    activeSource = null;
  }

  if (activeAudioEl) {
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl.onplay = null;
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore media pause errors
    }
    activeAudioEl = null;
  }

  if (activeOwnerId !== null || activeState !== 'idle') {
    emitStatus(null, 'idle');
  }
}

function playDecodedBuffer(
  ctx: AudioContext,
  buffer: AudioBuffer,
  ownerId: string,
  mySeq: number,
): Promise<SpeakCatResult> {
  if (mySeq !== requestSeq) {
    return Promise.resolve({ ok: false });
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: SpeakCatResult) => {
      if (settled) return;
      settled = true;
      if (mySeq === requestSeq) {
        activeSource = null;
        emitStatus(null, 'idle');
      }
      resolve(result);
    };

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      activeSource = source;

      source.onended = () => {
        try {
          source.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        finish({ ok: true });
      };

      const startPlayback = () => {
        if (mySeq !== requestSeq) {
          finish({ ok: false });
          return;
        }
        emitStatus(ownerId, 'speaking');
        source.start(0);
      };

      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(startPlayback)
          .catch((err: unknown) => {
            const msg = err instanceof Error ? err.message : String(err);
            finish({ ok: false, error: msg });
          });
      } else {
        startPlayback();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      finish({ ok: false, error: msg });
    }
  });
}

function playViaAudioElement(
  url: string,
  ownerId: string,
  mySeq: number,
): Promise<SpeakCatResult> {
  if (mySeq !== requestSeq) {
    return Promise.resolve({ ok: false });
  }

  return new Promise((resolve) => {
    let settled = false;
    const audio = new Audio();
    audio.preload = 'auto';
    activeAudioEl = audio;

    const finish = (result: SpeakCatResult) => {
      if (settled) return;
      settled = true;
      if (mySeq === requestSeq) {
        activeAudioEl = null;
        emitStatus(null, 'idle');
      }
      resolve(result);
    };

    audio.onplay = () => {
      if (mySeq === requestSeq) {
        emitStatus(ownerId, 'speaking');
      }
    };
    audio.onended = () => finish({ ok: true });
    audio.onerror = () => finish({ ok: false, error: 'Không thể phát file âm thanh Deku.' });

    audio.src = url;
    emitStatus(ownerId, 'speaking');
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        finish({ ok: false, error: msg });
      });
    }
  });
}

/**
 * Plays the pre-generated bundled cute sweet Vietnamese female MP4 clip for a cat sentence.
 * Zero runtime API calls, zero quota limits, instant repeat playback via in-memory AudioBuffer cache,
 * and full iOS Safari compatibility via synchronous tap-gesture Web Audio unlocking.
 */
export async function speakCatLine(
  textOrId: string,
  ownerId: string,
): Promise<SpeakCatResult> {
  const key = textOrId.trim();
  if (!key || typeof window === 'undefined') {
    return { ok: false };
  }

  const audioUrl = getCatVoiceUrlById(key) ?? getCatVoiceUrlByText(key);
  if (!audioUrl) {
    return { ok: false };
  }

  // Unlock Web Audio synchronously inside the user tap gesture (critical for iPhone Safari)
  const audioCtx = getOrUnlockAudioContext();

  // Stop any prior cat voice playback
  stopCatVoice();

  // Stop any lingering browser English vocabulary speech
  if ('speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore synthesis cancel errors
    }
  }

  const mySeq = ++requestSeq;

  // 1) Instant 0ms playback if already decoded in memory
  if (audioCtx) {
    const cachedBuf = audioBufferCache.get(audioUrl);
    if (cachedBuf) {
      return playDecodedBuffer(audioCtx, cachedBuf, ownerId, mySeq);
    }
  }

  // 2) Fetch bundled static MP4 and decode cleanly into Web Audio (works reliably on iOS Safari & PWA)
  emitStatus(ownerId, 'loading');
  const controller = new AbortController();
  activeAbort = controller;

  try {
    const response = await fetch(audioUrl, { signal: controller.signal });
    if (mySeq !== requestSeq) {
      return { ok: false };
    }
    if (!response.ok) {
      activeAbort = null;
      return playViaAudioElement(audioUrl, ownerId, mySeq);
    }

    const arrayBuffer = await response.arrayBuffer();
    if (mySeq !== requestSeq) {
      return { ok: false };
    }
    activeAbort = null;

    if (audioCtx) {
      try {
        const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
        if (mySeq !== requestSeq) {
          return { ok: false };
        }
        audioBufferCache.set(audioUrl, decoded);
        const res = await playDecodedBuffer(audioCtx, decoded, ownerId, mySeq);
        if (res.ok) return res;
      } catch {
        // Fall through to native HTMLAudioElement playback
      }
    }

    return playViaAudioElement(audioUrl, ownerId, mySeq);
  } catch (err: unknown) {
    activeAbort = null;
    if (mySeq !== requestSeq) {
      return { ok: false };
    }
    const isAbort = (err as { name?: string })?.name === 'AbortError';
    if (isAbort) {
      emitStatus(null, 'idle');
      return { ok: false };
    }
    return playViaAudioElement(audioUrl, ownerId, mySeq);
  }
}
