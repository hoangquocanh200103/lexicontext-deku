import { CURATED_CONTEXT_BANK, type CuratedScenario } from '../data/contextBank';
import { resolvePartOfSpeech, type PartOfSpeechCode } from './partOfSpeech';
import type {
  DifficultyLevel,
  QuestionFormat,
  QuizMode,
  QuizQuestion,
  VocabWord,
} from '../types';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeTermKey(term: string): string {
  return term.toLowerCase().replace(/\s+/g, ' ').trim();
}

function stripParenthetical(term: string): string {
  return term.replace(/\s*\(=.*?\)/g, '').trim();
}

function stripLeadingBe(term: string): string {
  return term.replace(/^be\s+/i, '').trim();
}

function isBeVerbPhrase(term: string): boolean {
  return /^be\s+[a-z]+ing\b/i.test(term.trim());
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type BroadPos = 'be_phrase' | 'prep_phrase' | 'verb' | 'adj' | 'adv' | 'noun_uncountable' | 'noun';

function classifyBroadPos(word: VocabWord): BroadPos {
  const cleanTerm = stripParenthetical(word.term);
  if (isBeVerbPhrase(cleanTerm)) return 'be_phrase';
  if (/^(on|in|at|under|out of|for|by|with|without|within)\s+/i.test(cleanTerm)) {
    return 'prep_phrase';
  }
  if (word.kind === 'phrase') {
    return 'verb';
  }
  const posMeta = resolvePartOfSpeech(word);
  const code: PartOfSpeechCode | undefined = posMeta?.code;
  if (code === 'prep_phrase' || code === 'prep') return 'prep_phrase';
  if (code === 'v') return 'verb';
  if (code === 'adj' || code === 'adj_prep') return 'adj';
  if (code === 'adv' || code === 'adv_adj') return 'adv';
  if (code === 'n_uncountable') return 'noun_uncountable';
  return 'noun';
}

function buildNonLeakingHintVi(word: VocabWord): string {
  const cleanTerm = stripParenthetical(word.term);
  const tokens = cleanTerm
    .replace(/^be\s+/i, '')
    .split(/[\s/-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);

  let note = (word.exampleNote || '').trim();
  if (note) {
    // Strip quoted English target words/stems so the hint never leaks the English answer
    note = note.replace(/["'“”][A-Za-z0-9\s=/-]{2,}["'“”]/g, 'từ này');
    for (const token of tokens) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      note = note.replace(new RegExp(`\\b${escaped}[a-z]*\\b`, 'gi'), '...');
    }
    note = note.replace(/\s+/g, ' ').trim();
  }

  const baseClue = `Gợi ý ngữ cảnh: diễn đạt ý "${word.meaning}"`;
  if (note && note.length >= 12 && !/[A-Za-z]{4,}/.test(note)) {
    return `${baseClue} (${note})`;
  }
  return `${baseClue}.`;
}

interface DynamicFrame {
  id: string;
  domain: string;
  subjectEn: string;
  subjectVi: string;
  partnerEn: string;
  partnerVi: string;
  placeEn: string;
  placeVi: string;
  timeEn: string;
  timeVi: string;
  auxBe: 'is' | 'was';
}

// --- LEVEL 1: EASY (CEFR A1–A2) — Everyday life, simple short sentences, familiar daily vocabulary ---
const EASY_FRAMES: DynamicFrame[] = [
  {
    id: 'easy_1',
    domain: 'Ở nhà buổi sáng',
    subjectEn: 'Lan',
    subjectVi: 'Lan',
    partnerEn: 'her mom',
    partnerVi: 'mẹ cô ấy',
    placeEn: 'at home',
    placeVi: 'ở nhà',
    timeEn: 'This morning,',
    timeVi: 'Sáng nay,',
    auxBe: 'is',
  },
  {
    id: 'easy_2',
    domain: 'Quán cà phê gần nhà',
    subjectEn: 'Nam',
    subjectVi: 'Nam',
    partnerEn: 'his friend',
    partnerVi: 'bạn của anh ấy',
    placeEn: 'at the café',
    placeVi: 'tại quán cà phê',
    timeEn: 'After lunch,',
    timeVi: 'Sau bữa trưa,',
    auxBe: 'is',
  },
  {
    id: 'easy_3',
    domain: 'Siêu thị mini',
    subjectEn: 'Anna',
    subjectVi: 'Anna',
    partnerEn: 'the shop clerk',
    partnerVi: 'nhân viên cửa hàng',
    placeEn: 'in the small shop',
    placeVi: 'trong cửa hàng nhỏ',
    timeEn: 'On Sunday,',
    timeVi: 'Vào Chủ nhật,',
    auxBe: 'was',
  },
  {
    id: 'easy_4',
    domain: 'Lớp học tiếng Anh',
    subjectEn: 'Tom',
    subjectVi: 'Tom',
    partnerEn: 'his teacher',
    partnerVi: 'cô giáo của bạn ấy',
    placeEn: 'in the classroom',
    placeVi: 'trong lớp học',
    timeEn: 'Before class,',
    timeVi: 'Trước giờ học,',
    auxBe: 'is',
  },
  {
    id: 'easy_5',
    domain: 'Công viên cuối tuần',
    subjectEn: 'Mai',
    subjectVi: 'Mai',
    partnerEn: 'her sister',
    partnerVi: 'chị gái cô ấy',
    placeEn: 'in the park',
    placeVi: 'trong công viên',
    timeEn: 'Every afternoon,',
    timeVi: 'Mỗi buổi chiều,',
    auxBe: 'is',
  },
  {
    id: 'easy_6',
    domain: 'Bến xe buýt',
    subjectEn: 'Ben',
    subjectVi: 'Ben',
    partnerEn: 'a student',
    partnerVi: 'một bạn học sinh',
    placeEn: 'at the bus stop',
    placeVi: 'ở bến xe buýt',
    timeEn: 'Yesterday,',
    timeVi: 'Hôm qua,',
    auxBe: 'was',
  },
  {
    id: 'easy_7',
    domain: 'Tiệm bánh mì đầu ngõ',
    subjectEn: 'Lisa',
    subjectVi: 'Lisa',
    partnerEn: 'the baker',
    partnerVi: 'chủ tiệm bánh',
    placeEn: 'at the bakery',
    placeVi: 'ở tiệm bánh',
    timeEn: 'Early today,',
    timeVi: 'Sáng sớm hôm nay,',
    auxBe: 'was',
  },
  {
    id: 'easy_8',
    domain: 'Nhà sách nhỏ',
    subjectEn: 'Minh',
    subjectVi: 'Minh',
    partnerEn: 'his cousin',
    partnerVi: 'em họ anh ấy',
    placeEn: 'in the bookshop',
    placeVi: 'trong hiệu sách',
    timeEn: 'After school,',
    timeVi: 'Sau giờ tan học,',
    auxBe: 'is',
  },
  {
    id: 'easy_9',
    domain: 'Bữa tối gia đình',
    subjectEn: 'my dad',
    subjectVi: 'bố tôi',
    partnerEn: 'my mom',
    partnerVi: 'mẹ tôi',
    placeEn: 'in the kitchen',
    placeVi: 'trong bếp',
    timeEn: 'Every evening,',
    timeVi: 'Mỗi buổi tối,',
    auxBe: 'is',
  },
  {
    id: 'easy_10',
    domain: 'Chuyến đi biển ngắn',
    subjectEn: 'Huy',
    subjectVi: 'Huy',
    partnerEn: 'his best friend',
    partnerVi: 'bạn thân của anh ấy',
    placeEn: 'near the beach',
    placeVi: 'gần bãi biển',
    timeEn: 'Last weekend,',
    timeVi: 'Cuối tuần trước,',
    auxBe: 'was',
  },
  {
    id: 'easy_11',
    domain: 'Chợ sáng gần nhà',
    subjectEn: 'my aunt',
    subjectVi: 'dì của tôi',
    partnerEn: 'the seller',
    partnerVi: 'người bán hàng',
    placeEn: 'at the morning market',
    placeVi: 'ở chợ sáng',
    timeEn: 'At 7 a.m.,',
    timeVi: 'Lúc 7 giờ sáng,',
    auxBe: 'was',
  },
  {
    id: 'easy_12',
    domain: 'Phòng khách gia đình',
    subjectEn: 'Sara',
    subjectVi: 'Sara',
    partnerEn: 'her brother',
    partnerVi: 'anh trai cô ấy',
    placeEn: 'in the living room',
    placeVi: 'ở phòng khách',
    timeEn: 'Right now,',
    timeVi: 'Ngay lúc này,',
    auxBe: 'is',
  },
];

// --- LEVEL 2: MEDIUM (CEFR B1–B2) — Workplace, relationships, deeper life conversations ---
const MEDIUM_FRAMES: DynamicFrame[] = [
  {
    id: 'med_1',
    domain: 'Phòng họp dự án công ty',
    subjectEn: 'Minh',
    subjectVi: 'Minh',
    partnerEn: 'his project lead',
    partnerVi: 'trưởng nhóm dự án',
    placeEn: 'in the design studio',
    placeVi: 'tại phòng thiết kế công ty',
    timeEn: 'Before the client arrived,',
    timeVi: 'Trước khi khách hàng tới,',
    auxBe: 'was',
  },
  {
    id: 'med_2',
    domain: 'Tâm sự cuối tuần cùng bạn thân',
    subjectEn: 'Linh',
    subjectVi: 'Linh',
    partnerEn: 'her close friend',
    partnerVi: 'người bạn thân',
    placeEn: 'at a quiet riverside café',
    placeVi: 'tại quán cà phê yên tĩnh ven sông',
    timeEn: 'During their long conversation,',
    timeVi: 'Trong cuộc trò chuyện dài cuối tuần,',
    auxBe: 'was',
  },
  {
    id: 'med_3',
    domain: 'Chuyến công tác và sân bay',
    subjectEn: 'a business traveler',
    subjectVi: 'một nhân viên đi công tác',
    partnerEn: 'the gate attendant',
    partnerVi: 'nhân viên tại cổng lên máy bay',
    placeEn: 'near Departure Gate 12',
    placeVi: 'gần cổng khởi hành số 12',
    timeEn: 'Just before boarding,',
    timeVi: 'Ngay trước giờ lên máy bay,',
    auxBe: 'was',
  },
  {
    id: 'med_4',
    domain: 'Cuộc trò chuyện về tương lai & tình cảm',
    subjectEn: 'Khoa',
    subjectVi: 'Khoa',
    partnerEn: 'his partner',
    partnerVi: 'người yêu của anh ấy',
    placeEn: 'on the balcony after dinner',
    placeVi: 'ngoài ban công sau bữa tối',
    timeEn: 'While talking honestly about their plans,',
    timeVi: 'Khi thẳng thắn chia sẻ về dự định tương lai,',
    auxBe: 'was',
  },
  {
    id: 'med_5',
    domain: 'Văn phòng điều phối & dịch vụ khách hàng',
    subjectEn: 'the branch advisor',
    subjectVi: 'chuyên viên tư vấn',
    partnerEn: 'a returning customer',
    partnerVi: 'một khách hàng quen',
    placeEn: 'at the customer service desk',
    placeVi: 'tại quầy chăm sóc khách hàng',
    timeEn: 'Between two afternoon appointments,',
    timeVi: 'Giữa hai lịch hẹn buổi chiều,',
    auxBe: 'is',
  },
  {
    id: 'med_6',
    domain: 'Buổi phỏng vấn & định hướng nghề nghiệp',
    subjectEn: 'Elena',
    subjectVi: 'Elena',
    partnerEn: 'the hiring manager',
    partnerVi: 'quản lý tuyển dụng',
    placeEn: 'in the interview room',
    placeVi: 'trong phòng phỏng vấn',
    timeEn: 'Halfway through the discussion,',
    timeVi: 'Giữa buổi trao đổi công việc,',
    auxBe: 'was',
  },
  {
    id: 'med_7',
    domain: 'Triển lãm thiết kế & nghệ thuật',
    subjectEn: 'a visiting curator',
    subjectVi: 'một giám tuyển triển lãm',
    partnerEn: 'the gallery host',
    partnerVi: 'người phụ trách phòng tranh',
    placeEn: 'across the central showroom',
    placeVi: 'tại không gian trưng bày trung tâm',
    timeEn: 'Throughout the afternoon,',
    timeVi: 'Suốt buổi chiều tham quan,',
    auxBe: 'was',
  },
  {
    id: 'med_8',
    domain: 'Xưởng rang cà phê & khởi nghiệp nhỏ',
    subjectEn: 'the shift manager',
    subjectVi: 'quản lý ca làm việc',
    partnerEn: 'a new teammate',
    partnerVi: 'một đồng nghiệp mới',
    placeEn: 'inside the coffee roastery',
    placeVi: 'trong xưởng rang cà phê thủ công',
    timeEn: 'Right before the morning rush,',
    timeVi: 'Ngay trước giờ cao điểm buổi sáng,',
    auxBe: 'is',
  },
  {
    id: 'med_9',
    domain: 'Thư viện đại học & ôn thi',
    subjectEn: 'Clara',
    subjectVi: 'Clara',
    partnerEn: 'her study partner',
    partnerVi: 'bạn học nhóm của cô ấy',
    placeEn: 'on the third floor of the library',
    placeVi: 'ở tầng ba thư viện đại học',
    timeEn: 'During their late-night review,',
    timeVi: 'Trong buổi ôn tập muộn,',
    auxBe: 'is',
  },
  {
    id: 'med_10',
    domain: 'Sảnh khách sạn & du lịch trải nghiệm',
    subjectEn: 'the hotel guest',
    subjectVi: 'vị khách lưu trú',
    partnerEn: 'the front-desk receptionist',
    partnerVi: 'nhân viên lễ tân',
    placeEn: 'in the sunlit hotel lobby',
    placeVi: 'tại sảnh khách sạn ngập nắng',
    timeEn: 'Early in the morning,',
    timeVi: 'Vào sáng sớm,',
    auxBe: 'was',
  },
  {
    id: 'med_11',
    domain: 'Bữa tối chia sẻ chuyện gia đình',
    subjectEn: 'Trang',
    subjectVi: 'Trang',
    partnerEn: 'her older brother',
    partnerVi: 'anh trai cô ấy',
    placeEn: 'at a cozy neighborhood bistro',
    placeVi: 'tại một quán ăn ấm cúng trong khu phố',
    timeEn: 'Over a heartfelt dinner,',
    timeVi: 'Trong bữa tối tâm sự thân mật,',
    auxBe: 'was',
  },
  {
    id: 'med_12',
    domain: 'Câu lạc bộ sách & tranh luận đời sống',
    subjectEn: 'Daniel',
    subjectVi: 'Daniel',
    partnerEn: 'the club moderator',
    partnerVi: 'người điều phối câu lạc bộ',
    placeEn: 'at the community book club',
    placeVi: 'tại buổi sinh hoạt câu lạc bộ sách',
    timeEn: 'Toward the end of the session,',
    timeVi: 'Về cuối buổi thảo luận,',
    auxBe: 'is',
  },
];

// --- LEVEL 3: HARD (CEFR C1–C2) — Academic, scientific, specialist, formal register ---
const HARD_FRAMES: DynamicFrame[] = [
  {
    id: 'hard_1',
    domain: 'Hội thảo nghiên cứu khoa học quốc tế',
    subjectEn: 'the principal investigator',
    subjectVi: 'chủ nhiệm đề tài nghiên cứu',
    partnerEn: 'the peer-review committee',
    partnerVi: 'hội đồng phản biện khoa học',
    placeEn: 'during the international symposium',
    placeVi: 'tại hội thảo khoa học quốc tế',
    timeEn: 'Prior to presenting the empirical findings,',
    timeVi: 'Trước khi công bố kết quả thực nghiệm,',
    auxBe: 'was',
  },
  {
    id: 'hard_2',
    domain: 'Phòng thí nghiệm công nghệ sinh học',
    subjectEn: 'the senior biochemist',
    subjectVi: 'nhà hóa sinh cao cấp',
    partnerEn: 'the laboratory director',
    partnerVi: 'giám đốc phòng thí nghiệm',
    placeEn: 'inside the sterile containment facility',
    placeVi: 'trong phòng thí nghiệm vô trùng',
    timeEn: 'Following the preliminary calibration,',
    timeVi: 'Sau bước hiệu chuẩn sơ bộ,',
    auxBe: 'was',
  },
  {
    id: 'hard_3',
    domain: 'Báo cáo phân tích kinh tế vĩ mô',
    subjectEn: 'the chief economist',
    subjectVi: 'chuyên gia kinh tế trưởng',
    partnerEn: 'the monetary policy board',
    partnerVi: 'hội đồng chính sách tiền tệ',
    placeEn: 'within the quarterly macroeconomic briefing',
    placeVi: 'trong bản báo cáo kinh tế vĩ mô quý',
    timeEn: 'Amid heightened fiscal volatility,',
    timeVi: 'Giữa bối cảnh biến động tài khóa gia tăng,',
    auxBe: 'is',
  },
  {
    id: 'hard_4',
    domain: 'Tạp chí học thuật & phản biện luận án',
    subjectEn: 'the doctoral candidate',
    subjectVi: 'nghiên cứu sinh tiến sĩ',
    partnerEn: 'the dissertation advisor',
    partnerVi: 'giáo sư hướng dẫn luận án',
    placeEn: 'before the academic defense panel',
    placeVi: 'trước hội đồng bảo vệ luận án',
    timeEn: 'While substantiating her theoretical framework,',
    timeVi: 'Khi bảo vệ cơ sở lý thuyết của luận án,',
    auxBe: 'was',
  },
  {
    id: 'hard_5',
    domain: 'Hội đồng thẩm định pháp chế & kiểm toán',
    subjectEn: 'the regulatory auditor',
    subjectVi: 'kiểm toán viên pháp chế',
    partnerEn: 'corporate legal counsel',
    partnerVi: 'cố vấn pháp lý doanh nghiệp',
    placeEn: 'under the statutory compliance review',
    placeVi: 'trong đợt thanh tra tuân thủ pháp chế',
    timeEn: 'To uphold institutional accountability,',
    timeVi: 'Nhằm bảo đảm trách nhiệm giải trình tổ chức,',
    auxBe: 'is',
  },
  {
    id: 'hard_6',
    domain: 'Diễn đàn chính sách khí hậu toàn cầu',
    subjectEn: 'the environmental policy analyst',
    subjectVi: 'chuyên gia phân tích chính sách khí hậu',
    partnerEn: 'the ministerial delegation',
    partnerVi: 'phái đoàn cấp bộ trưởng',
    placeEn: 'at the intergovernmental climate summit',
    placeVi: 'tại hội nghị thượng đỉnh khí hậu liên chính phủ',
    timeEn: 'In evaluating long-term mitigation pathways,',
    timeVi: 'Khi đánh giá lộ trình giảm phát thải dài hạn,',
    auxBe: 'is',
  },
  {
    id: 'hard_7',
    domain: 'Hội nghị trí tuệ nhân tạo & khoa học dữ liệu',
    subjectEn: 'the lead systems architect',
    subjectVi: 'kiến trúc sư hệ thống trưởng',
    partnerEn: 'the algorithmic ethics board',
    partnerVi: 'hội đồng đạo đức thuật toán',
    placeEn: 'across the computational research cluster',
    placeVi: 'trong cụm nghiên cứu tính toán chuyên sâu',
    timeEn: 'Upon benchmarking the probabilistic model,',
    timeVi: 'Sau khi kiểm chuẩn mô hình xác suất,',
    auxBe: 'was',
  },
  {
    id: 'hard_8',
    domain: 'Nghiên cứu xã hội học đô thị',
    subjectEn: 'the urban sociologist',
    subjectVi: 'nhà xã hội học đô thị',
    partnerEn: 'the municipal planning commission',
    partnerVi: 'ủy ban quy hoạch đô thị',
    placeEn: 'throughout the longitudinal field study',
    placeVi: 'xuyên suốt nghiên cứu thực địa dọc thời gian',
    timeEn: 'By synthesizing demographic trajectories,',
    timeVi: 'Thông qua tổng hợp dữ liệu nhân khẩu học,',
    auxBe: 'was',
  },
  {
    id: 'hard_9',
    domain: 'Hội đồng thẩm định y khoa & dược học',
    subjectEn: 'the clinical pharmacologist',
    subjectVi: 'chuyên gia dược lý lâm sàng',
    partnerEn: 'the ethics oversight board',
    partnerVi: 'hội đồng giám sát đạo đức y sinh',
    placeEn: 'during the phase-three clinical evaluation',
    placeVi: 'trong giai đoạn đánh giá lâm sàng pha ba',
    timeEn: 'Before authorizing further trial protocols,',
    timeVi: 'Trước khi phê duyệt quy trình thử nghiệm tiếp theo,',
    auxBe: 'was',
  },
  {
    id: 'hard_10',
    domain: 'Phê bình kiến trúc & bảo tồn di sản',
    subjectEn: 'the architectural historian',
    subjectVi: 'nhà sử học kiến trúc',
    partnerEn: 'the heritage conservation board',
    partnerVi: 'hội đồng bảo tồn di sản',
    placeEn: 'within the curatorial monograph',
    placeVi: 'trong chuyên khảo học thuật về di sản',
    timeEn: 'In juxtaposing classical and modernist motifs,',
    timeVi: 'Khi đối chiếu mô-típ cổ điển và hiện đại,',
    auxBe: 'is',
  },
  {
    id: 'hard_11',
    domain: 'Báo cáo kỹ thuật hàng không & vật liệu',
    subjectEn: 'the aerospace metallurgist',
    subjectVi: 'kỹ sư luyện kim hàng không',
    partnerEn: 'the propulsion diagnostics team',
    partnerVi: 'nhóm chẩn đoán động cơ phản lực',
    placeEn: 'at the structural telemetry facility',
    placeVi: 'tại trung tâm đo lường kết cấu kỹ thuật',
    timeEn: 'During high-altitude stress simulations,',
    timeVi: 'Trong quá trình mô phỏng ứng suất tầng cao,',
    auxBe: 'was',
  },
  {
    id: 'hard_12',
    domain: 'Khoa ngôn ngữ học ứng dụng',
    subjectEn: 'the applied linguist',
    subjectVi: 'nhà ngôn ngữ học ứng dụng',
    partnerEn: 'the editorial board',
    partnerVi: 'ban biên tập tạp chí chuyên ngành',
    placeEn: 'in the cross-cultural corpus analysis',
    placeVi: 'trong nghiên cứu khối liệu đa văn hóa',
    timeEn: 'While scrutinizing pragmatic shifts,',
    timeVi: 'Khi phân tích sâu sự chuyển dịch ngữ dụng,',
    auxBe: 'is',
  },
];

function getFramesForDifficulty(difficulty: DifficultyLevel): DynamicFrame[] {
  if (difficulty === 'easy') return EASY_FRAMES;
  if (difficulty === 'hard') return HARD_FRAMES;
  return MEDIUM_FRAMES;
}

function synthesizeEasyScenario(
  word: VocabWord,
  frame: DynamicFrame,
  variantIdx: number,
): CuratedScenario {
  const cleanTerm = stripParenthetical(word.term);
  const broadPos = classifyBroadPos(word);
  const meaningLower = word.meaning.toLowerCase();
  const capSubj = capitalizeFirst(frame.subjectEn);

  if (broadPos === 'be_phrase') {
    const vIng = stripLeadingBe(cleanTerm);
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} ${frame.auxBe} _____ ${frame.placeEn}.`,
      `Look! ${capSubj} ${frame.auxBe} _____ ${frame.placeEn} right now.`,
      `${capSubj} ${frame.auxBe} _____ ${frame.placeEn} with ${frame.partnerEn}.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', vIng);
    return {
      id: `easy_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: vIng,
      scenarioVi: `${frame.timeVi} ${frame.subjectVi} đang ${meaningLower} ${frame.placeVi}.`,
      dialogueEn: `A: Where is ${frame.subjectEn}?\nB: Over there ${frame.placeEn}—${frame.subjectEn} is doing the action "${word.meaning}".`,
      dialogueQuestionVi: `Cụm tiếng Anh nào diễn tả đúng việc ${frame.subjectVi} đang làm ${frame.placeVi}?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đang ${meaningLower} ${frame.placeVi}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}" nghĩa là "${word.meaning}". Ở cấp độ A1–A2, sau "${frame.auxBe}" ta điền ngay "${vIng}".`,
    };
  }

  if (broadPos === 'prep_phrase') {
    const patterns = [
      `${frame.timeEn} the new items ${frame.placeEn} are _____ for everyone to see.`,
      `You can see nice things _____ ${frame.placeEn} today.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `easy_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} ${frame.placeVi}, nhiều đồ mới đang ở trạng thái "${meaningLower}" để mọi người dễ nhìn thấy.`,
      dialogueEn: `A: Are the new things easy to see ${frame.placeEn}?\nB: Yes, they are right there in a state meaning "${word.meaning}".`,
      dialogueQuestionVi: `Cụm tiếng Anh nào mang nghĩa "${word.meaning}" trong tình huống đời thường này?`,
      fullEn,
      translationVi: `${frame.timeVi} các món đồ mới ${frame.placeVi} đang ở trạng thái ${meaningLower} để mọi người xem.`,
      explanationVi:
        word.exampleNote ||
        `Cụm "${cleanTerm}" nghĩa là "${word.meaning}", rất hay gặp trong đời sống hằng ngày.`,
    };
  }

  if (broadPos === 'verb') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} wants to _____ ${frame.placeEn}.`,
      `${capSubj} and ${frame.partnerEn} plan to _____ ${frame.placeEn} today.`,
      `Can you help ${frame.subjectEn} _____ ${frame.placeEn}?`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `easy_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} ${frame.subjectVi} muốn thực hiện việc "${meaningLower}" khi ở ${frame.placeVi}.`,
      dialogueEn: `A: What does ${frame.subjectEn} need to do ${frame.placeEn}?\nB: ${capSubj} wants to do something meaning "${word.meaning}".`,
      dialogueQuestionVi: `Động từ tiếng Anh nào mang nghĩa "${word.meaning}" trong câu chuyện hằng ngày này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} muốn ${meaningLower} ${frame.placeVi}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là động từ mang nghĩa "${word.meaning}".`,
    };
  }

  if (broadPos === 'adj') {
    const patterns = [
      `${frame.timeEn} everything ${frame.placeEn} looks very _____.`,
      `${capSubj} told ${frame.partnerEn} that the place feels quite _____ today.`,
      `Everyone ${frame.placeEn} thinks this is really _____.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `easy_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} khi trò chuyện cùng ${frame.partnerVi} ${frame.placeVi}, ${frame.subjectVi} nhận xét mọi thứ thật "${meaningLower}".`,
      dialogueEn: `A: How did ${frame.subjectEn} describe it ${frame.placeEn}?\nB: ${capSubj} said it feels "${word.meaning}".`,
      dialogueQuestionVi: `Tính từ tiếng Anh nào diễn tả đúng cảm nhận "${word.meaning}" ở đây?`,
      fullEn,
      translationVi: `${frame.timeVi} mọi thứ ${frame.placeVi} trông rất ${meaningLower}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là tính từ mang nghĩa "${word.meaning}".`,
    };
  }

  if (broadPos === 'adv') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} finished the task _____ ${frame.placeEn}.`,
      `${capSubj} always talks _____ with ${frame.partnerEn} ${frame.placeEn}.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `easy_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} ${frame.subjectVi} làm việc đó theo cách "${meaningLower}" khi ở ${frame.placeVi}.`,
      dialogueEn: `A: How did ${frame.subjectEn} do it ${frame.placeEn}?\nB: Very clearly—in a way that means "${word.meaning}".`,
      dialogueQuestionVi: `Trạng từ tiếng Anh nào mang nghĩa "${word.meaning}" trong tình huống này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} hoàn thành việc đó một cách ${meaningLower} ${frame.placeVi}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là trạng từ mang nghĩa "${word.meaning}".`,
    };
  }

  if (broadPos === 'noun_uncountable') {
    const isActivityGerund = /^[a-z]+ing$/i.test(cleanTerm);
    const patterns = isActivityGerund
      ? [
          `${frame.timeEn} ${frame.subjectEn} spent twenty minutes doing the _____ carefully.`,
          `${capSubj} needs to finish the _____ before meeting ${frame.partnerEn}.`,
        ]
      : [
          `${frame.timeEn} ${frame.subjectEn} checked the _____ with ${frame.partnerEn}.`,
          `${capSubj} asked ${frame.partnerEn} to take good care of the _____.`,
        ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `easy_${word.id}_${frame.id}_${variantIdx}`,
      domain: isActivityGerund ? 'Góc làm việc hằng ngày' : frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} ${frame.subjectVi} đang tập trung xử lý phần "${meaningLower}" trước khi gặp ${frame.partnerVi}.`,
      dialogueEn: `A: What is ${frame.subjectEn} busy with right now?\nB: ${capSubj} is taking care of something related to "${word.meaning}".`,
      dialogueQuestionVi: `Danh từ tiếng Anh nào mang nghĩa "${word.meaning}" trong tình huống này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đã dành thời gian xử lý phần ${meaningLower} thật cẩn thận.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là danh từ không đếm được mang nghĩa "${word.meaning}".`,
    };
  }

  // Easy Noun (A1–A2)
  const patterns = [
    `${frame.timeEn} ${frame.subjectEn} needed the _____ while talking with ${frame.partnerEn}.`,
    `${capSubj} asked ${frame.partnerEn} about the _____ ${frame.placeEn}.`,
    `${capSubj} pointed to the _____ and explained it to ${frame.partnerEn}.`,
  ];
  const clozeEn = patterns[variantIdx % patterns.length];
  const fullEn = clozeEn.replace('_____', cleanTerm);
  return {
    id: `easy_${word.id}_${frame.id}_${variantIdx}`,
    domain: frame.domain,
    clozeEn,
    fillAnswer: cleanTerm,
    scenarioVi: `${frame.timeVi} ${frame.subjectVi} nhắc và hỏi ${frame.partnerVi} về "${meaningLower}" ngay ${frame.placeVi}.`,
    dialogueEn: `A: What is ${frame.subjectEn} looking for ${frame.placeEn}?\nB: The thing that means "${word.meaning}" in Vietnamese.`,
    dialogueQuestionVi: `Từ tiếng Anh quen thuộc nào mang nghĩa "${word.meaning}" trong tình huống đời sống này?`,
    fullEn,
    translationVi: `${frame.timeVi} ${frame.subjectVi} cần đến ${meaningLower} khi trò chuyện với ${frame.partnerVi}.`,
    explanationVi:
      word.exampleNote ||
      `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} mang nghĩa "${word.meaning}", dùng rất phổ biến trong giao tiếp hằng ngày.`,
  };
}

function synthesizeMediumScenario(
  word: VocabWord,
  frame: DynamicFrame,
  variantIdx: number,
): CuratedScenario {
  const cleanTerm = stripParenthetical(word.term);
  const broadPos = classifyBroadPos(word);
  const meaningLower = word.meaning.toLowerCase();
  const capSubj = capitalizeFirst(frame.subjectEn);
  const capPartner = capitalizeFirst(frame.partnerEn);

  if (broadPos === 'be_phrase') {
    const vIng = stripLeadingBe(cleanTerm);
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} ${frame.auxBe} _____ ${frame.placeEn} while ${frame.partnerEn} waited nearby.`,
      `When ${frame.partnerEn} glanced over ${frame.placeEn}, ${frame.subjectEn} ${frame.auxBe} _____.`,
      `Notice how calmly ${frame.subjectEn} ${frame.auxBe} _____ ${frame.placeEn} before the discussion continues.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', vIng);
    return {
      id: `med_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: vIng,
      scenarioVi: `${frame.timeVi} ${frame.subjectVi} đang ${meaningLower} ${frame.placeVi} trong lúc ${frame.partnerVi} ngồi chờ bên cạnh.`,
      dialogueEn: `A: Why did ${frame.subjectEn} pause for a moment ${frame.placeEn}?\nB: Because ${frame.subjectEn} was focused on "${word.meaning}" before replying to ${frame.partnerEn}.`,
      dialogueQuestionVi: `Cụm tiếng Anh nào miêu tả sát nhất hành động của ${frame.subjectVi} trong bối cảnh ${frame.domain.toLowerCase()}?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đang ${meaningLower} ${frame.placeVi} trong khi ${frame.partnerVi} chờ ngay bên cạnh.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}" có nghĩa "${word.meaning}". Sau "${frame.auxBe}", điền phần "${vIng}" để khớp mạch câu B1–B2.`,
    };
  }

  if (broadPos === 'prep_phrase') {
    const patterns = [
      `${frame.timeEn} several selected pieces ${frame.placeEn} were kept _____ so visitors could appreciate the details.`,
      `${capPartner} reminded ${frame.subjectEn} that those items would remain _____ throughout the week.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `med_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} ${frame.placeVi}, các vật phẩm được sắp xếp ở trạng thái "${meaningLower}" để mọi người quan sát kỹ hơn.`,
      dialogueEn: `A: How did they arrange the items ${frame.placeEn}?\nB: They kept them in a state corresponding to "${word.meaning}" for the whole week.`,
      dialogueQuestionVi: `Cụm giới từ nào thể hiện chính xác trạng thái "${word.meaning}" trong tình huống này?`,
      fullEn,
      translationVi: `${frame.timeVi} nhiều món đồ chọn lọc ${frame.placeVi} được giữ ở trạng thái ${meaningLower} để khách thưởng thức chi tiết.`,
      explanationVi:
        word.exampleNote ||
        `Cụm "${cleanTerm}" nghĩa là "${word.meaning}", thường đứng sau động từ to-be hoặc danh từ.`,
    };
  }

  if (broadPos === 'verb') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} decided to _____ carefully before giving ${frame.partnerEn} a final answer.`,
      `To avoid any misunderstanding ${frame.placeEn}, ${frame.subjectEn} agreed to _____ right away.`,
      `${capPartner} encouraged ${frame.subjectEn} to _____ honestly rather than hiding concerns.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `med_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} để cuộc trao đổi cùng ${frame.partnerVi} diễn ra suôn sẻ ${frame.placeVi}, ${frame.subjectVi} chủ động chọn cách "${meaningLower}".`,
      dialogueEn: `A: How did ${frame.subjectEn} handle that delicate moment ${frame.placeEn}?\nB: Instead of rushing, ${frame.subjectEn} chose to act in a way meaning "${word.meaning}".`,
      dialogueQuestionVi: `Động từ nào diễn tả chính xác hành động mang nghĩa "${word.meaning}" trong bối cảnh này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} quyết định ${meaningLower} thật cẩn thận trước khi trả lời ${frame.partnerVi}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là động từ mang nghĩa "${word.meaning}", rất hữu ích trong giao tiếp công sở và đời sống sâu sắc.`,
    };
  }

  if (broadPos === 'adj') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} realized the situation ${frame.placeEn} was far more _____ than anyone had expected.`,
      `After speaking openly with ${frame.partnerEn}, ${frame.subjectEn} felt much more _____ about the decision.`,
      `What struck ${frame.subjectEn} most ${frame.placeEn} was how _____ the whole experience turned out to be.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `med_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} sau khi trao đổi sâu hơn với ${frame.partnerVi} ${frame.placeVi}, ${frame.subjectVi} nhận ra mọi chuyện thực sự "${meaningLower}".`,
      dialogueEn: `A: What was ${frame.subjectEn}'s honest impression after talking with ${frame.partnerEn}?\nB: ${capSubj} described the whole situation as "${word.meaning}".`,
      dialogueQuestionVi: `Tính từ tiếng Anh nào thể hiện đúng sắc thái "${word.meaning}" trong cuộc trò chuyện này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} nhận ra tình huống ${frame.placeVi} ${meaningLower} hơn nhiều so với dự đoán ban đầu.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là tính từ mang nghĩa "${word.meaning}".`,
    };
  }

  if (broadPos === 'adv') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} responded _____ so that ${frame.partnerEn} felt genuinely respected.`,
      `Even under pressure ${frame.placeEn}, ${frame.subjectEn} managed to handle the issue _____.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `med_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} dù áp lực ${frame.placeVi}, ${frame.subjectVi} vẫn phản hồi và xử lý vấn đề theo cách "${meaningLower}".`,
      dialogueEn: `A: Did ${frame.subjectEn} lose patience with ${frame.partnerEn} ${frame.placeEn}?\nB: Not at all—${frame.subjectEn} handled everything in a manner meaning "${word.meaning}".`,
      dialogueQuestionVi: `Trạng từ tiếng Anh nào mô tả chính xác sắc thái "${word.meaning}" ở đây?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} phản hồi một cách ${meaningLower} để ${frame.partnerVi} cảm thấy được tôn trọng.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là trạng từ mang nghĩa "${word.meaning}".`,
    };
  }

  if (broadPos === 'noun_uncountable') {
    const isActivityGerund = /^[a-z]+ing$/i.test(cleanTerm);
    const patterns = isActivityGerund
      ? [
          `${frame.timeEn} ${frame.subjectEn} stayed focused on the _____ before reporting back to ${frame.partnerEn}.`,
          `Before wrapping up ${frame.placeEn}, ${frame.subjectEn} asked ${frame.partnerEn} for help finishing the _____.`,
        ]
      : [
          `${frame.timeEn} ${frame.subjectEn} reviewed the _____ carefully while speaking with ${frame.partnerEn} ${frame.placeEn}.`,
          `Before wrapping up ${frame.placeEn}, ${frame.subjectEn} asked ${frame.partnerEn} to double-check the _____.`,
        ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `med_${word.id}_${frame.id}_${variantIdx}`,
      domain: isActivityGerund ? 'Xử lý công việc văn phòng' : frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} khi trao đổi cùng ${frame.partnerVi}, ${frame.subjectVi} tập trung hoàn thành phần "${meaningLower}".`,
      dialogueEn: `A: What task kept ${frame.subjectEn} busy before meeting ${frame.partnerEn}?\nB: ${capSubj} needed to finish the work corresponding to "${word.meaning}".`,
      dialogueQuestionVi: `Danh từ không đếm được nào khớp chính xác nhất với "${word.meaning}" trong bối cảnh này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} tập trung xử lý phần ${meaningLower} trước khi báo cáo lại với ${frame.partnerVi}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là danh từ không đếm được mang nghĩa "${word.meaning}".`,
    };
  }

  // Medium Noun (B1–B2)
  const patterns = [
    `${frame.timeEn} ${frame.subjectEn} brought up the _____ while speaking with ${frame.partnerEn} ${frame.placeEn}.`,
    `Before wrapping up ${frame.placeEn}, ${frame.subjectEn} asked ${frame.partnerEn} to double-check the _____.`,
    `${capPartner} noticed how much the _____ mattered to ${frame.subjectEn} during their talk ${frame.placeEn}.`,
  ];
  const clozeEn = patterns[variantIdx % patterns.length];
  const fullEn = clozeEn.replace('_____', cleanTerm);
  return {
    id: `med_${word.id}_${frame.id}_${variantIdx}`,
    domain: frame.domain,
    clozeEn,
    fillAnswer: cleanTerm,
    scenarioVi: `${frame.timeVi} khi trao đổi cùng ${frame.partnerVi} ${frame.placeVi}, ${frame.subjectVi} đặc biệt nhấn mạnh đến "${meaningLower}".`,
    dialogueEn: `A: What key point did ${frame.subjectEn} highlight while talking to ${frame.partnerEn}?\nB: Look closely—the topic being discussed corresponds to "${word.meaning}".`,
    dialogueQuestionVi: `Từ tiếng Anh nào khớp chính xác nhất với khái niệm "${word.meaning}" trong bối cảnh ${frame.domain.toLowerCase()}?`,
    fullEn,
    translationVi: `${frame.timeVi} ${frame.subjectVi} đã nhắc đến ${meaningLower} khi trò chuyện với ${frame.partnerVi} ${frame.placeVi}.`,
    explanationVi:
      word.exampleNote ||
      `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} có nghĩa là "${word.meaning}".`,
  };
}

function synthesizeHardScenario(
  word: VocabWord,
  frame: DynamicFrame,
  variantIdx: number,
): CuratedScenario {
  const cleanTerm = stripParenthetical(word.term);
  const broadPos = classifyBroadPos(word);
  const meaningLower = word.meaning.toLowerCase();

  if (broadPos === 'be_phrase') {
    const vIng = stripLeadingBe(cleanTerm);
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} ${frame.auxBe} _____ ${frame.placeEn}, prompting methodological scrutiny from ${frame.partnerEn}.`,
      `As documented ${frame.placeEn}, ${frame.subjectEn} ${frame.auxBe} _____ to corroborate the initial hypothesis.`,
      `While ${frame.partnerEn} reviewed the empirical record ${frame.placeEn}, ${frame.subjectEn} ${frame.auxBe} _____.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', vIng);
    return {
      id: `hard_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: vIng,
      scenarioVi: `${frame.timeVi} trong bối cảnh chuyên môn ${frame.placeVi}, ${frame.subjectVi} đang tiến hành hành động "${meaningLower}" dưới sự giám sát của ${frame.partnerVi}.`,
      dialogueEn: `A: What observational procedure was ${frame.subjectEn} executing ${frame.placeEn}?\nB: According to the field transcript, the action corresponds precisely to "${word.meaning}" prior to briefing ${frame.partnerEn}.`,
      dialogueQuestionVi: `Cụm động từ tiếng Anh nào phản ánh chuẩn xác nhất hành động chuyên môn của ${frame.subjectVi} trong bối cảnh học thuật này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đang ${meaningLower} ${frame.placeVi}, thu hút sự đánh giá chặt chẽ về phương pháp từ ${frame.partnerVi}.`,
      explanationVi:
        word.exampleNote ||
        `Trong văn phong C1–C2, "${cleanTerm}" (${word.meaning}) kết hợp sau "${frame.auxBe}" thành "${vIng}" để mô tả hành động đang diễn tiến trong bối cảnh nghiên cứu.`,
    };
  }

  if (broadPos === 'prep_phrase') {
    const patterns = [
      `${frame.timeEn} archival specimens examined ${frame.placeEn} remained _____ to facilitate cross-disciplinary verification by ${frame.partnerEn}.`,
      `Under institutional protocol ${frame.placeEn}, the reference artifacts were kept _____ throughout the peer evaluation.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `hard_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} theo quy chuẩn học thuật ${frame.placeVi}, các mẫu vật tham chiếu được duy trì ở trạng thái "${meaningLower}" để ${frame.partnerVi} đối chiếu độc lập.`,
      dialogueEn: `A: Under what curatorial status were the reference artifacts maintained ${frame.placeEn}?\nB: They were deliberately preserved in a state denoting "${word.meaning}" for scholarly scrutiny.`,
      dialogueQuestionVi: `Cụm giới từ tiếng Anh nào diễn đạt chính xác trạng thái "${word.meaning}" trong ngữ cảnh học thuật này?`,
      fullEn,
      translationVi: `${frame.timeVi} các mẫu lưu trữ được khảo sát ${frame.placeVi} vẫn được đặt ở trạng thái ${meaningLower} nhằm phục vụ thẩm định liên ngành của ${frame.partnerVi}.`,
      explanationVi:
        word.exampleNote ||
        `Cụm giới từ "${cleanTerm}" nghĩa là "${word.meaning}", được dùng chuẩn mực trong văn bản học thuật và báo cáo chuyên ngành.`,
    };
  }

  if (broadPos === 'verb') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} sought to _____ rigorously so that ${frame.partnerEn} could validate the underlying assumptions.`,
      `To safeguard analytical rigor ${frame.placeEn}, ${frame.subjectEn} was mandated to _____ prior to formal publication.`,
      `Notwithstanding competing theoretical perspectives ${frame.placeEn}, ${frame.subjectEn} endeavored to _____ with empirical precision.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `hard_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} nhằm đảm bảo tính chặt chẽ về học thuật ${frame.placeVi}, ${frame.subjectVi} cần thực thi hành động "${meaningLower}" trước khi trình lên ${frame.partnerVi}.`,
      dialogueEn: `A: What methodological imperative did ${frame.partnerEn} impose ${frame.placeEn}?\nB: They stipulated that ${frame.subjectEn} must rigorously perform the action meaning "${word.meaning}" before endorsement.`,
      dialogueQuestionVi: `Động từ chuyên môn nào mang nghĩa "${word.meaning}" khớp chính xác với ngữ cảnh học thuật C1–C2 này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đã nỗ lực ${meaningLower} một cách nghiêm ngặt để ${frame.partnerVi} có thể thẩm định các giả định nền tảng.`,
      explanationVi:
        word.exampleNote ||
        `Động từ "${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} mang nghĩa "${word.meaning}", xuất hiện tự nhiên trong cấu trúc câu phức bậc C1–C2.`,
    };
  }

  if (broadPos === 'adj') {
    const capPartner = capitalizeFirst(frame.partnerEn);
    const patterns = [
      `${frame.timeEn} subsequent empirical audits revealed that the prevailing paradigm remained fundamentally _____ despite incremental revisions.`,
      `${capPartner} concluded ${frame.placeEn} that the statistical evidence was sufficiently _____ to warrant policy recalibration.`,
      `From an interdisciplinary standpoint ${frame.placeEn}, ${frame.subjectEn} argued that the phenomenon proved remarkably _____.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `hard_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} các đợt thẩm định thực nghiệm ${frame.placeVi} cho thấy mô hình hiện hành vẫn mang đặc tính "${meaningLower}" theo đánh giá của ${frame.partnerVi}.`,
      dialogueEn: `A: How did ${frame.partnerEn} characterize the theoretical validity of the findings ${frame.placeEn}?\nB: Their peer report emphasized that the outcome proved undeniably "${word.meaning}".`,
      dialogueQuestionVi: `Tính từ tiếng Anh nào diễn đạt chuẩn xác sắc thái học thuật "${word.meaning}" trong câu nhận định này?`,
      fullEn,
      translationVi: `${frame.timeVi} các đợt kiểm định thực nghiệm tiếp theo cho thấy mô hình hiện hành về bản chất vẫn ${meaningLower} bất chấp những điều chỉnh nhỏ.`,
      explanationVi:
        word.exampleNote ||
        `Tính từ "${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} mang nghĩa "${word.meaning}", kết hợp mượt với các phó từ học thuật như "fundamentally / remarkably".`,
    };
  }

  if (broadPos === 'adv') {
    const patterns = [
      `${frame.timeEn} ${frame.subjectEn} _____ re-evaluated the longitudinal dataset to address reservations raised by ${frame.partnerEn}.`,
      `Confronted with anomalous readings ${frame.placeEn}, ${frame.subjectEn} intervened _____ to preserve experimental validity.`,
    ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `hard_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} trước những phản biện chuyên sâu từ ${frame.partnerVi} ${frame.placeVi}, ${frame.subjectVi} đã rà soát lại dữ liệu theo cách "${meaningLower}".`,
      dialogueEn: `A: In what manner did ${frame.subjectEn} address the methodological discrepancy ${frame.placeEn}?\nB: The technical review noted that ${frame.subjectEn} acted "${word.meaning}" to protect data integrity.`,
      dialogueQuestionVi: `Trạng từ tiếng Anh nào thể hiện chính xác phương thức "${meaningLower}" trong văn phong khoa học này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đã đánh giá lại bộ dữ liệu dọc thời gian một cách ${meaningLower} nhằm giải đáp băn khoăn của ${frame.partnerVi}.`,
      explanationVi:
        word.exampleNote ||
        `Trạng từ "${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} có nghĩa "${word.meaning}", thường bổ nghĩa cho động từ chuyên ngành trong văn viết C1–C2.`,
    };
  }

  if (broadPos === 'noun_uncountable') {
    const isActivityGerund = /^[a-z]+ing$/i.test(cleanTerm);
    const patterns = isActivityGerund
      ? [
          `${frame.timeEn} ${frame.subjectEn} standardized the _____ procedures ${frame.placeEn} to satisfy audit criteria set by ${frame.partnerEn}.`,
          `To prevent clerical bottlenecks ${frame.placeEn}, ${frame.subjectEn} restructured the _____ workflow thoroughly.`,
        ]
      : [
          `${frame.timeEn} ${frame.subjectEn} evaluated the _____ systematically ${frame.placeEn} prior to briefing ${frame.partnerEn}.`,
          `Drawing on comparative records ${frame.placeEn}, ${frame.partnerEn} reassessed how the _____ influenced operational outcomes.`,
        ];
    const clozeEn = patterns[variantIdx % patterns.length];
    const fullEn = clozeEn.replace('_____', cleanTerm);
    return {
      id: `hard_${word.id}_${frame.id}_${variantIdx}`,
      domain: frame.domain,
      clozeEn,
      fillAnswer: cleanTerm,
      scenarioVi: `${frame.timeVi} trong quy trình chuyên môn ${frame.placeVi}, ${frame.subjectVi} chuẩn hóa và đánh giá phần "${meaningLower}" trước ${frame.partnerVi}.`,
      dialogueEn: `A: Which operational component did ${frame.subjectEn} overhaul ${frame.placeEn}?\nB: The audit highlighted the uncountable term denoting "${word.meaning}".`,
      dialogueQuestionVi: `Thuật ngữ không đếm được nào mang nghĩa "${word.meaning}" khớp với ngữ cảnh học thuật C1–C2 này?`,
      fullEn,
      translationVi: `${frame.timeVi} ${frame.subjectVi} đã chuẩn hóa và đánh giá có hệ thống phần ${meaningLower} ${frame.placeVi} trước khi trình ${frame.partnerVi}.`,
      explanationVi:
        word.exampleNote ||
        `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} là danh từ không đếm được mang nghĩa "${word.meaning}".`,
    };
  }

  // Hard Noun (C1–C2)
  const patterns = [
    `${frame.timeEn} ${frame.subjectEn} scrutinized the implications of the _____ ${frame.placeEn} before briefing ${frame.partnerEn}.`,
    `In the peer-reviewed monograph prepared ${frame.placeEn}, ${frame.subjectEn} demonstrated how the _____ reshaped disciplinary standards.`,
    `Drawing on comparative data ${frame.placeEn}, ${frame.partnerEn} contested conventional interpretations of the _____.`,
  ];
  const clozeEn = patterns[variantIdx % patterns.length];
  const fullEn = clozeEn.replace('_____', cleanTerm);
  return {
    id: `hard_${word.id}_${frame.id}_${variantIdx}`,
    domain: frame.domain,
    clozeEn,
    fillAnswer: cleanTerm,
    scenarioVi: `${frame.timeVi} trong báo cáo chuyên sâu ${frame.placeVi}, ${frame.subjectVi} phân tích tác động cốt lõi của "${meaningLower}" trước ${frame.partnerVi}.`,
    dialogueEn: `A: Which core variable anchored ${frame.subjectEn}'s theoretical critique ${frame.placeEn}?\nB: The entire analytical argument revolved around the concept meaning "${word.meaning}".`,
    dialogueQuestionVi: `Thuật ngữ/danh từ tiếng Anh nào khớp chính xác với khái niệm "${word.meaning}" trong ngữ cảnh học thuật này?`,
    fullEn,
    translationVi: `${frame.timeVi} ${frame.subjectVi} đã phân tích sâu các hệ quả của ${meaningLower} ${frame.placeVi} trước khi báo cáo ${frame.partnerVi}.`,
    explanationVi:
      word.exampleNote ||
      `"${cleanTerm}"${word.ipa ? ` (${word.ipa})` : ''} có nghĩa "${word.meaning}", được lồng ghép trong cấu trúc câu học thuật bậc C1–C2.`,
  };
}

function synthesizeScenarioByDifficulty(
  word: VocabWord,
  frame: DynamicFrame,
  difficulty: DifficultyLevel,
  variantIdx: number,
): CuratedScenario {
  if (difficulty === 'easy') {
    return synthesizeEasyScenario(word, frame, variantIdx);
  }
  if (difficulty === 'hard') {
    return synthesizeHardScenario(word, frame, variantIdx);
  }
  return synthesizeMediumScenario(word, frame, variantIdx);
}

function pickScenarioForWord(
  word: VocabWord,
  difficulty: DifficultyLevel,
  seenSet: Set<string>,
  usedDomainsInSession: Set<string>,
  fallbackIndex: number,
): { scenario: CuratedScenario; isCurated: boolean } {
  const key = normalizeTermKey(word.term);
  const curatedPool = CURATED_CONTEXT_BANK[key];

  // In offline fallback, prefer rich curated scenarios for easy/medium whenever available
  if ((difficulty === 'medium' || difficulty === 'easy') && curatedPool && curatedPool.length > 0) {
    const tier1 = curatedPool.filter(
      (s) => !seenSet.has(s.id) && !usedDomainsInSession.has(s.domain),
    );
    if (tier1.length > 0) return { scenario: shuffleArray(tier1)[0], isCurated: true };

    const tier2 = curatedPool.filter((s) => !seenSet.has(s.id));
    if (tier2.length > 0) return { scenario: shuffleArray(tier2)[0], isCurated: true };

    const tier3 = curatedPool.filter((s) => !usedDomainsInSession.has(s.domain));
    if (tier3.length > 0) return { scenario: shuffleArray(tier3)[0], isCurated: true };

    return { scenario: shuffleArray(curatedPool)[0], isCurated: true };
  }

  // Tailored CEFR A1–A2, B1–B2, or C1–C2 frame selection
  const allFrames = getFramesForDifficulty(difficulty);
  const freshFrames = allFrames.filter(
    (f) => !usedDomainsInSession.has(f.domain) && !seenSet.has(`${difficulty}_${word.id}_${f.id}`),
  );
  const framePool = freshFrames.length > 0 ? freshFrames : allFrames;
  const chosenFrame = shuffleArray(framePool)[0];
  return {
    scenario: synthesizeScenarioByDifficulty(word, chosenFrame, difficulty, fallbackIndex),
    isCurated: false,
  };
}

function formatOptionToMatchTarget(
  candidate: VocabWord,
  targetFill: string,
  targetWord: VocabWord,
): string {
  const cleanCandidate = stripParenthetical(candidate.term);
  const targetIsStrippedBe =
    isBeVerbPhrase(targetWord.term) && !/^be\s+/i.test(targetFill);

  if (targetIsStrippedBe && isBeVerbPhrase(cleanCandidate)) {
    return stripLeadingBe(cleanCandidate);
  }
  return cleanCandidate;
}

function buildSmartDistractors(
  targetWord: VocabWord,
  correctAnswer: string,
  allWords: VocabWord[],
  qType: QuestionFormat,
): string[] {
  if (qType === 'typing_context') return [];

  const unique = new Map<string, string>();
  unique.set(correctAnswer.toLowerCase(), correctAnswer);

  const targetPos = classifyBroadPos(targetWord);

  // Prefer same broad part-of-speech & kind first so learner must rely on meaning & context
  const samePos = shuffleArray(
    allWords.filter(
      (w) => w.id !== targetWord.id && w.kind === targetWord.kind && classifyBroadPos(w) === targetPos,
    ),
  );
  const sameKind = shuffleArray(
    allWords.filter(
      (w) => w.id !== targetWord.id && w.kind === targetWord.kind && classifyBroadPos(w) !== targetPos,
    ),
  );
  const otherKind = shuffleArray(
    allWords.filter((w) => w.id !== targetWord.id && w.kind !== targetWord.kind),
  );

  const orderedPool = [...samePos, ...sameKind, ...otherKind];

  for (const cand of orderedPool) {
    const formatted =
      qType === 'context_cloze'
        ? formatOptionToMatchTarget(cand, correctAnswer, targetWord)
        : stripParenthetical(cand.term);
    if (formatted && !unique.has(formatted.toLowerCase())) {
      unique.set(formatted.toLowerCase(), formatted);
    }
    if (unique.size === 4) break;
  }

  // Fallback general distractors if user has a tiny deck (< 4 words)
  const emergencyFallbacks =
    targetWord.kind === 'phrase'
      ? [
          'holding a clipboard',
          'adjusting a microphone',
          'arranging some folders',
          'pointing at a map',
        ]
      : ['brochure', 'corridor', 'counter', 'schedule'];

  for (const fb of emergencyFallbacks) {
    if (unique.size === 4) break;
    const text =
      qType !== 'context_cloze' && targetWord.kind === 'phrase' ? `be ${fb}` : fb;
    if (!unique.has(text.toLowerCase())) {
      unique.set(text.toLowerCase(), text);
    }
  }

  return shuffleArray(Array.from(unique.values()));
}

export function generateLocalContextualQuiz(params: {
  allWords: VocabWord[];
  targetWords: VocabWord[];
  mode: QuizMode;
  difficulty?: DifficultyLevel;
  seenContexts: string[];
}): { questions: QuizQuestion[]; scenarioIdsUsed: string[] } {
  const { allWords, targetWords, mode, difficulty = 'easy', seenContexts } = params;
  const seenSet = new Set(seenContexts);
  const usedDomains = new Set<string>();
  const scenarioIdsUsed: string[] = [];

  const formatCycle: QuestionFormat[] =
    mode === 'mixed'
      ? shuffleArray<QuestionFormat>([
          'context_cloze',
          'scenario_match',
          'paraphrase_nuance',
          'typing_context',
        ])
      : [mode];

  const nonce = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const questions: QuizQuestion[] = targetWords.map((word, idx) => {
    const qType = mode === 'mixed' ? formatCycle[idx % formatCycle.length] : mode;
    const { scenario, isCurated } = pickScenarioForWord(word, difficulty, seenSet, usedDomains, idx);
    usedDomains.add(scenario.domain);
    scenarioIdsUsed.push(scenario.id);

    const cleanFullTerm = stripParenthetical(word.term);
    const correctAnswer =
      qType === 'context_cloze' || qType === 'typing_context'
        ? scenario.fillAnswer
        : cleanFullTerm;

    const options = buildSmartDistractors(word, correctAnswer, allWords, qType);

    let promptTitle = 'Chọn từ/cụm từ khớp với ngữ cảnh';
    let contextSentence = scenario.clozeEn;
    // For non-curated offline fallback cloze, always include a non-leaking semantic clue so the unique answer is 100% unambiguous
    let contextSecondary = !isCurated ? buildNonLeakingHintVi(word) : '';

    if (qType === 'scenario_match') {
      promptTitle = 'Tình huống này diễn tả bằng cách nào?';
      contextSentence = scenario.scenarioVi;
      contextSecondary = '';
    } else if (qType === 'paraphrase_nuance') {
      promptTitle = 'Hiểu sắc thái qua hội thoại thực tế';
      contextSentence = scenario.dialogueEn;
      contextSecondary = scenario.dialogueQuestionVi;
    } else if (qType === 'typing_context') {
      promptTitle = 'Điền từ/cụm tiếng Anh vào chỗ trống';
      contextSentence = scenario.clozeEn;
      contextSecondary = `Gợi ý bối cảnh: ${scenario.scenarioVi}`;
    }

    const acceptedSet = new Set<string>([
      scenario.fillAnswer,
      word.term.trim(),
      cleanFullTerm,
      stripLeadingBe(cleanFullTerm),
    ]);

    // Also accept parenthetical alias like "groceries" for "article of food (= groceries)"
    const aliasMatch = word.term.match(/\(\s*=\s*([^)]+)\)/);
    if (aliasMatch?.[1]) {
      acceptedSet.add(aliasMatch[1].trim());
    }

    return {
      id: `q_${nonce}_${idx}_${word.id}`,
      wordId: word.id,
      targetTerm: word.term,
      targetIpa: word.ipa,
      targetMeaning: word.meaning,
      questionType: qType,
      difficulty,
      contextDomain: scenario.domain,
      promptTitle,
      contextSentence,
      contextSecondary,
      options,
      correctAnswer,
      acceptedAnswers: Array.from(acceptedSet).filter(Boolean),
      fullEnglishSentence: scenario.fullEn,
      vietnameseTranslation: scenario.translationVi,
      explanation: scenario.explanationVi,
    };
  });

  return {
    questions: shuffleArray(questions),
    scenarioIdsUsed,
  };
}
