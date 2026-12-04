#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
validate_data.py — Shahda-Dental
اعتبارسنجی کل پروژه: ساختار تخت، فایل‌های JSON، و اینکه هر صفحه HTML
فایل‌های style.css و script.js مشترک را بارگذاری کرده باشد.

استفاده:
    python validate_data.py
    python validate_data.py --quiet

خروجی: گزارش سبز/قرمز + کد خروج 0 (همه چیز درست) یا 1 (خطا)
"""

import argparse
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))

REQUIRED_FILES = [
    "index.html", "tooth-guide.html", "quiz.html", "services.html", "contact.html",
    "style.css", "script.js",
    "config.json", "translations.json", "teeth.json", "questions.json", "services.json",
    "content_generator.py", "validate_data.py", "README.md",
]
HTML_PAGES = ["index.html", "tooth-guide.html", "quiz.html", "services.html", "contact.html"]

errors = []
warnings = []
oks = []


def ok(msg):
    oks.append(msg)


def bad(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def load(name):
    path = os.path.join(ROOT, name)
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except FileNotFoundError:
        bad(f"{name} پیدا نشد")
    except json.JSONDecodeError as exc:
        bad(f"{name} JSON نامعتبر است: {exc}")
    return None


# ------------------------------------------------------------------ structure
def check_structure():
    for name in REQUIRED_FILES:
        if os.path.isfile(os.path.join(ROOT, name)):
            ok(f"{name} موجود است")
        else:
            bad(f"{name} موجود نیست")

    ignored = {"__pycache__", ".git", ".idea", ".vscode", "node_modules", ".venv"}
    for entry in sorted(os.listdir(ROOT)):
        if entry in ignored or entry.startswith("."):
            continue
        if os.path.isdir(os.path.join(ROOT, entry)):
            bad(f"پوشه غیرمجاز در ساختار تخت: {entry}/")

    for name in os.listdir(ROOT):
        if name.endswith((".css", ".js")) and name not in ("style.css", "script.js"):
            bad(f"فایل CSS/JS اضافی ممنوع است: {name}")


# ------------------------------------------------------------------ html
def check_html():
    for page in HTML_PAGES:
        path = os.path.join(ROOT, page)
        if not os.path.isfile(path):
            continue
        with open(path, encoding="utf-8") as fh:
            src = fh.read()

        if 'rel="stylesheet" href="style.css"' in src:
            ok(f"{page} ← style.css")
        else:
            bad(f"{page} فایل style.css را بارگذاری نکرده است")

        if 'src="script.js"' in src:
            ok(f"{page} ← script.js")
        else:
            bad(f"{page} فایل script.js را بارگذاری نکرده است")

        if re.search(r'(href|src)="/', src):
            bad(f"{page} مسیر مطلق (آغاز با /) دارد؛ مسیرها باید نسبی باشند")

        if re.search(r'(href|src)="[^"]*/(css|js|assets|data|images)/', src):
            bad(f"{page} به پوشهٔ داخلی اشاره دارد")

        if "style.css" in src and re.search(r"<style[\s>]", src):
            warn(f"{page} تگ <style> داخلی دارد (CSS باید فقط در style.css باشد)")

        if re.search(r"<script(?![^>]*script\.js)[^>]*>", src):
            inline = re.findall(r"<script(?![^>]*script\.js)[^>]*>", src)
            if inline:
                warn(f"{page} تگ‌های script دیگری دارد: {len(inline)} مورد")

        if 'dir="rtl"' not in src:
            warn(f"{page} صفت dir=\"rtl\" ندارد")


# ------------------------------------------------------------------ json
def check_translations():
    data = load("translations.json")
    if not data:
        return
    for lang in ("fa", "en"):
        if lang not in data:
            bad(f"translations.json: زبان {lang} نیست")
            return
    fa_keys = set(data["fa"])
    en_keys = set(data["en"])
    missing = fa_keys - en_keys
    if missing:
        warn(f"translations.json: {len(missing)} کلید در انگلیسی نیست: {sorted(missing)[:5]}")
    else:
        ok("translations.json: کلیدهای fa و en هم‌سان‌اند")
    if "nav.home" in fa_keys and "cta.book" in fa_keys:
        ok("translations.json: کلیدهای پایه موجودند")
    else:
        bad("translations.json: کلیدهای پایه (nav.home / cta.book) نیست")


def check_teeth():
    data = load("teeth.json")
    if not data:
        return
    teeth = data.get("teeth", [])
    if len(teeth) != 32:
        bad(f"teeth.json: باید ۳۲ دندان باشد، {len(teeth)} هست")
    ids = [t.get("id") for t in teeth]
    expected = set(range(11, 19)) | set(range(21, 29)) | set(range(31, 39)) | set(range(41, 49))
    if set(ids) != expected:
        bad(f"teeth.json: شماره‌های FDI نادرست، اختلاف: {sorted(expected - set(ids))}")
    else:
        ok("teeth.json: ۳۲ شماره FDI صحیح (11–18، 21–28، 31–38، 41–48)")
    for t in teeth:
        for field in ("fa", "en", "type", "roots", "erupted_fa", "desc_fa", "care_fa"):
            if not t.get(field):
                bad(f"teeth.json: دندان {t.get('id')} فیلد {field} را ندارد")
        if t.get("type") not in ("incisor", "canine", "premolar", "molar"):
            bad(f"teeth.json: دندان {t.get('id')} نوع نامعتبر دارد: {t.get('type')}")
        if not (1 <= int(t.get("roots", 0)) <= 3):
            bad(f"teeth.json: دندان {t.get('id')} تعداد ریشه نامعتبر دارد")


def check_questions():
    data = load("questions.json")
    if not data:
        return
    qs = data.get("questions", [])
    if len(qs) < 10:
        warn(f"questions.json: فقط {len(qs)} پرسش دارد (پیشنهاد: ۱۵)")
    for q in qs:
        opts = q.get("options_fa", [])
        if len(opts) < 3:
            bad(f"questions.json: پرسش {q.get('id')} کمتر از ۳ گزینه دارد")
        if not (0 <= int(q.get("answer", -1)) < len(opts)):
            bad(f"questions.json: پرسش {q.get('id')} شماره پاسخ درست خارج از محدوده است")
        for field in ("q_fa", "explain_fa", "cat"):
            if not q.get(field):
                bad(f"questions.json: پرسش {q.get('id')} فیلد {field} را ندارد")
        if "options_en" in q and len(q["options_en"]) != len(opts):
            bad(f"questions.json: پرسش {q.get('id')} تعداد گزینه‌های fa و en یکسان نیست")
    ok(f"questions.json: {len(qs)} پرسش بررسی شد")


def check_services():
    data = load("services.json")
    if not data:
        return
    svcs = data.get("services", [])
    cats = {c.get("id") for c in data.get("categories", [])}
    if "all" not in cats:
        bad("services.json: دستهٔ all وجود ندارد")
    for s in svcs:
        for field in ("id", "cat", "fa", "en", "desc_fa", "price", "duration_fa"):
            if s.get(field) is None:
                bad(f"services.json: خدمت {s.get('id')} فیلد {field} را ندارد")
        if s.get("cat") not in cats:
            bad(f"services.json: خدمت {s.get('id')} دستهٔ ناشناس دارد: {s.get('cat')}")
        price = s.get("price", 0)
        if not isinstance(price, int) or price < 0:
            bad(f"services.json: خدمت {s.get('id')} قیمت نامعتبر دارد")
    ids = [s.get("id") for s in svcs]
    if len(ids) != len(set(ids)):
        bad("services.json: شناسه تکراری دارد")
    ok(f"services.json: {len(svcs)} خدمت بررسی شد")


def check_config():
    data = load("config.json")
    if not data:
        return
    for path in (("clinic", "name_fa"), ("contact", "phone_fa"),
                 ("contact", "address_fa"), ("contact", "emergency_fa")):
        node = data
        for key in path:
            node = node.get(key) if isinstance(node, dict) else None
            if node is None:
                break
        if not node:
            bad(f"config.json: مسیر {'.'.join(path)} خالی است")
    if not data.get("hours"):
        bad("config.json: ساعات کاری خالی است")
    else:
        ok(f"config.json: {len(data['hours'])} بازه ساعت کاری")


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description="اعتبارسنجی Shahda-Dental")
    ap.add_argument("--quiet", action="store_true", help="فقط خطاها")
    args = ap.parse_args()

    check_structure()
    check_html()
    check_config()
    check_translations()
    check_teeth()
    check_questions()
    check_services()

    if not args.quiet:
        for m in oks:
            print(f"  \033[32m✓\033[0m {m}")
    for m in warnings:
        print(f"  \033[33m!\033[0m {m}")
    for m in errors:
        print(f"  \033[31m✗\033[0m {m}")

    print()
    print(f"درست: {len(oks)}  ·  هشدار: {len(warnings)}  ·  خطا: {len(errors)}")
    if errors:
        print("نتیجه: ناموفق")
        return 1
    print("نتیجه: همه چیز مطابق ساختار تخت و اصول پروژه است ✓")
    return 0


if __name__ == "__main__":
    sys.exit(main())
