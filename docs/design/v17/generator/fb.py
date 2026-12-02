"""v17 final: one Mahagathe frame, four place lights. Every screen is built ONLY from these pieces.

SYSTEM (binding; the PDF's system page restates it)
  Spacing   gutter 20 · card gap 12 · section top 28 · card padding 16 · bottom action area 20/34
  Type      12.5 eyebrow/caption · 14 meta · 16 body · 18 lead & reading · 22 section/card title (Eczar)
            · 28 page title (Eczar) · 34 display (Eczar, one per screen at most)
  Colour    titles maroon #4C1515 · body ink #2A1E14 · meta #6A5E54 · actions red #C20000 · lamps #F60000
            · place tint only for halo, eyebrow-free accents (date tiles, ticks, progress, unlit lamps)
  Buttons   L 52pt full width (page actions) · S 44pt inline (in cards) · text 44pt · all radius 12
            primary = red fill · secondary = ink outline · tertiary = text
  Cards     white, 1px hairline, radius 20, padding 16 · list rows 60pt min · options 52pt radius 12
  Sheets    radius 22, grabber, 20/34 padding
  Headers   tab: emblem + wordmark + You, title below · detail: Back pill + emblem right
            · focused flow: close/back left, emblem centred
"""
import base64, math, os
import g15base
from g15base import svg, I, slot, rope, qr, TOP, CSS, OUT, PH, PORTRAIT
DARK = os.environ.get('MG_DARK') == '1'
if DARK:
    OUT = OUT + '_dark'; os.makedirs(OUT, exist_ok=True)
    g15base.RAJAS = '#E8664F'; g15base.TAMAS = '#8E806F'; g15base.LEAFEDGE = '#3A3027' 

MAROON, T1, T2, T3 = '#4C1515', '#2A1E14', '#6A5E54', '#978B80'
G, CARD, HL = '#FBFAF7', '#FFFFFF', '#E8E2D8'
ACT, BRAND, LAT = '#C20000', '#F60000', '#9C3D22'
FEAT = 'linear-gradient(160deg,#CC0000 0%,#9A0A0A 100%)'
INDIGO, INDIGO2 = '#1F2347', '#2B3160'
NIGHT = '#17130F'
NUM = '+91 98860 44120'

B64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
EMB, WM = B64('emblem_s.png'), B64('wordmark_s.png')
WM_LIGHT = WM
if DARK: WM = B64('wordmark_dark.png')

def _halo(rgb, a, a2, at='50% -90px', size='560px 430px', base=G):
    return f'radial-gradient(ellipse {size} at {at}, rgba({rgb},{a}) 0%, rgba({rgb},{a2}) 45%, rgba({rgb},0) 75%), {base}'

PLACES = {
    'home':     dict(rgb='232,40,40',  a=.13, a2=.05, tint=ACT,       soft='#F6DCD8'),
    'practice': dict(rgb='52,82,226',  a=.30, a2=.12, tint='#28348A', soft='#DFE3F5'),
    'wisdom':   dict(rgb='232,158,36', a=.32, a2=.12, tint='#8A5410', soft='#F5E6CB'),
    'sangha':   dict(rgb='64,140,64',  a=.24, a2=.09, tint='#2F6A33', soft='#DEEBDA'),
    'none':     dict(rgb='0,0,0',      a=0,   a2=0,   tint=T1,        soft='#EFEAE2'),
}
DARK_TINT = {'home': '#FF8A7A', 'practice': '#A3AEF7', 'wisdom': '#E6B566', 'sangha': '#93CC92', 'none': '#F1E8DA'}
DARK_SOFT = {'home': '#3A1F1B', 'practice': '#232946', 'wisdom': '#382B17', 'sangha': '#1E3020', 'none': '#2B241D'}
def tint(place): return DARK_TINT[place] if DARK else PLACES[place]['tint']
def soft(place): return DARK_SOFT[place] if DARK else PLACES[place]['soft']
ONT = '#17130F' if DARK else '#fff'   # text/icon on a tint-filled dot

F_CSS = f"""
.ph {{ --t1:{T1}; --t2:{T2}; --t3:{T3}; --ti:{MAROON}; --card:{CARD}; --hl:{HL}; --g:{G}; --fill:#F1ECE4; --opt:{CARD}; --optb:#D9D0C4; --sel:{T1}; --selt:#fff; --red:{ACT}; --sk:#EFEAE2; --off:#E2D9CF; --offt:#CFC6BA; color:var(--t1); }}
.ph.night {{ --t1:#F1E8DA; --t2:#BFAE96; --t3:#8E806F; --ti:#F4E6D6; --card:#221C16; --hl:#3A3027; --g:{NIGHT}; --fill:#2B241D; --opt:#221C16; --optb:#4A3E31; --sel:#F1E8DA; --selt:{NIGHT}; --red:#FF7A6B; --sk:#2B241D; --off:#3A3027; --offt:#4A3E31; }}
.ph.hall {{ --t1:#FFFFFF; --t2:#C9CCE6; --t3:#9AA0C8; --ti:#FFFFFF; --card:rgba(255,255,255,.08); --hl:rgba(255,255,255,.14); --g:{INDIGO}; --fill:rgba(255,255,255,.1); }}
.h0 {{ font-family:Eczar,serif; font-size:34px; font-weight:600; line-height:1.15; color:var(--ti); }}
.h1 {{ font-family:Eczar,serif; font-size:28px; font-weight:600; line-height:1.2; color:var(--ti); }}
.h2 {{ font-family:Eczar,serif; font-size:22px; font-weight:600; line-height:1.25; color:var(--ti); }}
.quote {{ font-family:Eczar,serif; font-size:22px; font-weight:500; line-height:1.4; color:var(--ti); }}
.lead {{ font-size:18px; line-height:1.55; }}
.body {{ font-size:16px; line-height:1.55; }}
.read {{ font-family:Eczar,serif; font-size:18px; line-height:1.72; }}
.it {{ font-size:16px; font-weight:600; line-height:1.35; }}
.sub {{ font-size:14px; line-height:1.45; color:var(--t2); }}
.cap {{ font-size:12.5px; line-height:1.4; color:var(--t2); }}
.eb {{ font-size:12.5px; letter-spacing:.04em; text-transform:uppercase; color:{LAT}; font-weight:600; }}
.ph.night .eb {{ color:#E39A7E; }}
.dv {{ font-family:Eczar,serif; color:{LAT}; line-height:1; }}
.ph.night .dv {{ color:#E39A7E; }}
.card {{ background:var(--card); border:1px solid var(--hl); border-radius:20px; }}
.pad {{ padding:16px; }}
.p, .s, .ss, .t {{ display:flex; align-items:center; justify-content:center; gap:8px; border-radius:12px; font-weight:600; }}
.p {{ min-height:52px; background:{ACT}; color:#fff; font-size:16px; }}
.p.off {{ background:var(--off); color:var(--t3); }}
.p.light {{ background:#fff; color:{ACT}; }}
.s {{ min-height:52px; border:1.5px solid var(--t1); color:var(--t1); font-size:16px; background:transparent; }}
.ss {{ display:inline-flex; min-height:44px; padding:0 16px; border:1.5px solid var(--t1); color:var(--t1); font-size:15px; white-space:nowrap; }}
.t {{ min-height:44px; font-size:15px; color:var(--t1); }}
.t.dim {{ color:var(--t2); }}
.t.red {{ color:var(--red); }}
.more {{ display:inline-flex; align-items:center; min-height:44px; font-size:15px; font-weight:600; color:var(--t1); text-decoration:underline; text-underline-offset:4px; }}
.opt {{ display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:52px; padding:0 16px; border-radius:12px; border:1.5px solid var(--optb); background:var(--opt); font-size:16px; font-weight:600; }}
.opt.on {{ background:var(--sel); color:var(--selt); border-color:var(--sel); }}
.chip {{ display:inline-flex; align-items:center; gap:6px; min-height:44px; padding:0 16px; border-radius:22px; border:1.5px solid var(--optb); background:var(--opt); font-weight:600; font-size:15px; }}
.chip.on {{ background:var(--sel); color:var(--selt); border-color:var(--sel); }}
.lbl {{ font-size:14px; font-weight:600; margin-bottom:6px; display:block; }}
.in {{ min-height:52px; border-radius:12px; border:1.5px solid var(--optb); background:var(--opt); display:flex; align-items:center; padding:0 14px; font-size:16px; }}
.in.focus {{ border:2px solid var(--t1); }}
.in.lock {{ background:var(--fill); color:var(--t2); justify-content:space-between; }}
.ph.hall .wm {{ filter:brightness(0) invert(.92); }}
.sk {{ background:var(--sk); border-radius:8px; }}
"""

# ── page ──
def page(name, body, place='none', h=None, mode=None):
    """mode: None (cream + place light) · 'night' (dark mode) · 'hall' (practice, eyes-closed indigo) · 'share' (artefact on dark)"""
    p = PLACES[place]
    if DARK and mode is None: mode = 'night'
    if mode == 'night':
        bg = _halo(p['rgb'], p['a'] * (.85 if DARK else .55), p['a2'] * (.7 if DARK else .5), base=NIGHT); cls = 'night'
    elif mode == 'hall':
        bg = f'radial-gradient(ellipse 520px 520px at 50% 40%, #34408C 0%, {INDIGO2} 45%, {INDIGO} 100%)'; cls = 'hall'
    elif mode == 'share':
        bg = '#2B2622'; cls = ''
    else:
        bg = _halo(p['rgb'], p['a'], p['a2']); cls = ''
    mh = f'min-height:{h}px;' if h else ''
    html = (f'<!doctype html><html><head><meta charset="utf-8"><title>{name}</title><style>{CSS}{F_CSS}</style></head>'
            f'<body><div class="ph {cls}" style="background:{bg};{mh}">{body}</div></body></html>')
    open(f'{OUT}/{name}.html', 'w').write(html)

# ── brand ──
def emblem(h=34, op=1):
    return f'<img src="{EMB}" alt="Mahagathe" style="height:{h}px;width:auto;{"opacity:%s;" % op if op != 1 else ""}">'
def brandbar():
    return (f'<div style="display:flex;align-items:center;gap:8px;">{emblem(40)}'
            f'<img class="wm" src="{WM}" alt="" style="height:17px;width:auto;margin-top:2px;"></div>')

def you(initial='A'):
    return (f'<a aria-label="Your profile" style="display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 4px;border-radius:22px;background:var(--fill);">'
            f'<span style="width:36px;height:36px;border-radius:50%;background:var(--t1);color:var(--g);display:flex;align-items:center;justify-content:center;font-family:Eczar;font-weight:600;font-size:16px;">{initial}</span>'
            f'<span style="font-weight:600;font-size:14px;">You</span></a>')

def circlebtn(icon, label):
    return (f'<a aria-label="{label}" style="width:44px;height:44px;border-radius:22px;background:var(--fill);display:flex;align-items:center;justify-content:center;color:var(--t1);">{svg(I[icon],20,sw=2.2)}</a>')
def backpill(label, onphoto=False):
    st = 'background:rgba(255,253,246,.94);color:#2A1E14;' if onphoto else 'background:var(--fill);color:var(--t1);'
    return f'<a style="display:inline-flex;align-items:center;gap:4px;height:44px;padding:0 16px 0 8px;border-radius:22px;{st}font-weight:600;font-size:16px;">{svg(I["back"],20,sw=2.2)}{label}</a>'
SP44 = '<span style="width:44px;"></span>'

# ── headers ──
def tab_header(title, eyebrow='', initial='A', place='none'):
    eb = f'<div class="sub" style="padding:14px 20px 0;">{eyebrow}</div>' if eyebrow else '<div style="height:14px;"></div>'
    return (f'{TOP}<div style="padding:0 20px;display:flex;align-items:center;justify-content:space-between;min-height:48px;">{brandbar()}{you(initial)}</div>'
            f'{eb}<div class="h1" style="padding:0 20px;">{title}</div>')

def detail_header(back, right=''):
    r = right or f'<span style="display:flex;align-items:center;height:44px;">{emblem(34)}</span>'
    return f'{TOP}<div style="padding:0 16px 0 16px;display:flex;align-items:center;justify-content:space-between;">{backpill(back)}{r}</div>'

def focus_header(left='close', label='', right=None):
    l = circlebtn('x', 'Close') if left == 'close' else (circlebtn('back', 'Back') if left == 'back' else SP44)
    r = SP44 if right is None else right
    lab = f'<div class="sub" style="text-align:center;padding:6px 20px 0;">{label}</div>' if label else ''
    return f'{TOP}<div style="padding:0 16px;display:flex;align-items:center;justify-content:space-between;">{l}{emblem(34)}{r}</div>{lab}'

def title_block(title, sub='', eyebrow='', pad='20px 20px 0', cls='h1'):
    e = f'<div class="sub" style="font-weight:600;color:var(--t2);margin-bottom:2px;">{eyebrow}</div>' if eyebrow else ''
    s = f'<p class="body" style="margin-top:6px;color:var(--t2);">{sub}</p>' if sub else ''
    return f'<div style="padding:{pad};">{e}<div class="{cls}">{title}</div>{s}</div>'

def section(title, link='', top=28):
    l = f'<a class="more">{link}</a>' if link else ''
    return f'<div style="margin:{top}px 20px 10px;display:flex;justify-content:space-between;align-items:baseline;gap:12px;"><span class="h2">{title}</span>{l}</div>'

def actions(*btns, note=''):
    n = f'<p class="sub" style="text-align:center;">{note}</p>' if note else ''
    return f'<div style="margin-top:auto;padding:20px 20px 34px;display:flex;flex-direction:column;gap:10px;">{"".join(btns)}{n}</div>'

def P_(label, icon=None, cls='p'):
    ic = svg(I[icon], 18) if icon else ''
    return f'<a class="{cls}">{ic}{label}</a>'
def S_(label, icon=None): return P_(label, icon, 's')
def T_(label, cls='t dim', icon=None):
    ic = svg(I[icon], 18) if icon else ''
    return f'<a class="{cls}">{ic}{label}</a>'

# ── cards and rows ──
def card(inner, m='0 20px', pad=True, extra=''):
    return f'<div class="card{" pad" if pad else ""}" style="margin:{m};{extra}">{inner}</div>'

def row(title, sub='', icon=None, right=None, first=False, mark=None, lead=None, tcol=None):
    if lead is not None: ld = lead
    elif mark: ld = f'<span class="dv" style="width:34px;font-size:20px;text-align:center;flex-shrink:0;">{mark}</span>'
    elif icon: ld = f'<span style="color:var(--t2);width:34px;display:flex;justify-content:center;flex-shrink:0;">{svg(I[icon],22,sw=1.7)}</span>'
    else: ld = ''
    r = f'<span style="color:var(--t3);">{svg(I["chev"],18,sw=2)}</span>' if right is None else right
    s = f'<div class="sub">{sub}</div>' if sub else ''
    tc = f'color:{tcol};' if tcol else ''
    return (f'<div style="display:flex;align-items:center;gap:12px;min-height:60px;padding:12px 16px;{"" if first else "border-top:1px solid var(--hl);"}">'
            f'{ld}<div style="flex:1;min-width:0;"><div class="it" style="{tc}">{title}</div>{s}</div>{r}</div>')

def rows(*rs, m='0 20px'):
    out = ''.join(r.replace('border-top:1px solid var(--hl);', '', 1) if i == 0 else r for i, r in enumerate(rs))
    return f'<div class="card" style="margin:{m};overflow:hidden;">{out}</div>'

def fact(icon, title, body, place='none', first=False):
    return (f'<div style="display:flex;gap:12px;padding:12px 16px;{"" if first else "border-top:1px solid var(--hl);"}"><span style="color:var(--t2);width:34px;display:flex;justify-content:center;flex-shrink:0;margin-top:1px;">{svg(I[icon],22,sw=1.7)}</span>'
            f'<div style="flex:1;min-width:0;"><div class="it">{title}</div><div class="sub" style="font-size:15px;">{body}</div></div></div>')

def toggle(on):
    return (f'<span role="switch" aria-checked="{"true" if on else "false"}" style="flex-shrink:0;width:52px;height:32px;border-radius:16px;background:{"var(--t1)" if on else "var(--offt)"};position:relative;">'
            f'<span style="position:absolute;top:3px;{"right" if on else "left"}:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);"></span></span>')
def timepill(t, on=True):
    return f'<span style="display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:10px;background:var(--fill);font-weight:600;font-size:14px;{"" if on else "opacity:.4;"}">{t}</span>'

def datetile(m, d, w, place):
    return (f'<div style="width:56px;flex-shrink:0;border-radius:12px;background:{soft(place)};color:{tint(place)};text-align:center;padding:6px 0;">'
            f'<div style="font-size:12.5px;font-weight:600;">{m}</div><div style="font-family:Eczar;font-size:24px;font-weight:600;line-height:1.1;">{d}</div><div style="font-size:12.5px;">{w}</div></div>')

def tick(place, size=28):
    return f'<span style="width:{size}px;height:{size}px;border-radius:50%;background:{tint(place)};color:{ONT};display:flex;align-items:center;justify-content:center;flex-shrink:0;">{svg(I["check"],size*.55,sw=2.6)}</span>'
def badge(place, icon='check', size=64, bg=None, fg=None):
    fg = fg or ONT
    return f'<span style="width:{size}px;height:{size}px;border-radius:50%;background:{bg or tint(place)};color:{fg};display:flex;align-items:center;justify-content:center;">{svg(I[icon],size*.5,sw=2.4)}</span>'
def going(place='sangha'):
    return f'<span style="display:inline-flex;align-items:center;gap:6px;min-height:44px;font-size:15px;font-weight:600;color:{tint(place)};white-space:nowrap;">{svg(I["check"],16,sw=2.6)}You’re going</span>'
def numdot(n, place, on=True):
    return (f'<span style="width:28px;height:28px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;'
            + (f'background:{tint(place)};color:{ONT};">' if on else 'border:1.5px solid var(--t3);color:var(--t2);">') + f'{n}</span>')

def photo(src, h, pos='center', radius=0):
    return f'<div role="img" style="height:{h}px;border-radius:{radius}px;background:url(&#39;{src}&#39;) {pos}/cover no-repeat;"></div>'
def hero(src, back, pos='center'):
    return (f'<div style="position:relative;">{photo(src, 220, pos)}'
            f'<div style="position:absolute;top:54px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;">{backpill(back, onphoto=True)}'
            f'<span style="width:44px;height:44px;border-radius:22px;background:rgba(255,253,246,.94);display:flex;align-items:center;justify-content:center;">{emblem(30)}</span></div></div>')

def avatar(size):
    k = size / 560
    return (f'<span role="img" aria-label="Mahamuni" style="flex-shrink:0;display:inline-block;width:{size}px;height:{size}px;border-radius:50%;'
            f'background:url(&#39;{PORTRAIT}&#39;) {-(450-280)*k:.1f}px {-(470-280)*k:.1f}px/{900*k:.1f}px auto no-repeat;"></span>')

def lamps(done, size, total=40, place='practice', lit=BRAND, fresh=None, num=True, sub='of 40 lamps lit', numcol='var(--ti)', offcol=None):
    c = size / 2; r = size / 2 - max(6, size * .04); dot = max(2.4, size / 46); out = ''
    oc = offcol or tint(place)
    for i in range(total):
        a = -math.pi / 2 + 2 * math.pi * i / total
        x, y = c + r * math.cos(a), c + r * math.sin(a)
        if fresh is not None and i == fresh:
            out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*3.4:.1f}" fill="{lit}" opacity=".18"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*1.5:.1f}" fill="{lit}"/>'
        elif i < done:
            out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot:.1f}" fill="{lit}"/>'
        else:
            out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*.75:.1f}" fill="none" stroke="{oc}" stroke-opacity=".45" stroke-width="1"/>'
    inner = ''
    if num:
        fs = max(22, size * .26)
        s = f'<span class="sub" style="font-size:{14 if size > 120 else 12.5}px;">{sub}</span>' if sub else ''
        inner = (f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">'
                 f'<span style="font-family:Eczar;font-size:{fs:.0f}px;font-weight:600;line-height:1;color:{numcol};">{done}</span>{s}</div>')
    return (f'<div style="position:relative;width:{size}px;height:{size}px;flex-shrink:0;" role="img" aria-label="{done} of {total} lamps lit">'
            f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}">{out}</svg>{inner}</div>')

def tabs(active, night=False):
    t = [('Home', 'home'), ('Practice', 'lampi'), ('Wisdom', 'leafi'), ('Sangha', 'people')]
    items = ''
    for n, ic in t:
        on = n == active; col = 'var(--red)' if on else 'var(--t3)'
        items += (f'<a style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding-top:10px;color:{col};font-size:12.5px;font-weight:{600 if on else 500};" {"aria-current=page" if on else ""}>'
                  f'{svg(I[ic], 23, sw=2 if on else 1.6)}{n}</a>')
    return f'<nav style="margin-top:auto;height:80px;display:flex;background:var(--g);border-top:1px solid var(--hl);padding-bottom:18px;flex-shrink:0;">{items}</nav>'

def sheet(inner, behind, h=844, place='none'):
    return (f'<div style="height:{h}px;overflow:hidden;">{behind}</div>'
            f'<div style="position:absolute;inset:0;background:rgba(20,12,8,.45);z-index:5;"></div>'
            f'<div style="position:absolute;z-index:6;left:0;right:0;bottom:0;background:var(--g);border-radius:22px 22px 0 0;padding:10px 20px 34px;">'
            f'<div style="width:40px;height:5px;border-radius:3px;background:var(--hl);margin:0 auto 18px;"></div>{inner}</div>')

def note(icon, text):
    return f'<p class="sub" style="display:flex;gap:10px;align-items:flex-start;font-size:15px;"><span style="flex-shrink:0;margin-top:1px;">{svg(I[icon],20)}</span><span>{text}</span></p>'

GAP = lambda n=24: f'<div style="height:{n}px;flex-shrink:0;"></div>'
