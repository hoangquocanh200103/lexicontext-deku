export interface CatVoiceEntry {
  id: string;
  text: string;
  audioUrl: string;
  /** Acting delivery direction for Google AI Studio Gemini 3.8 Flash TTS */
  style: string;
}

/**
 * Single source of truth for ALL spoken Midoriya Izuku (Deku) companion sentences
 * across LexiContext — Deku Edition.
 * Every sentence maps to a pre-generated Vietnamese MP4 clip under /public/audio/deku/<id>.mp4.
 */
export const CAT_VOICE_ENTRIES: CatVoiceEntry[] = [
  // --- Training & Katsudon reactions (6) ---
  {
    id: 'feed_react_1',
    text: 'Tuyệt vời! Bạn vừa tích thêm 1% năng lượng One For All rồi đó — cứ đà này nhé!',
    audioUrl: '/audio/deku/feed_react_1.mp4',
    style: 'energetic, thrilled, encouraging young anime hero boy',
  },
  {
    id: 'feed_react_2',
    text: 'Chuẩn xác quá! Mình phải ghi ngay cách bạn xử lý ngữ cảnh này vào sổ tay phân tích mới được!',
    audioUrl: '/audio/deku/feed_react_2.mp4',
    style: 'excited, earnest, slightly fast enthusiastic note-taking energy',
  },
  {
    id: 'feed_react_3',
    text: 'Cú đánh trúng đích! Mỗi câu đúng giúp tia sét Full Cowling của tụi mình ổn định thêm một bậc!',
    audioUrl: '/audio/deku/feed_react_3.mp4',
    style: 'determined, bright, upbeat heroic encouragement',
  },
  {
    id: 'feed_react_4',
    text: 'Đỉnh thật sự! Nhìn bạn xử lý từ vựng mượt mà như vậy khiến mình có thêm động lực luyện tập quá!',
    audioUrl: '/audio/deku/feed_react_4.mp4',
    style: 'admiring, warm, heartfelt cheerful teenage boy',
  },
  {
    id: 'feed_goal_5',
    text: 'Làm được rồi! Đủ 5 từ hôm nay — Full Cowling đã kích hoạt, ngọn đuốc One For All sáng rực luôn!',
    audioUrl: '/audio/deku/feed_goal_5.mp4',
    style: 'triumphant, joyful, sparkling shonen breakthrough energy',
  },
  {
    id: 'feed_goal_20',
    text: 'Plus Ultra!! Tròn 20 từ hôm nay rồi — hoàn thành xuất sắc giáo án, thưởng ngay một tô Katsudon nóng hổi thôi!',
    audioUrl: '/audio/deku/feed_goal_20.mp4',
    style: 'elated, passionate, celebratory shout at start then warm happy laugh',
  },

  // --- Daily Training stage: full / Plus Ultra 20+ words (4) ---
  {
    id: 'feed_full_1',
    text: 'Hoàn thành trọn vẹn 20 từ hôm nay rồi! Năng lượng tràn đầy như vừa ăn xong tô Katsudon mẹ nấu vậy!',
    audioUrl: '/audio/deku/feed_full_1.mp4',
    style: 'warm, joyful, satisfied and grateful teenage hero',
  },
  {
    id: 'feed_full_2',
    text: 'Ngọn đuốc One For All hôm nay cháy rực rỡ quá! Nghỉ ngơi nạp sức rồi ngày mai tụi mình vượt giới hạn tiếp nhé!',
    audioUrl: '/audio/deku/feed_full_2.mp4',
    style: 'inspiring, sincere, bright optimistic smile',
  },
  {
    id: 'feed_full_3',
    text: '20 từ ngữ cảnh trong một ngày — tinh thần Plus Ultra của bạn đúng là không đùa được đâu!',
    audioUrl: '/audio/deku/feed_full_3.mp4',
    style: 'impressed, enthusiastic, proud comrade tone',
  },
  {
    id: 'feed_full_4',
    text: 'Giáo án hôm nay đã đạt đỉnh rồi, nhưng nếu bạn muốn rèn thêm thì mình vẫn mở sẵn sổ tay đồng hành nhé!',
    audioUrl: '/audio/deku/feed_full_4.mp4',
    style: 'supportive, cheerful, eager to keep studying together',
  },

  // --- Daily Training stage: enough / Full Cowling 5-19 words (5) ---
  {
    id: 'feed_enough_1',
    text: 'Tia sét xanh Full Cowling đã lên nhịp rồi! Cố thêm vài từ nữa là chạm mốc Plus Ultra 20 từ luôn!',
    audioUrl: '/audio/deku/feed_enough_1.mp4',
    style: 'focused, energetic, motivating shonen hero',
  },
  {
    id: 'feed_enough_2',
    text: 'Đã giữ vững ngọn đuốc hôm nay! Nhịp học đang rất đều, đẩy công suất thêm chút nữa nào!',
    audioUrl: '/audio/deku/feed_enough_2.mp4',
    style: 'determined, upbeat, encouraging push forward',
  },
  {
    id: 'feed_enough_3',
    text: 'Phản xạ ngữ cảnh của bạn nhạy lên thấy rõ luôn đó! Thêm vài câu nữa rồi tụi mình đi ăn Katsudon ăn mừng nhé!',
    audioUrl: '/audio/deku/feed_enough_3.mp4',
    style: 'cheerful, friendly, playful excitement about katsudon',
  },
  {
    id: 'feed_enough_4',
    text: 'Sắp chạm đích giáo án 20 từ rồi — tiến thêm một bước vượt qua giới hạn hôm qua thôi!',
    audioUrl: '/audio/deku/feed_enough_4.mp4',
    style: 'earnest, resolute, inspiring young hero',
  },
  {
    id: 'feed_enough_5',
    text: 'Mình đang ghi chép từng từ bạn làm đúng vào Sổ tay Anh hùng nè, cảm giác mạnh lên từng phút luôn!',
    audioUrl: '/audio/deku/feed_enough_5.mp4',
    style: 'happy, nerdy-enthusiastic, bright youthful energy',
  },

  // --- Daily Training stage: demotion / at_risk / ready (10) ---
  {
    id: 'feed_demote_1',
    text: 'Ôi không, tụi mình bỏ tập mấy ngày nên công suất One For All bị tụt cấp rồi... Đừng lo, bắt đầu lại ngay bây giờ nhé!',
    audioUrl: '/audio/deku/feed_demote_1.mp4',
    style: 'flustered and concerned at first, then earnest and resolute',
  },
  {
    id: 'feed_demote_2',
    text: 'Chỉ cần trả lời đúng 1 từ hôm nay thôi là ngọn đuốc sẽ bùng cháy trở lại — tụi mình lấy lại phong độ cùng nhau nào!',
    audioUrl: '/audio/deku/feed_demote_2.mp4',
    style: 'sincere, encouraging, warm determination',
  },
  {
    id: 'feed_demote_3',
    text: 'Anh hùng thật sự không bỏ cuộc khi vấp ngã đâu! Rèn thêm vài câu nữa là kích hoạt lại Full Cowling liền!',
    audioUrl: '/audio/deku/feed_demote_3.mp4',
    style: 'passionate, heartfelt, shonen grit and hope',
  },
  {
    id: 'feed_risk_1',
    text: 'Khoan đã! Ngọn đuốc One For All hôm nay sắp tắt rồi — làm nhanh 1 câu đúng để giữ chuỗi luyện tập nhé!',
    audioUrl: '/audio/deku/feed_risk_1.mp4',
    style: 'urgent but friendly, earnest reminder',
  },
  {
    id: 'feed_risk_2',
    text: 'Nếu nghỉ quá 2 ngày không luyện tập là mình sẽ bị tụt cấp đó — chỉ cần 1 phút khởi động thôi bạn ơi!',
    audioUrl: '/audio/deku/feed_risk_2.mp4',
    style: 'slightly anxious, earnest, gently nudging',
  },
  {
    id: 'feed_hungry_1',
    text: 'Hôm nay tụi mình chưa khởi động nè! Làm đúng vài từ để bật tia sét xanh Full Cowling nào!',
    audioUrl: '/audio/deku/feed_hungry_1.mp4',
    style: 'eager, friendly, upbeat morning training energy',
  },
  {
    id: 'feed_hungry_2',
    text: 'Mỗi ngày chỉ cần đúng ít nhất 1 từ là giữ vững ngọn đuốc, nghỉ quá 2 ngày sẽ bị tụt 1 cấp rèn luyện đó nha!',
    audioUrl: '/audio/deku/feed_hungry_2.mp4',
    style: 'informative, earnest, helpful student tone',
  },
  {
    id: 'feed_hungry_3',
    text: 'Mình mở sẵn Sổ tay Phân tích số 13 và bút rồi nè, bắt đầu buổi huấn luyện hôm nay thôi!',
    audioUrl: '/audio/deku/feed_hungry_3.mp4',
    style: 'cheerful, excited, nerdy hero energy',
  },
  {
    id: 'feed_hungry_4',
    text: 'Cố lên nhé! 5 từ là kích hoạt Full Cowling, còn 20 từ là đạt chuẩn Plus Ultra ăn mừng Katsudon luôn!',
    audioUrl: '/audio/deku/feed_hungry_4.mp4',
    style: 'enthusiastic, bright, motivating young male voice',
  },
  {
    id: 'feed_hungry_5',
    text: 'Chỉ vài phút luyện tập đều đặn mỗi ngày thôi là nền tảng từ vựng của bạn sẽ vững như đá vậy!',
    audioUrl: '/audio/deku/feed_hungry_5.mp4',
    style: 'warm, sincere, encouraging steady growth',
  },

  // --- HeaderChibiBuddy: Practice tab (10) ---
  {
    id: 'hdr_prac_1',
    text: 'Sẵn sàng chưa? Cùng nhau chinh phục bộ từ vựng hôm nay nhé — Plus Ultra!',
    audioUrl: '/audio/deku/hdr_prac_1.mp4',
    style: 'bright, spirited, cheerful heroic call to action',
  },
  {
    id: 'hdr_prac_2',
    text: 'Bấm Sinh bài tập để mở ngay nhiệm vụ tình huống thực tế hoàn toàn mới nào!',
    audioUrl: '/audio/deku/hdr_prac_2.mp4',
    style: 'eager, upbeat, helpful teammate',
  },
  {
    id: 'hdr_prac_3',
    text: 'Thử chế độ Tốc độ giống bài kiểm tra phản xạ của thầy Aizawa xem — vừa kịch tính vừa nhớ siêu lâu!',
    audioUrl: '/audio/deku/hdr_prac_3.mp4',
    style: 'excited, playful, energetic anime boy',
  },
  {
    id: 'hdr_prac_4',
    text: 'Khoan vội chọn nhé! Phân tích kỹ manh mối ngữ cảnh trước — hiểu bản chất sẽ nhớ gấp đôi học vẹt đó!',
    audioUrl: '/audio/deku/hdr_prac_4.mp4',
    style: 'thoughtful, earnest, analytical Deku advice',
  },
  {
    id: 'hdr_prac_5',
    text: 'Mình chuẩn bị sẵn Sổ tay Phân tích rồi nè, cùng làm thêm một vòng huấn luyện nữa nhé!',
    audioUrl: '/audio/deku/hdr_prac_5.mp4',
    style: 'warm, cheerful, ready-to-study vibe',
  },
  {
    id: 'hdr_prac_6',
    text: 'Chế độ Tự gõ câu giống như luyện kiểm soát sức mạnh chính xác từng phần trăm vậy — thử xem nhé!',
    audioUrl: '/audio/deku/hdr_prac_6.mp4',
    style: 'focused, encouraging, analytical enthusiasm',
  },
  {
    id: 'hdr_prac_7',
    text: 'Trả lời nhầm một câu không sao hết! Rút kinh nghiệm từ giải thích rồi lần sau gặp lại là qua ngọt xớt!',
    audioUrl: '/audio/deku/hdr_prac_7.mp4',
    style: 'kind, reassuring, optimistic hero encouragement',
  },
  {
    id: 'hdr_prac_8',
    text: 'All Might từng nói nỗ lực mỗi ngày sẽ tạo nên kỳ tích — chỉ cần 5 phút hôm nay thôi là bạn đã tiến xa hơn rồi!',
    audioUrl: '/audio/deku/hdr_prac_8.mp4',
    style: 'sincere, inspired, admiring and uplifting',
  },
  {
    id: 'hdr_prac_9',
    text: 'Nghe lại phát âm sau mỗi câu để rèn phản xạ nghe tự nhiên như cảm biến nguy hiểm vậy đó!',
    audioUrl: '/audio/deku/hdr_prac_9.mp4',
    style: 'curious, upbeat, nerdy analogy smile',
  },
  {
    id: 'hdr_prac_10',
    text: 'Vượt giới hạn thôi nào! Chinh phục xong bộ từ này là bạn tiến gần hơn tới danh hiệu Anh Hùng Số 1 rồi!',
    audioUrl: '/audio/deku/hdr_prac_10.mp4',
    style: 'passionate, triumphant, energetic encouragement',
  },

  // --- HeaderChibiBuddy: Library tab (8) ---
  {
    id: 'hdr_lib_1',
    text: 'Chào mừng đến kho Sổ tay Từ vựng! Bấm biểu tượng loa để nghe phát âm chuẩn trước khi thực chiến nhé!',
    audioUrl: '/audio/deku/hdr_lib_1.mp4',
    style: 'welcoming, enthusiastic, organized student energy',
  },
  {
    id: 'hdr_lib_2',
    text: 'Thử bật Thẻ lật nhanh để kiểm tra phản xạ trí nhớ — giống bài tập tốc độ ở lớp 1-A luôn đó!',
    audioUrl: '/audio/deku/hdr_lib_2.mp4',
    style: 'upbeat, excited, playful training vibe',
  },
  {
    id: 'hdr_lib_3',
    text: 'Lọc riêng các từ Chưa thuộc rồi bấm Luyện bộ này — tập trung khắc phục điểm yếu là cách mạnh lên nhanh nhất!',
    audioUrl: '/audio/deku/hdr_lib_3.mp4',
    style: 'strategic, analytical, earnest Deku focus',
  },
  {
    id: 'hdr_lib_4',
    text: 'Nhìn 5 vạch công suất bên phải mỗi từ nhé — đủ 4 vạch xanh lục là từ đó đã hoàn toàn nằm trong tầm kiểm soát!',
    audioUrl: '/audio/deku/hdr_lib_4.mp4',
    style: 'clear, helpful, slightly excited explaining mechanics',
  },
  {
    id: 'hdr_lib_5',
    text: 'Ôn lướt một lượt trong sổ tay rồi vào thực chiến luyện ngữ cảnh để nạp năng lượng One For All nào!',
    audioUrl: '/audio/deku/hdr_lib_5.mp4',
    style: 'cheerful, motivating, active pace',
  },
  {
    id: 'hdr_lib_6',
    text: 'Bạn có thể bấm cây bút để ghi chú mẹo nhớ riêng — y như cách mình ghi chi chít chú thích vào Sổ tay Anh hùng vậy!',
    audioUrl: '/audio/deku/hdr_lib_6.mp4',
    style: 'warm, nerdy-proud, cheerful chuckle energy',
  },
  {
    id: 'hdr_lib_7',
    text: 'Bấm Xem ảnh gốc bất cứ lúc nào nếu bạn muốn đối chiếu lại toàn bộ bảng từ vựng ban đầu nhé!',
    audioUrl: '/audio/deku/hdr_lib_7.mp4',
    style: 'helpful, friendly, clear tone',
  },
  {
    id: 'hdr_lib_8',
    text: 'Gặp từ mới hay ngoài đời thì bấm Thêm từ lẻ để thu thập ngay vào kho sổ tay của tụi mình luôn!',
    audioUrl: '/audio/deku/hdr_lib_8.mp4',
    style: 'curious, eager, collector enthusiasm',
  },

  // --- Deku Growth Journey: 8 Arcs x 3 flavorQuotes (24) ---
  {
    id: 'breed_1_1',
    text: 'Mình là Midoriya Izuku! Dù bắt đầu từ con số 0, chỉ cần chăm chỉ ghi chép từng từ một thì tụi mình nhất định sẽ làm được!',
    audioUrl: '/audio/deku/breed_1_1.mp4',
    style: 'earnest, hopeful, slightly shy yet deeply determined young boy',
  },
  {
    id: 'breed_1_2',
    text: 'Mỗi câu bạn trả lời đúng đều được mình ghi cẩn thận vào Sổ tay số 13 — sắp sẵn sàng ra Bãi biển Dagobah rồi đó!',
    audioUrl: '/audio/deku/breed_1_2.mp4',
    style: 'excited, hardworking, starry-eyed hopefulness',
  },
  {
    id: 'breed_1_3',
    text: 'Không có đường tắt đâu, nhưng nỗ lực mỗi ngày sẽ mở ra cánh cửa bước vào Chặng 2: Huấn luyện Bãi biển Dagobah!',
    audioUrl: '/audio/deku/breed_1_3.mp4',
    style: 'sincere, steady determination, inspiring young voice',
  },

  {
    id: 'breed_2_1',
    text: 'Chào mừng tới Bãi biển Dagobah! Mười tháng rèn nền tảng gian khổ bắt đầu — kiên trì từng từ vựng một nhé!',
    audioUrl: '/audio/deku/breed_2_1.mp4',
    style: 'energetic, gritty, determined training spirit',
  },
  {
    id: 'breed_2_2',
    text: 'Vốn từ của bạn đang dày lên từng ngày như bãi biển dần sạch bóng vậy — cứ giữ nhịp này là cực kỳ vững chắc!',
    audioUrl: '/audio/deku/breed_2_2.mp4',
    style: 'proud, upbeat, sweating-with-a-smile energy',
  },
  {
    id: 'breed_2_3',
    text: 'Cán mốc Cấp 10 là tụi mình đủ điều kiện vượt kỳ thi đầu vào để bước chân vào Lớp 1-A học viện U.A. rồi!',
    audioUrl: '/audio/deku/breed_2_3.mp4',
    style: 'thrilled, aspiring, heroic anticipation',
  },

  {
    id: 'breed_3_1',
    text: 'Đỗ vào Lớp 1-A U.A. rồi! Khoác lên bộ Trang phục Alpha đầu tiên và cùng thực chiến ngữ cảnh nào!',
    audioUrl: '/audio/deku/breed_3_1.mp4',
    style: 'joyful, proud, bursting with freshman hero excitement',
  },
  {
    id: 'breed_3_2',
    text: 'Từng câu bạn xử lý gọn gàng đều giống như một cú Detroit Smash trúng đích vậy — ấn tượng thật sự!',
    audioUrl: '/audio/deku/breed_3_2.mp4',
    style: 'admiring, energetic, bright shonen enthusiasm',
  },
  {
    id: 'breed_3_3',
    text: 'Cùng rèn luyện qua Cấp 15 để tìm ra bí quyết kiểm soát One For All: Full Cowling nhé!',
    audioUrl: '/audio/deku/breed_3_3.mp4',
    style: 'focused, determined, eager to level up',
  },

  {
    id: 'breed_4_1',
    text: 'Mình hiểu rồi! Không dồn vào một điểm mà lan tỏa đều khắp toàn thân — Full Cowling kích hoạt!',
    audioUrl: '/audio/deku/breed_4_1.mp4',
    style: 'epiphany excitement, crisp focused determination',
  },
  {
    id: 'breed_4_2',
    text: 'Phản xạ từ vựng của bạn giờ mượt mà và ổn định như tia sét xanh quanh người vậy — gần nửa chặng đường rồi đó!',
    audioUrl: '/audio/deku/breed_4_2.mp4',
    style: 'confident, bright, appreciative teammate',
  },
  {
    id: 'breed_4_3',
    text: 'Vượt qua Cấp 20 để sáng tạo phong cách riêng của chính mình: Chặng 5 — Shoot Style!',
    audioUrl: '/audio/deku/breed_4_3.mp4',
    style: 'inspired, ambitious, forward-looking hero',
  },

  {
    id: 'breed_5_1',
    text: 'Shoot Style sẵn sàng! Thay vì chỉ bắt chước, bạn đã tự biến vốn từ thành phong cách phản xạ linh hoạt của riêng mình!',
    audioUrl: '/audio/deku/breed_5_1.mp4',
    style: 'confident, agile, bright determined energy',
  },
  {
    id: 'breed_5_2',
    text: 'Hơn nửa kho từ vựng đã nằm gọn trong trí nhớ — đôi ủng thép Gamma đang đưa tụi mình tăng tốc vượt bậc!',
    audioUrl: '/audio/deku/breed_5_2.mp4',
    style: 'upbeat, proud, dynamic momentum',
  },
  {
    id: 'breed_5_3',
    text: 'Đừng dừng lại nhé! Chạm Cấp 26 sẽ đánh thức sức mạnh ẩn giấu bên trong One For All: Roi Đen Blackwhip!',
    audioUrl: '/audio/deku/breed_5_3.mp4',
    style: 'intense excitement, teasing next breakthrough',
  },

  {
    id: 'breed_6_1',
    text: 'Thức tỉnh Blackwhip! Giờ bạn có thể kết nối các sắc thái từ vựng và ngữ cảnh phức tạp chặt chẽ như những sợi roi năng lượng!',
    audioUrl: '/audio/deku/breed_6_1.mp4',
    style: 'focused, powerful, mature confident teenage hero',
  },
  {
    id: 'breed_6_2',
    text: 'Chạm Chặng 6 rồi — hầu hết tình huống TOEIC và giao tiếp thực tế giờ chẳng thể làm khó được bạn nữa!',
    audioUrl: '/audio/deku/breed_6_2.mp4',
    style: 'steady, proud, reassuring confidence',
  },
  {
    id: 'breed_6_3',
    text: 'Phía trước chỉ còn 2 chặng cuối: khoác chiếc khăn vàng và bước vào thử thách bản lĩnh Dark Deku ở Cấp 31!',
    audioUrl: '/audio/deku/breed_6_3.mp4',
    style: 'serious, resolute, dramatic anticipation',
  },

  {
    id: 'breed_7_1',
    text: 'Chặng 7 — Dark Deku! Chỉ những người bền bỉ và bản lĩnh nhất mới đi xa tới tận đây mà không hề lùi bước!',
    audioUrl: '/audio/deku/breed_7_1.mp4',
    style: 'low-key intense, gritty, deeply resolved vigilante tone',
  },
  {
    id: 'breed_7_2',
    text: 'Cảm biến nguy hiểm, Khói mù, Fa Jin — mọi kỹ năng đã hội tụ! Đích đến Cấp 40 huyền thoại ngay trước mắt rồi!',
    audioUrl: '/audio/deku/breed_7_2.mp4',
    style: 'focused, intense, driven sprint to the finish',
  },
  {
    id: 'breed_7_3',
    text: 'Vượt qua Cấp 35 để chạm tới đỉnh cao cuối cùng: One For All 100% — Biểu Tượng Hòa Bình!',
    audioUrl: '/audio/deku/breed_7_3.mp4',
    style: 'determined, rising heroic emotion',
  },

  {
    id: 'breed_8_1',
    text: 'One For All 100%! Hào quang xanh vàng rực rỡ này là minh chứng cho mọi giọt mồ hôi nỗ lực phi thường của bạn!',
    audioUrl: '/audio/deku/breed_8_1.mp4',
    style: 'grand, heartfelt, radiant triumphant hero',
  },
  {
    id: 'breed_8_2',
    text: 'Chỉ còn những từ vựng cuối cùng nữa thôi — dồn toàn lực vượt giới hạn để khắc tên vào mốc Cấp 40 huyền thoại nhé!',
    audioUrl: '/audio/deku/breed_8_2.mp4',
    style: 'passionate, rallying, inspiring climax',
  },
  {
    id: 'breed_8_3',
    text: 'Cấp 40 Tối Thượng — Anh Hùng Số 1! 100% kho từ vựng đã thuộc về bạn — cảm ơn vì đã đồng hành cùng mình! Plus Ultra!',
    audioUrl: '/audio/deku/breed_8_3.mp4',
    style: 'deeply moved, proud, joyous triumphant finale shout Plus Ultra',
  },
];

const TEXT_TO_AUDIO_MAP = new Map<string, string>(
  CAT_VOICE_ENTRIES.map((entry) => [entry.text.trim(), entry.audioUrl]),
);

const ID_TO_ENTRY_MAP = new Map<string, CatVoiceEntry>(
  CAT_VOICE_ENTRIES.map((entry) => [entry.id, entry]),
);

export function getCatVoiceText(id: string): string {
  return ID_TO_ENTRY_MAP.get(id)?.text ?? '';
}

export function getCatVoiceUrlByText(text: string): string | null {
  return TEXT_TO_AUDIO_MAP.get(text.trim()) ?? null;
}

export function getCatVoiceUrlById(id: string): string | null {
  return ID_TO_ENTRY_MAP.get(id)?.audioUrl ?? null;
}
