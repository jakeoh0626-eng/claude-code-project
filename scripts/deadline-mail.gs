const SHEET_NAME = '할일';   // 시트 탭 이름
const DAYS_AHEAD = 3;        // 며칠 뒤 마감까지 알릴지

function sendDeadlineMail() {
  const tz = Session.getScriptTimeZone();
  const day = (d) => Utilities.formatDate(d, tz, 'yyyy-MM-dd');
  const today = new Date(day(new Date()) + 'T00:00:00Z');

  const rows = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME)
    .getDataRange().getValues().slice(1);   // 첫 줄(제목) 제외

  const items = rows
    .filter(([task, , due, status]) => task && due instanceof Date && status !== '완료')
    .map(([task, owner, due]) => ({
      task, owner, due: day(due),
      left: Math.round((new Date(day(due) + 'T00:00:00Z') - today) / 86400000),
    }))
    .filter((x) => x.left <= DAYS_AHEAD)
    .sort((a, b) => a.left - b.left);

  if (items.length === 0) return;           // 알릴 일이 없으면 보내지 않음

  const label = (n) => (n < 0 ? `${-n}일 지남` : n === 0 ? '오늘' : `${n}일 남음`);
  const body = items.map((x) => `[${label(x.left)}] ${x.task} / ${x.owner} / ${x.due}`).join('\n');

  MailApp.sendEmail(Session.getActiveUser().getEmail(), `오늘 챙길 일 ${items.length}건`, body);
}
