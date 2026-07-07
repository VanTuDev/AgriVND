# Lộ trình đưa AgriViet lên CH Play & App Store

App hiện là **PWA chuẩn installable**: manifest đầy đủ (id, scope, icons
192/512 + maskable), service worker, theme-color, safe-area. Mở bằng
Chrome/Safari trên điện thoại → "Thêm vào màn hình chính" là chạy như app.

## Điều kiện chung (làm trước)

1. **Deploy web lên domain HTTPS thật** (Vercel nhanh nhất, hoặc VPS + Caddy).
   PWA/TWA bắt buộc HTTPS — không thể nộp store từ localhost.
2. **Trang chính sách quyền riêng tư** (bắt buộc cả 2 store vì app dùng camera):
   tạo route `/privacy` mô tả việc thu thập ảnh, SĐT, vị trí.
3. Icon + screenshot: đã có icon; chụp 4–8 screenshot điện thoại khi UI ổn định.

## CH Play (Android) — qua TWA, giữ nguyên code web

1. `npm i -g @bubblewrap/cli`
2. `bubblewrap init --manifest https://<domain>/manifest.webmanifest`
3. Host file `/.well-known/assetlinks.json` chứa SHA-256 fingerprint của
   signing key (bubblewrap tự sinh) — để app mở full-screen không thanh URL.
4. `bubblewrap build` → file `.aab` → upload Google Play Console ($25 một lần).

Yêu cầu chất lượng: Lighthouse PWA pass, không lỗi console, offline không
trắng trang (service worker đã lo).

## App Store (iOS) — qua Capacitor

Apple không nhận TWA; cần bọc native:

1. `npm i @capacitor/core @capacitor/cli @capacitor/ios`
2. `npx cap init AgriViet vn.agriviet.app --web-dir=out`
   - Next.js cần `output: "export"` (static) cho bản bọc, HOẶC cấu hình
     `server.url` trong `capacitor.config.ts` trỏ về domain production
     (đơn giản hơn, giữ SSR/API routes).
3. `npx cap add ios` → mở Xcode (cần máy Mac hoặc dịch vụ cloud như
   Ionic Appflow/Codemagic) → Archive → App Store Connect ($99/năm).
4. **Quan trọng với Apple**: app "chỉ là web bọc lại" dễ bị từ chối
   (Guideline 4.2). Nên dùng plugin native khi bọc: `@capacitor/camera`
   (thay input file), `@capacitor/push-notifications`, haptics — đã đủ
   thuyết phục là app thật.
5. Khai báo quyền camera trong `Info.plist`:
   `NSCameraUsageDescription` = "Chụp ảnh lá để chẩn đoán bệnh cây trồng".

## Checklist trước khi nộp

- [ ] Domain HTTPS + deploy production
- [ ] `/privacy` (chính sách quyền riêng tư)
- [ ] Screenshot 6.5" (iPhone) + phone/tablet (Android)
- [ ] Lighthouse PWA + Performance ≥ 90
- [ ] assetlinks.json (Android) / Info.plist permissions (iOS)
- [ ] Tài khoản: Google Play Console ($25), Apple Developer ($99/năm)
