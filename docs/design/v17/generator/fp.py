"""Practice (blue), Gunometer and Wisdom (gold)."""
from fb import *
from g15base import SATTVA, RAJAS
HALL_LAMP = '#FF5A4A'   # brand red lifted for contrast on indigo

# ── Practice ──
def practice(name, first=False):
    n = 0 if first else 10
    msg = 'Each day’s practice lights one lamp. Forty in all, at your own pace. No deadline.' if first else 'Each day’s practice lights one lamp. Thirty to go, at your own pace.'
    btn = 'Begin your first practice' if first else 'Begin today’s practice'
    rem = 'Off · set it in Profile' if first else '6:00 AM · change in Profile'
    body = f'''{tab_header("Practice", initial="S" if first else "A")}
<div style="display:flex;flex-direction:column;align-items:center;padding:12px 20px 0;">
  {lamps(n, 200)}
  {'' if first else '<a class="more" style="margin-top:2px;">See your Mandala</a>'}
  <p class="sub" style="text-align:center;margin:{12 if first else 0}px 12px 16px;font-size:15px;">{msg}</p>
  <a class="p" style="width:100%;">{svg(I["play"],16)}{btn}</a>
</div>
{section("The path of practice")}
<div class="card" style="margin:0 20px;overflow:hidden;">
  <div style="display:flex;gap:14px;padding:16px;">{numdot(1,"practice")}
    <div style="flex:1;"><div class="it">Samatha meditation</div><div class="sub">Calm-abiding meditation with the breath, about {slot("N")} min. Open to everyone.</div>
    {'' if first else f'<div style="font-size:13px;font-weight:600;color:{tint("practice")};margin-top:4px;">You’re practising this</div>'}</div></div>
  <div style="display:flex;gap:14px;padding:16px;border-top:1px solid var(--hl);"><span style="width:28px;height:28px;border-radius:50%;border:1.5px solid var(--t3);color:var(--t2);display:flex;align-items:center;justify-content:center;flex-shrink:0;">{svg(I["lock"],14)}</span>
    <div style="flex:1;"><div class="it">Dhyanbhaari</div><div class="sub">Taught in person at Dhyanodaya. Opens here after your first class.</div>
    <a class="ss" style="margin-top:10px;">See classes</a></div></div>
</div>
{rows(row("Daily reminder", rem, icon="bell", first=True), m="12px 20px 24px")}
{tabs("Practice")}'''
    page(name, body, 'practice')
practice('F_Practice'); practice('F_PracticeFirstDay', True)

RULES = [('One practice counts each day.', 'Practise more if you like; the lamp lights once.'),
         ('There is no deadline.', 'A missed day changes nothing. Come back when you can.'),
         ('At forty, the Mandala is complete.', 'Then you can begin another.')]
def mandala(name, done, sub, btn):
    rs = [row(a, b, lead=numdot(i + 1, 'practice'), right='', first=(i == 0)) for i, (a, b) in enumerate(RULES)]
    page(name, f'''{detail_header("Practice")}
{title_block("Your Mandala", sub, pad="16px 24px 0")}
<div style="display:flex;justify-content:center;padding:18px 0 0;">{lamps(done, 260)}</div>
{rows(*rs, m="20px 20px 0")}
{actions(P_(btn, "play"))}''', 'practice')
mandala('F_Mandala', 10, 'Begun 26 October. Last practice yesterday.', 'Begin today’s practice')
mandala('F_MandalaFirst', 0, 'Forty lamps, one for each day you practise.', 'Begin your first practice')

def check_item(n, on):
    box = tick('practice') if on else '<span style="width:28px;height:28px;border-radius:50%;border:1.5px solid var(--t3);flex-shrink:0;"></span>'
    return (f'<div role="checkbox" aria-checked="{"true" if on else "false"}" style="display:flex;align-items:center;gap:14px;min-height:60px;padding:12px 16px;{"border-top:1px solid var(--hl);" if n > 1 else ""}">'
            f'<div style="flex:1;font-size:16px;">{slot(f"item {n} · from the teachers")}</div>{box}</div>')
page('F_Checklist', f'''{focus_header("close", "Today’s practice · lamp 11")}
{title_block("Before you sit", "Tick each one when it’s done.", pad="20px 24px 0")}
<div class="card" style="margin:22px 20px 0;overflow:hidden;">{check_item(1,True)}{check_item(2,True)}{check_item(3,False)}{check_item(4,False)}</div>
{actions('<a class="p off" aria-disabled="true">Continue</a>', T_("I know these. Skip next time"), note="2 of 4 done")}''', 'practice')

# ── Player (indigo) ──
def lampglow(op=1):
    return (f'<div style="width:180px;height:180px;border-radius:50%;background:radial-gradient(circle, rgba(255,110,90,.24) 0%, rgba(0,0,0,0) 70%);display:flex;align-items:center;justify-content:center;opacity:{op};">'
            f'<svg width="64" height="64" viewBox="0 0 24 24" fill="{HALL_LAMP}" stroke="none" aria-hidden="true"><path d="M12 2.5c2.2 2.8 3.6 4.7 3.6 6.9a3.6 3.6 0 0 1-7.2 0c0-2.2 1.4-4.1 3.6-6.9z"/><path d="M4 14h16c0 3.6-3.6 6.2-8 6.2S4 17.6 4 14z" opacity=".85"/></svg></div>')
def bigbtn(icon, label, size=80):
    return f'<a aria-label="{label}" style="width:{size}px;height:{size}px;border-radius:50%;background:#fff;color:{ACT};display:flex;align-items:center;justify-content:center;">{svg(I[icon], size*.4)}</a>'
PH_HEAD = focus_header("close", "Today’s practice · lamp 11")

def player(name, playing):
    st = 'Let the eyes close. Sit upright and follow the guidance.' if playing else 'Paused. Take your time; the practice waits for you.'
    end = '' if playing else '<div style="display:flex;justify-content:center;margin-top:8px;"><a class="t" style="color:var(--t2);">End early. The lamp still lights.</a></div>'
    page(name, f'''{PH_HEAD}
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center;">
  {lampglow(1 if playing else .5)}<div class="h1" style="margin-top:8px;">Samatha meditation</div><p class="body" style="margin-top:6px;color:var(--t2);">{st}</p></div>
<div style="padding:0 28px 34px;">
  <div style="height:4px;border-radius:2px;background:rgba(255,255,255,.2);"><div style="width:42%;height:4px;border-radius:2px;background:#fff;"></div></div>
  <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--t2);margin-top:6px;"><span>3:05</span><span>{slot("length")}</span></div>
  <div style="display:flex;align-items:center;justify-content:center;gap:36px;margin-top:18px;"><a class="t" style="color:var(--t2);">−15</a>{bigbtn("pause" if playing else "play", "Pause" if playing else "Play")}<a class="t" style="color:var(--t2);">+15</a></div>
  {end}
  <p class="sub" style="text-align:center;margin-top:14px;">Closing pauses the practice. End early and the lamp still lights.</p>
</div>''', 'practice', mode='hall')
player('F_PlayerPlaying', True); player('F_PlayerPaused', False)

page('F_PlayerPrePlay', f'''{PH_HEAD}
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center;">
  {lampglow(.7)}<div class="h1" style="margin-top:8px;">Samatha meditation</div><p class="body" style="color:var(--t2);">About {slot("N")} min</p>
  <p class="body" style="margin-top:14px;color:var(--t2);max-width:300px;">Find a quiet spot. Sit upright, let the eyes close, and follow the guidance.</p></div>
<div style="padding:0 28px 34px;display:flex;flex-direction:column;align-items:center;gap:10px;">{bigbtn("play","Begin",88)}<span class="it">Begin</span>
  <p class="sub" style="display:flex;align-items:center;gap:6px;">{svg(I["phone"],16)}Shown for your first few practices only.</p></div>''', 'practice', mode='hall')

page('F_PlayerOffline', f'''{PH_HEAD}
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center;">
  <span style="color:var(--t2);">{svg(I["alert"],48,sw=1.5)}</span><div class="h1" style="margin-top:14px;">The audio won’t load</div>
  <p class="body" style="margin-top:6px;color:var(--t2);">You seem to be offline. Today’s lamp is safe: it waits until you finish.</p></div>
{actions(P_("Try again", "repeat", "p light"), '<a class="s" style="border-color:#fff;color:#fff;">Sit in silence instead, ' + slot("N") + ' min</a>')}''', 'practice', mode='hall')

def after(name, n, title, msg, reminder):
    ring = lamps(n, 240, lit=HALL_LAMP, fresh=n - 1, offcol='#C9CCE6', numcol='#fff')
    rem = (card(f'''<div style="display:flex;gap:12px;"><span style="color:var(--t1);">{svg(I["bell"],22)}</span><div><div class="it">Shall we remind you tomorrow at this time?</div>
<p class="sub">One gentle reminder a day, at 7:40 PM. Change or stop it in Profile.</p></div></div>
<div style="display:flex;flex-direction:column;gap:6px;margin-top:14px;"><a class="p light">Yes, remind me</a>{T_("Not now", "t", None).replace('class="t"','class="t" style="color:var(--t2);"')}</div>''', m='20px 20px 0') if reminder else '')
    acts = actions(T_("Back to Home", "t")) if reminder else actions(P_("Back to Home", cls="p light"), T_("See your Mandala", "t"))
    page(name, f'''{focus_header("none")}
<div style="display:flex;flex-direction:column;align-items:center;padding:20px 28px 0;text-align:center;">{ring}
<div class="h1" style="margin-top:18px;">{title}</div><p class="body" style="margin-top:6px;color:var(--t2);">{msg}</p></div>
{rem}{acts}''', 'practice', mode='hall')
after('F_AfterPractice', 1, 'Your first lamp is lit', 'That is today’s practice done. Come back tomorrow for the next.', True)
after('F_AfterPracticeReturning', 11, 'Lamp 11 is lit', 'That is today’s practice done. Twenty-nine to go, at your own pace.', False)

# ── Gunometer (gold) ──
page('F_GunaInvite', f'''{focus_header("close")}
<div style="padding:20px 24px 0;"><div class="dv" style="font-size:44px;">गुण</div><div class="h1" style="margin-top:10px;">Find your guna</div>
<p class="body" style="margin-top:8px;">Sattva, rajas and tamas are woven through everyone. 24 short questions show which strand leads in you.</p></div>
<div style="padding:14px 24px 0;">{rope(dict(sattva=34,rajas=34,tamas=32), 342, 64)}</div>
{rows(row("What you get","A short, plain picture of how you tend to work, rest and decide.",icon="sun",right="",first=True),
      row("Private","Only you see your result.",icon="shield",right=""),
      row("About five minutes","You can stop and come back.",icon="clock",right=""), m="14px 20px 0")}
{actions(P_("Begin"), T_("Not now, go to Home"))}''', 'wisdom')

likert = ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always']
segs = ''.join(f'<span style="flex:1;height:4px;border-radius:2px;background:{tint("wisdom") if i < 11 else "var(--hl)"};"></span>' for i in range(24))
page('F_GunaQuestion', f'''{TOP}
<div style="padding:0 16px;display:flex;align-items:center;gap:12px;">{circlebtn("back","Previous question")}<div style="flex:1;display:flex;gap:3px;">{segs}</div><span class="sub" style="font-weight:600;white-space:nowrap;">12 of 24</span><a class="t dim">Stop</a></div>
<div style="padding:40px 24px 0;"><p class="sub" style="font-size:15px;">How often is this true for you?</p><div class="h1" style="margin-top:12px;font-weight:500;">My mood rises and falls with results, feedback or recognition.</div></div>
<div role="radiogroup" style="margin-top:auto;padding:20px 20px 0;display:flex;flex-direction:column;gap:8px;">{"".join(f'<a role="radio" aria-checked="false" class="opt">{o}</a>' for o in likert)}</div>
<p class="sub" style="padding:12px 20px 34px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;">{svg(I["check"],16,sw=2.2)}Tap an answer to go on. Your progress is saved.</p>''', 'wisdom')

def guna_body(date):
    return f'''<div style="padding:16px 24px 0;"><p class="sub" style="font-weight:600;">Your Gunometer, {date}</p><p class="body" style="margin-top:6px;">The strand that leads in you</p>
<div style="display:flex;align-items:baseline;gap:12px;"><div class="h0" style="font-size:48px;line-height:1.1;color:{RAJAS};">Rajas</div><span class="dv" style="font-size:30px;color:{RAJAS};opacity:.8;">रजस्</span></div></div>
<div style="padding:12px 24px 0;">{rope(dict(sattva=22,rajas=56,tamas=22), 342, 64)}</div>
<div style="padding:8px 24px 0;">{note("shield","Private. Only you can see this.")}</div>
{card(f"""<div class="h2">What this means</div><p class="body" style="margin-top:6px;">You tend to work best through motion, challenge and visible results. Your energy runs high, and you thrive when there is something to build or win.</p>
<div class="it" style="margin-top:14px;">How it shows up</div><ul class="body" style="margin:4px 0 0;padding-left:20px;"><li>You are energised by juggling several goals</li><li>You decide fast and correct course on the move</li><li>You thrive under a challenge</li></ul>""", m="18px 20px 0")}'''

page('F_GunaResult', f'''{focus_header("none", right=circlebtn("x","Close"))}{guna_body("18 November")}
{actions(P_("Continue to Home"), '<div style="display:flex;justify-content:space-between;">' + T_("Share my guna","t","share") + T_("Take it again","t") + '</div>')}''', 'wisdom')
page('F_GunaReturning', f'''{detail_header("You")}{guna_body("12 November")}
{actions(S_("Share my guna","share"), T_("Take it again","t"))}''', 'wisdom')

from fa import share_card
page('F_GunaCard', share_card(f'''<div class="eb" style="margin-top:22px;">My guna, from the Gunometer</div>
<div style="display:flex;align-items:baseline;gap:10px;margin-top:6px;"><div class="h0" style="font-size:52px;line-height:1.05;color:{RAJAS};">Rajas</div><span class="dv" style="font-size:30px;color:{RAJAS};opacity:.8;">रजस्</span></div>
<div style="margin:14px -6px 0;">{rope(dict(sattva=22,rajas=56,tamas=22), 286, 72)}</div>
<p class="quote" style="margin-top:12px;">Motion, challenge and visible results.</p>
<p class="sub" style="margin-top:10px;">Sattva, rajas and tamas are woven through everyone. Which leads in you?</p>''').replace('232,40,40', '232,158,36'), mode='share')

# ── Wisdom (gold) ──
def search(value=None):
    t = (f'<span style="flex:1;color:var(--t1);">{value}</span><a aria-label="Clear" style="color:var(--t2);display:flex;">{svg(I["x"],18)}</a>' if value is not None
         else '<span style="flex:1;">Search teachings and stories</span>')
    return f'<div role="search" style="display:flex;align-items:center;gap:10px;height:52px;padding:0 14px;border:1.5px solid var(--optb);border-radius:12px;background:var(--opt);color:var(--t3);font-size:16px;">{svg(I["search"],20)}{t}</div>'

def series_card(dv, en, state, on=False):
    return (f'<div class="card pad"><div class="dv" style="font-size:28px;">{dv}</div><div class="it" style="margin-top:8px;">{en}</div>'
            f'<div class="sub" style="{"color:"+tint("wisdom")+";font-weight:600;" if on else ""}">{state}</div></div>')

def vrow(q, m, first=False):
    return f'<div style="padding:14px 16px;{"" if first else "border-top:1px solid var(--hl);"}"><p class="quote" style="font-size:18px;">{q}</p><p class="sub" style="margin-top:4px;">{m}</p></div>'

tiles = ''.join(f'<div class="card" style="min-width:128px;height:80px;padding:12px;display:flex;align-items:flex-end;font-size:15px;font-weight:600;">{slot(f"topic {n}")}</div>' for n in range(1, 5))
page('F_Wisdom', f'''{tab_header("Wisdom")}
<div style="padding:14px 20px 0;">{search()}</div>
{card(f"""<div class="eb">Mahamuni’s word for today</div><p class="quote" style="margin:6px 0 14px;">“Steadiness in practice gives clarity in life.”</p>
<div style="display:flex;gap:10px;align-items:center;"><a class="p" style="flex:1;min-height:44px;font-size:15px;">Practise with this</a><a class="ss">What it means</a></div>""", m="16px 20px 0")}
{rows(row("The Churning of the Ocean", f'<span style="color:{tint("wisdom")};font-weight:600;">Continue reading</span> · episode 3 of 10', mark="आदि", first=True),
      row("Saved", "4 words and episodes", icon="save"), m="12px 20px 0")}
{section("Looking for help with…")}
<div style="display:flex;gap:12px;padding:0 20px;overflow:hidden;">{tiles}</div>
{section("Mahamuni’s words", "All 96 Vākyams")}
<div class="card" style="margin:0 20px;overflow:hidden;">{vrow("“Do your work as an offering, and the work itself becomes your teacher.”","Work, yesterday",True)}{vrow("“A home is held together by patience more than by walls.”","Family, 5 November")}</div>
{section("Series", "All series")}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 20px;">{series_card("महाभारत","The Mahabharata","Reading · episode 3",True)}{series_card("रामायण","The Rāmāyaṇa","7 kāṇḍas, from January")}</div>
{rows(row("Your guna: Rajas","From the Gunometer · 12 November",mark="गुण",first=True),
      row("Saptagita","Seven verses of the Gita a day. Opens the Saptagita app.",mark="७"),
      row("Our lineage","From the founding ācārya to the Most Venerable Mahamuni",lead=avatar(34)),
      row("About Mahagathe","Who runs it, and what is free",lead=f'<span style="width:34px;display:flex;justify-content:center;">{emblem(28)}</span>'), m="28px 20px 24px")}
{tabs("Wisdom")}''', 'wisdom')

ADI = ['The Bard at Naimiṣa', 'The Serpent Sacrifice', 'The Churning of the Ocean', 'Garuḍa and the Nectar', 'The Kuru Line',
       'Śantanu and Gaṅgā', 'The Vow of Bhīṣma', 'Satyavatī', 'The Birth of the Princes', 'The House of Lac']
eps = [row(t, '', lead=numdot(i + 1, 'wisdom', on=(i == 0)),
           right=(f'<span style="font-size:13px;font-weight:600;color:{tint("wisdom")};">Start here</span>' if i == 0 else '<span class="sub">8 min</span>'), first=(i == 0)) for i, t in enumerate(ADI)]
page('F_Mahabharata', f'''{detail_header("Wisdom")}
<div style="padding:16px 24px 0;"><div class="dv" style="font-size:44px;">महाभारत</div><div class="h1" style="margin-top:8px;">The Mahabharata</div>
<p class="body" style="margin-top:6px;color:var(--t2);">The great story, retold from the BORI critical edition in eighteen parvas. Each episode takes about eight minutes.</p>
<a class="p" style="margin-top:16px;">Start episode 1</a></div>
{section("I. Ādi Parva")}<p class="sub" style="margin:-4px 20px 10px;">The beginning: the bard at Naimiṣa, the serpent sacrifice and the Kuru line.</p>
{rows(*eps)}
{section("Still to come")}<p class="sub" style="margin:0 20px 34px;font-size:15px;">II Sabhā Parva, December · III Āraṇyaka Parva, 2027 · and fifteen more parvas, released in order.</p>''', 'wisdom')

TOOLS = f'<div style="display:flex;gap:4px;">{circlebtn("save","Save")}<a aria-label="Text size" style="width:44px;height:44px;border-radius:22px;background:var(--fill);display:flex;align-items:center;justify-content:center;font-family:Eczar;font-size:18px;">Aa</a></div>'
def episode(name, n, title, paras, src, reflect, nxt, mode=None):
    page(name, f'''{detail_header("Ādi Parva", TOOLS)}
<div style="padding:18px 24px 0;"><p class="sub">Episode {n} of 10, about 8 minutes</p><div class="h1" style="margin-top:4px;">{title}</div>
<div class="read" style="margin-top:16px;display:flex;flex-direction:column;gap:16px;">{"".join(f"<p>{p}</p>" for p in paras)}</div>
<p class="cap" style="margin-top:16px;">{src}</p></div>
{card(f'<div class="eb">To reflect on</div><p class="quote" style="margin-top:6px;font-size:18px;">{reflect}</p>', m="20px 20px 0")}
{actions(P_(f"Next: {nxt}"))}''', 'wisdom', mode=mode)
episode('F_Episode1', 1, 'The Bard at Naimiṣa', [
    'In the forest of Naimiṣa, the sage Śaunaka and his companions had gathered for a sacrifice that would last twelve years. One morning a traveller walked into their clearing: Ugraśravas, a bard who had learned the old stories by heart.',
    'The sages welcomed him and gave him a seat. When he had rested, they asked where he had come from. He told them he had just heard a great telling: the story of the Bhāratas, first sung by Vyāsa.',
    '“Tell it to us,” they said, “just as you heard it.” And so the story begins with a listener asking, and a teller willing to give.'],
    'From the BORI critical edition, Ādi 1.1–15', 'The sages listen before they speak. When did you last listen to someone fully?', 'The Serpent Sacrifice')
episode('F_EpisodeNight', 3, 'The Churning of the Ocean', [
    'The gods were weary, and the demons were strong. So Viṣṇu gave them a counsel that neither side expected: work together, and churn the ocean of milk for the nectar of immortality.',
    'They took Mount Mandara for a churning rod and the serpent Vāsuki for a rope. The demons seized the head, the gods the tail, and the great ocean began to turn.'],
    'From the BORI critical edition, Ādi Parva 1.15–17', 'Both sides had to churn. Where in your life does it take working with someone you disagree with?', 'Garuḍa and the Nectar', mode='night')

page('F_Vakyam', f'''{detail_header("Wisdom", circlebtn("save","Save"))}
<div style="padding:20px 24px 0;"><p class="sub" style="font-weight:600;">Mahamuni’s word for today · Inner life</p>
<p class="h0" style="margin-top:8px;font-weight:500;">“Steadiness in practice gives clarity in life.”</p>
<div style="display:flex;align-items:center;gap:10px;margin-top:14px;">{avatar(34)}<span class="sub" style="font-size:15px;">Mahamuni’s own words</span></div></div>
{card(f"""<div class="h2">In simple words</div><p class="body" style="margin-top:6px;">When you sit a little every day, the mind settles. A settled mind sees the day as it is, and choices become easier.</p>
<div style="display:flex;gap:16px;margin-top:6px;">{T_("Share","t","share")}{T_("Source and report")}</div>""", m="20px 20px 0")}
{section("More from Mahamuni")}<div class="card" style="margin:0 20px;overflow:hidden;">{vrow("“Do your work as an offering, and the work itself becomes your teacher.”","Work, 6 November",True)}</div>
{actions(P_(f"Practise with this · about {slot('N')} min","play"), note=f'<span style="display:inline-flex;gap:6px;align-items:center;">{svg(I["lampi"],18)}Counts as today’s practice and lights your lamp</span>')}''', 'wisdom')

TOPICS = ['Exams', 'Anger', 'Focus', 'Family', 'Sleep', 'Work', 'Fear', 'Friendship']
def chip(t, on=False): return f'<a class="chip{" on" if on else ""}">{svg(I["check"],15,sw=2.6) if on else ""}{t}</a>'
def result(q, meta, meaning, first=False):
    return f'<div style="padding:14px 16px;{"" if first else "border-top:1px solid var(--hl);"}"><p class="quote" style="font-size:18px;">{q}</p><p class="body" style="margin-top:4px;font-size:15px;">{meaning}</p><p class="cap" style="margin-top:4px;">{meta}</p></div>'
SH = lambda v=None: f'{detail_header("Wisdom")}<div style="padding:14px 20px 0;">{search(v)}</div>'

page('F_SearchStart', f'''{SH()}
{section("Try a topic", top=24)}<div style="display:flex;flex-wrap:wrap;gap:8px;padding:0 20px;">{"".join(chip(t) for t in TOPICS)}</div>
{section("Or ask in your own words")}
{rows(*[row(q, '', icon="search", right='', first=(i == 0)) for i, q in enumerate(["How do I stay calm before an exam?", "What does Mahamuni say about anger?", "I can’t sleep. What helps?"])])}
<p class="sub" style="margin-top:auto;padding:24px 24px 34px;">Search looks for meaning across Mahamuni’s approved Vākyams and the published series. Nothing is written by AI.</p>''', 'wisdom')

page('F_SearchResults', f'''{SH("Exams")}
<div style="display:flex;flex-wrap:wrap;gap:8px;padding:14px 20px 0;">{chip("Exams",True)}{chip("Focus")}{chip("Fear")}</div>
<p class="sub" style="margin:16px 20px 8px;font-weight:600;">Closest in meaning</p>
<div class="card" style="margin:0 20px 34px;overflow:hidden;">
{result("“Steadiness in practice gives clarity in life.”","Vākyam · Inner life","A little practice each day settles the mind, and a settled mind thinks clearly under pressure.",True)}
{result("“Do your work as an offering, and the work itself becomes your teacher.”","Vākyam · Work","Put your effort in fully and let go of worrying about the result.")}
<div style="padding:14px 16px;border-top:1px solid var(--hl);display:flex;gap:12px;"><span class="dv" style="font-size:20px;">आदि</span><div><div class="it">The Birth of the Princes</div><p class="body" style="font-size:15px;margin-top:2px;">The princes train under Droṇa, and Arjuna sees only the bird’s eye. A story about undivided focus.</p><p class="cap" style="margin-top:4px;">The Mahabharata, Ādi Parva, episode 9</p></div></div></div>''', 'wisdom')

page('F_SearchNone', f'''{SH("moving abroad for a job")}
<div style="padding:32px 24px 0;text-align:center;"><div class="h2">No close match yet</div><p class="body" style="margin-top:6px;color:var(--t2);">Mahamuni hasn’t spoken on this in the app yet. Try other words, or one of these topics.</p></div>
<div style="display:flex;flex-wrap:wrap;gap:8px;padding:18px 20px 0;justify-content:center;">{"".join(chip(t) for t in TOPICS[:5])}</div>
<p class="sub" style="margin:24px 20px 8px;font-weight:600;">The nearest we have</p>
<div class="card" style="margin:0 20px 34px;overflow:hidden;">{result("“A home is held together by patience more than by walls.”","Vākyam · Family","Patience with each other keeps a family together through hard days.",True)}</div>''', 'wisdom')

SAVED = [('“Steadiness in practice gives clarity in life.”', 'Vākyam · Inner life · saved today'),
         ('The Churning of the Ocean', 'The Mahabharata, episode 3 · saved 16 November'),
         ('“Do your work as an offering, and the work itself becomes your teacher.”', 'Vākyam · Work · saved 12 November'),
         ('The Vow of Bhīṣma', 'The Mahabharata, episode 7 · saved 9 November')]
srows = ''.join(f'<div style="display:flex;gap:12px;align-items:flex-start;padding:14px 16px;{"" if i == 0 else "border-top:1px solid var(--hl);"}"><div style="flex:1;"><p class="{"quote" if q.startswith("“") else "it"}" style="{"font-size:18px;" if q.startswith("“") else ""}">{q}</p><p class="sub" style="margin-top:4px;">{m}</p></div><span aria-label="Remove from saved" style="color:{tint("wisdom")};">{svg(I["savef"],20)}</span></div>' for i, (q, m) in enumerate(SAVED))
page('F_Saved', f'''{detail_header("Wisdom")}{title_block("Saved", "Words and episodes you bookmarked.", pad="16px 24px 0")}
<div style="display:flex;gap:8px;padding:16px 20px 0;">{chip("All 4",True)}{chip("Vākyams")}{chip("Episodes")}</div>
<div class="card" style="margin:16px 20px 34px;overflow:hidden;">{srows}</div>''', 'wisdom')
print('fp ok')
