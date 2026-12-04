"""
Tối ưu hóa toàn bộ ảnh thực đơn Jollibee sang định dạng WebP siêu nhẹ, gộp các ảnh trùng lặp SHA-256,
đồng bộ đường dẫn trong data/menu.json & js/components/guide-video-player.js, đồng thời tạo bộ nhận diện:
- images/favicon.svg
- images/apple-touch-icon.png (180x180)
- images/og-banner.jpg (1200x630 chuẩn Open Graph Zalo / Facebook Messenger)
"""

import hashlib
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT / "images"
MENU_JSON = ROOT / "data" / "menu.json"
GUIDE_PLAYER_JS = ROOT / "js" / "components" / "guide-video-player.js"

RASTER_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def pick_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = (
        [
            r"C:\Windows\Fonts\segoeuib.ttf",
            r"C:\Windows\Fonts\arialbd.ttf",
            r"C:\Windows\Fonts\tahomabd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        ]
        if bold
        else [
            r"C:\Windows\Fonts\segoeui.ttf",
            r"C:\Windows\Fonts\arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/System/Library/Fonts/Supplemental/Arial.ttf",
        ]
    )
    for fp in candidates:
        if Path(fp).exists():
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()


def compute_visual_hash(img: Image.Image) -> str:
    rgba = img.convert("RGBA")
    h = hashlib.sha256()
    h.update(f"{rgba.width}x{rgba.height}:".encode("utf-8"))
    h.update(rgba.tobytes())
    return h.hexdigest()


def convert_and_dedupe_folder(sub_dir: Path, max_dim: int, quality: int = 85) -> dict[str, str]:
    """
    Chuyển toàn bộ ảnh trong sub_dir sang .webp tối ưu và gộp các file có nội dung điểm ảnh trùng hệt nhau.
    Trả về dict ánh xạ đường dẫn tương đối cũ (POSIX) -> đường dẫn tương đối .webp mới.
    """
    if not sub_dir.exists():
        return {}

    files = sorted([p for p in sub_dir.iterdir() if p.is_file() and p.suffix.lower() in RASTER_EXTS])
    hash_to_canonical_rel: dict[str, str] = {}
    old_to_new_rel: dict[str, str] = {}
    files_to_keep: set[Path] = set()

    for src_path in files:
        old_rel = src_path.relative_to(ROOT).as_posix()
        with Image.open(src_path) as im:
            im.load()
            vhash = compute_visual_hash(im)

            if vhash in hash_to_canonical_rel:
                old_to_new_rel[old_rel] = hash_to_canonical_rel[vhash]
                continue

            # Chuyển đổi sang RGBA (nếu có kênh trong suốt) hoặc RGB để nén WebP tối ưu nhất
            has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
            work = im.convert("RGBA" if has_alpha else "RGB")
            if max(work.width, work.height) > max_dim:
                work.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

            dst_path = src_path.with_suffix(".webp")
            work.save(dst_path, format="WEBP", quality=quality, method=6)

            new_rel = dst_path.relative_to(ROOT).as_posix()
            hash_to_canonical_rel[vhash] = new_rel
            old_to_new_rel[old_rel] = new_rel
            files_to_keep.add(dst_path.resolve())

    # Dọn các file .png / .jpg cũ hoặc các bản sao trùng lặp không còn sử dụng
    for p in list(sub_dir.iterdir()):
        if p.is_file() and p.suffix.lower() in RASTER_EXTS and p.resolve() not in files_to_keep:
            p.unlink()

    return old_to_new_rel


def generate_favicon_and_touch_icon() -> None:
    favicon_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="#d71920"/>
  <rect x="3" y="3" width="58" height="58" rx="13" fill="none" stroke="#ffc72c" stroke-width="3.5"/>
  <g fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" transform="translate(10, 8) scale(1.83)">
    <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V20H6Z" fill="#ffffff" fill-opacity="0.16"/>
    <line x1="6" x2="18" y1="16.5" y2="16.5"/>
  </g>
  <rect x="11" y="45" width="42" height="13" rx="6.5" fill="#ffc72c"/>
  <text x="32" y="54.5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="9.5" fill="#111827">-15K</text>
</svg>
"""
    (IMAGES_DIR / "favicon.svg").write_text(favicon_svg, encoding="utf-8")

    # Apple Touch Icon 180x180 PNG sắc nét cho iOS Add to Home Screen
    size = 180
    icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(icon)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=40, fill=(215, 25, 32, 255))
    draw.rounded_rectangle((8, 8, size - 9, size - 9), radius=33, outline=(255, 199, 44, 255), width=7)

    # Biểu tượng mũ đầu bếp trắng cách điệu + huy hiệu vàng -15K/100K
    draw.ellipse((46, 32, 92, 76), fill=(255, 255, 255, 255))
    draw.ellipse((66, 22, 114, 70), fill=(255, 255, 255, 255))
    draw.ellipse((88, 32, 134, 76), fill=(255, 255, 255, 255))
    draw.rounded_rectangle((54, 54, 126, 106), radius=10, fill=(255, 255, 255, 255))
    draw.line((54, 92, 126, 92), fill=(215, 25, 32, 255), width=6)

    draw.rounded_rectangle((22, 118, 158, 156), radius=19, fill=(255, 199, 44, 255))
    badge_font = pick_font(23, bold=True)
    bbox = draw.textbbox((0, 0), "-15K/100K", font=badge_font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text(((size - tw) / 2, 118 + (38 - th) / 2 - bbox[1]), "-15K/100K", font=badge_font, fill=(17, 24, 39, 255))

    icon.save(IMAGES_DIR / "apple-touch-icon.png", format="PNG", optimize=True)


def paste_food_card(canvas: Image.Image, img_path: Path, box: tuple[int, int, int, int], badge_text: str = "") -> None:
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1

    # Đổ bóng mềm
    shadow = Image.new("RGBA", (w + 24, h + 24), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.rounded_rectangle((12, 14, w + 12, h + 14), radius=28, fill=(0, 0, 0, 75))
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    canvas.alpha_composite(shadow, (x1 - 12, y1 - 8))

    card = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cdraw = ImageDraw.Draw(card)
    cdraw.rounded_rectangle((0, 0, w - 1, h - 1), radius=26, fill=(255, 255, 255, 255), outline=(255, 199, 44, 255), width=4)

    if img_path.exists():
        with Image.open(img_path) as food:
            food_rgba = food.convert("RGBA")
            pad = 18
            food_rgba.thumbnail((w - pad * 2, h - pad * 2), Image.Resampling.LANCZOS)
            fx = (w - food_rgba.width) // 2
            fy = (h - food_rgba.height) // 2 + (8 if badge_text else 0)
            card.alpha_composite(food_rgba, (fx, fy))

    if badge_text:
        bfont = pick_font(17, bold=True)
        bb = cdraw.textbbox((0, 0), badge_text, font=bfont)
        bw = (bb[2] - bb[0]) + 22
        bh = 28
        cdraw.rounded_rectangle((14, 12, 14 + bw, 12 + bh), radius=14, fill=(215, 25, 32, 255))
        cdraw.text((14 + 11, 12 + (bh - (bb[3] - bb[1])) / 2 - bb[1]), badge_text, font=bfont, fill=(255, 255, 255, 255))

    canvas.alpha_composite(card, (x1, y1))


def generate_og_banner(menu_data: dict) -> None:
    """
    Tạo ảnh bìa Open Graph 1200x630 chuẩn sắc nét khi chia sẻ link qua Zalo / Facebook Messenger.
    """
    W, H = 1200, 630
    canvas = Image.new("RGBA", (W, H), (215, 25, 32, 255))
    draw = ImageDraw.Draw(canvas)

    # Họa tiết nền hình học tinh tế tông Đỏ - Vàng Jollibee
    draw.ellipse((740, -140, 1340, 460), fill=(184, 18, 24, 255))
    draw.ellipse((810, 220, 1360, 770), fill=(255, 199, 44, 42))
    draw.rounded_rectangle((24, 24, W - 25, H - 25), radius=34, outline=(255, 199, 44, 235), width=4)

    # Nhãn thương hiệu trên cùng (tự đo chiều rộng khít chữ + chấm tròn đỏ trang trí thay cho emoji tránh lỗi ô vuông)
    pill_font = pick_font(21, bold=True)
    pill_label = "LONGBTRAN.SHOP  •  100% CHÍNH HÃNG"
    pb = draw.textbbox((0, 0), pill_label, font=pill_font)
    pw = (pb[2] - pb[0]) + 56
    draw.rounded_rectangle((58, 54, 58 + pw, 102), radius=24, fill=(255, 199, 44, 255))
    draw.ellipse((76, 71, 90, 85), fill=(215, 25, 32, 255))
    draw.text((100, 54 + (48 - (pb[3] - pb[1])) / 2 - pb[1]), pill_label, font=pill_font, fill=(17, 24, 39, 255))

    # Tiêu đề chính nổi bật
    h1_font = pick_font(56, bold=True)
    h2_font = pick_font(42, bold=True)
    draw.text((58, 122), "ĐẶT HỘ JOLLIBEE", font=h1_font, fill=(255, 255, 255, 255))
    draw.text((58, 192), "GIÁ RẺ • CHIẾT KHẤU CAO", font=h2_font, fill=(255, 199, 44, 255))

    # Thẻ ưu đãi 1: Giảm 15.000đ mỗi 100.000đ
    promo_title_font = pick_font(30, bold=True)
    promo_sub_font = pick_font(21, bold=False)

    draw.rounded_rectangle((58, 270, 696, 378), radius=24, fill=(255, 255, 255, 255))
    tag_box = (74, 287, 236, 361)
    draw.rounded_rectangle(tag_box, radius=16, fill=(215, 25, 32, 255))
    tag_font = pick_font(28, bold=True)
    tb = draw.textbbox((0, 0), "-15.000đ", font=tag_font)
    tx = tag_box[0] + ((tag_box[2] - tag_box[0]) - (tb[2] - tb[0])) / 2
    ty = tag_box[1] + ((tag_box[3] - tag_box[1]) - (tb[3] - tb[1])) / 2 - tb[1]
    draw.text((tx, ty), "-15.000đ", font=tag_font, fill=(255, 255, 255, 255))

    draw.text((254, 289), "Cho mỗi 100.000đ tiền gốc", font=promo_title_font, fill=(17, 24, 39, 255))
    draw.text((254, 331), "Đơn 200k giảm 30k • 300k giảm 45k...", font=promo_sub_font, fill=(75, 85, 99, 255))

    # Thẻ ưu đãi 2: Freeship từ 200.000đ (kèm huy hiệu tròn FREESHIP sắc nét)
    draw.rounded_rectangle((58, 396, 696, 482), radius=22, fill=(255, 199, 44, 255))
    draw.rounded_rectangle((74, 413, 194, 465), radius=14, fill=(17, 24, 39, 255))
    free_badge_font = pick_font(20, bold=True)
    fb_box = draw.textbbox((0, 0), "0đ SHIP", font=free_badge_font)
    draw.text(
        (74 + (120 - (fb_box[2] - fb_box[0])) / 2, 413 + (52 - (fb_box[3] - fb_box[1])) / 2 - fb_box[1]),
        "0đ SHIP",
        font=free_badge_font,
        fill=(255, 199, 44, 255),
    )
    fs_font = pick_font(26, bold=True)
    draw.text((212, 423), "ĐƠN TỪ 200.000đ FREESHIP TẬN NƠI", font=fs_font, fill=(17, 24, 39, 255))

    # Dòng liên hệ đáy gọn gàng không chạm cột ảnh phải
    footer_font = pick_font(22, bold=True)
    # Vẽ huy hiệu tích xanh vector nhỏ gọn
    draw.ellipse((58, 523, 86, 551), fill=(255, 199, 44, 255))
    draw.line([(65, 537), (71, 543), (80, 531)], fill=(17, 24, 39, 255), width=3)
    draw.text((98, 523), "Món nóng giòn mới ra lò  •  Zalo / SĐT: 0985194873", font=footer_font, fill=(255, 255, 255, 255))

    # Ghép 3 thẻ ảnh món thật bán chạy nhất ở cột phải
    prod_map = {}
    for cat in menu_data.get("categories", []):
        for p in cat.get("products", []):
            prod_map[str(p.get("id"))] = p

    hero_1 = ROOT / (prod_map.get("158", {}).get("image") or "")
    hero_2 = ROOT / (prod_map.get("680", {}).get("image") or "")
    hero_3 = ROOT / (prod_map.get("143", {}).get("image") or "")

    paste_food_card(canvas, hero_1, (736, 66, 1142, 336), "BÁN CHẠY #1 • 130K")
    paste_food_card(canvas, hero_2, (736, 358, 930, 562), "GIẢM 15K")
    paste_food_card(canvas, hero_3, (948, 358, 1142, 562), "COMBO NHÓM")

    out_rgb = canvas.convert("RGB")
    out_rgb.save(IMAGES_DIR / "og-banner.jpg", format="JPEG", quality=88, optimize=True, progressive=True)


def main() -> None:
    before_bytes = sum(
        p.stat().st_size for p in IMAGES_DIR.rglob("*") if p.is_file() and p.suffix.lower() in RASTER_EXTS
    )

    prod_map = convert_and_dedupe_folder(IMAGES_DIR / "products", max_dim=560, quality=85)
    opt_map = convert_and_dedupe_folder(IMAGES_DIR / "options", max_dim=224, quality=85)
    full_map = {**prod_map, **opt_map}

    # Cập nhật đường dẫn ảnh trong data/menu.json
    with open(MENU_JSON, "r", encoding="utf-8") as f:
        menu_data = json.load(f)

    updated_refs = 0
    for cat in menu_data.get("categories", []):
        for p in cat.get("products", []):
            img = p.get("image") or ""
            if img in full_map:
                p["image"] = full_map[img]
                updated_refs += 1
            for g in p.get("option_groups", []):
                for opt in g.get("options", []):
                    oimg = opt.get("image") or ""
                    if oimg in full_map:
                        opt["image"] = full_map[oimg]
                        updated_refs += 1

    with open(MENU_JSON, "w", encoding="utf-8") as f:
        json.dump(menu_data, f, ensure_ascii=False, separators=(",", ":"))

    # Đồng bộ các đường dẫn ảnh mẫu trong js/components/guide-video-player.js
    if GUIDE_PLAYER_JS.exists():
        js_text = GUIDE_PLAYER_JS.read_text(encoding="utf-8")
        for old_rel, new_rel in full_map.items():
            if old_rel in js_text:
                js_text = js_text.replace(old_rel, new_rel)
        GUIDE_PLAYER_JS.write_text(js_text, encoding="utf-8")

    # Sinh Favicon, Apple Touch Icon & Open Graph Banner 1200x630
    generate_favicon_and_touch_icon()
    generate_og_banner(menu_data)

    after_files = [p for p in IMAGES_DIR.rglob("*") if p.is_file()]
    after_bytes = sum(p.stat().st_size for p in after_files)
    print(f"Updated {updated_refs} menu image references.")
    print(f"Before: {before_bytes / 1048576:.2f} MB -> After (including OG & icons): {after_bytes / 1048576:.2f} MB ({len(after_files)} files)")


if __name__ == "__main__":
    main()
