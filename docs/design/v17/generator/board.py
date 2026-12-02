from fb import *
from fb import _halo
def sw(name, hexv, note=''):
    return f'<div style="display:flex;gap:10px;align-items:center;"><span style="width:40px;height:40px;border-radius:10px;background:{hexv};border:1px solid var(--hl);flex-shrink:0;"></span><div><div class="it" style="font-size:14px;">{name}</div><div class="cap">{hexv}{" · "+note if note else ""}</div></div></div>'
def halo_tile(pl, label, hexv):
    p=PLACES[pl]
    return f'<div style="height:120px;border-radius:16px;border:1px solid var(--hl);background:{_halo(p["rgb"],p["a"]*(.85 if DARK else 1),p["a2"]*(.7 if DARK else 1),at="50% -40px",size="300px 200px",base=NIGHT if DARK else G)};padding:12px;display:flex;flex-direction:column;justify-content:flex-end;"><div class="it">{label}</div><div class="cap">{hexv}</div></div>'
col = lambda t, inner: f'<div><div class="eb" style="margin-bottom:12px;">{t}</div>{inner}</div>'
types = ''.join(f'<div style="display:flex;align-items:baseline;gap:14px;padding:6px 0;border-top:1px solid {HL};"><span class="cap" style="width:70px;flex-shrink:0;">{sz}</span><span class="{c}" {st}>{t}</span></div>' for sz, c, st, t in [
 ('34 Eczar','h0','','Display'),('28 Eczar','h1','','Page title'),('22 Eczar','h2','','Section and card title'),('22 Eczar','quote','','“Mahamuni’s word”'),
 ('18','lead','','Lead and reading text'),('16 / 600','it','','List item title'),('16','body','','Body text'),('14','sub','','Meta and supporting text'),('12.5','eb','','Eyebrow')])
btns = f'''<div style="display:flex;flex-direction:column;gap:10px;">{P_("Primary · L 52pt")}{S_("Secondary · L 52pt")}<div style="display:flex;gap:10px;align-items:center;"><a class="ss">Small · 44pt</a>{T_("Text · 44pt","t")}<a class="more">see more</a></div>
<div style="border-radius:16px;background:{FEAT};padding:14px;"><a class="p light">On red or indigo: white</a></div><a class="p off">Disabled</a></div>'''
ctrls = f'''<div style="display:flex;flex-direction:column;gap:10px;"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><a class="opt on" style="justify-content:center;">{svg(I["check"],16,sw=2.6)}Selected</a><a class="opt" style="justify-content:center;">Option</a></div>
<div style="display:flex;gap:8px;"><a class="chip on">{svg(I["check"],15,sw=2.6)}Chip</a><a class="chip">Chip</a></div><div class="in">Input · 52pt</div><div style="display:flex;gap:12px;align-items:center;">{toggle(True)}{toggle(False)}{timepill("6:00 AM")}</div></div>'''
cards = f'''{rows(row("List row · 60pt","Icon, title, meta, chevron",icon="bell",first=True), row("With a Devanagari mark","Terracotta marks only",mark="आदि"), m="0")}
<div class="card pad" style="margin-top:10px;"><div class="h2">Card · radius 20 · padding 16</div><p class="sub">White, 1px hairline. Sheets radius 22. Controls radius 12.</p></div>'''
heads = f'''<div class="card" style="overflow:hidden;"><div style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">{brandbar()}{you()}</div><div class="h1" style="padding:0 16px 12px;">Tab title</div></div>
<div class="card" style="margin-top:10px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">{backpill("Back")}{emblem(34)}</div>
<div class="card" style="margin-top:10px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">{circlebtn("x","Close")}{emblem(34)}{SP44}</div>'''
COLS = (''.join([sw("Titles","#F4E6D6"),sw("Text","#F1E8DA"),sw("Meta","#BFAE96"),sw("Buttons",ACT,"unchanged"),sw("Red text","#FF7A6B"),sw("Lamp red",BRAND),sw("Ground",NIGHT),sw("Cards","#221C16"),sw("Marks","#E39A7E"),sw("Hairline","#3A3027")]) if DARK else
        ''.join([sw("Titles",MAROON,"wordmark"),sw("Text",T1),sw("Meta",T2),sw("Action red",ACT),sw("Lamp red",BRAND),sw("Ground",G),sw("Terracotta",LAT,"marks"),sw("Hairline",HL)]))
board = f'''<div style="padding:36px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:36px;">
{col("Type scale", types)}
{col("Buttons", btns)}
{col("Controls", ctrls)}
{col("Lists and cards", cards)}
{col("Headers: tab · detail · focused", heads)}
{col("Colour", f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">{COLS}</div>')}
<div style="grid-column:1 / -1;">{col("Place lights · the only thing that changes between places", '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;">' + halo_tile("home","Home · red flowers",tint("home") if DARK else ACT) + halo_tile("practice","Practice · sky, royal indigo",tint("practice")) + halo_tile("wisdom","Wisdom · gold ribbon",tint("wisdom")) + halo_tile("sangha","Sangha · banyan green",tint("sangha")) + '</div>')}</div>
</div>'''
html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{F_CSS}.ph{{width:1180px!important;min-height:0!important;}}</style></head>'
        f'<body><div class="ph{" night" if DARK else ""}" style="background:{NIGHT if DARK else G};">{board}</div></body></html>')
open('board_dark.html' if DARK else 'board.html','w').write(html)
