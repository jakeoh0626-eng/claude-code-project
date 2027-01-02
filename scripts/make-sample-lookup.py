"""'값이 안 찾아질 때' 글의 연습 파일을 만든다. 데이터는 전부 가상이다.
LibreOffice로 한 번 변환해 계산 결과까지 담는다. LibreOffice는 숫자 1003과 글자 "1003"을 같다고 보지만
엑셀은 다르게 보므로(Microsoft 지원 '#N/A 오류를 수정하는 방법'), 그 칸의 저장값만 #N/A로 바꾼다."""
import re, subprocess, tempfile, zipfile
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font
price = [("A-101", "볼펜 10자루", 4500), ("A-102", "복사용지 1상자", 28000), (1003, "클립 1통", 1200),
         ("A-104 ", "테이프 3개", 3600), ("100-50-200", "선반 소형", 42000), ("100*200", "선반 대형", 68000)]
order = [("A-101", 3), ("A-102 ", 2), ("1003", 10), ("A-104", 5), ("100*200", 1), ("A-999", 1)]
key = '=TRIM(SUBSTITUTE({c}{i},_xlfn.UNICHAR(160)," "))'
wb = Workbook(); o = wb.active; o.title = "주문"; p = wb.create_sheet("단가표")
o.append(["코드", "수량", "처음 수식", "글자 수", "숫자인가", "열쇠", "고친 수식"])
p.append(["열쇠", "코드", "상품명", "단가", "글자 수", "숫자인가"])
for i, r in enumerate(price, 2):
    p.append([key.format(c="B", i=i), *r, f"=LEN(B{i})", f"=ISNUMBER(B{i})"])
for i, r in enumerate(order, 2):
    o.append(list(r))
    o[f"A{i}"].number_format = "@"
    o[f"C{i}"] = f"=VLOOKUP(A{i},단가표!$B$2:$D$7,3,FALSE)"
    o[f"D{i}"] = f"=LEN(A{i})"
    o[f"E{i}"] = f"=ISNUMBER(A{i})"
    o[f"F{i}"] = key.format(c="A", i=i)
    o[f"G{i}"] = f'=_xlfn.IFNA(VLOOKUP(SUBSTITUTE(F{i},"*","~*"),단가표!$A$2:$D$7,4,FALSE),"단가표에 없음")'
for ws, ww in ((o, (12, 8, 12, 9, 10, 12, 16)), (p, (14, 14, 18, 10, 9, 10))):
    for c in ws[1]: c.font = Font(bold=True)
    for c, w in zip("ABCDEFG", ww): ws.column_dimensions[c].width = w
out = Path("public/files/kaltoe-lookup-check.xlsx")
with tempfile.TemporaryDirectory() as t:
    raw = Path(t) / out.name; wb.save(raw)
    subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", f"{t}/o", raw], check=True, capture_output=True, timeout=90)
    with zipfile.ZipFile(f"{t}/o/{out.name}") as src, zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as dst:
        for n in src.namelist():
            b = src.read(n)
            if n == "xl/worksheets/sheet1.xml":
                x, k = re.subn(r'(<c r="C4"[^>]*?) t="n"(>.*?<v>)1200(</v>)', r'\1 t="e"\2#N/A\3', b.decode(), count=1)
                assert k == 1, "C4 저장값을 바꾸지 못함"
                b = x.encode()
            dst.writestr(n, b)
