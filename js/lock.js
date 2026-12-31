/* Giải mã nội dung (js/secret.js) bằng mật khẩu người xem nhập vào. */
window.GiftLock = (() => {
  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function open(password) {
    const S = window.GIFT_SECRET;
    if (!S) throw new Error("missing secret");
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: fromB64(S.salt), iterations: S.iterations, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    // Sai mật khẩu -> decrypt ném lỗi
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(S.iv) }, key, fromB64(S.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  return { open };
})();
