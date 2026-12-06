/* ================= DỮ LIỆU CHO HOẠT ĐỘNG ================= */
const POLLS = {
  'poll-truoc':{ label:'Trước khi bắt đầu', q:'Theo bạn, quảng cáo ngày nay đã thay đổi cách thể hiện phụ nữ chưa?', opts:['Đã thay đổi nhiều','Thay đổi một chút','Gần như chưa thay đổi','Chưa để ý bao giờ'], hint:'Chọn một ý. Cuối hành trình, bạn sẽ được hỏi lại câu này.' },
  'poll-sau':{ label:'Sau khi xem', q:'Bây giờ, bạn thấy quảng cáo ngày nay đã thay đổi cách thể hiện phụ nữ chưa?', opts:['Đã thay đổi nhiều','Thay đổi một chút','Gần như chưa thay đổi','Chưa để ý bao giờ'], hint:'Cùng câu hỏi với lúc bắt đầu, để nhóm so sánh.' },
  'poll-nhin-khac':{ label:'Lần tới', q:'Lần tới xem một quảng cáo gia đình, bạn sẽ…', opts:['Để ý ai đang làm gì','Có thể để ý một chút','Vẫn xem như cũ'], hint:'Không có câu trả lời đúng hay sai.' }
};
const DET = [
  { id:'vim', quote:'Tề gia, trị quốc, bình thiên hạ / Vai trò nào cũng đổ lên ta', src:'VIM, Gồng vai mẹ hiền (2023)',
    opts:['Mọi vai trò trong nhà đều do người mẹ gánh','Áp lực của mẹ cần được “xả”, chứ chưa cần ai chia việc','Bố và mẹ cùng chia đều việc nhà','Người phụ nữ giỏi là người gánh được tất cả'], ours:[0,1,3],
    q2:'Trong lời hát này, ai vắng mặt?', opts2:['Người chồng, người cha','Người con','Không ai vắng mặt'],
    reading:'Nhóm đọc câu này là một lời than có thật. Nhưng lời giải quảng cáo đưa ra là sản phẩm giúp “xả sạch vai”, và không ai khác trong nhà được nhắc tới như người cùng gánh.', link:['nguoi-phu-nu-hoan-hao','Bài 3: Gồng vai mẹ hiền, dâu ngoan'] },
  { id:'aba', quote:'Anh xây nhà, tìm nơi xây tổ ấm … Đôi bàn tay em luôn tất tả chăm lo', src:'Aba, Tổ ấm là nghĩa cử (2026)',
    opts:['Nhà là việc của đàn ông, tổ ấm là việc của phụ nữ','Chăm lo việc nhà là việc của “đôi bàn tay em”','Hai người cùng chia việc giặt giũ','Người phụ nữ được khen vì luôn tất tả'], ours:[0,1,3],
    q2:'Ai đang làm việc nhà trong câu hát?', opts2:['Em','Anh','Cả hai'],
    reading:'Câu hát lặp lại quan niệm “đàn ông xây nhà, đàn bà xây tổ ấm”. Trong quảng cáo, anh đứng nhìn và cổ vũ, em dọn dẹp.', link:['dan-ong-o-dau','Bài 4: Đàn ông xây nhà, đàn bà giữ lửa'] },
  { id:'johnson', quote:'Từ lần đầu tắm con, mẹ luôn an tâm chọn…', src:'Johnson’s Baby (2026)',
    opts:['Mẹ là người chịu trách nhiệm chọn đồ cho con','Chọn đúng sản phẩm là một phần của làm mẹ tốt','Bố và mẹ cùng quyết định','Chữ “luôn” cho thấy đây là việc lặp lại, mặc định của mẹ'], ours:[0,1,3],
    q2:'Nếu da bé bị kích ứng, câu này ngầm cho rằng ai đã “chọn sai”?', opts2:['Mẹ','Bố','Không ai cả'],
    reading:'Khi “mẹ” là người chọn, chọn đúng hay sai cũng thành trách nhiệm của mẹ. Bài 2 gọi phần việc này là lao động nhận thức.', link:['nghi-cho-ca-nha','Bài 2: Bài toán làm mẹ, làm vợ'] }
];
const TOT = [
  { id:'tot-giup-lam', q:'Câu nào ngầm cho rằng rửa bát vốn là việc của mẹ?', a:'Hôm nay bố giúp mẹ rửa bát.', ao:'Cách nói thường ngày', b:'Hôm nay bố rửa bát.', bo:'Cách nói thường ngày',
    explain:'Chữ “giúp” đặt việc rửa bát vào phần của mẹ: bố chỉ làm hộ, và có thể dừng bất cứ lúc nào.', link:['dan-ong-o-dau','Đọc bài 4'] },
  { id:'tot-cong-chua', q:'Câu nào khiến sự bận rộn nghe “đẹp” hơn?', a:'Tết xửa Tết xưa có nàng công chúa bận luôn tay.', ao:'MaxKleen (Tết 2025)', b:'Ngày Tết, người phụ nữ bận luôn tay.', bo:'Cách nói khác, do nhóm viết',
    explain:'Gọi là “công chúa” biến sự bận rộn thành điều đáng yêu, nên ít ai hỏi vì sao cô bận một mình.', link:['nguoi-phu-nu-hoan-hao','Đọc bài 3'] },
  { id:'tot-me-chon', q:'Câu nào đặt trách nhiệm lên một người cụ thể?', a:'Từ lần đầu tắm con, mẹ luôn an tâm chọn…', ao:'Johnson’s Baby (2026)', b:'Từ lần đầu tắm con, cả nhà luôn an tâm chọn…', bo:'Cách nói khác, do nhóm viết',
    explain:'Khi chủ ngữ là “mẹ”, việc chọn đúng hay sai trở thành trách nhiệm của riêng mẹ.', link:['nghi-cho-ca-nha','Đọc bài 2'] }
];
const QUIZ = [
  { q:'Trong nhiều quảng cáo, chiếc tạp dề cho người xem biết điều gì mà không cần lời nói?', o:['Thương hiệu của sản phẩm','Ai là người phụ trách căn bếp','Món ăn sắp được nấu','Thời gian trong ngày'], a:1, e:'Tạp dề là một ký hiệu chỉ vai trò: nó “trỏ” tới người lo bếp. Xem bài 1.' },
  { q:'“Lao động nhận thức” là gì?', o:['Việc học bài trên lớp','Việc nhớ, lo, dự đoán và quyết định cho cả nhà','Việc nấu ăn theo công thức','Việc đi làm ở công ty'], a:1, e:'Daminger (2019): dự đoán nhu cầu, tìm phương án, quyết định, theo dõi. Vô hình nhưng tốn sức. Xem bài 2.' },
  { q:'Trong câu Milo “mẹ đã tiếp sức để con vươn xa”, ai là người hành động?', o:['Milo','Con','Mẹ','Người xem'], a:2, e:'Mẹ là tác thể, người thực hiện hành động “tiếp sức”. Con là người nhận.' },
  { q:'Muốn biết một quảng cáo chia vai nam nữ thế nào, cách nhìn nào hữu ích nhất?', o:['Chỉ nhìn người phụ nữ','So xem ai làm gì, so với ai, trong cùng một cảnh','Đếm số giây của quảng cáo','Xem quảng cáo có bao nhiêu lượt xem'], a:1, e:'Đặt các nhân vật cạnh nhau và hỏi ai động viên, ai trực tiếp làm, như bài 4 làm với Knorr, Aba và Maxkleen. Xem bài 4.' },
  { q:'“Tự nhiên hoá” nghĩa là gì?', o:['Quảng cáo dùng hình ảnh thiên nhiên','Một quan niệm lặp lại nhiều đến mức thành lẽ thường, không ai hỏi lại','Sản phẩm làm từ nguyên liệu tự nhiên','Diễn viên diễn thật tự nhiên'], a:1, e:'Fairclough (2001). Ví dụ: việc nhà được truyền từ mẹ sang con gái qua nhiều thế hệ. Xem bài 5.' }
];
const PROMPTS = [
  ['r-doi-song','Bạn đã từng gặp cách nói giống vậy trong đời sống chưa? Kể ngắn một câu.'],
  ['r-gia-dinh','Câu quảng cáo nào bạn thấy chứa giả định rõ nhất? Giả định đó là gì?'],
  ['r-dong-y','Bạn có đồng ý với cách trang này đọc quảng cáo không? Vì sao?']
];
const FAVS = ['Năm bài đọc','Đếm tạp dề','Ai là người hành động?','Lời khen, đọc chậm lại','Nhìn kỹ một cảnh','Ngày ấy, bây giờ','Thám tử ngôn từ','Cách nói nào?','Trò chơi: Vẫn vậy hay đã khác?','Trò chơi: Phòng đạo diễn','Phần kết'];

/* ================= TRÒ CHƠI: QUẸT THẺ & PHÒNG ĐẠO DIỄN ================= */
const SWIPE = [
  {img:'img/cp/44.jpg', src:'Knorr · 2026', txt:'Bố đội mũ đầu bếp cho mẹ, cả nhà vỗ tay.', a:0, why:'Bố trao mũ và cổ vũ, còn người đứng bếp vẫn là mẹ.'},
  {img:'img/sun-4.jpg', src:'Sunlight · 2025', txt:'Cả nhà cùng xắn tay dọn dẹp đón Tết.', a:0, why:'Nhìn kỹ: người đeo tạp dề vẫn là cô con gái.'},
  {img:'img/cp/41.jpg', src:'Hisamitsu · 2023', txt:'Bố bế con lên cao, hai bố con cười vang.', a:0, why:'Bố xuất hiện khi con đã khỏe. Lúc con sốt, người chăm là mẹ.'},
  {img:'img/cp/45.jpg', src:'VIM · 2023', txt:'Quảng cáo nói thẳng: làm “mẹ hiền” là phải “gồng vai”.', a:0, why:'Áp lực được thừa nhận, nhưng sản phẩm chỉ giúp cô gồng nhẹ hơn, việc nhà không được chia lại.'},
  {img:'img/cp/58.jpg', src:'Yakult · 2026', txt:'Bữa tối quây quần, bố cũng ngồi cùng bàn.', a:0, why:'Mẹ đeo tạp dề, được khen “món quen thêm lạ”. Bố về khi bữa ăn đã sẵn.'},
  {img:'img/cp/57.jpg', src:'MaxKleen · 2025', txt:'Người phụ nữ được gọi là “nàng công chúa”.', a:0, why:'Một lời khen đẹp, nhưng “công chúa” vẫn bận luôn tay với giặt giũ.'},
  {img:'img/cp/13.jpg', src:'MaxKleen · 2025', txt:'Vợ chỉnh lại cổ áo cho chồng.', a:0, why:'Người chồng ở vị trí được chăm sóc, người vợ là người lo.'},
  {img:'img/cp/27.jpg', src:'Panasonic · 2026', txt:'Vợ cầm hóa đơn tiền điện, chồng đứng phía sau.', a:0, why:'Việc tính toán chi tiêu được mặc định là phần của vợ.'},
  {img:'img/cp/18.jpg', src:'Aba · 2026', txt:'“Đôi bàn tay em luôn tất tả chăm lo.”', a:0, why:'Anh đi tìm và xây tổ ấm, còn “đôi bàn tay em” lo vun vén.'},
  {img:'img/cp/33.jpg', src:'Nestlé Milo · 2025', txt:'“Mẹ đã tiếp sức để con vươn xa.”', a:0, why:'Mẹ là người hành động trong mọi câu. Không có chữ “bố”.'},
  {img:'img/cp/31.jpg', src:'Hisamitsu · 2023', txt:'Con sốt, mẹ ngồi cạnh đắp miếng dán hạ sốt.', a:0, why:'Khi gia đình cần chăm sóc, người có mặt là mẹ.'},
  {img:'img/cp/17.jpg', src:'Sunlight · 2025', txt:'Bé gái ngồi cọ nồi cùng mẹ.', a:0, why:'Việc nhà được truyền từ mẹ sang con gái.'},
  {img:'', scene:0, src:'Minh họa · nhóm tự viết', txt:'Bố đeo tạp dề nấu bữa tối, mẹ ngồi đọc sách chờ cơm.', a:1, why:'Đổi vai đứng bếp: cảnh này nhóm chưa gặp trong các quảng cáo đã khảo sát.'},
  {img:'', scene:1, src:'Minh họa · nhóm tự viết', txt:'Con sốt giữa đêm, bố là người dậy đo nhiệt độ, chườm khăn.', a:1, why:'Người cha trực tiếp chăm con ốm, không chỉ xuất hiện lúc con đã khỏe.'},
  {img:'', scene:2, src:'Minh họa · nhóm tự viết', txt:'Mẹ chồng dặn: “Vợ con đi làm về mệt, con rửa bát nhé.”', a:1, why:'Người truyền lại chuẩn mực lại là người phá nó.'},
  {img:'', scene:3, src:'Minh họa · nhóm tự viết', txt:'Cả nhà dán bảng chia việc: ai nấu, ai rửa, ai đi chợ. Không ai phải “giúp” ai.', a:1, why:'Việc nhà là việc chung, không còn là “phần của mẹ”.'}
];
const SW_TIME = 45;

/* ---------- Trò chơi 2 ---------- */
const DIR_STEPS = [
  {id:'sp', q:'Sản phẩm', o:['Hạt nêm','Nước rửa bát','Nước giặt']},
  {id:'bep', q:'Ai làm việc chính?', o:['Mẹ','Bố','Cả nhà cùng làm']},
  {id:'tapde', q:'Ai đeo tạp dề?', o:['Mẹ','Bố','Con gái','Không ai']},
  {id:'khac', q:'Người còn lại làm gì?', o:['Ngồi chờ, khen ngợi','Cùng làm một phần việc','Không có trong cảnh']},
  {id:'cn', q:'Slogan nói về ai?', o:['Mẹ','Bố','Cả nhà']}
];
const DIR_SLOGAN = [
  x=>`${x} có tuyệt chiêu, bữa cơm ngon chuẩn nhà hàng.`,
  x=>`Chén sạch bong trong nháy mắt, ${x.toLowerCase()} nhàn tênh.`,
  x=>`Áo thơm tinh tươm, nhờ ${x.toLowerCase()} chăm lo.`
];
const DIR_REAL = {
  bep:{ok:[0], txt:'Mẹ', ads:'Knorr 2026, Yakult 2026, Sunlight 2026, VIM 2023', img:'img/cp/21.jpg'},
  tapde:{ok:[0,2], txt:'Mẹ (hoặc con gái)', ads:'Đếm tạp dề: Yakult, Knorr, Panasonic, FPT Shop là mẹ; Sunlight là con gái', img:'img/cp/42.jpg'},
  khac:{ok:[0], txt:'Ngồi chờ, khen ngợi', ads:'Knorr 2026 (trao mũ đầu bếp), Aba 2026 (cổ vũ), MaxKleen 2025 (khen “công chúa”)', img:'img/cp/44.jpg'},
  cn:{ok:[0], txt:'Mẹ', ads:'Milo 2025 (“mẹ đã tiếp sức”), Johnson’s Baby 2026 (“mẹ luôn an tâm chọn”)', img:'img/cp/33.jpg'}
};

const REFS = {
  an:'An, T. L., Waling, A., & Bourne, A. (2022). Men and masculinities studies in Vietnam: A brief review. <i>Sociology Compass, 16</i>(3).',
  barthes:'Barthes, R. (1972). <i>Mythologies</i>. Hill and Wang.',
  daminger:'Daminger, A. (2019). The cognitive dimension of household labor. <i>American Sociological Review, 84</i>(4), 609–633.',
  devault:'DeVault, M. L. (1991). <i>Feeding the family: The social organization of caring as gendered work</i>. University of Chicago Press.',
  eisend:'Eisend, M. (2010). A meta-analysis of gender roles in advertising. <i>Journal of the Academy of Marketing Science, 38</i>(4), 418–440.',
  fairclough:'Fairclough, N. (2001). <i>Language and power</i> (2nd ed.). Longman.',
  gardsbane:'Gardsbane, D., Vu, S. H., Taylor, K., & Chanthavysouk, K. (2010). <i>Gender-based violence: Issue paper</i>. United Nations Viet Nam.',
  gill:'Gill, R. (2007). Postfeminist media culture: Elements of a sensibility. <i>European Journal of Cultural Studies, 10</i>(2), 147–166.',
  goffman:'Goffman, E. (1979). <i>Gender advertisements</i>. Harper & Row.',
  halliday:'Halliday, M. A. K., & Matthiessen, C. M. I. M. (2014). <i>Halliday’s introduction to functional grammar</i> (4th ed.). Routledge.',
  kress:'Kress, G., & van Leeuwen, T. (2006). <i>Reading images: The grammar of visual design</i> (2nd ed.). Routledge.',
  lazar:'Lazar, M. M. (Ed.). (2005). <i>Feminist critical discourse analysis: Gender, power and ideology in discourse</i>. Palgrave Macmillan.',
  nguyen:'Nguyen, H. L. (2016). Vietnamese women’s representation in TV commercials related to Lunar New Year: A critical discourse analysis. <i>VNU Journal of Science: Foreign Studies, 32</i>(2), 21–31.',
  santoniccolo:'Santoniccolo, F., Trombetta, T., Paradiso, M. N., & Rollè, L. (2023). Gender and media representations: A review of the literature on gender stereotypes, objectification and sexualization. <i>International Journal of Environmental Research and Public Health, 20</i>(10), 5770.'
};

const CORPUS = [
 ['Sunlight','Xịt bọt tuyết: Bếp sạch ngay như mới','2026',YT('fCoYxd1ofhw')],
 ['Knorr','Hạt nêm nấm hương organic','2026',YT('QYMSz1xSD5g')],
 ['Yakult','Món quen, biến tấu mới','2026',YT('-01GQ54xngw')],
 ['Panasonic','Tủ lạnh 4 cánh âm tường','2026',YT('tk0BmVXuUyg')],
 ['Johnson’s Baby','Sữa tắm gội sữa và gạo','2026',YT('tnBvgjrC_vQ')],
 ['OMO Matic + Comfort','Mẹ năng động','2026',YT('TqPXA8Yrk1g')],
 ['Aba','Tổ ấm là nghĩa cử, Aba là quà','2026',YT('cvrmBslsmfc')],
 ['FPT Shop','Tết Tất Bật, Bật Lại Tết','2026',YT('xzvLOSPoHe0')],
 ['P/S','Tết Cộng Nụ Cười','2026',YT('V7LJR_u85tg')],
 ['Nestlé MILO','30 năm từ triệu người mẹ','2025',YT('L6rDSoB75BI')],
 ['MaxKleen','Tay cân giặt xả, tay trọn yêu thương','2025',YT('rXRK-3QJzpQ')],
 ['Sunlight','Dọn nhà thấy Tết','2025',YT('_8MrtOWhV50')],
 ['Bổ phế Nam Hà','Thuốc ho Bổ phế','2024',YT('O0-vZbp0PFA')],
 ['Yakult','Mỗi ngày Yakult, mỗi ngày khoẻ mạnh','2023',YT('bPsAKX1ocTs')],
 ['VIM','Gồng vai mẹ hiền','2023',YT('_fpeBI7dJBY')],
 ['VIM','Gồng vai dâu ngoan','2023',YT('q1EDtII1h4s')],
 ['Byebye Fever','Miếng dán hạ sốt','2023',YT('BSqta9E6yfM')],
 ['Antotthymo','Tăng sức đề kháng cho cả gia đình bạn','2022',YT('2r45Sobj3nw')]
];

const QUOTES = [
 ['Chà, chà, chàaa!! Chà có mà tới già','Sunlight Xịt bọt tuyết · 2026','ai-lam-viec-nha'],
 ['Mẹ có tuyệt chiêu, chay như nhà làm, chuẩn như nhà hàng 3 sao Michaylin','Knorr · 2026','ai-lam-viec-nha'],
 ['Vai trò nào cũng đổ lên ta','VIM · 2023','nguoi-phu-nu-hoan-hao'],
 ['Đôi bàn tay em luôn tất tả chăm lo','Aba · 2026','dan-ong-o-dau'],
 ['Hiền lương, thục đức, đoan trang','VIM · 2023','khuon-mau-truyen-lai']
];

const PINS = [
  {x:.345,y:.66,t:'Chiếc tạp dề',d:'Mẹ là người duy nhất trong cảnh đeo tạp dề. Không cần lời nào, ta đã biết ai “phụ trách” căn bếp.'},
  {x:.50,y:.50,t:'Bình hoa',d:'Con gái cắm hoa, đứng ngay cạnh mẹ trong khu bếp. Một việc nhẹ, mang tính trang trí, và cô đã ở đúng “khu vực” của mẹ.'},
  {x:.845,y:.60,t:'Mâm ngũ quả',d:'Bố ngồi, cười thoải mái, xếp mâm ngũ quả. Đây là việc mang tính nghi lễ, làm trong tư thế nghỉ ngơi.'},
  {x:.63,y:.28,t:'Đường chia đôi',d:'Khung hình như được chia đôi: hai người phụ nữ ở khu bếp bên trái, bố ở khu bàn ăn bên phải. Bếp trở thành vùng của phụ nữ.'},
  {x:.50,y:.84,t:'Lời thoại',d:'“Mùi bếp chiều 23 Tết chứ.” Không khí Tết được kể bằng mùi của căn bếp, nơi người mẹ đang đứng nấu.'}
];

const BRIDGE = ['Từ việc tay chân…','…đến việc trong đầu','Rồi đến những lời khen','Người đàn ông ở đâu?','Ai giữ những khuôn mẫu ấy?'];

const NOTICE_TITLE = {aprons:'Đếm tạp dề',subject:'Ai là người hành động?',words:'Lời khen, đọc chậm lại',hotspot:'Nhìn kỹ một cảnh',slider:'Ngày ấy, bây giờ'};