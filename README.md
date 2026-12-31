# 💌 Happy New Year — pixel gift

Một trang web nhỏ kiểu game pixel: bạn nam đi tới, đưa thư cho bạn nữ, pháo hoa nổ, rồi mở lá thư.
Chạy hoàn toàn bằng HTML/CSS/JS thuần, nhạc 8-bit tự tạo bằng Web Audio (không cần file âm thanh).

## Sửa nội dung

Nội dung được **mã hóa bằng mật khẩu**: trên GitHub chỉ có `js/secret.js` (bản mã hóa).
Bản gốc `js/config.js` chỉ nằm ở máy bạn (đã có trong `.gitignore`), đừng đưa nó lên.

1. Sửa chữ trong **`js/config.js`**: tên, các câu hội thoại, nội dung lá thư.
2. Mã hóa lại (lần nào sửa cũng phải chạy):
   ```bash
   node tools/encrypt.mjs <mật-khẩu>
   ```
3. Mở `index.html` bằng trình duyệt để xem, nhập mật khẩu là vào được.
   Xem nhanh riêng lá thư: `index.html?skip=letter`

Trong một tab, sau khi đã nhập đúng mật khẩu thì nút "Xem lại" không hỏi lại nữa.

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
js/config.js    ← nội dung gốc (chỉ ở máy, sửa ở đây)
js/secret.js    ← nội dung đã mã hóa (tạo bởi tools/encrypt.mjs)
js/lock.js      ← màn nhập mật khẩu, giải mã
js/sprites.js   ← hình pixel nhân vật
js/audio.js     ← nhạc & hiệu ứng âm thanh
js/game.js      ← cảnh, hội thoại, mở thư
```
