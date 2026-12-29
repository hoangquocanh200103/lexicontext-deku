export interface RawToeicList {
  num: number;
  title: string;
  description: string;
  rows: string;
}

export const TOEIC_RAW_PART_1: RawToeicList[] = [
  {
    num: 1,
    title: '01. Văn phòng & Du lịch công tác',
    description: '55 từ vựng TOEIC nền tảng về văn phòng, kế toán, sân bay, khách sạn và giao dịch công tác (List 1).',
    rows: `accountant|n|/əˈkaʊn.tənt/|kế toán|My accountant takes care of my taxes.
airport|n|/ˈeə.pɔːt/|sân bay|Security checks have become really strict at the airport.
applicant|n|/ˈæp.lɪ.kənt/|ứng viên|Many applicants simply don't meet hiring requirements.
attendant|n|/əˈten.dənt/|người phục vụ|He was promoted from bellhop to room service attendant.
bicycle|n|/ˈbaɪ.sɪ.kəl/|xe đạp|She decided to ride her bicycle to work to reduce pollution.
brochure|n|/ˈbrəʊ.ʃər/|tờ gấp quảng cáo|Enclosed is a brochure that highlights the benefits.
cafeteria|n|/ˌkæf.əˈtɪə.ri.ə/|quán ăn tự phục vụ|Employees have four salads to choose from in the company cafeteria.
caller|n|/ˈkɔː.lər/|người đang gọi điện cho bạn|A special advice line was swamped by hundreds of callers.
candidate|n|/ˈkæn.dɪ.dət/|ứng cử viên|She is a strong candidate for the project management position.
chef|n|/ʃef/|đầu bếp|The head chef runs the hotel kitchen with strict efficiency.
clerk|n|/klɑːrk/|nhân viên bán hàng|Take your purchases to the clerk, and he will wrap them.
client|n|/ˈklaɪənt/|khách hàng|We always aim to give our clients personal attention.
cloth|n|/klɒθ/|cái khăn|Use a soft cloth to clean the screen of your laptop.
conference|n|/ˈkɒn.fər.əns/|hội nghị, hội thảo|Most of the department attended the technology conference.
correctly|adv|/kəˈrekt.li/|một cách chính xác, đúng đắn|I believe the board is handling the matter correctly.
deadline|n|/ˈded.laɪn/|hạn chót|If you miss the deadline your application cannot be considered.
downtown|n|/ˌdaʊnˈtaʊn/|khu vực trung tâm của thành phố|The hotel is situated two miles north of downtown.
e-book|n|/ˈiː.bʊk/|sách điện tử|Shortly after your purchase, this e-book will be emailed to you.
elevator|n|/ˈel.ɪ.veɪ.tər/|thang máy|I took the elevator to her office on the fourteenth floor.
enclose|v|/ɪnˈkləʊz/|vây quanh, rào quanh|The park that encloses the monument has recently been enlarged.
fare|n|/feər/|tiền xe, tiền vé|Bus fares in the capital will rise from next month.
fax|v|/fæks/|gửi bằng máy fax|Please fax me a copy of your passport.
goods|n|/ɡʊdz/|hàng hóa, mặt hàng|There is a 25% discount on all electrical goods.
infer|v|/ɪnˈfɜːr/|suy ra, phỏng đoán|Readers are left to infer the author's true intentions.
invoice|n|/ˈɪn.vɔɪs/|hóa đơn|Payment will be made within 28 days after receipt of the invoice.
lease|v|/liːs/|thuê|We lease all our computer equipment.
lobby|n|/ˈlɒb.i/|tiền sảnh (của khách sạn)|Have a seat in the lobby and I'll fetch you when the cab arrives.
logical|adj|/ˈlɒdʒ.ɪ.kəl/|theo logic, hợp lý|There may be a perfectly logical explanation for her absences.
luggage|n|/ˈlʌɡ.ɪdʒ/|hành lý|Only one item of luggage is allowed in the main cabin.
memo|n|/ˈmem.əʊ/|giấy ghi chú|The director sent a brief memo about the updated policy.
mister|n|/ˈmɪs.tər/|ông (xưng hô lịch sự với nam giới)|Excuse me, Mister, could you tell me the way to the station?
noon|n|/nuːn/|giữa trưa|The conference opens at 12 noon on Saturday.
notify|v|/ˈnəʊ.tɪ.faɪ/|thông báo, cho biết|Please notify HR if your contact information changes.
o'clock|adv|/əˈklɒk/|giờ trong ngày|The annual meeting starts promptly at nine o'clock.
preview|n|/ˈpriː.vjuː/|sự xem trước, sự duyệt trước|Click here for an exclusive preview of our new products.
publish|v|/ˈpʌb.lɪʃ/|xuất bản, công bố, đăng tải|The names of the winners will be published in June.
receipt|n|/rɪˈsiːt/|biên lai|If you've got your receipt you can usually exchange the goods.
reception|n|/rɪˈsep.ʃən/|sự đón tiếp, tiệc chiêu đãi|Soft drinks will be served during the reception.
refund|v|/rɪˈfʌnd/|hoàn tiền|The office refunded my business travel expenses.
rental|n|/ˈren.təl/|sự cho thuê|Property rental is quite expensive here.
reservation|n|/ˌrez.əˈveɪ.ʃən/|sự đặt trước|Please confirm your reservation in writing by Friday.
seminar|n|/ˈsem.ɪ.nɑːr/|buổi hội thảo, buổi thảo luận chuyên đề|I'm giving a seminar on the latest developments next week.
shipment|n|/ˈʃɪp.mənt/|sự giao hàng|A shipment of urgent medical supplies is expected soon.
sincerely|adv|/sɪnˈsɪə.li/|một cách chân thành|I sincerely believe that this is the right decision.
sometime|adv|/ˈsʌm.taɪm/|một lúc nào đó|We really should meet sometime soon to discuss the details.
subscription|n|/səbˈskrɪp.ʃən/|phí đăng ký, phí thuê bao; sự đăng ký dài hạn|An annual subscription to the magazine costs £32.50.
subway|n|/ˈsʌb.weɪ/|đường hầm|He ran through the pedestrian subway.
supervisor|n|/ˈsuː.pə.vaɪ.zər/|người giám sát|Discuss your leave request with your immediate supervisor.
technician|n|/tekˈnɪʃ.ən/|kỹ thuật viên|The IT technician fixed my computer in less than an hour.
traveler|n|/ˈtræv.əl.ər/|khách du lịch|Independent travelers often avoid the most touristy spots.
vacation|n|/veɪˈkeɪ.ʃən/|kỳ nghỉ|She took wonderful photos on the final day of her vacation.
waiter|n|/ˈweɪ.tər/|nhân viên phục vụ (nam giới)|The waiter politely recommended the daily specials.
warranty|n|/ˈwɒr.ən.ti/|sự bảo hành|The laptop can be repaired for free if it's still under warranty.
website|n|/ˈweb.saɪt/|trang web|This website is currently under construction.
workshop|n|/ˈwɜːk.ʃɒp/|phân xưởng|The furniture is handmade in a small workshop behind the store.`,
  },
  {
    num: 2,
    title: '02. Hội nghị, Dịch vụ & Thương mại',
    description: '55 từ vựng TOEIC về hội nghị, đặt lịch, thiết bị, mua sắm và dịch vụ khách hàng (List 2).',
    rows: `admission|n|/ədˈmɪʃ.ən/|sự nhận vào, sự thu nạp; sự thú nhận|Museum members receive free admission to all special exhibitions.
airplane|n|/ˈeə.pleɪn/|máy bay|Traveling by airplane is the fastest way to attend conferences.
appliance|n|/əˈplaɪ.əns/|máy móc, thiết bị|Modern appliances make housework much easier.
assignment|n|/əˈsaɪn.mənt/|một dự án hoặc nhiệm vụ|His two-year assignment to the Mexico office starts in September.
attendee|n|/əˌtenˈdiː/|người tham gia, người tham dự|The show attracted nearly 90,000 attendees.
birthday|n|/ˈbɜːθ.deɪ/|sinh nhật|Steve made a cake on his birthday for his colleagues.
cabinet|n|/ˈkæb.ɪ.nət/|tủ có nhiều ngăn|Office supplies are stored in the wooden cabinets near the copier.
café|n|/ˈkæf.eɪ/|quán cà phê|There's a little café on the corner that serves very good coffee.
cellphone|n|/ˈsel.fəʊn/|điện thoại di động|Cellphones have become an indispensable part of our everyday lives.
clue|n|/kluː/|gợi ý, manh mối|The latest sales figures provide valuable clues about consumer trends.
compact|adj|/kəmˈpækt/|nhỏ gọn, gọn ghẽ|The newer cameras have a flatter, more compact design.
comprehension|n|/ˌkɒm.prɪˈhen.ʃən/|sự hiểu, sự lĩnh hội|He has no comprehension of the size of the problem.
contradict|v|/ˌkɒn.trəˈdɪkt/|nói ngược lại, mâu thuẫn với|The new market report directly contradicts last year's findings.
convenient|adj|/kənˈviː.ni.ənt/|tiện lợi, thuận tiện|Our local shop has very convenient opening hours.
coupon|n|/ˈkuː.pɒn/|phiếu mua hàng, phiếu giảm giá|Clip this coupon for $10 off your next purchase.
coworker|n|/ˌkəʊˈwɜː.kər/|đồng nghiệp|She collaborated closely with her coworkers to complete the report.
cruise|n|/kruːz/|cuộc du ngoạn biển bằng tàu|They've just set off on a round-the-world cruise.
dentist|n|/ˈden.tɪst/|bác sĩ nha khoa|You should have your teeth checked by a dentist twice a year.
depart|v|/dɪˈpɑːt/|rời đi, khởi hành|Please leave your keys at reception before you depart.
destination|n|/ˌdes.tɪˈneɪ.ʃən/|điểm đến|The shipment should arrive at its destination in three days.
dine|v|/daɪn/|ăn tối|We decided to dine at the new Italian restaurant downtown.
electrical|adj|/ɪˈlek.trɪ.kəl/|thuộc về điện|An unexpected surge in electrical power caused the computer to crash.
exit|v|/ˈeɡ.zɪt/|rời đi|Please exit the theatre by the side doors.
explanatory|adj|/ɪkˈsplæn.ə.tər.i/|để giải thích hoặc làm rõ|The explanatory notes attached to the entry form were very well done.
garage|n|/ɡəˈrɑːʒ/|nhà xe, ga-ra|We've just had a new garage built at great expense.
identification|n|/aɪˌden.tɪ.fɪˈkeɪ.ʃən/|giấy tờ nhận dạng|We were asked to show identification at the airport check-in.
inference|n|/ˈɪn.fər.əns/|kết luận, sự suy luận|The value of data depends on our skill in drawing inferences from it.
instructor|n|/ɪnˈstrʌk.tər/|người hướng dẫn|All classes are taught by a certified instructor.
inventory|n|/ˈɪn.vən.tər.i/|bản kiểm kê|The store manager conducts an inventory at the end of each month.
keyboard|n|/ˈkiː.bɔːd/|bàn phím máy tính|The computer comes with a wireless mouse and keyboard.
laptop|n|/ˈlæp.tɒp/|máy tính xách tay|I opened my laptop and started typing.
mall|n|/mɔːl/|trung tâm thương mại, trung tâm mua sắm|There are plans to build a new mall in the middle of town.
manual|n|/ˈmæn.ju.əl/|sách hướng dẫn|The computer comes with a comprehensive owner's manual.
media|n|/ˈmiː.di.ə/|phương tiện truyền thông đại chúng|The news media reported extensively on the story.
medication|n|/ˌmed.ɪˈkeɪ.ʃən/|thuốc thang, dược phẩm|He talked with his doctor about changing his medication.
merchandise|n|/ˈmɜː.tʃən.daɪz/|hàng hóa|These tokens can be exchanged for merchandise in any of our stores.
obtain|v|/əbˈteɪn/|đạt được, có được|I finally managed to obtain a copy of the report.
occupation|n|/ˌɒk.jʊˈpeɪ.ʃən/|nghề nghiệp|The college provides training in a wide range of occupations.
outdoor|adj|/ˌaʊtˈdɔːr/|ngoài trời|We offer our guests a wide range of outdoor activities.
oval|n|/ˈəʊ.vəl/|hình trái xoan, hình bầu dục|The company logo is a blue oval with its name in the middle.
passport|n|/ˈpɑːs.pɔːt/|hộ chiếu|International travelers must present their passports at check-in.
postpone|v|/pəʊstˈpəʊn/|trì hoãn, hoãn lại|They decided to postpone their holiday until next year.
precede|v|/prɪˈsiːd/|ở trước, có trước, đến trước|This evening's talk will be preceded by a brief introduction.
receptionist|n|/rɪˈsepʃənɪst/|nhân viên tiếp tân|The receptionist will check you in and give you a key card.
renovation|n|/ˌren.əˈveɪ.ʃən/|sự nâng cấp, sự tu sửa|500 stores will undergo a major renovation.
replacement|n|/rɪˈpleɪs.mənt/|sự thay thế, vật thay thế, người thay thế|You are given the choice of a refund or a replacement.
reschedule|v|/ˌriːˈskedʒuːl/|xếp lại lịch|Can we reschedule tomorrow's meeting for some time next week?
suitcase|n|/ˈsuːt.keɪs/|vali|He packed his suitcase with business suits before heading to the airport.
supermarket|n|/ˈsuː.pəˌmɑː.kɪt/|siêu thị|The new supermarket offers fresh produce and international goods.
tactic|n|/ˈtæk.tɪk/|chiến thuật|The marketing team adopted innovative digital tactics.
umbrella|n|/ʌmˈbrel.ə/|tổ chức bảo trợ, thế lực bảo vệ, sự bao trùm|The association acts as an umbrella for more than 50 small business groups.
underline|v|/ˌʌn.dəˈlaɪn/|nhấn mạnh, gạch chân|The teacher underlined the importance of attention to detail.
upcoming|adj|/ˈʌpˌkʌm.ɪŋ/|sắp tới|Tickets are selling well for the group's upcoming concert tour.
upgrade|v|/ʌpˈɡreɪd/|nâng cấp|They have not yet upgraded to fully digital technology.
valid|adj|/ˈvæl.ɪd/|đúng đắn, có cơ sở vững chắc|For the experiment to be valid, it is essential to record data accurately.`,
  },
  {
    num: 3,
    title: '03. Vận hành, Khảo sát & Kho vận',
    description: '55 từ vựng TOEIC về kiểm tra chất lượng, gia hạn hợp đồng, khảo sát và kho bãi (List 3).',
    rows: `aisle|n|/aɪl/|lối đi hẹp|Would you like an aisle seat or would you prefer to be by the window?
architect|n|/ˈɑː.kɪ.tekt/|kiến trúc sư|The architect designed the new office building with large windows.
baggage|n|/ˈbæɡ.ɪdʒ/|hành lý|Passengers are allowed 20 kilos of baggage, plus one item of hand luggage.
banquet|n|/ˈbæŋ.kwɪt/|yến tiệc, đại tiệc|It was the organization's annual black-tie awards banquet.
beverage|n|/ˈbev.ər.ɪdʒ/|đồ uống|Light lunch items and beverages will be available for sale.
bulletin|n|/ˈbʊl.ə.tɪn/|bản tin, thông báo|The company publishes a weekly bulletin for its employees.
calendar|n|/ˈkæl.ən.dər/|lịch|The date Dec. 31 is circled in red on the calendar.
certificate|n|/səˈtɪf.ɪ.kət/|giấy chứng nhận, chứng chỉ|You receive a certificate stating how many shares were purchased.
click|v|/klɪk/|nhấn nút|When you have selected the file you want, click the "Open" box.
closet|n|/ˈklɒzɪt/|tủ, phòng để đồ|The closet was full of clothes and shoes.
container|n|/kənˈteɪ.nər/|vật chứa, vật đựng|Transfer the contents to a plastic container for storage.
convenience|n|/kənˈviː.ni.əns/|sự tiện lợi, sự thuận lợi|We offer large parking lots for customers' convenience.
copier|n|/ˈkɒp.i.ər/|máy photocopy|The location of the office copier needs careful thought.
departure|n|/dɪˈpɑː.tʃər/|sự khởi hành|Flights should be confirmed 48 hours before departure.
dial|v|/daɪəl/|bấm số điện thoại|If you have the extension number you can dial any member of staff direct.
distractor|n|/dɪˈstræk.tər/|thông tin gây nhiễu, lựa chọn gây nhiễu|Each question on the reading test has one correct answer and three distractors.
donation|n|/dəʊˈneɪ.ʃən/|đồ quyên góp, khoản tiền quyên góp|The museum has received a $5 million donation from the Bradley Foundation.
drawer|n|/drɔːr/|ngăn kéo|He rummaged through his desk drawer trying to find a pen.
eligible|adj|/ˈel.ɪ.dʒə.bəl/|đủ điều kiện, đủ tư cách, thích hợp|Full-time staff members are eligible to apply for the grant.
expire|v|/ɪkˈspaɪər/|hết hạn, kết thúc|The contract between the two companies will expire at the end of the year.
feedback|n|/ˈfiːd.bæk/|ý kiến phản hồi|The client has given us some feedback on the design.
fitness|n|/ˈfɪt.nəs/|trạng thái khỏe mạnh|Most hotels now have gyms and pools to meet interest in fitness.
folder|n|/ˈfəʊl.dər/|thư mục, bìa đựng hồ sơ|She handed me a folder containing the schedule of talks.
gym|n|/dʒɪm/|phòng thể dục, phòng tập thể hình|A work-out in the gym will exercise all the major muscle groups.
highway|n|/ˈhaɪ.weɪ/|đường cao tốc, quốc lộ|The interstate highways are usually faster, but smaller roads are scenic.
hungry|adj|/ˈhʌŋ.ɡri/|đói bụng|The children are always hungry when they get home from school.
inconvenience|n|/ˌɪnkənˈviːniəns/|sự bất tiện|We apologize for any inconvenience caused by the late arrival of the train.
indoor|adj|/ˈɪn.dɔːr/|trong nhà|The indoor flower market is a big tourist attraction.
ingredient|n|/ɪnˈɡriː.di.ənt/|nguyên liệu, thành phần|Our skin cream contains only natural ingredients.
inspect|v|/ɪnˈspekt/|kiểm tra|Make sure you inspect the goods before signing for them.
inspection|n|/ɪnˈspek.ʃən/|sự kiểm tra, sự thanh tra|The architect is carrying out a thorough inspection of the building.
itinerary|n|/aɪˈtɪn.ər.ər.i/|lịch trình, lộ trình|Visits to four different countries are included in your itinerary.
lab|n|/læb/|phòng thí nghiệm|All samples are sent to the lab for testing.
mechanic|n|/məˈkæn.ɪk/|thợ máy|The mechanic pointed out the repair on the front of my car.
merger|n|/ˈmɜː.dʒər/|sự sáp nhập|If the merger goes through, the combined company will expand globally.
mini|adj|/ˈmɪn.i/|nhỏ hơn bình thường|Provisions may be purchased from the mini-market.
photocopy|n|/ˈfəʊ.təʊˌkɒp.i/|bản sao|If you send off any documents, be sure to keep a photocopy.
provider|n|/prəˈvaɪ.dər/|người cung cấp, nhà cung cấp|We are switching to a new internet service provider next month.
recipient|n|/rɪˈsɪpiənt/|người nhận|He was a recipient of the Civilian Service Award.
recycle|v|/ˌriːˈsaɪ.kəl/|tái chế|Metal, paper and glass can be recycled.
renew|v|/rɪˈnjuː/|thay mới, làm mới lại|The manager met with the client to renew the annual service contract.
renovate|v|/ˈren.ə.veɪt/|cải tạo, tân trang, nâng cấp|You may need to renovate in stages, doing the most essential work first.
respondent|n|/rɪˈspɒn.dənt/|người trả lời, người được hỏi|A majority of respondents praised the new mobile app.
rewrite|v|/ˌriːˈraɪt/|viết lại|If I could rewrite the script I would change one thing.
sandwich|n|/ˈsæn.wɪdʒ/|bánh mì sandwich|I'll have a tuna sandwich for lunch.
shortly|adv|/ˈʃɔːt.li/|trong thời gian ngắn, không lâu, sớm|The keynote speaker will arrive shortly to begin the opening session.
snack|n|/snæk/|đồ ăn nhẹ|Fresh or dried fruit makes an ideal snack.
soccer|n|/ˈsɒk.ər/|bóng đá|The local community center organizes weekend soccer matches.
submission|n|/səbˈmɪʃ.ən/|sự đệ trình, sự nộp lên|The final deadline for submissions is 21 February.
sunny|adj|/ˈsʌn.i/|nhiều nắng|The forecast said it was going to be hot and sunny tomorrow.
sweater|n|/ˈswet.ər/|áo len chui đầu|Put a sweater on if you're cold.
tenant|n|/ˈten.ənt/|người thuê (nhà, phòng...)|The landlord met with the new tenants to give them the keys.
unreal|adj|/ʌnˈrɪəl/|không thực tế|Many people have unreal expectations of what marriage will be like.
warehouse|n|/ˈweə.haʊs/|nhà kho|Goods are packaged and stored in a temperature-controlled warehouse.
workplace|n|/ˈwɜːk.pleɪs/|chỗ làm, nơi làm việc|Management is implementing new initiatives to promote collaboration in the workplace.`,
  },
  {
    num: 4,
    title: '04. Hành chính, Kiểm toán & Truyền thông',
    description: '55 từ vựng TOEIC về hành chính văn phòng, kiểm toán, trụ sở, sự kiện và tiếp thị (List 4).',
    rows: `accommodate|v|/əˈkɒm.ə.deɪt/|cung cấp một cái gì đó cần thiết|The hotel made every effort to accommodate the special requests of its guests.
administrative|adj|/ədˈmɪn.ɪ.strə.tɪv/|thuộc về hành chính, quản lý văn phòng|We will provide financial and administrative support to member companies.
advisor|n|/ədˈvaɪ.zər/|cố vấn|She is the party's main economic advisor.
alike|adj|/əˈlaɪk/|tương tự, gần như giống nhau|Directly opposite him were two doors, exactly alike and side by side.
announcer|n|/əˈnaʊnsər/|người báo tin, phát thanh viên|He was the announcer for the Mamaroneck Tigers baseball team.
aspect|n|/ˈæs.pekt/|khía cạnh, điểm đặc trưng|Lighting is a vitally important aspect of filmmaking.
audit|v|/ˈɔː.dɪt/|kiểm toán, kiểm tra sổ sách|They had the books audited by a qualified accountant.
authorize|v|/ˈɔː.θər.aɪz/|cho phép, ủy quyền|The Board of Directors has authorized a share buy-back program.
battery|n|/ˈbæt.ər.i/|pin|The battery should prevent the computer system from going down in a power cut.
bonus|n|/ˈbəʊ.nəs/|tiền thưởng thêm|The new contract gives workers bonuses for hitting efficiency and sales targets.
briefcase|n|/ˈbriːfˌkeɪs/|cặp đựng tài liệu|Limit the time you spend carrying heavy briefcases, purses and bags.
cart|n|/kɑːt/|xe kéo, xe đẩy|The hotel staff used luggage carts to help guests transport their heavy bags.
cartridge|n|/ˈkɑː.trɪdʒ/|hộp chứa, hộp mực tháo lắp|The office manager ordered several replacement toner cartridges for the printer.
cleaner|n|/ˈkliː.nər/|người dọn dẹp|Chris has an evening job as an office cleaner.
cloudy|adj|/ˈklaʊ.di/|(thời tiết) nhiều mây|Cold and cloudy weather is forecast for the week ahead.
commonly|adv|/ˈkɒm.ən.li/|thông thường, thường xuyên|This software is commonly used by designers across the advertising industry.
commuter|n|/kəˈmjuː.tər/|người đi làm|Because of disruption caused by the snow, many commuters faced long delays.
contractor|n|/kənˈtræk.tər/|nhà thầu, bên thi công|This contract has been completed by a foreign firm and the contractor duly paid.
delicious|adj|/dɪˈlɪʃ.əs/|ngon miệng|The delicious smell of freshly made coffee came from the kitchen.
dessert|n|/dɪˈzɜrt/|món tráng miệng|A full three-course meal with dessert only cost about $25.
developer|n|/dɪˈveləpər/|chủ xây dựng nhà cửa, người kinh doanh nhà đất|The developers refurbished the house inside and out.
distribution|n|/ˌdɪs.trɪˈbjuː.ʃən/|sự phân bổ, sự phân phối|Investment will be used to expand marketing and distribution capabilities.
donate|v|/dəʊˈneɪt/|quyên góp|Some businesses have agreed to donate computers to schools.
download|v|/ˌdaʊnˈləʊd/|tải xuống|Software updates can be downloaded from the company's website.
flavor|n|/ˈfleɪ.vər/|hương vị|We sell 32 different flavors of ice cream.
headquarters|n|/ˌhedˈkwɔː.tər/|trụ sở chính, tổng bộ|The regional headquarters of the bank will open in the city center next month.
impact|n|/ˈɪm.pækt/|sự tác động, sự ảnh hưởng|The new marketing campaign had quite a positive impact on brand awareness.
ink|n|/ɪŋk/|mực|The drawback of this printer is that the ink tends to smudge.
innovative|adj|/ˈɪn.ə.veɪ.tɪv/|có tính sáng tạo và đổi mới|There will be a prize for the most innovative design.
inquire|v|/ɪnˈkwaɪər/|hỏi (về cái gì, vấn đề gì)|I called the school to inquire about the application process.
jewelry|n|/ˈdʒuː.əl.ri/|đồ trang sức|She has some lovely pieces of jewelry.
logo|n|/ˈləʊ.ɡəʊ/|biểu tượng|The company has a distinctive logo that makes it well known.
newsletter|n|/ˈnjuːzˌlet.ər/|bản tin (định kỳ)|Our sailing club produces a monthly newsletter.
outstanding|adj|/aʊtˈstæn.dɪŋ/|chưa giải quyết|The negotiations failed to solve outstanding issues.
overnight|adv|/ˌəʊvəˈnaɪt/|qua đêm|All orders placed before 3:00 p.m. can be shipped overnight.
overtime|n|/ˈəʊ.və.taɪm/|giờ làm thêm|The company pays overtime at one and a half times the normal rate.
password|n|/ˈpɑːs.wɜːd/|mật khẩu|The IT department recommends using a unique password for each online account.
photographer|n|/fəˈtɒɡrəfər/|nhiếp ảnh gia, thợ chụp ảnh|The company hired a professional photographer for its annual conference.
picnic|n|/ˈpɪk.nɪk/|bữa ăn ngoài trời|If the weather's nice we could have a picnic in the park.
prohibit|v|/prəˈhɪb.ɪt/|cấm, không cho phép|Parking is strictly prohibited between these gates.
recipe|n|/ˈres.ɪ.pi/|công thức|Baking a cake isn't difficult - it's just a matter of following the recipe.
refreshment|n|/rɪˈfreʃ.mənt/|món ăn nhẹ|Light refreshments will be available at the back of the hall.
shopper|n|/ˈʃɒp.ər/|người mua hàng|Shoppers stroll through the stores.
shuttle|v|/ˈʃʌt.əl/|đi lại giữa hai điểm|A van shuttles between the hotel and the airport every ten minutes.
skim|v|/skɪm/|lướt qua|The small plane skimmed over the treetops before landing.
sofa|n|/ˈsəʊ.fə/|ghế sô pha|They settled down on the sofa to watch the film.
stadium|n|/ˈsteɪ.di.əm/|sân vận động|Thousands of fans are packing into the stadium.
stationery|n|/ˈsteɪ.ʃən.ər.i/|văn phòng phẩm|I got these folders at the stationery store.
subscribe|v|/səbˈskraɪb/|đăng ký|Our office subscribes to a cloud storage service for all employees.
supervise|v|/ˈsuː.pə.vaɪz/|theo dõi, giám sát|A senior manager was assigned to supervise the marketing team's new project.
tag|n|/tæɡ/|nhãn, thẻ (ghi tên, giá...)|Did you check the price tag on that sweater?
terminal|n|/ˈtɜː.mɪ.nəl/|nhà ga, bến cuối|Passengers can find several cafes and gift shops inside the terminal.
venue|n|/ˈven.juː/|nơi sự kiện diễn ra|An alternative venue for the concert is being sought.
waitress|n|/ˈweɪ.trəs/|người phục vụ (nữ giới)|The waitress politely took our orders and recommended the chef's special dish.
weekday|n|/ˈwiːk.deɪ/|ngày thường|The bank is open from 8 a.m. to 4 p.m. on weekdays.`,
  },
  {
    num: 5,
    title: '05. Hậu cần, Đào tạo & Giao dịch',
    description: '55 từ vựng TOEIC về chuyển phát, điều phối, năng suất, đào tạo nhân sự và giao dịch (List 5).',
    rows: `affordable|adj|/əˈfɔː.də.bəl/|vừa túi tiền, có thể chi trả|They are meeting consumer demand for fashionable products at affordable prices.
annoy|v|/əˈnɔɪ/|làm phiền hoặc làm khó chịu|Constant interruptions during meetings can easily annoy team members.
authority|n|/ɔːˈθɒr.ə.ti/|thẩm quyền, uy quyền|The department manager has the authority to approve all travel expenses.
automobile|n|/ˈɔː.tə.mə.biːl/|xe hơi|Americans are well aware of the environmental impact of automobiles.
availability|n|/əˌveɪ.ləˈbɪl.ə.ti/|sự có sẵn, tính sẵn sàng để dùng|Prices were driven up due to the limited availability of key raw materials.
bargain|n|/ˈbɑː.ɡɪn/|món hời, mức giá tốt|The airline regularly offers last-minute bookings at bargain prices.
baseball|n|/ˈbeɪsˌbɔːl/|môn bóng chày|College baseball teams across the country are getting ready for the new season.
bookstore|n|/ˈbʊk.stɔːr/|hiệu sách|Both of these books are available at bookstores.
captain|n|/ˈkæp.tɪn/|thuyền trưởng, cơ trưởng|Before takeoff, the captain welcomed all the passengers aboard the aircraft.
carrier|n|/ˈkær.i.ər/|người chuyên chở, phương tiện chuyên chở|Sioux Railway is the ninth largest rail carrier in the nation.
cater|v|/ˈkeɪ.tər/|cung cấp, phục vụ thực phẩm|Which firm will be catering at the wedding reception?
commute|v|/kəˈmjuːt/|đi lại đến chỗ làm việc|He commuted every day, an hour and 20 minutes each way.
complimentary|adj|/ˌkɒmplɪˈmentəri/|không tốn gì, miễn phí|Parking is usually complimentary or included in the ticket price.
coordinate|v|/kəʊˈɔː.dɪ.neɪt/|điều phối, phối hợp, tổ chức|Who will be responsible for coordinating the project?
courier|n|/ˈkʊr.i.ər/|người đưa thư, chuyển phát nhanh|I'll send the relevant documents to you by courier this afternoon.
dental|adj|/ˈden.təl/|liên quan đến răng|Have you made an appointment for your next dental check-up?
designate|v|/ˈdez.ɪɡ.neɪt/|chỉ định|Thompson has been designated as the new department head.
dock|n|/dɒk/|bến tàu thủy|Workmen at the docks were unloading the crates from the ships.
duration|n|/djʊˈreɪ.ʃən/|khoảng thời gian, độ lâu|Does the rate only apply for a limited period or for the duration of the loan?
exclusive|adj|/ɪkˈskluː.sɪv/|dành riêng, độc quyền|Our premium members receive exclusive access to newly released features.
flu|n|/fluː/|bệnh cúm|Doctors recommend getting a flu vaccine before the winter season begins.
grocery|n|/ˈɡroʊ.sər.i/|cửa hàng tạp hóa|Small retail grocery stores offer cooking classes and seminars.
hike|v|/haɪk/|đi bộ đường dài|Both couples began to hike, retracing the path that the van had traveled.
homework|n|/ˈhəʊm.wɜːk/|bài tập về nhà|The teacher told us to read chapter five for homework.
incomplete|adj|/ˌɪn.kəmˈpliːt/|chưa hoàn thành|The report is still incomplete because some sales figures are missing.
installation|n|/ˌɪn.stəˈleɪ.ʃən/|sự lắp đặt|Installation of the new system will take several days.
lamp|n|/læmp/|đèn|The college also purchased two lamps, candles, and six bushels of coal.
lately|adv|/ˈleɪt.li/|mới đây|Have you seen her lately?
lounge|n|/laʊndʒ/|phòng khách, phòng ngồi chơi (ở khách sạn)|Passengers can relax in the business-class lounge while waiting for their flight.
machinery|n|/məˈʃiː.nər.i/|máy móc, thiết bị|These workshops were built to house heavy machinery.
memorandum|n|/ˌmem.əˈræn.dəm/|bản ghi nhớ|The department manager sent an internal memorandum outlining the updated deadlines.
midnight|n|/ˈmɪd.naɪt/|nửa đêm|We have to catch the midnight train.
painter|n|/ˈpeɪn.tər/|họa sĩ|He works as a painter and teaches art classes on weekends.
paperwork|n|/ˈpeɪ.pə.wɜːk/|công việc giấy tờ|We're trying to cut down on the amount of paperwork involved.
patron|n|/ˈpeɪ.trən/|người bảo trợ|He was a great patron of the arts and helped to establish the museum.
photocopier|n|/ˈfəʊ.təʊˌkɒp.i.ər/|máy photocopy|The hotel has a business center with a computer, printer, and photocopier.
prescription|n|/prɪˈskrɪp.ʃən/|đơn thuốc|These drugs are only available on prescription.
presenter|n|/prɪˈzen.tər/|người thuyết trình, người dẫn chương trình|The keynote presenter shared valuable insights on market trends.
productive|adj|/prəˈdʌk.tɪv/|có hiệu quả|We had a very productive meeting and solved lots of problems.
productivity|n|/ˌprɒd.ʌkˈtɪv.ɪ.ti/|năng suất công việc|Studies show that if a working environment is pleasant, productivity increases.
questionnaire|n|/ˌkwes.tʃəˈneər/|bộ câu hỏi|The study is based on the responses of 302 employers to an online questionnaire.
quit|v|/kwɪt/|bỏ, dừng|She decided to quit her job and pursue a master's degree in business.
rainy|adj|/ˈreɪ.ni/|có mưa, nhiều mưa|We had three rainy days on holiday, but otherwise it was sunny.
relocate|v|/ˌriː.ləʊˈkeɪt/|di dời đến một địa điểm mới|They have not yet decided where to relocate the factory.
salad|n|/ˈsæl.əd/|món salad|Serve the risotto with a green salad.
seldom|adv|/ˈsel.dəm/|hiếm khi|Seldom do we receive any apology when mistakes are made.
signature|n|/ˈsɪɡ.nə.tʃər/|chữ ký|Please provide your signature at the bottom of the contract.
suite|n|/swiːt/|dãy phòng|They have a whole suite of offices on the 34th floor.
thorough|adj|/ˈθʌr.ə/|kỹ lưỡng, thấu đáo|The auditors conducted a thorough review of the company's accounts.
trainee|n|/ˌtreɪˈniː/|học viên, thực tập sinh|We have three new trainees in the accounting department.
trainer|n|/ˈtreɪ.nər/|người huấn luyện, huấn luyện viên|A lot of wealthy people have their own personal trainer.
transaction|n|/trænˈzæk.ʃən/|sự buôn bán, sự giao dịch|You will receive an email confirmation as soon as the online transaction is complete.
unhappy|adj|/ʌnˈhæpi/|không hạnh phúc, không vui|The last thing I wanted was to make you unhappy.
verify|v|/ˈver.ɪ.faɪ/|xác minh, xác nhận|Are you able to verify the figures in your report?
worldwide|adv_adj|/ˌwɜːldˈwaɪd/|toàn cầu, khắp thế giới|He rose from relative obscurity to worldwide recognition.`,
  },
  {
    num: 6,
    title: '06. Tài chính, Bán lẻ & Bảo hộ',
    description: '55 từ vựng TOEIC về ngân hàng, lỗi sản phẩm, ủy quyền, bảo hộ và bán lẻ (List 6).',
    rows: `accurately|adv|/ˈæk.jʊr.ət.li/|một cách đúng đắn, chính xác|The plans should be drawn as accurately as possible.
anniversary|n|/ˌæn.ɪˈvɜː.sər.i/|ngày kỷ niệm|The company will celebrate its twentieth anniversary with a gala dinner.
annually|adv|/ˈæn.ju.ə.li/|hàng năm, mỗi 12 tháng|Your starting salary will be reviewed annually.
banker|n|/ˈbæŋ.kər/|người làm trong lĩnh vực ngân hàng|She was a successful banker by the time she was 40.
basketball|n|/ˈbɑː.skɪtˌbɔːl/|môn bóng rổ|The sports centre has a basketball court and two squash courts.
bathroom|n|/ˈbɑːθ.ruːm/|nhà vệ sinh, nhà tắm|Please make sure to turn off the lights before leaving the bathroom.
behalf|n|/bɪˈhɑːf/|thay mặt, nhân danh|The company was set up to buy and sell shares on behalf of investors.
buffet|n|/ˈbʌf.eɪ/|tiệc đứng tự phục vụ|The dinner included a generous buffet and drinks.
cab|n|/kæb/|xe tắc xi|We decided to share a cab to the conference center to save on travel expenses.
cabin|n|/ˈkæb.ɪn/|nhà gỗ nhỏ trong rừng|We stayed in a cabin in the mountains for two weeks.
calculator|n|/ˈkæl.kjə.leɪ.tər/|máy tính cầm tay|Use our handy mortgage calculator to work out your monthly repayments.
completion|n|/kəmˈpliː.ʃən/|kết thúc, sự hoàn thành|The diploma will be awarded after completion of all the course requirements.
conductor|n|/kənˈdʌk.tər/|nhạc trưởng, người chỉ huy dàn nhạc|He was appointed principal conductor of the Berlin Symphony Orchestra.
confirmation|n|/ˌkɒn.fəˈmeɪ.ʃən/|sự xác nhận, sự xác minh|You will receive confirmation in the post within three working days.
congratulation|n|/kənˌɡrætʃ.əˈleɪ.ʃən/|lời chúc mừng, việc chúc mừng|The CEO offered warm words of congratulation to the marketing team.
correspondence|n|/ˌkɒr.ɪˈspɒn.dəns/|giao tiếp bằng thư|Any further correspondence should be sent to my new address.
defect|n|/ˈdiː.fekt/|lỗi, thiếu sót, sai sót|The report cited structural defects as the reason for the demolition.
defective|adj|/dɪˈfek.tɪv/|có thiếu sót, bị lỗi|Customers may request a full refund or exchange if the delivered item is defective.
delegate|v|/ˈdel.ɪ.ɡeɪt/|ủy nhiệm, giao nhiệm vụ|Authority to make financial decisions has been delegated to a special committee.
delete|v|/dɪˈliːt/|gỡ bỏ, xóa bỏ|Please make sure you have not accidentally deleted the quarterly sales report.
expertise|n|/ˌek.spɜːˈtiːz/|sự thành thạo, kỹ năng chuyên môn|He is a logical choice given his expertise in consumer marketing.
garbage|n|/ˈɡɑː.bɪdʒ/|rác; thứ vô giá trị|There will be no regular garbage collection Monday.
graph|n|/ɡrɑːf/|đồ thị, biểu đồ|The graph shows quite clearly the impact of the recession on sales figures.
ice cream|n|/ˈaɪs ˌkriːm/|kem|We sell 32 different flavours of ice cream.
illogical|adj|/ɪˈlɒdʒ.ɪ.kəl/|phi logic, vô lý|The problem with this approach is that it is illogical.
inspector|n|/ɪnˈspek.tər/|thanh tra viên, người kiểm tra; thanh tra cảnh sát|The mill was finally shut down by state safety inspectors.
intern|n|/ˈɪn.tɜːn/|thực tập sinh|She hired an intern when she had too much work to handle herself.
ladder|n|/ˈlæd.ər/|thang|He went up the ladder onto the deck.
leak|v|/liːk/|rò rỉ|Water was leaking from the pipe.
minimize|v|/ˈmɪn.ɪ.maɪz/|giảm thiểu, thu nhỏ|The company implemented new software to minimize operating costs.
occupancy|n|/ˈɒk.jʊ.pən.si/|sự lưu trú|The new resort achieved an average occupancy rate of eighty percent.
omit|v|/əˈmɪt/|bỏ qua hoặc không đề cập đến|Some important details were deliberately omitted from the report.
optional|adj|/ˈɒpʃənəl/|tùy ý, không bắt buộc|Certain courses are compulsory; others are optional.
paycheck|n|/ˈpeɪ.tʃek/|tiền lương|He says his expenses are rising faster than his paycheck.
pet|n|/pet/|vật nuôi|The apartment we live in doesn't allow pets of any kind.
photography|n|/fəˈtɒɡ.rə.fi/|nghệ thuật chụp ảnh|The film won an award for its photography.
polite|adj|/pəˈlaɪt/|lịch sự|She sent me a polite letter thanking me for my invitation.
proficiency|n|/prəˈfɪʃ.ən.si/|sự thông thạo|The job ad said they wanted proficiency in at least two languages.
protective|adj|/prəˈtektɪv/|bảo hộ, (để) bảo vệ|Workers are required to wear a protective helmet on the construction site.
renewal|n|/rɪˈnjuːəl/|sự gia hạn, sự đổi mới, sự nối lại|You can easily submit an online application for the renewal of your license.
salesperson|n|/ˈseɪlzˌpɜː.sən/|nhân viên bán hàng|She is an experienced salesperson who knows how to deal with difficult customers.
sculpture|n|/ˈskʌlp.tʃər/|tác phẩm điêu khắc|The museum has several life-sized sculptures of people and animals.
seller|n|/ˈsel.ər/|người bán|I always read any online feedback about a seller before I buy anything.
semester|n|/sɪˈmes.tər/|học kì|The new semester started on February 3.
sidewalk|n|/ˈsaɪd.wɔːk/|vỉa hè|The city decided to widen the sidewalk to make walking safer for pedestrians.
sightsee|v|/ˈsaɪt.siː/|tham quan|I was in Malaysia for work and didn't have much time to sightsee.
soup|n|/suːp/|súp, canh|Hot soup is very comforting on a cold winter's day.
spite|n|/spaɪt/|sự thù oán, sự thù hận|She refused to assist him with the project purely out of spite.
stack|n|/stæk/|chồng, đống|There was a towering stack of containers ready to be loaded onto the ship.
taker|n|/ˈteɪ.kər/|người nhận lời, người mua|They won't find many takers for the house at that price.
textbook|n|/ˈtɛkst.bʊk/|sách giáo khoa|The teacher asked the students to open their textbooks to page 45.
transit|n|/ˈtræn.zɪt/|sự di chuyển|Our boxes are in transit and should arrive tomorrow.
urgent|adj|/ˈɜː.dʒənt/|cấp thiết|The manager sent an urgent email requesting quarterly budgets today.
utility|n|/juːˈtɪl.ə.ti/|sự hữu ích|The product became popular thanks to its high utility in many situations.
voucher|n|/ˈvaʊ.tʃər/|phiếu mua hàng, phiếu giảm giá|Just present your travel voucher to the airline ticket agent.`,
  },
  {
    num: 7,
    title: '07. Quản trị, Nhượng quyền & Tuyển dụng',
    description: '55 từ vựng TOEIC về quản trị viên, nhượng quyền, bảo mật, hoàn phí và vị trí tuyển dụng (List 7).',
    rows: `administrator|n|/ədˈmɪn.ɪ.streɪ.tər/|người quản lý, người quản trị|She worked as the chief administrator of the regional healthcare system.
auto|n|/ˈɔː.təʊ/|xe hơi|Most dealerships sell both new and used autos.
bench|n|/bentʃ/|ghế dài (thường thấy trong công viên)|Several employees sat on the outdoor bench during their lunch break.
booklet|n|/ˈbʊk.lɪt/|cuốn sách nhỏ, sách thông tin hướng dẫn|Enrolment forms and information booklets are available from the school.
born|v|/bɔːn/|sinh ra, đẻ ra|As soon as the baby is born he'll start to take an interest in the world.
broker|n|/ˈbrəʊ.kər/|người môi giới|I called my broker for advice about investing in the stock market.
cancellation|n|/ˌkæn.səlˈeɪ.ʃən/|sự hủy bỏ|Please call and inform us as soon as possible if you need to make a cancellation.
cashier|n|/kæˈʃɪər/|nhân viên thu ngân|After completing her training, she was promoted to head cashier.
casual|adj|/ˈkæʒ.u.əl/|không thường xuyên, không có kế hoạch|Many worked in low-paying temporary and casual jobs with extended hours.
conditioner|n|/kənˈdɪʃ.ən.ər/|dầu xả cho tóc|Use shampoos and conditioners formulated for color-treated hair.
confidential|adj|/ˌkɒn.fɪˈden.ʃəl/|bảo mật|All information will be treated as strictly confidential.
cumulative|adj|/ˈkjuː.mjə.lə.tɪv/|tích lũy|The company estimated the net cumulative loss would be $26 million.
decorate|v|/ˈdek.ə.reɪt/|trang trí, trang hoàng|The Hilton lobby was decorated beautifully with a huge Christmas tree.
deduction|n|/dɪˈdʌk.ʃən/|sự lấy đi, sự khấu trừ|The interest I receive on my savings account is paid after the deduction of tax.
definite|adj|/ˈdef.ɪ.nət/|chắc chắn, chính xác|The date for the meeting is now definite: 5 March.
directory|n|/dɪˈrek.tər.i/|danh bạ, niên giám|Many local businesses are listed in the directory.
disposal|n|/dɪˈspəʊ.zəl/|sự xử lý, sự vứt bỏ|This agency regulates the disposal of hazardous substances.
drill|v|/drɪl/|khoan lỗ|The technician drilled a small hole in the desk to organize the cables neatly.
economical|adj|/ˌiː.kəˈnɒm.ɪ.kəl/|tiết kiệm, kinh tế|There's increasing demand for cars which are more economical on fuel.
efficiently|adv|/ɪˈfɪʃ.ənt.li/|một cách hữu hiệu, một cách hiệu quả|We resolve consumer complaints as quickly and efficiently as possible.
enroll|v|/ɪnˈrəʊl/|ghi danh, đăng ký|We have enrolled eighty children in this day-care program.
flyer|n|/ˈflaɪ.ər/|tờ gấp quảng cáo, tờ rơi|Her job is to hand out flyers for the club on street corners.
fountain|n|/ˈfaʊn.tɪn/|đài phun nước|They also sell garden ornaments such as statues and fountains.
franchise|n|/ˈfræn.tʃaɪz/|nhượng quyền kinh doanh, chi nhánh|The company expanded rapidly during the 1980s by means of franchises.
frustrate|v|/frʌsˈtreɪt/|làm thất vọng, làm bực mình|Long waiting times frustrate many callers to the help desk.
garment|n|/ˈɡɑː.mənt/|áo quần, hàng may mặc|A stunning fashion show displayed garments styled by famous designers.
generous|adj|/ˈdʒen.ər.əs/|rộng lượng, hào phóng|The school thanked all the pupils and parents who were so generous.
housekeeper|n|/ˈhaʊsˌkiː.pər/|người quản gia, nhân viên dọn dẹp|The hotel is looking for experienced housekeepers to maintain cleanliness.
internship|n|/ˈɪn.tɜːn.ʃɪp/|kì thực tập|She has accepted an internship in a law firm.
interrupt|v|/ˌɪn.təˈrʌpt/|làm gián đoạn, làm ngắt quãng|Train services were temporarily interrupted due to scheduled maintenance.
juice|n|/dʒuːs/|nước ép (từ trái cây hoặc rau củ quả)|Add the juice of two lemons.
knowledgeable|adj|/ˈnɒl.ɪ.dʒə.bəl/|am hiểu|She is very knowledgeable about plants.
lane|n|/leɪn/|đường nhỏ, đường làng, ngõ|We cycled for miles along winding country lanes.
organizer|n|/ˈɔː.ɡən.aɪ.zər/|người tổ chức|There aren't enough seats for all the guests - I must tell the organizers.
orientation|n|/ˌɔː.ri.enˈteɪ.ʃən/|sự định hướng|All new employees must attend a two-day orientation before starting work.
outlet|n|/ˈaʊt.let/|cửa hàng bán lẻ, cửa hàng giảm giá chính hãng|The company has more than 1200 retail outlets nationwide.
oven|n|/ˈʌv.ən/|lò nướng|Bake in a preheated oven for 15–20 minutes.
overdue|adj|/ˌəʊ.vəˈdjuː/|quá hạn|2% interest will be charged on overdue payments.
packet|n|/ˈpæk.ɪt/|thùng nhỏ, gói nhỏ, kiện hàng|She bought a packet of tea leaves from the grocery store.
pant|v|/pænt/|thở hổn hển|She finished the race panting heavily.
plumber|n|/ˈplʌm.ər/|thợ sửa ống nước|The plumber came to mend the burst pipe.
popularity|n|/ˌpɒp.jʊˈlær.ə.ti/|sự nổi tiếng, sự yêu mến của quần chúng|The band has enjoyed an unstoppable rise in popularity.
poster|n|/ˈpəʊ.stər/|tấm áp phích, quảng cáo|The children put up posters on the classroom walls.
prediction|n|/prɪˈdɪk.ʃən/|sự phỏng đoán về tương lai|Economic analysts made optimistic predictions regarding the market's recovery.
profitable|adj|/ˈprɒf.ɪ.tə.bəl/|có lợi nhuận|Over the years it has developed into a highly profitable business.
promptly|adv|/ˈprɒmpt.li/|nhanh chóng, ngay lập tức; đúng giờ|The morning meeting started promptly at nine o'clock as scheduled.
refrigerator|n|/rɪˈfrɪdʒ.ər.eɪ.tər/|tủ lạnh|This dessert can be served straight from the refrigerator.
reimburse|v|/ˌriːɪmˈbɜːs/|hoàn lại tiền, bồi hoàn|Your employer should reimburse you for any expenses incurred.
retailer|n|/ˈriː.teɪ.lər/|nhà bán lẻ, cửa hàng bán lẻ|The company is a retailer of office equipment and furniture.
showroom|n|/ˈʃoʊ.ruːm/|nơi trưng bày, phòng trưng bày|The new model hits showrooms in November.
specification|n|/ˌspesɪfɪˈkeɪʃən/|chi tiết, đặc điểm, sự chỉ rõ|All products are made exactly to the customer's specifications.
subscriber|n|/səbˈskraɪ.bər/|người đăng kí|They have 27,950 subscribers to their daily email newsletter.
vacancy|n|/ˈveɪ.kən.si/|công việc hoặc vị trí còn bỏ trống|We currently have a vacancy for a sales representative.
vegetarian|n|/ˌvedʒ.ɪˈteə.ri.ən/|người ăn chay|I've been feeling much healthier since I became a vegetarian.
wallet|n|/ˈwɒl.ɪt/|ví, bao da|He checked his wallet to see if he had enough cash to pay for lunch.`,
  },
  {
    num: 8,
    title: '08. Tự động hóa, Đầu tư & Bất động sản',
    description: '55 từ vựng TOEIC về tự động hóa, cổ tức, hợp tác, báo cáo định kỳ và hạ tầng dân cư (List 8).',
    rows: `accessible|adj|/əkˈses.ə.bəl/|có sẵn, dễ dàng để tiếp cận|The documents are accessible to all employees on the company intranet.
accomplishment|n|/əˈkʌmplɪʃmənt/|sự hoàn thành, thành tựu|We celebrated the successful accomplishment of our task.
accustom|v|/əˈkʌs.təm/|làm quen với|It takes a while to accustom yourself to working at night.
afterward|adv|/ˈæftərwərd/|sau đó|We finished the budget presentation and answered several questions afterward.
apology|n|/əˈpɒl.ə.dʒi/|lời xin lỗi|An apology and a refund are being sent to the customer.
appreciation|n|/əˌpriːʃiˈeɪʃən/|sự cảm kích|The manager gave gift certificates to express her appreciation for their work.
assemble|v|/əˈsem.bəl/|tập hợp, tập trung|When the fire alarm rings, everyone must assemble in the schoolyard.
automate|v|/ˈɔː.tə.meɪt/|tự động hóa|Massive investment is needed to automate the production process.
automatic|adj|/ˌɔː.təˈmæt.ɪk/|tự động|Hotels above a certain size must have an automatic fire detection system.
cargo|n|/ˈkɑː.ɡəʊ/|hàng hóa, lô hàng chuyên chở|The logistics company specializes in transporting fragile cargo internationally.
clinic|n|/ˈklɪn.ɪk/|phòng khám|There's a well-woman clinic at the health centre on Wednesday afternoons.
cooperate|v|/kəʊˈɒp.ər.eɪt/|hợp tác|The two companies have cooperated in joint ventures for the past several years.
desktop|n|/ˈdesk.tɒp/|màn hình nền|A shortcut to the program will be created on your desktop.
distract|v|/dɪˈstrækt/|làm xao lãng|Don't allow noise to distract you from your work.
dividend|n|/ˈdɪv.ɪ.dend/|cổ tức, tiền lãi|As principal shareholder, he receives a substantial annual dividend.
exemption|n|/ɪɡˈzemp.ʃən/|sự miễn trừ, sự ngoại lệ|Small business owners can apply for an exemption from certain licensing fees.
ferry|n|/ˈfer.i/|chiếc phà|The ferry service has been suspended for the day because of bad weather.
finalize|v|/ˈfaɪ.nəl.aɪz/|hoàn thiện|Although details are still being finalized, the deal is expected next month.
furnish|v|/ˈfɜː.nɪʃ/|trang bị đồ đạc (phòng, nhà...)|The apartment was sold fully furnished for $1.3 million.
hourly|adv_adj|/ˈaʊə.li/|mỗi giờ|You will be responsible for carrying out hourly inspections of the facility.
incur|v|/ɪnˈkɜːr/|gánh chịu, nhận lấy|Please detail any costs incurred by you in attending the interview.
instruct|v|/ɪnˈstrʌkt/|dạy, hướng dẫn|Employees will be instructed on the use of the new invoicing system.
jet|n|/dʒet/|máy bay|Passengers boarded the jet just minutes before scheduled departure time.
jog|n|/dʒɒɡ/|sự chạy bộ chậm với tốc độ đều|I like to go for a jog after work.
laundry|n|/ˈlɔːn.dri/|quần áo bẩn cần giặt|He'd put his dirty laundry in the clothes basket.
leisure|n|/ˈleʒ.ər/|thời gian rảnh, rỗi rãi|These days we have increased opportunities for leisure.
loyal|adj|/ˈlɔɪ.əl/|trung thành, trung nghĩa|She has been a good and loyal friend to me.
luncheon|n|/ˈlʌn.tʃən/|tiệc trưa|The company will host a luncheon for retiring employees next Friday.
mandatory|adj|/ˈmæn.də.tɔː.ri/|bắt buộc|All newly hired employees must complete the mandatory safety training session.
mechanical|adj|/məˈkæn.ɪ.kəl/|thuộc máy móc, cơ khí, cơ học|The flight was delayed because of mechanical problems.
microphone|n|/ˈmaɪ.krə.foʊn/|micrô|The guest speaker adjusted the microphone before beginning her presentation.
nap|n|/næp/|giấc ngủ trưa, chợp mắt|I had a short nap after lunch.
overview|n|/ˈəʊ.və.vjuː/|khái quát, tóm tắt chung, tổng quan|The seminar aims to provide an overview of new media publishing.
pharmacy|n|/ˈfɑː.mə.si/|nhà thuốc|The cream is available at pharmacies without a prescription.
projector|n|/prəˈdʒek.tər/|máy chiếu|The chain is introducing digital projectors in all of its cinemas.
promotional|adj|/prəˈməʊ.ʃən.əl/|thuộc quảng cáo (để bán hàng)|The company released a short promotional video for its new product.
quarterly|adv_adj|/ˈkwɔː.təl.i/|mỗi quý, hằng quý|The company publishes a quarterly newsletter for its customers.
realistic|adj|/ˌrɪəˈlɪs.tɪk/|thực tế|The project manager set a realistic deadline for the team.
reinforce|v|/ˌriː.ɪnˈfɔːs/|củng cố, gia cố|The foundations will have to be reinforced to prevent the house from sinking.
residential|adj|/ˌrez.ɪˈden.ʃəl/|thuộc nơi ở, thuộc nơi cư trú|Rents in residential areas are lower than in the business district.
scholarship|n|/ˈskɒl.ə.ʃɪp/|học bổng|He won a scholarship to Harvard.
seeker|n|/ˈsiː.kər/|người tìm kiếm|The system automatically matches job seekers and employers.
sender|n|/ˈsen.dər/|người gửi tin, người truyền tin|The package was returned to the sender.
shortage|n|/ˈʃɔː.tɪdʒ/|sự thiếu hụt|The factory had to delay shipments due to a shortage of raw materials.
spacious|adj|/ˈspeɪ.ʃəs/|rộng rãi|The hotel has 47 spacious bedrooms, all with en suite bathrooms.
temporarily|adv|/ˈtem.pər.er.əl.i/|tạm thời|He's temporarily laid aside some projects to write the script.
thoroughly|adv|/ˈθʌr.ə.li/|một cách kỹ lưỡng, tỉ mỉ|The technician thoroughly inspected the equipment before restarting the line.
towel|n|/taʊəl/|khăn tắm|Please remember to bring a mat and a towel to the next aerobics class.
trash|n|/træʃ/|rác, vật vô giá trị|We filled three cans with trash from the garage.
unattended|adj|/ˌʌn.əˈten.dɪd/|không được giám sát, không được quan tâm|Please do not leave your luggage unattended.
usage|n|/ˈjuː.sɪdʒ/|cách sử dụng|The study tracks credit card usage over the last ten years.
vacuum|n|/ˈvæk.juːm/|không gian trống, chân không|Light can travel through a vacuum, but sound cannot.
windy|adj|/ˈwɪn.di/|có gió|It was wet and windy for most of the week.
wireless|n|/ˈwaɪə.ləs/|vô tuyến, công nghệ không dây|Many offices now use wireless instead of cables to connect their computers.
yearly|adv_adj|/ˈjɪə.li/|hằng năm, mỗi năm|We get a yearly pay increase.`,
  },
  {
    num: 9,
    title: '09. Điều hành, Bất động sản & Hợp đồng',
    description: '55 từ vựng TOEIC về phòng họp ban giám đốc, môi giới nhà đất, sáp nhập, chấm dứt hợp đồng và giao dịch (List 9).',
    rows: `actress|n|/ˈæk.trəs/|diễn viên nữ|She's the highest-paid actress in Hollywood.
adjacent|adj|/əˈdʒeɪ.sənt/|bên cạnh, gần đó|They lived in a house adjacent to the railway.
alternate|n|/ˈɔːl.tə.nət/|lựa chọn thay thế, người thay thế|The committee, which has nine alternates, makes nominations for awards.
anytime|adv|/ˈen.i.taɪm/|bất kỳ thời điểm, thời gian nào|We don't expect the economic situation to change anytime soon.
badge|n|/bædʒ/|thẻ tên, phù hiệu, huy hiệu|Please wear your name badge at all times while in the building.
boardroom|n|/ˈbɔːd.ruːm/|phòng họp của ban giám đốc|The executives gathered in the boardroom to discuss the quarterly report.
brake|v|/breɪk/|phanh lại, hãm lại|Remember to brake gently when driving on wet roads.
calculation|n|/ˌkæl.kjəˈleɪ.ʃən/|sự tính toán, phép tính|Finding ways of saving money involves complicated calculations.
carpenter|n|/ˈkɑː.pɪn.tər/|thợ mộc|One house is constructed by professional carpenters; another by relatives.
caterer|n|/ˈkeɪ.tər.ər/|người cung cấp dịch vụ ăn uống|They contracted with an airline caterer to provide food for passengers.
classify|v|/ˈklæs.ɪ.faɪ/|phân loại|The books in the library are classified by subject.
congratulate|v|/kənˈɡrætʃ.ə.leɪt/|chúc mừng|All their families and friends congratulate the happy couple.
consultation|n|/ˌkɒn.səlˈteɪ.ʃən/|sự tham vấn, sự bàn bạc, cuộc hội ý|The director will make his decision in consultation with his advisors.
coordinator|n|/kəʊˈɔː.dɪ.neɪ.tər/|người phối hợp, điều phối viên|We've just appointed a coordinator who will oversee the whole project.
costly|adj|/ˈkɒst.li/|đắt tiền, tốn kém|Being able to prevent costly repairs is crucial on expensive machinery.
durable|adj|/ˈdjʊə.rə.bəl/|lâu bền, bền vững|The machines have to be made of durable materials.
equip|v|/ɪˈkwɪp/|trang bị|The company decided to equip all meeting rooms with video conferencing.
escort|v|/ɪˈskɔːt/|hộ tống, đi theo|A member of the staff will escort visitors to the main conference hall.
excursion|n|/ɪkˈskɜː.ʒən/|cuộc du ngoạn, chuyến tham quan|This year's annual excursion will be to Lincoln.
glove|n|/ɡlʌv/|găng tay|Tuck your gloves in your pocket so that you don't lose them.
graphic|adj|/ˈɡræfɪk/|thuộc đồ họa, hình ảnh|The marketing team hired a graphic designer to create the new logo.
hardware|n|/ˈhɑːd.weər/|đồ kim khí, phần cứng|The cost of computer hardware has fallen in the last ten years.
inexpensive|adj|/ˌɪnɪkˈspensɪv/|có giá thấp, rẻ|Can you recommend an inexpensive hotel?
inexperience|n|/ˌɪn.ɪkˈsper.i.əns/|sự thiếu kinh nghiệm|Despite her inexperience in project management, she organized it smoothly.
lengthy|adj|/ˈleŋ.θi/|dài (về thời gian hoặc kích thước)|Agreement was finally reached after very lengthy discussions.
librarian|n|/laɪˈbreəriən/|thủ thư|The librarian helped me find the books I needed for my report.
malfunction|n|/ˌmælˈfʌŋkʃən/|sự trục trặc, sự hỏng hóc|A temporary malfunction in the printing system delayed the morning reports.
mask|n|/mɑːsk/|mặt nạ, khẩu trang|Masks were compulsory on public transport for health reasons.
meantime|n|/ˈmiːnˌtaɪm/|trong khi chờ đợi|The next programme starts in five minutes; in the meantime, here's music.
merge|v|/mɜːdʒ/|kết hợp, hợp nhất|His department will merge with mine.
outdate|v|/aʊtˈdeɪt/|làm cho lỗi thời|Technology outdates itself so rapidly today.
patience|n|/ˈpeɪ.ʃəns/|sự kiên nhẫn|Teaching children with special needs requires patience and understanding.
performer|n|/pəˈfɔː.mər/|người biểu diễn|She's a seasoned concert performer.
pharmacist|n|/ˈfɑː.mə.sɪst/|dược sĩ, người bán dược phẩm|We had to wait for the pharmacist to make up her prescription.
pizza|n|/ˈpiːt.sə/|bánh pizza|We ordered a ham and mushroom pizza for lunch.
postcard|n|/ˈpoʊst.kɑrd/|bưu thiếp|I'll send you a postcard as soon as I get there.
prospective|adj|/prəˈspek.tɪv/|tiềm năng, sắp tới|The careers fair gives students a chance to meet prospective employers.
purchaser|n|/ˈpɜː.tʃə.sər/|người mua|We haven't been able to find a purchaser for our house yet.
purse|n|/pɜːs/|túi xách tay (của phụ nữ)|She opened her purse to find her office ID badge.
realtor|n|/ˈriːəl.tər/|người môi giới (mua bán) bất động sản|We hired a local realtor to help us sell our house.
rearrange|v|/ˌriː.əˈreɪndʒ/|sắp xếp lại, bố trí lại|I'm busy tomorrow - could we rearrange the meeting for Monday?
reopen|v|/ˌriːˈəʊ.pən/|mở cửa lại|The museum has reopened after nearly two years of reconstruction.
resignation|n|/ˌrez.ɪɡˈneɪ.ʃən/|sự từ chức|Her resignation came as quite a shock.
reviewer|n|/rɪˈvjuː.ər/|người phê bình, người đánh giá|The movie was enthusiastically received by the reviewers.
revision|n|/rɪˈvɪʒ.ən/|sự soát lại, sửa lại|These proposals will need a lot of revision.
soap|n|/səʊp/|xà phòng|There was no soap, so I just rinsed my hands with water.
spokesperson|n|/ˈspoʊksˌpɜː.sən/|người phát ngôn|A spokesperson for the airline said that flights would run as scheduled.
strictly|adv|/ˈstrɪkt.li/|nghiêm ngặt|Access to confidential client files is strictly controlled by management.
terminate|v|/ˈtɜː.mɪ.neɪt/|kết thúc, chấm dứt|Either party may terminate the lease agreement by giving 30 days' notice.
tomato|n|/təˈmɑː.təʊ/|quả cà chua|Layer the pasta with slices of tomato.
translation|n|/trænzˈleɪ.ʃən/|bản dịch, sự dịch thuật|An accurate translation of the user manual is required before launch.
tray|n|/treɪ/|khay để đồ|She was carrying a tray of drinks.
unfamiliar|adj|/ˌʌnfəˈmɪliər/|không quen, lạ lẫm|Many of the technical terms were unfamiliar to me.
vendor|n|/ˈven.dər/|người bán hàng|Our company deals with many vendors of women's clothing.
withdrawal|n|/wɪðˈdrɔː.əl/|sự rút (tiền), sự rút khỏi, sự thu hồi|You can make a cash withdrawal from any local ATM without extra fees.`,
  },
  {
    num: 10,
    title: '10. Hàng không, Tài chính & Tuyển dụng',
    description: '55 từ vựng TOEIC về vé máy bay, chứng nhận, chi phí cố định, danh mục đầu tư và tuyển dụng (List 10).',
    rows: `accessory|n|/əkˈses.ər.i/|đồng phạm|The audit revealed that a consultant acted as an accessory to the breach.
airfare|n|/ˈeə.feər/|tiền máy bay, phí hàng không|Compare airfares and vacation packages on several different sites.
alert|adj|/əˈlɜːt/|tỉnh táo, cảnh giác|We had to be alert to any danger signs in the economy.
assembly|n|/əˈsem.bli/|cuộc tụ tập, cuộc họp, hội đồng|The company CEO addressed all staff members during the annual assembly.
auditorium|n|/ˌɔː.dɪˈtɔː.ri.əm/|khán phòng, giảng đường|The lecture will be held in the conference auditorium.
bake|v|/beɪk/|nướng bằng lò|Bake for 5–7 minutes in a preheated oven.
basket|n|/ˈbɑː.skɪt/|giỏ, rổ|A flower arrangement in a large basket stood in the corner of the room.
businessperson|n|/ˈbɪz.nɪsˌpɜː.sən/|doanh nhân|As an experienced businessperson, Ms. Davis knows how to negotiate contracts.
celebrity|n|/səˈlebrəti/|người nổi tiếng|Unicef has a tradition of working with celebrities to promote their message.
certification|n|/ˌsɜː.tɪ.fɪˈkeɪ.ʃən/|giấy chứng nhận, chứng chỉ|Training funds will help staff gain certification in insurance procedures.
closure|n|/ˈkləʊ.ʒər/|sự đóng cửa (cơ sở kinh doanh)|The car maker was saved from closure in 2006.
considerably|adv|/kənˈsɪd.ər.ə.bli/|một cách đáng kể|Getting a new assistant will lighten the workload considerably.
deduct|v|/dɪˈdʌkt/|trừ hoặc lấy đi|Tax and contributions are deducted at source, before you receive your salary.
dislike|v|/dɪsˈlaɪk/|không thích, ghét|Many customers dislike waiting in long lines at the checkout counter.
disruption|n|/dɪsˈrʌp.ʃən/|hành động gián đoạn và gây ra sự hỗn loạn|Severe weather conditions caused major disruptions to the regional train service.
downstairs|adv_adj|/ˌdaʊnˈsteəz/|tầng dưới|I went downstairs to answer the phone.
electrician|n|/ɪˌlekˈtrɪʃ.ən/|thợ điện|The electrician has diagnosed a fault in the wiring.
enthusiastic|adj|/ɪnˌθjuːziˈæstɪk/|hăng hái, nhiệt tình|She is a lively, dedicated and enthusiastic volunteer.
faulty|adj|/ˈfɔːl.ti/|bị lỗi, mắc khuyết điểm|The customer returned the printer because of a faulty power cable.
graduation|n|/ˌɡrædʒuˈeɪʃn/|lễ tốt nghiệp, sự tốt nghiệp|She plans to look for an internship immediately after her college graduation.
hobby|n|/ˈhɒb.i/|sở thích|Sonya's hobbies include traveling, sailing, and reading fiction.
icy|adj|/ˈaɪ.si/|đóng băng, băng giá|When it is too cold and snowy, roads become icy.
informal|adj|/ɪnˈfɔː.məl/|(trang phục) thông thường, thoải mái; không trang trọng|Discussions are held on an informal basis within the department.
irregular|adj|/ɪˈreɡ.jə.lər/|không đều, không theo quy luật|The carpenter had to cut the board to fit the irregular shape of the wall.
kilometer|n|/ˈkɪl.əˌmiː.tər/|kilômet|The industrial estate is 6 kilometers from the city centre.
lawn|n|/lɔːn/|bãi cỏ|In summer we have to mow the lawn twice a week.
login|v|/ˈlɒɡ.ɪn/|đăng nhập|You need a password to login.
managerial|adj|/ˌmæn.ɪˈdʒɪə.ri.əl/|thuộc giám đốc, thuộc quản lý|Does she have any managerial experience?
microscope|n|/ˈmaɪ.krə.skoʊp/|kính hiển vi|The lab technician examined the sample through a microscope.
mineral|n|/ˈmɪn.ər.əl/|khoáng chất|Many people take vitamin and mineral supplements.
mislead|v|/ˌmɪsˈliːd/|làm cho lạc đường, lừa dối|The confusing advertisement misled consumers about the actual price.
misplace|v|/mɪsˈpleɪs/|để nhầm chỗ|Somehow the suitcase with my clothes was misplaced.
motorcycle|n|/ˈməʊ.təˌsaɪ.kəl/|xe môtô|He never learned to ride a motorcycle or to drive a car.
necessity|n|/nəˈses.ə.ti/|vật dụng cần thiết|Air-conditioning is an absolute necessity in this climate.
newsstand|n|/ˈnjuːz.stænd/|quầy bán báo|It is the best-selling holiday magazine on the newsstand.
overhead|n|/ˈoʊ.vɚ.hed/|chi phí cố định của một doanh nghiệp|One way of increasing profit margins is to cut overheads.
planner|n|/ˈplæn.ər/|người lập kế hoạch|It is designed as a guide for curriculum planners and materials writers.
portfolio|n|/pɔːrtˈfəʊ.li.əʊ/|danh mục đầu tư (của công ty, ngân hàng)|It's a diversified portfolio, which will lower the risk.
programmer|n|/ˈprəʊ.ɡræm.ər/|lập trình viên|He used to work as a computer programmer for a software company.
proofread|v|/ˈpruːf.riːd/|đọc rà soát (để tìm ra lỗi)|I was asked to proofread the website by the next day.
rack|n|/ræk/|giá đỡ, kệ để đồ|I looked through a rack of clothes at the back of the shop.
recruiter|n|/rɪˈkruː.tər/|nhà tuyển dụng|She has been interviewed by a dozen corporate recruiters.
remainder|n|/rɪˈmeɪn.dər/|phần còn lại, phần dư|The first half of the fee is due now, and the remainder is due next month.
remodel|v|/ˌriːˈmɒd.əl/|tu sửa|The interior of the building has been completely remodeled.
rose|n|/rəʊz/|hoa hồng|A rose is the national emblem of England.
statistics|n|/stəˈtɪs.tɪks/|số liệu thống kê|The sales statistics for the fourth quarter showed a significant increase.
statue|n|/ˈstætʃ.uː/|tượng|A statue has been built to commemorate the 100th anniversary of his birth.
steadily|adv|/ˈsted.əl.i/|một cách đều đặn, từ từ|Prices have been rising steadily during the summer.
stockholder|n|/ˈstɒkˌhəʊl.dər/|cổ đông, người góp vốn|Stockholders will be voting on the proposed merger next week.
superior|n|/suːˈpɪəriər/|cấp trên|Employees are encouraged to discuss their career goals with their superiors.
tunnel|n|/ˈtʌn.əl/|đường hầm|The new railway tunnel will significantly reduce travel time between cities.
unlimited|adj|/ʌnˈlɪm.ɪ.tɪd/|không giới hạn|We pay a flat monthly rate of $19.95 for unlimited internet access.
vacant|adj|/ˈveɪ.kənt/|trống không|We have three vacant apartments in our building.
vitamin|n|/ˈvɪt.ə.mɪn/|vitamin|Oranges are a good source of vitamin C.
zoo|n|/zuː/|sở thú|The children love to visit the elephants at the zoo.`,
  },
  {
    num: 11,
    title: '11. Doanh nghiệp, Pháp lý & Nhân sự',
    description: '55 từ vựng TOEIC về tuân thủ quy định, thẩm định, bảng lương, thâu tóm doanh nghiệp và lực lượng lao động (List 11).',
    rows: `absent|adj|/ˈæb.sənt/|vắng mặt, không có mặt|John has been absent from work for three days now.
accumulate|v|/əˈkjuː.mjə.leɪt/|tích lũy, gom góp|As people accumulate more wealth, they tend to spend more.
adhere|v|/ədˈhɪər/|tuân theo, tuân thủ|All employees must adhere to company policies regarding client information.
appraisal|n|/əˈpreɪ.zəl/|sự đánh giá, thẩm định|Items valued at over $500 require written independent appraisals.
apprentice|n|/əˈpren.tɪs/|người học việc, người học nghề|He worked for two years as a plumber's apprentice.
bankrupt|adj|/ˈbæŋ.krʌpt/|phá sản, vỡ nợ|The recession has led to many small businesses going bankrupt.
businessman|n|/ˈbɪz.nɪs.mæn/|doanh nhân|For many years he was a successful businessman, running his own firm.
caution|n|/ˈkɔː.ʃən/|lời cảnh báo, sự cảnh giác|Those keen on investing in small companies should proceed with caution.
ceiling|n|/ˈsiː.lɪŋ/|trần nhà|There was no air conditioning, just a ceiling fan turning slowly.
clip|v|/klɪp/|cắt ngắn|She clipped the coupons out of the newspaper.
colorful|adj|/ˈkʌl.ə.fəl/|có nhiều màu sắc khác nhau, sặc sỡ|The scenery was bright and colorful, as were the costumes.
compensate|v|/ˈkɒm.pən.seɪt/|trả tiền, trả thù lao|Employees must be compensated for any extra hours worked.
comply|v|/kəmˈplaɪ/|tuân theo, làm theo|There are serious penalties for failure to comply with the regulations.
costume|n|/ˈkɒs.tʃuːm/|trang phục (dịp đặc biệt, biểu diễn)|The movie won Oscars for best costumes and best screenplay.
diner|n|/ˈdaɪ.nər/|quán ăn rẻ tiền|We sat at the counter in the diner and ordered breakfast.
duplicate|v|/ˈdjuː.plɪ.keɪt/|nhân bản, sao chép|Important records and files should be duplicated and stored elsewhere.
eager|adj|/ˈiː.ɡər/|hăng hái, háo hức|Lots of eager volunteers responded to the appeal for help.
economist|n|/ɪˈkɒn.ə.mɪst/|nhà kinh tế học|Many economists expect unemployment to fall over the next couple of months.
editorial|n|/ˌed.ɪˈtɔː.ri.əl/|bài xã luận|Today's editorial discusses the economic impact of the new trade agreement.
effectiveness|n|/ɪˈfek.tɪv.nəs/|tính hữu hiệu, tính hiệu quả|The study will review the effectiveness of reading and math software.
expiration|n|/ˌek.spɪˈreɪ.ʃən/|sự hết hạn, sự kết thúc|Please renew your membership before the expiration of your current plan.
facilitate|v|/fəˈsɪl.ɪ.teɪt/|tạo điều kiện thuận lợi|An expert negotiator was brought in to facilitate the discussion.
firefighter|n|/ˈfaɪəˌfaɪ.tər/|lính cứu hỏa|The local firefighters conducted a fire safety training session for staff.
gasoline|n|/ˈɡæs.əˌliːn/|xăng|The price of gasoline has risen sharply in recent years.
headache|n|/ˈhed.eɪk/|đau đầu|Working in front of a computer screen for long hours can cause mild headaches.
inappropriate|adj|/ˌɪnəˈprəʊpriət/|không thích hợp, không thích đáng|His casual clothes were inappropriate for such a formal occasion.
internet|n|/ˈɪn.tə.net/|mạng internet|We have kept in touch via the internet.
jam|v|/dʒæm/|nhồi nhét, ấn chặt|The cupboards were jammed full of old newspapers.
landlord|n|/ˈlænd.lɔːd/|chủ nhà|Our landlord agreed to repair the air conditioning unit before summer.
layout|n|/ˈleɪ.aʊt/|bố cục, cách bố trí|Are you familiar with the general layout of the hospital?
lunchtime|n|/ˈlʌn.tʃ.taɪm/|giờ ăn trưa|The package still hadn't arrived by lunchtime.
nail|n|/neɪl/|đinh|He knocked the nail into the wall.
optimistic|adj|/ˌɒp.tɪˈmɪs.tɪk/|lạc quan, tích cực|They are cautiously optimistic that the reforms will take place.
payroll|n|/ˈpeɪ.rəʊl/|tổng lương, bảng lương|The firm is growing fast with a monthly payroll of $1 million.
pedestrian|n|/pəˈdestriən/|người đi bộ|The city created a new walking zone to ensure the safety of pedestrians.
pharmaceutical|adj|/ˌfɑː.məˈsuː.tɪ.kəl/|liên quan đến dược phẩm|The company exports pharmaceutical products to more than 30 countries.
plausible|adj|/ˈplɔː.zə.bəl/|hợp lý|This explanation fits the facts and is psychologically plausible.
premium|n|/ˈpriː.mi.əm/|khoản tiền trả thêm, phí bảo hiểm|Car insurance premiums have increased this year.
projection|n|/prəˈdʒek.ʃən/|sự dự đoán về tương lai (doanh số, thu nhập)|The company fell 30 percent short of last year's sales projections.
safely|adv|/ˈseɪf.li/|một cách an toàn|I'm pleased the parcel arrived safely.
simplify|v|/ˈsɪm.plɪ.faɪ/|đơn giản hóa|They are trying to simplify the regulations.
sleeve|n|/sliːv/|tay áo|He rolled up his sleeves and started preparing the conference room.
solar|adj|/ˈsəʊ.lər/|liên quan đến mặt trời|These spacecraft send back data about the outermost reaches of the solar system.
specialty|n|/ˈspeʃ.əl.ti/|chuyên môn|The company's specialty is high-performance cars.
suburb|n|/ˈsʌb.ɜːb/|ngoại ô|Box Hill is a suburb of Melbourne.
takeover|n|/ˈteɪkˌəʊ.vər/|sự mua lại để giành quyền kiểm soát công ty|The bank fought off a takeover by another bank recently.
tech|n|/tek/|công nghệ (viết tắt của technology)|She has worked in the tech industry for ten years.
unexpected|adj|/ˌʌnɪkˈspektɪd/|không ngờ tới|The research produced some rather unexpected results.
unspecified|adj|/ˌʌn.spəˈsɪf.aɪd/|không xác định|The company was sold for an unspecified amount.
unsure|adj|/ʌnˈʃɔːr/|không chắc chắn|The committee members were unsure about which proposal to approve.
upstairs|adv_adj|/ˌʌpˈsteəz/|ở tầng trên, trên lầu|The upstairs lounge is darker and more casual.
verbal|adj|/ˈvɜː.bəl/|bằng lời nói, bằng miệng|Candidates must have strong written and verbal communication skills.
visa|n|/ˈviː.zə/|thị thực|I've applied for an extension to my visa.
wildlife|n|/ˈwaɪld.laɪf/|động thực vật hoang dã|The national park provides a safe habitat for native wildlife.
workforce|n|/ˈwɜːk.fɔːs/|lực lượng lao động|The company plans to expand its workforce by hiring fifty new engineers.`,
  },
  {
    num: 12,
    title: '12. Kinh tế, Xuất bản & Cơ sở hạ tầng',
    description: '55 từ vựng TOEIC về suy thoái kinh tế, tuyển dụng, đấu giá, doanh thu và kế hoạch định kỳ (List 12).',
    rows: `accordingly|adv|/əˈkɔː.dɪŋ.li/|do đó, cho phù hợp|When we receive your instructions we will act accordingly.
apple|n|/ˈæp.əl/|quả táo|He took a bite out of the apple.
applicable|adj|/ˈæp.lɪ.kə.bəl/|có thể áp dụng, thích hợp|The company will help with moving expenses where applicable.
auction|n|/ˈɔːk.ʃən/|buổi bán đấu giá|In an auction, goods or property are sold to the highest bidder.
balcony|n|/ˈbæl.kə.ni/|ban công|Our hotel room has a balcony that looks out over the pool.
basement|n|/ˈbeɪs.mənt/|tầng hầm|Our company stores old paper archives and spare furniture in the basement.
beforehand|adv|/bɪˈfɔː.hænd/|trước đó|If you plan to attend the workshop, please register beforehand.
culinary|adj|/ˈkʌl.ɪ.nər.i/|liên quan đến nấu ăn|They were judged on a range of culinary skills and presentation.
documentary|n|/ˌdɒk.jʊˈmen.tər.i/|phim tài liệu|The award-winning documentary explores the history of modern architecture.
downturn|n|/ˈdaʊn.tɜːn/|sự suy thoái, sự suy giảm|The company implemented new cost-saving measures to cope with the downturn.
earthquake|n|/ˈɜːθ.kweɪk/|động đất|Modern office buildings are designed to withstand a major earthquake.
elegant|adj|/ˈel.ɪ.ɡənt/|tao nhã, thanh lịch|This is a fine building of elegant proportions.
embassy|n|/ˈem.bə.si/|đại sứ quán|You will need to visit the embassy in person to submit your visa application.
excessive|adj|/ɪkˈses.ɪv/|quá mức, thừa|Some property owners complained that they were being charged excessive fees.
fasten|v|/ˈfɑː.sən/|buộc chặt, đóng chặt|Make sure your seat belt is securely fastened.
generic|adj|/dʒəˈner.ɪk/|có đặc điểm chung|The new range of engines all had a generic problem with their fan blades.
harmful|adj|/ˈhɑːm.fəl/|có hại, gây tổn hại|This group of chemicals is known to be harmful to people with asthma.
informative|adj|/ɪnˈfɔː.mə.tɪv/|cung cấp nhiều thông tin hữu ích|The survey proved highly informative.
institute|n|/ˈɪn.stɪ.tjuːt/|viện, học viện|The report was compiled by five leading economic research institutes.
jazz|n|/dʒæz/|nhạc jazz|The hotel has a live jazz band on Friday nights.
kit|n|/kɪt/|hộp dụng cụ, bộ đồ nghề|She keeps an emergency medical kit in her car.
lifetime|n|/ˈlaɪf.taɪm/|cả cuộc đời|His diary was not published during his lifetime.
locally|adv|/ˈləʊ.kəl.i/|tại địa phương, ở gần đây|Do you live locally?
massage|v|/məˈsɑːʒ/|xoa bóp, mát xa|The physical therapist massaged his shoulder to relieve tension.
maximize|v|/ˈmæk.sɪ.maɪz/|tận dụng tối đa, tối đa hóa|We need to maximize the use of our resources.
mentor|n|/ˈmen.tɔːr/|người cố vấn hoặc giáo viên|Regular meetings between mentor and trainee help guide young engineers.
mild|adj|/maɪld/|nhẹ, êm dịu|Later in the week the weather turned very mild.
nominate|v|/ˈnɒm.ɪ.neɪt/|đề cử|She was nominated for a special award.
ongoing|adj|/ˈɒŋˌɡəʊ.ɪŋ/|vẫn đang diễn ra|The two companies are in ongoing discussions about a merger.
opt|v|/ɒpt/|lựa chọn|Many workers opted to leave their jobs rather than take a pay cut.
parade|v|/pəˈreɪd/|diễu hành, tuần hành|The victorious team will parade through the city tomorrow morning.
periodically|adv|/ˌpɪə.riˈɒd.ɪ.kəl.i/|theo chu kỳ, định kỳ|Mailing lists are updated periodically.
physician|n|/fɪˈzɪʃ.ən/|bác sĩ|Please consult your physician before beginning any new exercise program.
pie|n|/paɪ/|bánh nướng có vỏ và nhân|For dessert, we had apple pie and custard.
plug|v|/plʌɡ/|bít (lỗ) lại bằng nút, nút lại|Crews are working to plug a major oil leak.
polish|v|/ˈpɒl.ɪʃ/|đánh bóng|Polish your shoes regularly to protect the leather.
postage|n|/ˈpəʊ.stɪdʒ/|bưu phí|We have reduced postage costs by nearly $24,000 via direct deposit.
recreational|adj|/ˌrek.riˈeɪ.ʃən.əl/|có tính chất giải trí, tiêu khiển|The park offers recreational activities such as hiking and fishing.
recruitment|n|/rɪˈkruːt.mənt/|sự tuyển dụng|The recession has forced a lot of companies to cut down on recruitment.
referee|n|/ˌref.əˈriː/|trọng tài|The team captain discussed the rule clarification politely with the referee.
referral|n|/rɪˈfɜː.rəl/|sự giới thiệu (ai hoặc cái gì)|75% of the company's hires come from employee referrals.
rehearse|v|/rɪˈhɜːs/|diễn tập|We rehearsed each scene over and over.
removal|n|/rɪˈmuː.vəl/|sự dời đi, sự di chuyển|The removal of outdated office equipment will take place over the weekend.
renown|n|/rɪˈnaʊn/|sự nổi tiếng|He won renown as a fair judge.
runner|n|/ˈrʌn.ər/|người chạy bộ|The runner crossed the finish line with a personal best time.
satisfactory|adj|/ˌsætɪsˈfæktəri/|thỏa đáng, đạt yêu cầu, có thể chấp nhận được|We hope very much to find a satisfactory solution to the problem.
seasonal|adj|/ˈsiː.zən.əl/|theo mùa|It's sensible to make use of seasonal produce.
separately|adv|/ˈsep.ər.ət.li/|một cách riêng biệt|The hiring manager interviewed each shortlisted candidate separately.
sock|n|/sɒk/|tất|I always pack an extra pair of socks for business trips.
spam|n|/spæm/|thư rác|Some Internet service providers block spam to subscribers.
surf|v|/sɜːf/|lướt Web|He spends a lot of time surfing the internet.
timetable|n|/ˈtaɪmˌteɪ.bəl/|kế hoạch, thời gian biểu|We need to set a realistic timetable for completing the software project.
turnover|n|/ˈtɜːnˌəʊ.vər/|doanh số, doanh thu|The company's annual turnover is somewhere around £70.7 million.
unnecessary|adj|/ʌnˈnes.ə.ser.i/|không cần thiết|Please review the proposal carefully to eliminate any unnecessary expenses.
vase|n|/vɑːz/|cái bình hoa|The vase landed on the floor with a crash.`,
  },
];
