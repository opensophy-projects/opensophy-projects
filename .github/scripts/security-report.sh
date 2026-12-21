#!/usr/bin/env bash
set -euo pipefail

day=$(date -u +%F)
mark="✅"
for result in "$AUDIT" "$SEMGREP" "$SONAR" "$QUALITY"; do
  if [ "$result" != success ]; then mark="⚠️"; fi
done
{
  echo "# $mark Еженедельный отчёт безопасности — $day"
  echo
  echo "Коммит: $GITHUB_SHA"
  echo "Ветка: $GITHUB_REF_NAME"
  echo "Прогон и артефакты: $RUN_URL"
  echo
  echo '| Проверка | Результат | Подробности |'
  echo '|---|---|---|'
  echo "| npm audit | $AUDIT | ${AUDIT_DETAILS:-Отчёт недоступен} |"
  echo "| Semgrep | $SEMGREP | Найдено: ${SEMGREP_DETAILS:-нет данных} |"
  echo "| SonarCloud | $SONAR | Quality Gate; подробности в SonarCloud и логах |"
  echo "| Type check и тесты | $QUALITY | Логи прогона |"
  echo
  echo 'Неуспешная проверка означает находки или ошибку выполнения. Проверьте логи и артефакты. Отсутствие находок не гарантирует безопасность.'
} > security-report.md
cat security-report.md >> "$GITHUB_STEP_SUMMARY"
echo "REPORT_TITLE=$mark Отчёт безопасности $day" >> "$GITHUB_ENV"
