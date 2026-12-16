import sys, json, hashlib, os
sys.path.insert(0, '/tmp/vx')
from data import LESSONS
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

OUT = sys.argv[1]
BASE = 'https://tienthao0219-cpu.github.io/Little-sprout-english/apps/adult/tu-vung-theo-bai/audio/'
key = lambda t: hashlib.md5(t.encode()).hexdigest()[:10]
TYPES = {"n": "Danh từ", "np": "Cụm danh từ", "v": "Động từ", "vp": "Cụm động từ", "pv": "Phrasal verb", "adj": "Tính từ", "ap": "Cụm tính từ", "adv": "Trạng từ", "phr": "Cụm từ"}

data = []
for L in LESSONS:
    d = {k: L[k] for k in ("id", "code", "title", "vi", "emoji", "color")}
    if L.get("draft"): d["draft"] = True
    d["words"] = [dict(w=w[0], ipa=w[1], vi=w[2], t=w[3], ex=w[4], exvi=w[5], k=key(w[0])) for w in L["words"]]
    d["phrases"] = [dict(en=p[0], vi=p[1], k=key(p[0])) for p in L["phrases"]]
    data.append(d)
for d in data:
    for x in d["words"] + d["phrases"]:
        assert os.path.exists(f'{OUT}/audio/{x["k"]}_n.mp3'), x
html = open('/tmp/vx/template.html', encoding='utf-8').read().replace('__DATA__', json.dumps(data, ensure_ascii=False, separators=(',', ':')))
open(f'{OUT}/so-tu-vung.html', 'w', encoding='utf-8').write(html)

# ---------------- Excel ----------------
TINT = {"rose": ("FFE4EA", "E8707E"), "peach": ("FFE9D9", "E98A4F"), "mint": ("DCF5EA", "2EA37F"), "sky": ("E1EFFF", "4A86D1"), "butter": ("FFF3C9", "C99A12")}
TYC = {"n": "E1EFFF", "np": "D9ECFB", "v": "FFE4EA", "vp": "FFE9D9", "pv": "FDE2F3", "adj": "DCF5EA", "ap": "E6F6D8", "adv": "FFF3C9", "phr": "EFEAE4"}
NAVY, MUTE, WORD, IPA = "16335F", "7C7484", "0B7F6A", "3F6FB5"
F = "Be Vietnam Pro"
thin = Side(style="thin", color="F1E7E2")
B = Border(left=thin, right=thin, top=thin, bottom=thin)
fill = lambda c: PatternFill("solid", fgColor=c)
wrap = Alignment(wrap_text=True, vertical="center")
center = Alignment(horizontal="center", vertical="center", wrap_text=True)

wb = Workbook()
ov = wb.active; ov.title = "Tổng quan"
ov.sheet_view.showGridLines = False
ov.column_dimensions["A"].width = 3
for c, w in zip("BCDEFG", (14, 40, 34, 12, 12, 14)): ov.column_dimensions[c].width = w
ov.merge_cells("B2:G2"); ov["B2"] = "🌸 SỔ TỪ VỰNG GIAO TIẾP · EASYENG 1-1 HUB"
ov["B2"].font = Font(name=F, size=20, bold=True, color=NAVY); ov.row_dimensions[2].height = 36
ov.merge_cells("B3:G3"); ov["B3"] = "Miss Thảo · Tổng hợp từ vựng theo bài. Bấm tên bài để mở trang của bài đó. Cột 'Đã thuộc' chọn ✓ khi học xong."
ov["B3"].font = Font(name=F, size=11, italic=True, color=MUTE)
hdr = ["Bài", "Chủ đề", "Nghĩa", "Số từ", "Cụm mở rộng", "Đã thuộc"]
for i, h in enumerate(hdr):
    c = ov.cell(row=5, column=2 + i, value=h); c.font = Font(name=F, bold=True, color="FFFFFF"); c.fill = fill(NAVY); c.alignment = center; c.border = B
ov.row_dimensions[5].height = 26

def sheetname(L): return ("Bài " + L["code"].replace(" – ", "-"))[:31]

allws = wb.create_sheet("Tất cả từ")
r0 = 6
for li, L in enumerate(data):
    bg, ac = TINT[L["color"]]
    ws = wb.create_sheet(sheetname(L))
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = ac
    widths = (6, 26, 26, 28, 15, 46, 40, 11, 11)
    for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
    ws.merge_cells("A1:I1"); ws["A1"] = f'{L["emoji"]}  BÀI {L["code"]} · {L["title"]}' + ("  (đang soạn)" if L.get("draft") else "")
    ws["A1"].font = Font(name=F, size=18, bold=True, color=NAVY); ws["A1"].fill = fill(bg); ws["A1"].alignment = Alignment(vertical="center", indent=1)
    ws.row_dimensions[1].height = 38
    ws.merge_cells("A2:I2"); ws["A2"] = L["vi"]; ws["A2"].font = Font(name=F, size=12, italic=True, color=MUTE); ws["A2"].fill = fill(bg); ws["A2"].alignment = Alignment(vertical="center", indent=1)
    ws.row_dimensions[2].height = 22
    H = ["STT", "Từ vựng", "IPA (Mỹ)", "Nghĩa tiếng Việt", "Loại từ", "Ví dụ (English)", "Ví dụ (Tiếng Việt)", "Audio", "Đã thuộc"]
    for i, h in enumerate(H):
        c = ws.cell(row=4, column=i + 1, value=h); c.font = Font(name=F, bold=True, color="FFFFFF"); c.fill = fill(ac); c.alignment = center; c.border = B
    ws.row_dimensions[4].height = 26
    dv = DataValidation(type="list", formula1='"✓,"', allow_blank=True); ws.add_data_validation(dv)
    r = 5
    for i, w in enumerate(L["words"]):
        vals = [i + 1, w["w"], w["ipa"], w["vi"], TYPES[w["t"]], w["ex"], w["exvi"], "🔊 Nghe", ""]
        for j, v in enumerate(vals):
            c = ws.cell(row=r, column=j + 1, value=v); c.border = B; c.alignment = wrap; c.font = Font(name=F, size=11)
            if r % 2 == 0: c.fill = fill("FFFCFA")
        ws.cell(row=r, column=1).alignment = center; ws.cell(row=r, column=1).font = Font(name=F, color=MUTE, bold=True)
        ws.cell(row=r, column=2).font = Font(name=F, size=12, bold=True, color=WORD)
        ws.cell(row=r, column=3).font = Font(name="Arial", size=11, color=IPA)
        ws.cell(row=r, column=4).font = Font(name=F, size=11, bold=True)
        tc = ws.cell(row=r, column=5); tc.fill = fill(TYC[w["t"]]); tc.alignment = center; tc.font = Font(name=F, size=10, bold=True, color="4A4452")
        ws.cell(row=r, column=7).font = Font(name=F, size=10, italic=True, color=MUTE)
        a = ws.cell(row=r, column=8); a.hyperlink = BASE + w["k"] + "_n.mp3"; a.font = Font(name=F, size=10, bold=True, color="2C5F9E", underline="single"); a.alignment = center
        d = ws.cell(row=r, column=9); d.alignment = center; d.font = Font(name=F, size=14, bold=True, color="0B8F75"); dv.add(d)
        ws.row_dimensions[r].height = 34
        r += 1
    last = r - 1
    ws.conditional_formatting.add(f"A5:I{last}", FormulaRule(formula=[f'$I5="✓"'], fill=fill("E9F7F1")))
    r += 1
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=9)
    c = ws.cell(row=r, column=1, value="💬 CỤM MỞ RỘNG · nói ngay trong đời thực"); c.font = Font(name=F, size=13, bold=True, color="E8707E"); c.fill = fill("FFF6F1"); c.alignment = Alignment(vertical="center", indent=1)
    ws.row_dimensions[r].height = 26; r += 1
    for i, p in enumerate(L["phrases"]):
        ws.cell(row=r, column=1, value=i + 1).alignment = center
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=4); ws.merge_cells(start_row=r, start_column=6, end_row=r, end_column=7)
        e = ws.cell(row=r, column=2, value=p["en"]); e.font = Font(name=F, size=11, bold=True, color=NAVY); e.alignment = wrap
        v = ws.cell(row=r, column=6, value=p["vi"]); v.font = Font(name=F, size=11, italic=True, color=MUTE); v.alignment = wrap
        a = ws.cell(row=r, column=8, value="🔊 Nghe"); a.hyperlink = BASE + p["k"] + "_n.mp3"; a.font = Font(name=F, size=10, bold=True, color="2C5F9E", underline="single"); a.alignment = center
        for j in range(1, 10): ws.cell(row=r, column=j).border = B
        ws.row_dimensions[r].height = 24; r += 1
    ws.freeze_panes = "C5"
    ws.print_options.horizontalCentered = True; ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
    # overview row
    rr = r0 + li
    sn = sheetname(L)
    vals = [L["code"], L["title"], L["vi"], len(L["words"]), len(L["phrases"]), f'=COUNTIF(\'{sn}\'!I5:I{last},"✓")&"/"&{len(L["words"])}']
    for j, v in enumerate(vals):
        c = ov.cell(row=rr, column=2 + j, value=v); c.border = B; c.font = Font(name=F, size=11); c.alignment = center if j in (0, 3, 4, 5) else wrap; c.fill = fill(bg)
    t = ov.cell(row=rr, column=3); t.hyperlink = f"#'{sn}'!A1"; t.font = Font(name=F, size=11, bold=True, color=NAVY, underline="single")
    ov.cell(row=rr, column=2).font = Font(name=F, size=11, bold=True, color=ac)
    ov.row_dimensions[rr].height = 24
tot = r0 + len(data)
ov.cell(row=tot, column=3, value="TỔNG CỘNG").font = Font(name=F, bold=True, color=NAVY)
ov.cell(row=tot, column=5, value=f"=SUM(E{r0}:E{tot-1})").font = Font(name=F, bold=True, color=NAVY)
ov.cell(row=tot, column=6, value=f"=SUM(F{r0}:F{tot-1})").font = Font(name=F, bold=True, color=NAVY)
for j in range(2, 8): ov.cell(row=tot, column=j).border = B; ov.cell(row=tot, column=j).alignment = center
ov.freeze_panes = "B6"

# all words sheet (filterable)
aw = allws; aw.sheet_view.showGridLines = False; aw.sheet_properties.tabColor = NAVY
H = ["Bài", "STT", "Từ vựng", "IPA (Mỹ)", "Nghĩa tiếng Việt", "Loại từ", "Ví dụ (English)", "Ví dụ (Tiếng Việt)"]
for i, w in enumerate((10, 6, 26, 26, 28, 15, 46, 40)): aw.column_dimensions[chr(65 + i)].width = w
for i, h in enumerate(H):
    c = aw.cell(row=1, column=i + 1, value=h); c.font = Font(name=F, bold=True, color="FFFFFF"); c.fill = fill(NAVY); c.alignment = center; c.border = B
r = 2
for L in data:
    bg, ac = TINT[L["color"]]
    for i, w in enumerate(L["words"]):
        for j, v in enumerate([L["code"], i + 1, w["w"], w["ipa"], w["vi"], TYPES[w["t"]], w["ex"], w["exvi"]]):
            c = aw.cell(row=r, column=j + 1, value=v); c.border = B; c.font = Font(name=F, size=11); c.alignment = wrap
        aw.cell(row=r, column=1).fill = fill(bg); aw.cell(row=r, column=1).alignment = center; aw.cell(row=r, column=1).font = Font(name=F, bold=True, color=ac)
        aw.cell(row=r, column=3).font = Font(name=F, size=11, bold=True, color=WORD)
        aw.cell(row=r, column=4).font = Font(name="Arial", size=11, color=IPA)
        aw.cell(row=r, column=6).fill = fill(TYC[w["t"]])
        r += 1
aw.auto_filter.ref = f"A1:H{r-1}"; aw.freeze_panes = "D2"
wb.move_sheet("Tất cả từ", offset=len(data))
wb.save(f'{OUT}/So-tu-vung-Giao-tiep.xlsx')
print("ok", sum(len(d["words"]) for d in data), "words")
