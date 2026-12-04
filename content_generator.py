#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
content_generator.py — Shahda-Dental
تولید و به‌روزرسانی فایل‌های داده پروژه (ساختار تخت، بدون هیچ پوشه‌ای).

استفاده:
    python content_generator.py            # همه فایل‌ها را بازنویسی می‌کند
    python content_generator.py --check    # فقط بررسی می‌کند، چیزی نمی‌نویسد
    python content_generator.py services   # فقط services.json

نکته: همهٔ مسیرها نسبی به ریشه پروژه‌اند.
"""

import argparse
import json
import os
import sys
from datetime import datetime

ROOT = os.path.dirname(os.path.abspath(__file__))

# ------------------------------------------------------------------ helpers
def write_json(name, payload, check=False):
    path = os.path.join(ROOT, name)
    text = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    if check:
        if not os.path.exists(path):
            print(f"  [!] {name} وجود ندارد")
            return False
        with open(path, encoding="utf-8") as fh:
            current = fh.read()
        same = json.loads(current) == payload
        print(f"  [{'ok' if same else 'DIFF'}] {name}")
        return same
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)
    print(f"  [+] {name} نوشته شد ({len(text)} بایت)")
    return True


# ---------------------------------------------------------------- services
def build_services():
    rows = [
        ("prevent", "معاینه و چکاپ کامل", "Full examination & check-up", 0, "۳۰ دقیقه", "30 min",
         "برای اولین مراجعه رایگان است", "Free on your first visit"),
        ("prevent", "جرم‌گیری و پولیش", "Scaling & polishing", 2500000, "۴۵ دقیقه", "45 min",
         "هر ۶ ماه یک‌بار توصیه می‌شود", "Recommended every 6 months"),
        ("restorative", "پرکردن همرنگ (کامپوزیت)", "Tooth-coloured filling", 3500000, "۴۵ دقیقه", "45 min",
         "بی‌حسی موضعی، بدون درد", "Local anaesthesia, painless"),
        ("restorative", "عصب‌کشی (روت‌کانال)", "Root canal treatment", 9000000, "۶۰ تا ۹۰ دقیقه", "60–90 min",
         "معمولاً ۱ تا ۲ جلسه", "Usually 1–2 sessions"),
        ("cosmetic", "لمینت و ونیر", "Laminates & veneers", 12000000, "۲ جلسه", "2 visits",
         "همراه با طراحی لبخند دیجیتال", "Includes digital smile design"),
        ("cosmetic", "بلیچینگ (سفید کردن دندان)", "Teeth whitening", 8000000, "۶۰ دقیقه", "60 min",
         "نتیجه تا ۱۸ ماه ماندگار", "Results last up to 18 months"),
        ("surgery", "ایمپلنت دندان", "Dental implants", 35000000, "۳ تا ۶ ماه", "3–6 months",
         "شامل پایه و روکش", "Fixture and crown included"),
        ("surgery", "کشیدن و جراحی دندان عقل", "Wisdom tooth extraction & surgery", 6000000, "۴۵ دقیقه", "45 min",
         "ارزیابی با عکس اپکس‌ال", "Assessed with an OPG"),
        ("cosmetic", "ارتودنسی (بریس و الاینر)", "Orthodontics (braces & aligners)", 45000000, "۱۲ تا ۲۴ ماه", "12–24 months",
         "مشاوره و پلان اولیه رایگان", "Free consult and initial plan"),
        ("kids", "دندانپزشکی کودکان", "Paediatric dentistry", 1500000, "۳۰ دقیقه", "30 min",
         "از اولین دندان، یعنی ۶ ماهگی", "From the first tooth, at 6 months"),
        ("emergency", "اورژانس دندان (درد و تورم)", "Dental emergency (pain & swelling)", 2000000, "در همان روز", "Same day",
         "۲۴ ساعته: ۰۹۱۲ ۳۴۵ ۶۷۸۹", "24/7: +98 912 345 6789"),
    ]
    cats = [
        {"id": "all", "fa": "همه", "en": "All"},
        {"id": "prevent", "fa": "پیشگیری", "en": "Prevention"},
        {"id": "restorative", "fa": "درمانی", "en": "Restorative"},
        {"id": "cosmetic", "fa": "زیبایی", "en": "Cosmetic"},
        {"id": "surgery", "fa": "جراحی", "en": "Surgery"},
        {"id": "kids", "fa": "کودکان", "en": "Children"},
        {"id": "emergency", "fa": "اورژانس", "en": "Emergency"},
    ]
    services = []
    for i, r in enumerate(rows, start=1):
        cat, fa, en, price, dfa, den, tfa, ten = r
        services.append({
            "id": i, "cat": cat, "fa": fa, "en": en,
            "desc_fa": DESC_FA.get(fa, ""), "desc_en": DESC_EN.get(en, ""),
            "price": price, "duration_fa": dfa, "duration_en": den,
            "tag_fa": tfa, "tag_en": ten,
        })
    return {"categories": cats, "services": services}


DESC_FA = {
    "معاینه و چکاپ کامل": "بررسی کامل دهان، لثه و پوسیدگی با آینه و پروب، عکس‌برداری در صورت نیاز و برنامه درمانی مکتوب.",
    "جرم‌گیری و پولیش": "حذف پلاک و جرم زیر و بالای لثه با دستگاه التراسونیک و آموزش بهداشت فردی.",
    "پرکردن همرنگ (کامپوزیت)": "حذف بافت پوسیده و ترمیم حفره با کامپوزیت نوری در یک جلسه.",
    "عصب‌کشی (روت‌کانال)": "پاک‌سازی، شکل‌دهی و پرکردن کانال‌های ریشه و روکش در صورت نیاز.",
    "لمینت و ونیر": "طراحی لبخند با قالب‌گیری دیجیتال و سرامیک سفارشی برای رنگ و فرم.",
    "بلیچینگ (سفید کردن دندان)": "سفیدکردن در مطب و بلیچینگ خانگی با تری اختصاصی، پس از غربالگری حساسیت.",
    "ایمپلنت دندان": "کاشت فیوز تیتانیومی با ارزیابی سی‌بی‌سی‌تی و پروتز موقت تا دائمی.",
    "کشیدن و جراحی دندان عقل": "کشیدن ساده برای دندان‌های رویش‌یافته و جراحی برای دندان‌های نیمه‌نهفته.",
    "ارتودنسی (بریس و الاینر)": "اصلاح شلوغی و ناهنجاری فک با براکت یا الاینر شفاف و ریتینر بعد از درمان.",
    "دندانپزشکی کودکان": "شیارگذاری فلوراید، ترمیم دندان شیری، فضا نگهدار و آموزش مسواک به‌صورت بازی.",
    "اورژانس دندان (درد و تورم)": "بررسی فوری درد ناگهانی، تورم صورت، دندان شکسته و خونریزی بعد از کشیدن.",
}
DESC_EN = {
    "Full examination & check-up": "Full oral exam, gum and caries check, imaging if needed, plus a written plan.",
    "Scaling & polishing": "Ultrasonic removal of plaque and calculus with hygiene coaching.",
    "Tooth-coloured filling": "Caries removal and light-cure composite restoration in one visit.",
    "Root canal treatment": "Cleaning, shaping and obturation of the canals, with a crown when needed.",
    "Laminates & veneers": "Smile design with digital impressions and custom ceramics.",
    "Teeth whitening": "In-office and custom-tray home whitening after a sensitivity screening.",
    "Dental implants": "Titanium fixture placement with CBCT assessment and a staged prosthesis.",
    "Wisdom tooth extraction & surgery": "Simple extraction for erupted teeth, surgery for impacted ones.",
    "Orthodontics (braces & aligners)": "Correcting crowding and malocclusion with brackets or aligners, plus a retainer.",
    "Paediatric dentistry": "Fluoride varnish, baby-tooth fillings, space maintainers and playful coaching.",
    "Dental emergency (pain & swelling)": "Same-day care for pain, swelling, broken teeth and post-extraction bleeding.",
}

# ---------------------------------------------------------------- questions
def build_questions():
    base = [
        ("بهداشت", "روزی چند بار باید مسواک زد؟", "How many times a day should you brush?",
         ["روزی یک بار، فقط شب‌ها", "روزی دو بار؛ صبح و پیش از خواب", "بعد از هر وعده غذا", "هفته‌ای سه‌بار"],
         ["Once a day, at night", "Twice a day; morning and before bed", "After every meal", "Three times a week"], 1),
        ("بهداشت", "حداقل زمان هر بار مسواک زدن چقدر است؟", "What is the minimum brushing time?",
         ["۱۵ ثانیه", "یک دقیقه", "دو دقیقه", "ده دقیقه"],
         ["15 seconds", "One minute", "Two minutes", "Ten minutes"], 2),
        ("بهداشت", "نخ دندان چند بار در روز توصیه می‌شود؟", "How often should you floss?",
         ["روزی یک‌بار", "هفته‌ای یک‌بار", "روزی سه‌بار", "اصلاً لازم نیست"],
         ["Once a day", "Once a week", "Three times a day", "Not needed at all"], 0),
        ("دندان عقل", "دندان عقل معمولاً در چه سنی می‌روید؟", "At what age do wisdom teeth usually erupt?",
         ["۵ تا ۸ سالگی", "۱۷ تا ۲۵ سالگی", "۳۵ تا ۴۰ سالگی", "هرگز نمی‌روید"],
         ["5–8 years", "17–25 years", "35–40 years", "They never erupt"], 1),
        ("جراحی", "تفاوت کشیدن ساده و جراحی دندان عقل چیست؟", "Simple extraction vs wisdom-tooth surgery?",
         ["جراحی فقط گران‌تر است", "در جراحی لثه برش داده و دندان تکه‌تکه و بخیه می‌شود", "هر دو یکی هستند", "جراحی فقط برای دندان جلو است"],
         ["Surgery only costs more", "Surgery needs an incision, sectioning and sutures", "They are the same", "Only for front teeth"], 1),
        ("درمان", "آیا دندان پوسیده حتماً باید کشیده شود؟", "Must a decayed tooth always be extracted?",
         ["بله، همیشه", "خیر؛ در بیشتر موارد قابل نجات است", "فقط با مسواک درست می‌شود", "خودش خوب می‌شود"],
         ["Yes, always", "No; most can be saved", "Brushing fixes it", "It heals on its own"], 1),
        ("اورژانس", "دندان کامل کنده شد؛ چه کنیم؟", "A tooth is knocked out. What now?",
         ["از ریشه بگیریم و خشک کنیم", "از تاج بگیریم، با شیر بشوریم و تا ۳۰ دقیقه مراجعه کنیم", "صبر کنیم تا فردا", "دوباره بچسبانیمش"],
         ["Hold by the root, let it dry", "Hold by the crown, rinse in milk, act within 30 min", "Wait until tomorrow", "Glue it back"], 1),
    ]
    qs = []
    for i, row in enumerate(base, start=1):
        cat, qfa, qen, ofa, oen, ans = row
        qs.append({
            "id": i, "cat": cat, "level": 1 + (i % 3), "points": 10,
            "q_fa": qfa, "q_en": qen, "options_fa": ofa, "options_en": oen,
            "answer": ans, "explain_fa": "", "explain_en": "",
        })
    return {
        "meta": {"count": len(qs), "pass_fa": "حد نمره قبولی: ۶۰٪", "pass": 60,
                 "note_fa": "پاسخ هر پرسش بلافاصله با توضیح علمی همراه می‌شود.",
                 "note_en": "Each answer is followed by a clinical note."},
        "questions": qs,
    }


# ---------------------------------------------------------------- config
def build_config():
    return {
        "brand": "Shahda-Dental",
        "clinic": {
            "name_fa": "کلینیک دندانپزشکی شاهدا",
            "name_en": "Shahda Dental Clinic",
            "tagline_fa": "طبیعتِ لبخند، با دقتِ علم",
            "tagline_en": "Nature of the smile, with scientific precision",
            "established_fa": "۱۳۹۴", "established": 1394,
            "license_fa": "پروانه بهداشت و درمان ۱۴۷۳/۸۸۲", "team": 7,
        },
        "contact": {
            "phone_fa": "۰۲۱ ۸۸۷۷ ۴۵۲۱", "phone": "+982188774521",
            "mobile_fa": "۰۹۱۲ ۳۴۵ ۶۷۸۹", "mobile": "+989123456789",
            "whatsapp": "989123456789", "email": "info@shahda-dental.ir",
            "address_fa": "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۴۲، طبقه دوم",
            "address_en": "Valiasr St., No. 42, 2nd Floor, Tehran, Iran",
            "emergency_fa": "اورژانس ۲۴ ساعته: ۰۹۱۲ ۳۴۵ ۶۷۸۹",
            "instagram": "@shahda.dental", "telegram": "@shahda_dental",
        },
        "hours": [
            {"day_fa": "شنبه تا چهارشنبه", "day_en": "Sat – Wed", "time_fa": "۰۹:۰۰ تا ۲۰:۰۰", "time_en": "09:00 – 20:00"},
            {"day_fa": "پنجشنبه", "day_en": "Thursday", "time_fa": "۰۹:۰۰ تا ۱۴:۰۰", "time_en": "09:00 – 14:00"},
            {"day_fa": "جمعه و تعطیلات رسمی", "day_en": "Friday & holidays", "time_fa": "تعطیل", "time_en": "Closed"},
        ],
        "booking": {"slot_minutes": 30, "advance_days": 3, "free_checkup": True},

        "social": {
            "instagram": "https://instagram.com/shahda.dental",
            "telegram": "https://t.me/shahda_dental",
            "eita": "https://eitaa.com/shahda_dental",
        },
    }


BUILDERS = {
    "config": ("config.json", build_config),
    "services": ("services.json", build_services),
    "questions": ("questions.json", build_questions),
}


def main():
    ap = argparse.ArgumentParser(description="تولید داده‌های Shahda-Dental")
    ap.add_argument("target", nargs="?", default="all",
                    choices=["all", "config", "services", "questions"])
    ap.add_argument("--check", action="store_true", help="فقط مقایسه، بدون نوشتن")
    args = ap.parse_args()

    # «همه» یعنی config و services. questions عمداً در بازنویسی خودکار نیست چون
    # توضیح‌های علمی دستی نوشته شده‌اند و با بازنویسی از بین می‌روند.
    targets = ["config", "services"] if args.target == "all" else [args.target]
    print("Shahda-Dental · content_generator")
    ok = True
    for key in targets:
        name, fn = BUILDERS[key]
        print(f"- {name}")
        ok = write_json(name, fn(), check=args.check) and ok

    if args.target == "all":
        print("\nیادآوری: teeth.json و translations.json دستی نگهداری می‌شوند")
        print("و با validate_data.py بررسی می‌شوند.")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
