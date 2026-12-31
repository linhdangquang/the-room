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

## Ý tưởng cho bản sau

- [ ] Zoom bằng con lăn, chụm hai ngón hoặc bàn phím; nút đặt lại khôi phục cả mức zoom.
- [ ] Hiển thị thời tiết Hà Nội ngoài cửa sổ.
- [ ] Bật radio để chọn tiếng mưa, tiếng chim hoặc âm thanh quán cà phê.
- [ ] Thêm hơi nước cho cốc cà phê.
- [ ] Thay đổi ánh sáng theo giờ Hà Nội, vẫn cho phép bật tắt đèn thủ công.
- [ ] Cho mèo vẫy đuôi, ngáp và đổi tư thế ngủ.
