"""월요일 글의 연습 파일을 만든다. 데이터는 전부 가상이다."""
from openpyxl import Workbook
from openpyxl.styles import Font
rows = [
    (" 김하늘", "010-0000-1234", "2026.3.5", "(주)한빛상사"),
    ("이도윤\u00a0", "1000005678", "2026-03-05", "㈜한빛상사"),
    ("박서연 ", "010 0000 2468", "2026. 3. 12.", "한빛상사 주식회사"),
    ("김하늘", "010.0000.1234", "2026. 3. 5.", "한빛상사"),
    ("최지우", 1000001357, "2026/3/20", "주식회사 푸른식품"),
    ("정민재", "010-0000-9753", "2026.12.1", "푸른식품(주)"),
]
wb = Workbook(); ws = wb.active; ws.title = "명단"
ws.append(["이름", "연락처", "등록일", "회사", "이름_정리", "연락처_정리", "등록일_정리", "회사_정리", "중복"])
for c in ws[1]: c.font = Font(bold=True)
for i, r in enumerate(rows, 2):
    ws.append(list(r))
    ws[f"E{i}"] = f'=TRIM(SUBSTITUTE(A{i},_xlfn.UNICHAR(160)," "))'
    ws[f"F{i}"] = f'=TEXT(VALUE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(B{i},"-","")," ",""),".","")),"000-0000-0000")'
    ws[f"G{i}"] = f'=IF(ISNUMBER(C{i}),C{i},DATEVALUE(SUBSTITUTE(TRIM(SUBSTITUTE(SUBSTITUTE(C{i},"."," "),"/"," "))," ","-")))'
    ws[f"G{i}"].number_format = "yyyy-mm-dd"
    ws[f"H{i}"] = f'=TRIM(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(D{i},"(주)",""),"㈜",""),"주식회사",""))'
    ws[f"I{i}"] = f'=IF(COUNTIFS(E$2:E{i},E{i},F$2:F{i},F{i})>1,"중복","")'
for c, w in zip("ABCDEFGHI", (12, 16, 14, 20, 12, 16, 14, 14, 8)): ws.column_dimensions[c].width = w
wb.save("public/files/kaltoe-list-cleanup.xlsx")
