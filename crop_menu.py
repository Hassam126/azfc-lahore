from PIL import Image
import os

os.makedirs("public/menu", exist_ok=True)

# 1. Flyer 1 (Deals 1-12 left side par hain)
img1 = Image.open("public/menu/flyer1.webp")
w1, h1 = img1.size

# Deals grid: 4 rows x 3 columns (left 33% area of flyer1)
deals_area_w = int(w1 * 0.335)
col_w = deals_area_w // 3
row_h = h1 // 4

deal_num = 1
for r in range(4):
    for c in range(3):
        box = (c * col_w, r * row_h, (c + 1) * col_w, (r + 1) * row_h)
        cropped = img1.crop(box)
        cropped.save(f"public/menu/deal-{deal_num}.jpg", quality=90)
        deal_num += 1

# 2. Flyer 2 (Burgers, Sandwiches, Steaks, Fries, Rolls)
img2 = Image.open("public/menu/flyer2.webp")
w2, h2 = img2.size

# Top 2 rows: 8 Burgers (4 columns x 2 rows)
b_col = w2 // 4
b_row = int(h2 * 0.25)
for idx in range(8):
    r = idx // 4
    c = idx % 4
    box = (c * b_col, r * b_row, (c + 1) * b_col, (r + 1) * b_row)
    img2.crop(box).save(f"public/menu/burger-{idx+1}.jpg", quality=90)

# Row 3: Cocktail Sandwich, Chicken Steak, Loaded Fries
y3_top, y3_bot = int(h2 * 0.50), int(h2 * 0.77)
img2.crop((0, y3_top, int(w2 * 0.34), y3_bot)).save("public/menu/cocktail-sandwich.jpg", quality=90)
img2.crop((int(w2 * 0.34), y3_top, int(w2 * 0.64), y3_bot)).save("public/menu/chicken-steak.jpg", quality=90)
img2.crop((int(w2 * 0.64), y3_top, w2, y3_bot)).save("public/menu/loaded-fries.jpg", quality=90)

# Row 4: Sandwiches & Spin Rolls
y4_top = int(h2 * 0.77)
img2.crop((0, y4_top, int(w2 * 0.35), h2)).save("public/menu/sandwich.jpg", quality=90)
img2.crop((int(w2 * 0.35), y4_top, int(w2 * 0.72), h2)).save("public/menu/spin-roll.jpg", quality=90)

print("All AZFC menu photos cropped successfully!")