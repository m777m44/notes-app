#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v gradle >/dev/null 2>&1; then
  echo "خطأ: أمر gradle غير موجود. يرجى تثبيت Gradle ومحاولة البناء مرة أخرى." >&2
  exit 1
fi

echo "جاري بناء نسخة الإصدار (APK)..."
gradle assembleRelease --console=plain

APK="app/build/outputs/apk/release/app-release-unsigned.apk"

if [[ -f "$APK" ]]; then
  echo "تم إنشاء الملف: $APK"
  ls -lh "$APK"
else
  echo "لم يُعثر على ملف APK غير الموقع بعد البناء." >&2
  exit 1
fi