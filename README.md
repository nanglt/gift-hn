# 💌 Happy New Year — pixel gift

Một trang web nhỏ kiểu game pixel: bạn nam đi tới, đưa thư cho bạn nữ, pháo hoa nổ, rồi mở lá thư.
Chạy hoàn toàn bằng HTML/CSS/JS thuần, nhạc 8-bit tự tạo bằng Web Audio (không cần file âm thanh).

## Sửa nội dung

Mọi chữ nằm trong **`js/config.js`**: tên, các câu hội thoại, nội dung lá thư.

- Xem thử ở máy: mở `index.html` bằng trình duyệt (bấm đúp là được).
- Xem nhanh riêng lá thư: `index.html?skip=letter`

## Deploy lên GitHub Pages

```bash
gh auth login                       # đăng nhập GitHub (một lần)
gh repo create <ten-repo> --public --source=. --push
gh api -X POST repos/{owner}/<ten-repo>/pages -f build_type=workflow
```

Hoặc làm tay: tạo repo trên github.com → push code lên nhánh `main` →
**Settings → Pages → Source: GitHub Actions**.

Mỗi lần push lên `main`, workflow `.github/workflows/deploy.yml` sẽ tự deploy.
Link sẽ có dạng `https://<username>.github.io/<ten-repo>/`.

> Lưu ý: với tài khoản GitHub miễn phí, Pages cần repo **public**, nên ai có link repo cũng đọc được nội dung thư.

## Cấu trúc

```
index.html
css/style.css
js/config.js    ← nội dung (sửa ở đây)
js/sprites.js   ← hình pixel nhân vật
js/audio.js     ← nhạc & hiệu ứng âm thanh
js/game.js      ← cảnh, hội thoại, mở thư
```
