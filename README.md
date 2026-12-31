# dqlinh.dev · The Room

Portfolio Astro với góc làm việc 3D tương tác. Kéo hoặc dùng phím mũi tên để
xoay, nhấn `Home` để đặt lại. Màn hình mở GitHub, sổ tay mở giới thiệu, đèn
chuyển giữa ngày và đêm. Chạm vào chú mèo để đánh thức nó.
Thanh điều hướng hoạt động độc lập với WebGL.

Chạy `pnpm install`, `pnpm dev`, `node --test` và `pnpm build`.
Thư mục xuất bản là `dist/`. `pnpm run deploy` triển khai bằng Wrangler.
`dqlinh.dev` được phục vụ qua Worker route (DNS vẫn quản lý bên ngoài);
`linhdq.site` vẫn gắn làm custom domain của cùng Worker.

- `src/pages/[...lang].astro`: tiếng Anh mặc định tại `/` và tiếng Việt tại `/vi/`.
- `src/i18n.js`: bản dịch giao diện và phần giới thiệu.
- `src/room.js`: cảnh Three.js, ánh sáng và điều khiển góc nhìn.
- `src/interaction.js`: giờ Hà Nội, hộp thoại, nút đổi ánh sáng.
- `sculta eval --strict --scene --out public/lamp.glb assets/lamp.sculta`
  xuất lại đèn bàn. Giữ các tên bộ phận khi sửa.
- Khi thay đổi cảnh, chụp lại canvas trong suốt cho `public/room.webp`,
  `public/night.webp` và trang ban ngày cho `public/share.jpg` và `public/share-en.jpg`.

## Tương tác trong phòng

- Zoom bằng con lăn, chụm hai ngón, các nút hoặc phím `+` / `-`. Nhấn `Home` hoặc `0` để đặt lại cả góc nhìn và mức zoom.
- Cửa sổ hiển thị thời tiết Hà Nội từ [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), cập nhật mỗi 15 phút khi trang hiển thị. Nếu mất kết nối, phòng vẫn hoạt động theo giờ Hà Nội.
- Radio thử phát tiếng mưa ở mức 20% khi mở trang. Nếu trình duyệt chặn tự phát, radio chờ tương tác đầu tiên. Nút loa bật/tắt ngay; chạm tên kênh hoặc chiếc radio để chọn tiếng mưa, chim hoặc quán cà phê. Trình duyệt nhớ kênh, âm lượng và trạng thái tắt trên thiết bị.
- Nút tạm dừng điều khiển hơi cà phê và chuyển động của mèo (vẫy đuôi, ngáp, đổi tư thế). Tự dừng nếu thiết bị yêu cầu giảm chuyển động.
- Ba chế độ sáng: tự động theo giờ Hà Nội (bình minh 5–7h, hoàng hôn 17–19h), ngày và đêm. Chế độ được giữ trong phiên khi đổi ngôn ngữ.
- Font Be Vietnam Pro Medium và Bold lưu tại `public/fonts/`, giấy phép SIL OFL.
