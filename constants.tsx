
import React from 'react';

export const ICONS = {
  Home: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Map: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>,
  Shop: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>,
  Heart: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
  User: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  SOS: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  Settings: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  Phone: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>,
  Search: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  Check: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
  ShoppingCart: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
};

export const MOCK_TOURS: any[] = [
  { id: 't1', name: 'Đỉnh Fansipan', difficulty: 'Khó', location: 'Sa Pa, Lào Cai', distance: '12km', rating: 4.8, image: 'https://picsum.photos/seed/sapa/600/400', description: 'Nóc nhà Đông Dương. Một hành trình thử thách với tầm nhìn biển mây tuyệt đẹp.' },
  { id: 't2', name: 'Vườn Quốc gia Cát Bà', difficulty: 'Vừa', location: 'Hải Phòng', distance: '8km', rating: 4.5, image: 'https://picsum.photos/seed/catba/600/400', description: 'Khám phá hệ sinh thái đa dạng và tầm nhìn ra vịnh biển thơ mộng.' },
  { id: 't3', name: 'Tà Năng - Phan Dũng', difficulty: 'Cực khó', location: 'Lâm Đồng - Bình Thuận', distance: '35km', rating: 4.9, image: 'https://picsum.photos/seed/trek/600/400', description: 'Cung đường trekking đẹp nhất Việt Nam qua những đồi cỏ xanh mướt.' },
];

export const MOCK_PRODUCTS: any[] = [
  // Giày dép
  { id: 'p1', name: 'Giày TrekPro X1', price: 2800000, category: 'Giày dép', variants: ['Nâu', 'Đen'], image: 'https://picsum.photos/seed/boots/400/400', description: 'Giày leo núi chống nước với khả năng hỗ trợ cổ chân vượt trội.' },
  { id: 'p4', name: 'Giày Trail Runner Ultra', price: 2200000, category: 'Giày dép', variants: ['Xanh', 'Đỏ', 'Đen'], image: 'https://picsum.photos/seed/trail/400/400', description: 'Giày chạy trail nhẹ, thoáng khí, đế bám tốt cho địa hình gồ ghề.' },
  { id: 'p5', name: 'Ủng Cao Cổ Waterproof', price: 1850000, category: 'Giày dép', variants: ['Đen', 'Nâu'], image: 'https://picsum.photos/seed/boots2/400/400', description: 'Ủng chống nước cao cổ, lý tưởng cho trekking mùa mưa.' },
  
  // Balo & Túi
  { id: 'p2', name: 'Balo Solar 40L', price: 1950000, category: 'Balo & Túi', variants: ['Xanh dương', 'Xanh lá', 'Xám'], image: 'https://picsum.photos/seed/bag/400/400', description: 'Balo dung tích lớn tích hợp tấm sạc năng lượng mặt trời.' },
  { id: 'p6', name: 'Balo Daypack 20L', price: 850000, category: 'Balo & Túi', variants: ['Đen', 'Xanh', 'Cam'], image: 'https://picsum.photos/seed/daypack/400/400', description: 'Balo nhẹ gọn cho chuyến đi ngắn ngày, có ngăn chống nước.' },
  { id: 'p7', name: 'Túi Ngủ Nén 65L', price: 1200000, category: 'Balo & Túi', variants: ['Xanh', 'Đỏ'], image: 'https://picsum.photos/seed/sleepbag/400/400', description: 'Túi ngủ nén siêu nhẹ, chống nước, chịu nhiệt độ -5°C.' },
  { id: 'p8', name: 'Balo Trekking 60L', price: 3200000, category: 'Balo & Túi', variants: ['Xanh rừng', 'Đen'], image: 'https://picsum.photos/seed/trekbag/400/400', description: 'Balo trekking chuyên nghiệp với hệ thống treo thông minh, chống nước.' },
  
  // Cắm trại
  { id: 'p3', name: 'Lều Siêu Nhẹ 2 Người', price: 4500000, category: 'Cắm trại', variants: ['Tiêu chuẩn'], image: 'https://picsum.photos/seed/tent/400/400', description: 'Lều chỉ nặng 1.2kg, hoàn hảo cho những chuyến đi dài ngày.' },
  { id: 'p9', name: 'Lều 3 Người Family', price: 5800000, category: 'Cắm trại', variants: ['Xanh', 'Cam'], image: 'https://picsum.photos/seed/tent3/400/400', description: 'Lều rộng rãi cho gia đình, chống nước và gió tốt.' },
  { id: 'p10', name: 'Tấm Lót Nền Chống Nước', price: 450000, category: 'Cắm trại', variants: ['Xanh', 'Bạc'], image: 'https://picsum.photos/seed/groundsheet/400/400', description: 'Tấm lót nền chống nước, cách nhiệt, dễ vệ sinh.' },
  { id: 'p11', name: 'Bếp Gas Mini', price: 650000, category: 'Cắm trại', variants: ['Đỏ', 'Xanh'], image: 'https://picsum.photos/seed/stove/400/400', description: 'Bếp gas mini nhẹ, tiết kiệm nhiên liệu, an toàn.' },
  
  // Quần áo
  { id: 'p12', name: 'Áo Khoác Gió Nhẹ', price: 1250000, category: 'Quần áo', variants: ['Đen', 'Xanh', 'Cam'], image: 'https://picsum.photos/seed/windbreaker/400/400', description: 'Áo khoác gió chống nước nhẹ, gọn nhẹ, dễ gấp.' },
  { id: 'p13', name: 'Áo Mưa Poncho', price: 280000, category: 'Quần áo', variants: ['Vàng', 'Xanh', 'Trong suốt'], image: 'https://picsum.photos/seed/poncho/400/400', description: 'Áo mưa poncho che cả người và balo, chống nước tốt.' },
  { id: 'p14', name: 'Quần Nhanh Khô Trekking', price: 950000, category: 'Quần áo', variants: ['Đen', 'Xám', 'Xanh'], image: 'https://picsum.photos/seed/pants/400/400', description: 'Quần trekking nhanh khô, co giãn, chống UV.' },
  { id: 'p15', name: 'Áo Thể Thao Chống UV', price: 650000, category: 'Quần áo', variants: ['Trắng', 'Xanh', 'Đen'], image: 'https://picsum.photos/seed/shirt/400/400', description: 'Áo thể thao chống tia UV, thoáng khí, khử mùi.' },
  
  // Phụ kiện
  { id: 'p16', name: 'Đèn Pin Đầu', price: 450000, category: 'Phụ kiện', variants: ['Đen', 'Xanh'], image: 'https://picsum.photos/seed/headlamp/400/400', description: 'Đèn pin đeo đầu LED siêu sáng, pin sạc USB, chống nước.' },
  { id: 'p17', name: 'Bình Nước Inox 1L', price: 380000, category: 'Phụ kiện', variants: ['Bạc', 'Đen'], image: 'https://picsum.photos/seed/bottle/400/400', description: 'Bình nước inox giữ nhiệt, không gỉ, an toàn sức khỏe.' },
  { id: 'p18', name: 'Gậy Trekking Nhôm', price: 750000, category: 'Phụ kiện', variants: ['Đen', 'Xanh', 'Bạc'], image: 'https://picsum.photos/seed/poles/400/400', description: 'Gậy trekking nhôm gấp 3 đoạn, chống sốc, nhẹ.' },
  { id: 'p19', name: 'La Bàn Quân Đội', price: 320000, category: 'Phụ kiện', variants: ['Đen', 'Xanh'], image: 'https://picsum.photos/seed/compass/400/400', description: 'La bàn quân đội chính xác, chống nước, có đèn LED.' },
  { id: 'p20', name: 'Bộ Sơ Cứu Y Tế', price: 550000, category: 'Phụ kiện', variants: ['Tiêu chuẩn'], image: 'https://picsum.photos/seed/firstaid/400/400', description: 'Bộ sơ cứu đầy đủ dụng cụ y tế cơ bản cho trekking.' },
  { id: 'p21', name: 'Ống Nhòm Compact', price: 1200000, category: 'Phụ kiện', variants: ['Đen'], image: 'https://picsum.photos/seed/binoculars/400/400', description: 'Ống nhòm compact 8x32, chống nước, nhẹ gọn.' },
  { id: 'p22', name: 'Dây Thừng Paracord 10m', price: 180000, category: 'Phụ kiện', variants: ['Đen', 'Cam', 'Xanh'], image: 'https://picsum.photos/seed/rope/400/400', description: 'Dây thừng paracord đa năng, chịu lực tốt, nhiều công dụng.' },
];

export const MOCK_GUIDES: any[] = [
  { id: 'g1', name: 'Nguyễn Hùng', specialty: 'Chuyên gia núi cao', bio: '10 năm kinh nghiệm dẫn đoàn tại Sa Pa và Hà Giang.', rating: 5.0, pricePerDay: 1200000, experienceYears: 10, image: 'https://picsum.photos/seed/guide1/300/300' },
  { id: 'g2', name: 'Lê Lan Anh', specialty: 'Sinh tồn & Sơ cứu', bio: 'Cựu y tá quân y chuyển sang hướng dẫn viên thám hiểm. Chuyên gia định vị rừng sâu.', rating: 4.9, pricePerDay: 1500000, experienceYears: 7, image: 'https://picsum.photos/seed/guide2/300/300' },
];

export const SURVIVAL_GUIDES: any[] = [
  { id: 's1', title: 'Cách Tìm Nguồn Nước', category: 'Nhu yếu phẩm', content: 'Tìm kiếm ở vùng trũng của thung lũng, nơi thực vật xanh tốt hoặc theo dõi chim chóc lúc bình minh/hoàng hôn.' },
  { id: 's2', title: 'Xử lý khi bị Rắn cắn', category: 'Sơ cứu', content: 'Giữ bình tĩnh, cố định chi bị cắn, để thấp hơn tim và tìm sự giúp đỡ ngay lập tức. Tuyệt đối không rạch hay hút nọc độc.' },
  { id: 's3', title: 'Xây dựng Lều tạm', category: 'Trú ẩn', content: 'Sử dụng phương pháp khung chữ A. Tìm một cành cây chắc làm xà ngang và tựa các cành cây nhỏ hơn vào.' },
];
