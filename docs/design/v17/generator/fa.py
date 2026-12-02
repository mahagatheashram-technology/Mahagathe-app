"""First time, sign-in, Home, sharing."""
from fb import *

Q = 'What is swifter than the wind?'
OPTS = ['Time', 'The mind', 'A rumour', 'An arrow']

def choices(picked=None, reveal=False, grid=True):
    out = ''
    for o in OPTS:
        cls, mark, st = 'opt', '', ''
        if reveal and o == 'The mind':
            cls = 'opt on'; mark = svg(I['check'], 18, sw=2.6)
        elif reveal and o == picked:
            st = 'border-color:var(--red);color:var(--red);'; mark = svg(I['x'], 18, sw=2.6)
        elif reveal:
            st = 'opacity:.5;'
        out += f'<a role="radio" aria-checked="{"true" if o == picked else "false"}" class="{cls}" style="{st}">{o}{mark}</a>'
    lay = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;' if grid else 'display:flex;flex-direction:column;gap:8px;'
    return f'<div role="radiogroup" aria-label="Your answer" style="{lay}">{out}</div>'

def verdict(right):
    if right:
        return f'<div style="display:flex;align-items:center;gap:10px;margin-top:16px;">{tick("home",28).replace(tint("home"), "var(--t1)")}<span class="it">You got it.</span></div>'
    return (f'<div style="display:flex;align-items:center;gap:10px;margin-top:16px;"><span style="width:28px;height:28px;border-radius:50%;background:{ACT};color:#fff;display:flex;align-items:center;justify-content:center;">{svg(I["x"],15,sw=2.6)}</span>'
            f'<span class="it" style="color:var(--red);">Not quite. Yudhiṣṭhira said:</span></div>')

def answer(size='h0'):
    return (f'<div class="{size}" style="margin-top:8px;color:{LAT};">The mind.</div>'
            f'<p class="cap" style="margin-top:4px;">Yudhiṣṭhira’s answer · Mahabharata, Āraṇyaka Parva 3.297</p>'
            f'<p class="quote" style="margin-top:12px;font-size:18px;">Nothing outruns a thought. Today, notice where yours runs before you follow it.</p>')

RIDDLE_EB = '<div class="eb">Today’s riddle from the Mahabharata</div>'

def riddle_card(state='ask', picked=None):
    if state == 'ask':
        inner = (f'{RIDDLE_EB}<p class="h2" style="margin:6px 0 14px;">{Q}</p>{choices()}'
                 f'<div style="display:flex;justify-content:space-between;margin-top:6px;">{T_("Just show me")}{T_("Challenge a friend", "t", "share")}</div>')
    else:
        inner = (f'{RIDDLE_EB}<p class="it" style="margin-top:6px;color:var(--t2);">{Q}</p>'
                 + (f'<div style="margin-top:12px;">{choices(picked, True)}</div>' if state == 'wrong' else '')
                 + verdict(state == 'right') + answer('h1')
                 + f'<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;"><a class="ss">{svg(I["share"],16)}Share the answer</a><span class="cap" style="text-align:right;">New riddle<br>tomorrow</span></div>')
    return card(inner, m='12px 20px 0', extra='padding-bottom:10px;')

def practice_block(state='todo'):
    if state == 'todo':
        top = (f'<div style="position:relative;">{lamps(10, 84, lit="#fff", offcol="#fff", numcol="#fff", sub="")}</div>'
               f'<div><div class="h2" style="color:#fff;">Light lamp 11</div><div style="font-size:14px;opacity:.88;">Samatha meditation · about {slot("N")} min</div></div>')
        btn = f'<a class="p light" style="margin-top:16px;">{svg(I["play"],16)}Begin today’s practice</a>'
    else:
        top = (f'<div style="position:relative;">{lamps(11, 84, lit="#fff", offcol="#fff", numcol="#fff", sub="")}</div>'
               f'<div><div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600;">{svg(I["check"],16,sw=2.6)}Today’s practice done</div>'
               f'<div class="h2" style="color:#fff;">11 of 40 lamps lit</div><div style="font-size:14px;opacity:.88;">Practise again if you like. Lamp 12 lights tomorrow.</div></div>')
        btn = f'<a class="more" style="color:#fff;margin-top:4px;">See your Mandala</a>'
    return f'<div style="margin:16px 20px 0;border-radius:20px;background:{FEAT};color:#fff;padding:20px;"><div style="display:flex;gap:16px;align-items:center;">{top}</div>{btn}</div>'

def word(m='28px 24px 0', link=True):
    l = '<a class="more">What it means</a>' if link else ''
    return (f'<div style="margin:{m};"><div class="eb">Mahamuni’s word for today</div>'
            f'<p class="quote" style="margin-top:6px;">“Steadiness in practice gives clarity in life.”</p>{l}</div>')

def continue_row(m='12px 20px 24px'):
    return rows(row('The Churning of the Ocean', 'Continue reading · episode 3 of 10', mark='आदि', first=True), m=m)

def home(name='F_Home', state='todo', riddle='ask', picked=None, mode=None):
    body = f'''{tab_header("Good evening, Arjun", "Wednesday, 18 November")}
{practice_block(state)}{word()}{riddle_card(riddle, picked)}{continue_row()}{tabs("Home", night=mode=="night")}'''
    page(name, body, 'home', mode=mode)

home()
home('F_HomeWrong', riddle='wrong', picked='Time')
home('F_HomeDone', state='done', riddle='right')
home('F_HomeNight', mode='night')

sk = lambda w, h, m='': f'<div class="sk" style="width:{w};height:{h}px;{m}"></div>'
page('F_HomeLoading', f'''{tab_header("Good evening, Arjun", "Wednesday, 18 November")}
<div style="margin:16px 20px 0;border-radius:20px;background:{FEAT};opacity:.5;height:180px;"></div>
<div style="margin:28px 24px 0;">{sk("40%",12)}{sk("92%",22,"margin-top:12px;")}{sk("70%",22,"margin-top:8px;")}</div>
{card(f'{sk("55%",12)}{sk("80%",24,"margin-top:12px;")}<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px;">{sk("100%",52)*4}</div>', m="24px 20px 0")}
{tabs("Home")}''', 'home')

# ── First day Home ──
page('F_HomeFirstDay', f'''{tab_header("Welcome, Sneha", "Start wherever you like. Nothing here is required.", initial="S")}
<div style="margin:16px 20px 0;border-radius:20px;background:{FEAT};color:#fff;padding:20px;">
  <div style="font-size:14px;opacity:.88;">Your first practice</div>
  <div class="h2" style="color:#fff;">Samatha meditation</div>
  <p style="font-size:14px;opacity:.88;margin-top:2px;">A calm, guided meditation with the breath. About {slot("N")} min.</p>
  <a class="p light" style="margin-top:16px;">{svg(I["play"],16)}Begin your first practice</a>
</div>
{rows(row("Start episode 1", "The Mahabharata, a short episode a day", mark="आदि", first=True),
      row("Meet the Mahamuni", "The teacher of Mahagathe Ashram. The words in this app are his.", lead=avatar(40)), m="12px 20px 0")}
<p class="sub" style="margin:16px 24px 0;display:flex;gap:8px;align-items:center;">{svg(I["check"],18,sw=2.4)}You answered today’s riddle. A new one comes tomorrow.</p>
{word("20px 24px 24px")}
{tabs("Home")}''', 'home')

# ── Welcome ──
page('F_Welcome', f'''{TOP}
<div style="display:flex;justify-content:flex-end;padding:0 16px;"><a class="t dim">{svg(I["globe"],18)}English{svg(I["down"],16)}</a></div>
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center;">
  <div style="position:relative;width:260px;height:260px;display:flex;align-items:center;justify-content:center;">
    <div style="position:absolute;inset:0;">{lamps(0, 260, place="home", num=False)}</div>{emblem(150)}</div>
  <img src="{WM}" alt="Mahagathe" style="height:34px;margin-top:22px;">
  <p class="lead" style="margin-top:14px;max-width:310px;">Daily practice, the great stories and a word from a living teacher. Free.</p>
  <a class="more" style="color:var(--t2);">Who runs Mahagathe?</a>
</div>
{actions(P_("Start"), T_("I have an account"))}''', 'home')

# ── First riddle ──
FR_HEAD = f'''{focus_header("none", right='<a class="t dim">Skip</a>')}'''
page('F_FirstRiddle', f'''{FR_HEAD}
<div style="padding:22px 24px 0;">{RIDDLE_EB}
  <p class="quote" style="margin-top:10px;">Before you go further, can you answer this?</p>
  <p class="sub" style="margin-top:4px;font-size:15px;">A Yakṣa tested Prince Yudhiṣṭhira with riddles. Here is one.</p>
  <div class="h0" style="margin-top:14px;">{Q}</div></div>
<div style="margin-top:auto;padding:20px 20px 34px;">{choices(grid=False)}<div style="display:flex;justify-content:center;margin-top:6px;">{T_("Just show me")}</div></div>''', 'home')

page('F_FirstRiddleAnswer', f'''{FR_HEAD}
<div style="padding:22px 24px 0;">{RIDDLE_EB}<p class="it" style="margin-top:8px;color:var(--t2);">{Q}</p>{verdict(True)}{answer()}
<p class="body" style="margin-top:16px;color:var(--t2);">A new riddle comes each day, with the story it is from.</p></div>
{actions(P_("Continue"), S_("Ask a friend", "share"))}''', 'home')

page('F_FirstRiddleWrong', f'''{FR_HEAD}
<div style="padding:22px 24px 0;">{RIDDLE_EB}<p class="it" style="margin-top:8px;color:var(--t2);">{Q}</p>
<div style="margin-top:12px;">{choices("Time", True)}</div>{verdict(False)}{answer()}</div>
{actions(P_("Continue"), S_("Challenge a friend", "share"))}''', 'home')

# ── A friend opens the challenge link (new) ──
page('F_FriendLanding', f'''{focus_header("none")}
<div style="padding:22px 24px 0;">
  <div class="sub" style="font-weight:600;">Arjun challenged you</div>
  {RIDDLE_EB.replace('<div class="eb"', '<div class="eb" style="margin-top:14px;"')}
  <p class="sub" style="margin-top:4px;font-size:15px;">A Yakṣa tested Prince Yudhiṣṭhira with riddles. Here is one.</p>
  <div class="h0" style="margin-top:12px;">{Q}</div></div>
<div style="margin-top:auto;padding:20px 20px 0;">{choices(grid=False)}</div>
<div style="padding:12px 20px 34px;"><p class="sub" style="text-align:center;">Answer to see if you match Arjun. Then a new riddle comes each day in Mahagathe, free.</p></div>''', 'home')

# ── Name, age, consent ──
page('F_Name', f'''{focus_header("back", right='<a class="t dim">Skip</a>')}
{title_block("What should we call you?", "Only for greeting you in the app.", pad="28px 24px 0")}
<div style="padding:24px 24px 0;"><label class="lbl">Your name</label><div class="in focus">Sneha<span style="width:2px;height:22px;background:var(--t1);margin-left:2px;"></span></div>
<div style="margin-top:18px;">{note("info", "No account needed to look around or to practise. We ask you to sign in only when it is needed, like registering for an event.")}</div></div>
{actions(P_("Continue"))}''')

BANDS = ['Under 13', '13–17', '18–24', '25–39', '40–59', '60 or over']
page('F_Age', f'''{focus_header("back")}
{title_block("How old are you?", "So we can show the right programmes, and ask a parent’s OK if you are under 18.", pad="28px 24px 0")}
<div role="radiogroup" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:24px 24px 0;">
{''.join(f'<a role="radio" aria-checked="{"true" if b=="18–24" else "false"}" class="opt{" on" if b=="18–24" else ""}" style="justify-content:center;">{svg(I["check"],16,sw=2.6) if b=="18–24" else ""}{b}</a>' for b in BANDS)}</div>
<div style="padding:18px 24px 0;">{note("shield", "Only an age band, never your birthday. You can change it in Profile.")}</div>
{actions(P_("Continue"))}''')

page('F_Consent', f'''{focus_header("back")}
{title_block("Ask a parent or guardian", pad="28px 24px 0")}
<div style="padding:10px 24px 0;"><p class="body">You can practise, read the stories and play the riddle now.</p>
<p class="body" style="margin-top:8px;color:var(--t2);">A parent or guardian needs to say OK before you take the Gunometer, register for an event or join a programme.</p>
<div style="margin-top:22px;"><label class="lbl">Their mobile number</label><div class="in" style="gap:10px;color:var(--t2);"><span>+91</span><span>Parent or guardian’s number</span></div></div>
<div style="margin-top:14px;">{note("info", "They get one SMS with a link to approve. We contact them only about this.")}</div></div>
{actions(P_("Send the request"), T_("Do this later"))}''')

# ── Sign in, OTP, wrong code, merge ──
NUM2 = NUM
def otp_boxes(ds, cur=None, err=False):
    out = ''
    for i, d in enumerate(ds):
        b = '2px solid var(--red)' if err else ('2px solid var(--t1)' if i == cur else '1.5px solid var(--optb)')
        out += f'<span style="flex:1;height:56px;border-radius:12px;border:{b};background:var(--opt);display:flex;align-items:center;justify-content:center;font-family:Eczar;font-size:24px;font-weight:600;">{d}</span>'
    return f'<div style="display:flex;gap:8px;margin-top:22px;">{out}</div>'

page('F_Otp', f'''{focus_header("back")}
{title_block("Enter the code", f"We sent a 6-digit code to {NUM2}.", pad="28px 24px 0")}
<div style="padding:0 24px;"><a class="more">Change number</a>{otp_boxes(["4","8","1","9","",""], cur=4)}
<p class="sub" style="margin-top:14px;font-size:15px;">Didn’t get it? You can resend in 0:24.</p></div>
<p class="sub" style="margin-top:auto;padding:20px 24px 34px;text-align:center;">The code fills in by itself on most phones. You go on as soon as it is right.</p>''')

page('F_OtpWrong', f'''{focus_header("back")}
{title_block("Enter the code", f"We sent a 6-digit code to {NUM2}.", pad="28px 24px 0")}
<div style="padding:0 24px;"><a class="more">Change number</a>{otp_boxes(list("481962"), err=True)}
<p role="alert" style="margin-top:14px;display:flex;gap:8px;align-items:center;color:var(--red);font-size:15px;font-weight:600;">{svg(I["alert"],18)}That code isn’t right. Check the SMS and try again.</p>
<div style="margin-top:16px;"><a class="ss">Send a new code</a></div></div>''')

def radio_card(t, s, on):
    mk = tick('none', 26) if on else '<span style="width:26px;height:26px;border-radius:50%;border:1.5px solid var(--t3);flex-shrink:0;"></span>'
    return (f'<div class="card pad" role="radio" aria-checked="{"true" if on else "false"}" style="display:flex;gap:14px;align-items:center;{"border:2px solid var(--t1);" if on else ""}">'
            f'<div style="flex:1;"><div class="it">{t}</div><div class="sub">{s}</div></div>{mk}</div>')
page('F_Merge', f'''{focus_header("none")}
{title_block("Welcome back, Arjun", "This number already has lamps. Which Mandala should we keep?", pad="28px 24px 0")}
<div style="display:flex;flex-direction:column;gap:12px;padding:22px 20px 0;">{radio_card("Your account · 10 lamps","Last practised 17 November",True)}{radio_card("This phone · 3 lamps","Practised as a guest",False)}</div>
<p class="sub" style="padding:14px 24px 0;">Your guna and saved words from this phone are added either way.</p>
{actions(P_("Keep 10 lamps"))}''')

# ── About, lineage ──
page('F_About', f'''{detail_header("Back")}
<div style="padding:20px 24px 0;display:flex;align-items:center;gap:14px;">{emblem(64)}<div class="h1">About Mahagathe</div></div>
<p class="lead" style="padding:14px 24px 0;">Mahagathe is made by the Mahagathe Foundation and the sangha of Mahagathe Ashram, under the guidance of the Most Venerable Mahamuni.</p>
{rows(fact("users","Who runs it",f"The Mahagathe Foundation, a charitable trust {slot('registration')}. The teachings come from the Mahamuni and the teachers of the ashram.", first=True),
      fact("pin","Where the ashram is",f"Mahagathe Ashram, {slot('city, state')}. Visitors are welcome at gatherings."),
      fact("gift","What is free","Everything in the app: daily practice, the stories, Mahamuni’s words, the riddle and the Gunometer. Giving is welcome and never required."),
      fact("check","Nothing is required","No fee, no membership and no daily target. Come when you can."), m="20px 20px 0")}
<p class="sub" style="padding:16px 24px 34px;font-size:15px;">Questions? Write to <b style="color:var(--t1);">contact@mahagathe.org</b></p>''')

page('F_Lineage', f'''<div style="position:relative;height:340px;background:url(&#39;{PORTRAIT}&#39;) -26px -60px/442px auto no-repeat;">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(25,15,8,.78));"></div>
  <div style="position:absolute;top:54px;left:16px;right:16px;display:flex;justify-content:space-between;">{backpill("Back", onphoto=True)}<span style="width:44px;height:44px;border-radius:22px;background:rgba(255,253,246,.94);display:flex;align-items:center;justify-content:center;">{emblem(30)}</span></div>
  <div style="position:absolute;left:24px;right:24px;bottom:18px;color:#fff;"><p style="font-size:14px;opacity:.9;">Seventieth Mahādhibhū of the Rudra Sampradāya</p>
  <div style="font-family:Eczar;font-size:28px;font-weight:600;line-height:1.2;">Most Venerable Mahamuni</div></div></div>
<div style="padding:20px 24px 0;"><p class="body">{slot("a short introduction to Mahamuni, as approved")}</p>
<p class="body" style="margin-top:10px;">Every teaching in this app comes from this lineage, handed from teacher to student for seventy generations.</p></div>
{section("The Paramparā", "All seventy")}
{rows(*[row(a, b, mark=str(n), right='', first=(i == 0)) for i, (n, a, b) in enumerate([(70,"Mahamuni","The present Mahādhibhū"),(69,slot("name"),slot("years")),(68,slot("name"),slot("years")),(1,slot("the founding ācārya"),slot("years"))])], m="0 20px 34px")}''', 'wisdom')

# ── Share cards ──
def share_card(inner):
    return (f'<div style="flex:1;display:flex;align-items:center;justify-content:center;padding:24px 0;">'
            f'<div style="width:330px;height:587px;border-radius:22px;background:{G};padding:28px 26px 22px;display:flex;flex-direction:column;position:relative;overflow:hidden;">'
            f'<div style="position:absolute;inset:0;background:radial-gradient(ellipse 420px 300px at 50% -60px, rgba(232,40,40,.14), rgba(232,40,40,0) 70%);"></div>'
            f'<div style="position:relative;display:flex;flex-direction:column;flex:1;">{brandbar().replace(WM, WM_LIGHT)}{inner}'
            f'<div style="margin-top:auto;display:flex;align-items:center;gap:14px;padding-top:14px;border-top:1px solid {HL};">{qr(56)}'
            f'<span style="flex:1;"><span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:14px;color:{ACT};">{svg(I["link"],16,sw=2.2)}{slot("share link")}</span>'
            f'<span class="cap" style="display:block;">Free in the Mahagathe app</span></span></div></div></div></div>')

page('F_ShareQuestion', share_card(f'''<div class="eb" style="margin-top:22px;">A riddle from the Mahabharata</div>
<p class="sub" style="margin-top:6px;">A Yakṣa asked Prince Yudhiṣṭhira:</p><div class="h0" style="margin-top:6px;">{Q}</div>
<div style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">{"".join(f'<span class="opt" style="min-height:44px;">{o}</span>' for o in OPTS)}</div>
<p class="h2" style="margin-top:14px;font-size:18px;">Can you answer this?</p>'''), mode='share')

page('F_ShareAnswer', share_card(f'''<div class="eb" style="margin-top:22px;">The Yakṣa asked</div><div class="h0" style="margin-top:6px;">{Q}</div>
<div class="eb" style="margin-top:22px;">Yudhiṣṭhira answered</div><div class="h0" style="margin-top:4px;color:{LAT};font-size:48px;line-height:1;">The mind.</div>
<p class="cap" style="margin-top:10px;">Mahabharata, Āraṇyaka Parva 3.297</p>'''), mode='share')
print('fa ok')
