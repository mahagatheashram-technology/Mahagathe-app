"""v15 mock generator: shared tokens and helpers.
Palette option A (banyan) is drawn on every screen; options B and C appear only on the D6 palette board.
Every screen is a clean user-facing frame (F-70): review notes live in the review page, never in the frame.
"""
import math, os, datetime as dt

W = os.path.dirname(os.path.abspath(__file__))
OUT = f'{W}/mocks'
os.makedirs(OUT, exist_ok=True)
ASSETS = '/Volumes/NithinSameer/Personal/Mahagathe/Mahgate(app)/assets'
EMBLEM = f'file://{ASSETS}/brand/mahagathe-emblem.png'
PORTRAIT = f'file://{ASSETS}/photos/mahamuni-portrait.jpg'
PH = {k: f'file://{ASSETS}/photos/{v}' for k, v in dict(
    abhyudaya='abhyudaya-elders.jpg', adhyaya='adhyaya-children.jpg', ayuri='ayuri-elders.jpg',
    bhandara='bhandara-food.jpg', samriddhi='samriddhi-sewing.jpg').items()}

# ── Palettes for D6. The hall's ground and the lamp colour change; the ring keeps its shape. ──
PALETTES = {
    'A': dict(name='Banyan', note='The banyan above the Mahamuni in the emblem, with the garland’s red flowers as the lamps.',
              hall='#1D3A2E', hall2='#284A3C', lamp='#F06A55', ondark='#BCD2C4', lampsoft='rgba(240,106,85,.18)'),
    'B': dict(name='Trident clay', note='The trident’s brown and the ashram’s pink walls, from the photos.',
              hall='#3B2520', hall2='#4D332C', lamp='#F4A88E', ondark='#E2C8BD', lampsoft='rgba(244,168,142,.18)'),
    'C': dict(name='Himalayan sky', note='The sky and snow peaks behind the Mahamuni in the emblem.',
              hall='#15466A', hall2='#1E5780', lamp='#FFFFFF', ondark='#C2DAEA', lampsoft='rgba(255,255,255,.18)'),
}
P = dict(PALETTES['A'])
HALL, HALL2, LAMP, ONDARK, LAMPSOFT = P['hall'], P['hall2'], P['lamp'], P['ondark'], P['lampsoft']

LEAF, LEAFEDGE, INK, DARKLEAF = '#E7D3A8', '#C9AE78', '#2A1E14', '#5B4628'
LAT, LATSOFT, RED = '#9C3D22', '#F3E2D9', '#C20000'
LIME, TEXT2, LINE = '#FBFAF7', '#6A5B50', '#E6E0D6'
FOREST, TURMERIC = '#4C6639', '#9A6B12'
SATTVA, RAJAS, TAMAS = '#FFFDF6', '#B5341F', INK
CREAM = '#FFFDF6'
# dark mode (F-61): warm night ground, not pure black
NIGHT, NIGHT2, NIGHTTXT, NIGHTTXT2, NIGHTLINE = '#17130F', '#221C16', '#F1E8DA', '#BFAE96', '#3A3027'
LEAFBG = f'background:{LEAF};background-image:repeating-linear-gradient(0deg, rgba(120,90,40,.07) 0 1px, transparent 1px 7px);'

CSS = f"""
@import url('https://fonts.googleapis.com/css2?family=Eczar:wght@400;500;600;700&family=Mukta:wght@400;500;600;700&display=block');
* {{ box-sizing: border-box; }}
svg {{ flex-shrink: 0; }}
body {{ margin: 0; background: #ddd; }}
.ph {{ width: 390px; min-height: 844px; background: {LIME}; color: {INK}; font-family: Mukta, sans-serif; font-size: 16px; line-height: 1.55; position: relative; overflow: hidden; display: flex; flex-direction: column; }}
.ez {{ font-family: Eczar, serif; }}
p, h1, h2, h3 {{ margin: 0; }}
a {{ color: inherit; text-decoration: none; }}
.btn {{ display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 54px; border-radius: 14px; background: {RED}; color: #fff; font-weight: 600; font-size: 17px; }}
.btn2 {{ display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 48px; padding: 0 18px; border-radius: 14px; border: 1.5px solid currentColor; font-weight: 600; font-size: 16px; }}
.tap {{ display: inline-flex; align-items: center; min-height: 44px; font-weight: 600; font-size: 16px; text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1.5px; }}
.leaf {{ position: relative; border-radius: 16px; {LEAFBG} border: 1px solid {LEAFEDGE}; }}
.hole {{ position: absolute; top: 50%; width: 9px; height: 9px; margin-top: -4.5px; border-radius: 50%; background: {LIME}; box-shadow: inset 0 1px 2px rgba(0,0,0,.35); }}
.slot {{ display: inline-flex; align-items: center; padding: 0 7px; border-radius: 6px; border: 1.5px dashed currentColor; opacity: .75; font-size: .82em; font-weight: 600; line-height: 1.5; vertical-align: .08em; }}
.row {{ display: flex; align-items: center; gap: 14px; min-height: 60px; }}
.field {{ display: flex; flex-direction: column; gap: 6px; }}
.field label {{ font-size: 15px; font-weight: 600; }}
.input {{ min-height: 52px; border-radius: 12px; border: 1.5px solid #CFC4B4; background: #fff; display: flex; align-items: center; padding: 0 14px; font-size: 17px; }}
"""

def slot(label):
    """A value the app fills from data or the team supplies. Never typed into the design (D2, F-70)."""
    return f'<span class="slot">{label}</span>'

def svg(d, s=22, c='currentColor', sw=1.8, fill='none'):
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="{fill}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'

I = dict(
    back='<path d="M15 5l-7 7 7 7"/>', chev='<path d="M9 5l7 7-7 7"/>', down='<path d="M6 9l6 6 6-6"/>',
    play='<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    pause='<rect x="7" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/>',
    lock='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check='<path d="M5 12.5l4.5 4.5L19 7.5"/>', x='<path d="M7 7l10 10M17 7L7 17"/>',
    share='<path d="M12 4v11M7.5 8.5L12 4l4.5 4.5M5 14v5h14v-5"/>', save='<path d="M7 4h10v16l-5-4-5 4z"/>',
    savef='<path d="M7 4h10v16l-5-4-5 4z" fill="currentColor"/>',
    pin='<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    home='<path d="M4 11l8-6.5 8 6.5V20H4z"/>',
    lampi='<path d="M12 3.5c1.4 1.8 2.3 3 2.3 4.4a2.3 2.3 0 0 1-4.6 0c0-1.4.9-2.6 2.3-4.4z"/><path d="M4.5 13h15c0 3.2-3.4 5.5-7.5 5.5S4.5 16.2 4.5 13z"/>',
    leafi='<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    people='<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 6a3 3 0 0 1 0 6M17 14.5a5.5 5.5 0 0 1 3.5 4.5"/>',
    bell='<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    clock='<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    cal='<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    rupee='<path d="M7 5h10M7 9h10M7 5c6 0 6 8 0 8l7 6"/>',
    search='<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    info='<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
    child='<circle cx="12" cy="6.5" r="2.5"/><path d="M8 21v-6.5l-2-3.5 4-1.5h4l4 1.5-2 3.5V21M10 21v-4h4v4"/>',
    gift='<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M4 13h16M12 9v11M12 9c-1.5-4-6-4-5-1.5S12 9 12 9zM12 9c1.5-4 6-4 5-1.5S12 9 12 9z"/>',
    shield='<path d="M12 3.5l7 3v5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5v-5z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    sun='<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    moon='<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    repeat='<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    phone='<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    receipt='<path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8h6M9 11.5h6M9 15h4"/>',
    alert='<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.2"/>',
    map='<path d="M9 5l6 2 5-2v14l-5 2-6-2-5 2V7z"/><path d="M9 5v14M15 7v14"/>',
    users='<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    qr='<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
    link='<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    globe='<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 2.4 14.4 0 17M12 3.5c-2.4 2.6-2.4 14.4 0 17"/>',
    thread='<path d="M1 5c3.5-3 7-3 10.5 0s7 3 10.5 0 5-2.5 7-1"/><path d="M1 12c3.5-3 7-3 10.5 0s7 3 10.5 0 5-2.5 7-1"/>',
)

def thread(col=LAT, w=30):
    return f'<svg width="{w}" height="{w*16/30:.0f}" viewBox="0 0 30 16" fill="none" stroke="{col}" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">{I["thread"]}</svg>'

def ring(done, size, total=40, center=True, sub='lamps lit', pal=None, fresh=None):
    """The 40-lamp ring. Shape unchanged from v14; colour comes from the palette (F-60).
    fresh = index of a lamp drawn just lit (larger glow)."""
    p = pal or P
    c = size / 2; r = size / 2 - max(6, size * .05); dot = max(2.6, size / 44)
    out = ''
    for i in range(total):
        a = -math.pi / 2 + 2 * math.pi * i / total
        x, y = c + r * math.cos(a), c + r * math.sin(a)
        if fresh is not None and i == fresh:
            out += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*4.2:.1f}" fill="{p["lamp"]}" opacity=".14"/>'
                    f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*2.6:.1f}" fill="{p["lamp"]}" opacity=".28"/>'
                    f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*1.35:.1f}" fill="{p["lamp"]}"/>')
        elif i < done:
            out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*1.7:.1f}" fill="{p["lamp"]}" opacity=".16"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{dot:.1f}" fill="{p["lamp"]}"/>'
        else:
            out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot*.8:.1f}" fill="none" stroke="{p["ondark"]}" stroke-opacity=".55" stroke-width="1"/>'
    inner = ''
    if center:
        inner = (f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;">'
                 f'<span class="ez" style="font-size:{size*.27:.0f}px;font-weight:600;line-height:1;">{done}</span>'
                 f'<span style="font-size:{max(13,size*.062):.0f}px;color:{p["ondark"]};margin-top:{size*.02:.0f}px;">of {total} {sub}</span></div>')
    return (f'<div style="position:relative;width:{size}px;height:{size}px;flex-shrink:0;" role="img" aria-label="{done} of {total} lamps lit">'
            f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}">{out}</svg>{inner}</div>')

def tabbar(active, dark=False, night=False, pal=None):
    p = pal or P
    tabs = [('Home', 'home', INK), ('Practice', 'lampi', p['hall']), ('Wisdom', 'leafi', '#8A6A2E'), ('Sangha', 'people', LAT)]
    if night:
        bg, bd = NIGHT2, NIGHTLINE
    else:
        bg = p['hall'] if dark else '#fff'; bd = 'rgba(255,255,255,.1)' if dark else LINE
    items = ''
    for name, ic, col in tabs:
        on = name == active
        if night:
            colr = NIGHTTXT if on else NIGHTTXT2
        else:
            colr = (p['lamp'] if dark else col) if on else (p['ondark'] if dark else '#75685E')
        bar = f'<span style="position:absolute;top:0;left:50%;width:28px;margin-left:-14px;height:3px;border-radius:0 0 3px 3px;background:{colr};"></span>' if on else ''
        items += (f'<a style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding-top:9px;color:{colr};font-size:12.5px;font-weight:{600 if on else 500};" '
                  f'{"aria-current=page" if on else ""}>{bar}{svg(I[ic], 24, sw=2 if on else 1.7)}{name}</a>')
    return f'<nav style="margin-top:auto;height:78px;display:flex;background:{bg};border-top:1px solid {bd};padding-bottom:18px;flex-shrink:0;">{items}</nav>'

def page(name, body, bg=LIME, color=INK, h=None):
    mh = f'min-height:{h}px;' if h else ''
    html = (f'<!doctype html><html><head><meta charset="utf-8"><title>{name}</title><style>{CSS}</style></head>'
            f'<body><div class="ph" style="background:{bg};color:{color};{mh}">{body}</div></body></html>')
    open(f'{OUT}/{name}.html', 'w').write(html)

TOP = '<div style="height:54px;flex-shrink:0;"></div>'

def backpill(label, dark=False, night=False, onphoto=False):
    bg = 'rgba(255,253,246,.94);color:#2A1E14' if onphoto else ('rgba(255,255,255,.1)' if (dark or night) else 'rgba(42,30,20,.06)')
    return f'<a style="display:inline-flex;align-items:center;gap:4px;height:44px;padding:0 16px 0 8px;border-radius:22px;background:{bg};font-weight:600;font-size:16px;">{svg(I["back"], 20, sw=2.2)}{label}</a>'

def closebtn(dark=False):
    bg = 'rgba(255,255,255,.1)' if dark else 'rgba(42,30,20,.06)'
    return f'<a aria-label="Close" style="width:44px;height:44px;border-radius:22px;background:{bg};display:flex;align-items:center;justify-content:center;">{svg(I["x"],20,sw=2.2)}</a>'

def avatar(size, ring_col=None):
    k = size / 560
    bd = f'box-shadow:0 0 0 2px {ring_col};' if ring_col else ''
    return (f'<span role="img" aria-label="Mahamuni" style="flex-shrink:0;display:inline-block;width:{size}px;height:{size}px;border-radius:50%;{bd}'
            f'background:url(&#39;{PORTRAIT}&#39;) {-(450-280)*k:.1f}px {-(470-280)*k:.1f}px/{900*k:.1f}px auto no-repeat;"></span>')

def attribution(text, col, size=34):
    return f'<div style="display:flex;align-items:center;gap:10px;">{avatar(size)}<span style="font-size:15px;color:{col};">{text}</span></div>'

def you(initial='A', label='You', night=False):
    """F-62: the Profile entry is labelled, never a lone letter."""
    bg, fg = (NIGHT2, NIGHTTXT) if night else (LATSOFT, LAT)
    return (f'<a aria-label="Your profile" style="display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 4px;border-radius:22px;background:{bg};color:{fg};">'
            f'<span style="width:36px;height:36px;border-radius:50%;background:{fg};color:{bg};display:flex;align-items:center;justify-content:center;font-family:Eczar;font-weight:600;font-size:17px;">{initial}</span>'
            f'<span style="font-weight:600;font-size:15px;">{label}</span></a>')

def toggle(on, col=FOREST):
    return (f'<span role="switch" aria-checked="{"true" if on else "false"}" style="flex-shrink:0;width:52px;height:32px;border-radius:16px;background:{col if on else "#CFC6BA"};position:relative;">'
            f'<span style="position:absolute;top:3px;{"right" if on else "left"}:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);"></span></span>')

def datetile(mon, day, wd, bg=LATSOFT, fg=LAT, w=58):
    return (f'<div style="width:{w}px;flex-shrink:0;border-radius:12px;background:{bg};color:{fg};text-align:center;padding:6px 0 7px;">'
            f'<div style="font-size:13px;font-weight:600;line-height:1.3;">{mon}</div><div class="ez" style="font-size:26px;font-weight:600;line-height:1.15;">{day}</div>'
            f'<div style="font-size:12.5px;line-height:1.2;">{wd}</div></div>')

def statusbar(dark=False):
    return ''  # the device draws it; TOP leaves room

def segs(done, total, col=INK, off='rgba(42,30,20,.18)', cur=None, curcol=LAT):
    s = ''
    for i in range(total):
        c = col if i < done else (curcol if cur is not None and i == cur else off)
        s += f'<span style="flex:1;height:4px;border-radius:2px;background:{c};"></span>'
    return f'<div style="display:flex;gap:3px;">{s}</div>'

def rope(pcts, w=300, h=70, amp=None):
    amp = amp or h * .26
    cy = h / 2; lam = w / 2.5
    order = [('sattva', SATTVA), ('rajas', RAJAS), ('tamas', TAMAS)]
    paths = ''
    for k, (g, col) in enumerate(order):
        sw = 4 + pcts[g] * .34 * (h / 70)
        pts = ' '.join(f'{x:.1f},{cy + amp*math.sin(2*math.pi*x/lam + k*2*math.pi/3):.1f}' for x in range(12, w - 11, 3))
        if g == 'sattva':
            paths += f'<polyline points="{pts}" fill="none" stroke="{LEAFEDGE}" stroke-width="{sw+3:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
        paths += f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="{sw:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" aria-hidden="true">{paths}</svg>'

def qr(size=64, fg=INK, bg='#fff'):
    """A decorative QR-like block; the build renders a real code for the share link."""
    import random
    rnd = random.Random(7); n = 21; cell = size / n; out = ''
    def finder(x, y):
        return (f'<rect x="{x*cell}" y="{y*cell}" width="{7*cell}" height="{7*cell}" fill="{fg}"/>'
                f'<rect x="{(x+1)*cell}" y="{(y+1)*cell}" width="{5*cell}" height="{5*cell}" fill="{bg}"/>'
                f'<rect x="{(x+2)*cell}" y="{(y+2)*cell}" width="{3*cell}" height="{3*cell}" fill="{fg}"/>')
    for yy in range(n):
        for xx in range(n):
            if (xx < 8 and yy < 8) or (xx > 12 and yy < 8) or (xx < 8 and yy > 12):
                continue
            if rnd.random() < .45:
                out += f'<rect x="{xx*cell:.2f}" y="{yy*cell:.2f}" width="{cell:.2f}" height="{cell:.2f}" fill="{fg}"/>'
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" role="img" aria-label="QR code to open the riddle in the app">'
            f'<rect width="{size}" height="{size}" fill="{bg}"/>{finder(0,0)}{finder(14,0)}{finder(0,14)}{out}</svg>')

# one story for the sample data (F-72)
TODAY = dt.date(2026, 11, 18)          # Wednesday
def wd(y, m, d, fmt='%a'):
    return dt.date(y, m, d).strftime(fmt)
