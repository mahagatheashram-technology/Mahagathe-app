"""Sangha (green), events, programmes, Give, Profile, sheets."""
from fb import *

S = 'sangha'
def coming(): return '<a class="ss">I’m coming</a>'

def cal(m, d, w, title, sub, right, first=False):
    return (f'<div style="display:flex;gap:14px;align-items:center;padding:14px 16px;{"" if first else "border-top:1px solid var(--hl);"}">{datetile(m,d,w,S)}'
            f'<div style="flex:1;min-width:0;"><div class="it">{title}</div><div class="sub">{sub}</div>{right if "going" in right.lower() else ""}</div>{"" if "going" in right.lower() else right}</div>')

def seva(img, name, what, pos='center'):
    return (f'<div class="card" style="overflow:hidden;">{photo(PH[img], 104, pos)}'
            f'<div style="padding:12px;"><div class="it">{name}</div><div class="sub">{what}</div>'
            f'<div class="cap" style="margin-top:2px;">Vibhāga: {slot("vibhāga")}</div>'
            f'<div style="font-size:13px;font-weight:600;margin-top:6px;display:flex;align-items:center;gap:2px;">How to help{svg(I["chev"],14,sw=2.4)}</div></div></div>')

def sangha_body():
    return f'''{tab_header("Sangha")}
{card(f"""<div style="display:flex;gap:14px;align-items:flex-start;">{datetile("Dec","20","Sun",S)}
<div style="flex:1;"><div class="sub" style="font-weight:600;color:{tint(S)};">The next gathering</div><div class="h2">Abhyudaya 2026</div><div class="sub">All day at Mahagathe Ashram. Open to everyone.</div></div></div>
<a class="p" style="margin-top:14px;">See details and register</a>""", m="16px 20px 0")}
{section("Coming up", "Full calendar")}
<div class="card" style="margin:0 20px;overflow:hidden;">{cal("Nov","21","Sat","Yuva Chetana class","4 PM at the ashram, ages 13–24",going(),True)}{cal("Nov","22","Sun","Sunday group meditation","6:30 AM, online, for enrolled sādhakas",coming())}</div>
{section("Programmes")}
{rows(row("Yuva Chetana","For ages 13–24. Saturdays at the ashram.",mark="युवा",first=True), row("Bala Chetana","For children. Parents enrol here.",mark="बाल"), row("Dhyanodaya","Meditation classes",mark="ध्यान"))}
{section("Our seva")}<p class="sub" style="margin:-4px 20px 12px;">Four kinds of service the sangha does each week.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 20px;">{seva("adhyaya","Adhyaya","Learning for children")}{seva("ayuri","Āyuri","Care for elders")}{seva("bhandara","Bhaṇḍāra","Food for all","center 40%")}{seva("samriddhi","Samṛddhi","Skills and livelihood")}</div>
{rows(row("Give dāna","Support the seva by UPI, once or every month.",icon="gift",first=True), m="12px 20px 24px")}
{tabs("Sangha")}'''
page('F_Sangha', sangha_body(), S)

# ── Event ──
def map_tile():
    return (f'<div class="card" role="img" aria-label="Map of the ashram" style="margin:12px 20px 0;height:120px;background:var(--fill);background-image:repeating-linear-gradient(0deg, rgba(0,0,0,.05) 0 1px, transparent 1px 22px), repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 1px, transparent 1px 22px);'
            f'display:flex;align-items:center;justify-content:center;color:{tint(S)};">{svg(I["pin"],34,sw=2)}</div>')
def event_body():
    return f'''{hero(PH["abhyudaya"], "Sangha", "center 35%")}
{title_block("Abhyudaya 2026", slot("one or two lines on what Abhyudaya is, from the team"), eyebrow="Sunday 20 December 2026")}
{rows(fact("clock","When",f"Sun 20 Dec, {slot('start')} to {slot('end')}",first=True), fact("pin","Where",f"Mahagathe Ashram, {slot('city')}"),
      fact("rupee","Cost",f"{slot('free or fee')} · {slot('places left')}"), fact("child","Children",slot("children welcome? ages")), fact("info","What to expect",slot("programme for the day, from the team")), m="18px 20px 0")}
{map_tile()}
{actions(P_("Register for Abhyudaya"), note="Takes about a minute.")}'''
page('F_Event', event_body(), S)

page('F_SignIn', sheet(f'''<div class="h2">Sign in to register</div>
<p class="body" style="margin-top:6px;color:var(--t2);">So the ashram can hold your place and message you if plans change. Your lamps and saved words come with you.</p>
<div style="margin-top:16px;"><label class="lbl">Mobile number</label><div class="in focus" style="gap:10px;"><span style="color:var(--t2);">+91</span>98860 44120</div></div>
<a class="p" style="margin-top:16px;">Send code by SMS</a><p class="sub" style="margin-top:10px;text-align:center;">We never share your number.</p>''', event_body()), S, h=844)

def stepper(n):
    b = lambda s, l: f'<a aria-label="{l}" style="width:52px;height:52px;border-radius:12px;border:1.5px solid var(--optb);background:var(--opt);display:flex;align-items:center;justify-content:center;font-size:24px;">{s}</a>'
    return f'<div style="display:flex;align-items:center;gap:16px;">{b("−","Fewer")}<span style="font-family:Eczar;font-size:24px;font-weight:600;min-width:24px;text-align:center;">{n}</span>{b("+","More")}</div>'
def yesno(yes):
    o = lambda t, on: f'<a role="radio" aria-checked="{"true" if on else "false"}" class="opt{" on" if on else ""}" style="flex:1;justify-content:center;">{svg(I["check"],16,sw=2.6) if on else ""}{t}</a>'
    return f'<div role="radiogroup" style="display:flex;gap:8px;">{o("No", not yes)}{o("Yes", yes)}</div>'
def field(label, inner, opt=''):
    o = f' <span style="font-weight:400;color:var(--t2);">{opt}</span>' if opt else ''
    return f'<div><label class="lbl">{label}{o}</label>{inner}</div>'
VER = f'<span style="display:flex;align-items:center;gap:4px;font-size:14px;font-weight:600;color:{tint(S)};">{svg(I["check"],16,sw=2.6)}Verified</span>'
REG_HEAD = f'{detail_header("Abhyudaya")}{title_block("Register for Abhyudaya", eyebrow="Sun 20 December · Mahagathe Ashram", pad="16px 24px 0")}'

page('F_Register', f'''{REG_HEAD}
<div style="padding:20px 24px 0;display:flex;flex-direction:column;gap:18px;">
{field("Your name", '<div class="in">Sneha Kulkarni</div>')}
{field("Mobile", f'<div class="in lock">+91 98860 44120{VER}</div>')}
{field("How many people, including you and any children?", stepper(2))}
{field("Any children under 12 coming?", yesno(False))}
{field("Anything we should know?", '<div class="in" style="min-height:80px;align-items:flex-start;padding-top:14px;color:var(--t3);">Food needs, access, a question</div>', "Optional")}</div>
{actions(P_("Confirm registration"))}''', S)

page('F_RegisterChildren', f'''{REG_HEAD}
<div style="padding:20px 24px 0;display:flex;flex-direction:column;gap:18px;">
{field("How many people, including you and any children?", stepper(4))}
{field("Any children under 12 coming?", yesno(True))}
{card(f"""<div class="it">Their ages</div>{"".join(f'<div style="display:flex;align-items:center;gap:12px;margin-top:10px;"><span style="flex:1;">Child {n}</span><span class="in" style="width:120px;justify-content:space-between;">{a}<span style="color:var(--t2);">{svg(I["down"],18)}</span></span></div>' for n, a in [(1,"7"),(2,"10")])}
<a class="t" style="justify-content:flex-start;">+ Add another child</a><p class="sub">So the ashram can plan {slot("what is arranged for children")}.</p>""", m="0")}</div>
{actions(P_("Confirm registration"))}''', S)

def done_head(title, sub):
    return f'''{focus_header("none", right=circlebtn("x","Close"))}
<div style="padding:12px 24px 0;text-align:center;display:flex;flex-direction:column;align-items:center;">{badge(S)}<div class="h1" style="margin-top:14px;">{title}</div><p class="body" style="margin-top:4px;color:var(--t2);">{sub}</p></div>'''

reg_body = f'''{done_head("You’re going", "Abhyudaya 2026, for 2 people")}
{rows(fact("cal","Sunday 20 December 2026",f"{slot('start')} to {slot('end')}",first=True), fact("pin","Mahagathe Ashram",f"{slot('city')} · Get directions"), fact("bell","We’ll remind you the day before","Change this in Profile."), m="22px 20px 0")}
{actions(P_("Add to calendar","cal"), S_("Invite a friend","share"), T_("Can’t make it? Cancel my place"))}'''
page('F_Registered', reg_body, S)

page('F_CancelPlace', sheet(f'''<div class="h2">Cancel your place?</div>
<p class="body" style="margin-top:6px;color:var(--t2);">Abhyudaya 2026, for 2 people. Your places go back to the ashram for others. You can register again while places are open.</p>
<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;"><a class="p">Cancel my place</a><a class="t">Keep my place</a></div>''', reg_body), S, h=844)

page('F_ClassGoing', sheet(f'''<div style="display:flex;align-items:center;gap:12px;">{tick(S,40)}<div class="h2">You’re going</div></div>
<p class="body" style="margin-top:10px;"><b style="font-weight:600;">Yuva Chetana class</b><br><span style="color:var(--t2);">Saturday 21 November, 4 PM at Mahagathe Ashram</span></p>
<div style="margin-top:8px;">{note("bell","We’ll remind you the day before.")}</div>
<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px;">{P_("Add to calendar","cal")}{S_("Invite a friend","share")}{T_("Can’t make it? Cancel, I’m not coming")}</div>''', sangha_body()), S, h=844)

# ── Programmes ──
page('F_YuvaChetana', f'''{detail_header("Sangha")}
<div style="padding:16px 24px 0;"><div class="dv" style="font-size:40px;">युवा चेतना</div><div class="h1" style="margin-top:8px;">Yuva Chetana</div><p class="body" style="color:var(--t2);">For ages 13–24</p>
<p class="body" style="margin-top:12px;">{slot("two or three sentences on what Yuva Chetana is, approved by the team")}</p></div>
{rows(fact("pin","Where",f"Mahagathe Ashram, {slot('city')}. Every Saturday at 4 PM.",first=True), fact("info","What to expect",slot("what happens in a class")), fact("rupee","Cost",slot("free or fee")), fact("users","Who leads it",slot("names or roles of the guides")), m="18px 20px 0")}
{card(f"""<div style="display:flex;gap:14px;align-items:center;">{datetile("Nov","21","Sat",S)}<div style="flex:1;"><div class="sub">Next class</div><div class="it">4 PM at the ashram</div>{going()}</div></div>""", m="12px 20px 0")}
{actions(note("check","You’re a member. We tell you about every class.").replace('class="sub" style="display:flex;','class="sub" style="justify-content:center;display:flex;'), T_("Leave Yuva Chetana"))}''', S)

page('F_BalaChetana', f'''{hero(PH["adhyaya"], "Sangha", "center 30%")}
<div style="padding:20px 24px 0;"><div class="dv" style="font-size:34px;">बाल चेतना</div><div class="h1" style="margin-top:8px;">Bala Chetana</div>
<p class="body" style="margin-top:8px;">{slot("what children do in Bala Chetana, approved by the team")}</p></div>
{rows(fact("child","Ages",slot("age range"),first=True), fact("cal","When",slot("day and time, term dates")), fact("pin","Where",f"Mahagathe Ashram, {slot('city')}"), fact("rupee","Fee",slot("free or fee per term")), fact("shield","Safety","A parent or guardian enrols each child and gives consent. We contact only the parent."), m="18px 20px 0")}
{actions(P_("Enrol your child"), note="For parents and guardians.")}''', S)

page('F_EnrolChild', f'''{detail_header("Bala Chetana")}{title_block("Enrol your child", "Step 1 of 2 · about the child", pad="16px 24px 0")}
<div style="padding:20px 24px 0;display:flex;flex-direction:column;gap:16px;">
{field("Child’s first name", '<div class="in">Anika</div>')}
{field("Year of birth", '<div class="in" style="justify-content:space-between;">2018<span class="sub">age 8</span></div>')}
<div class="it" style="margin-top:4px;">You, the parent or guardian</div>
{field("Your name", '<div class="in">Priya Sharma</div>')}
{field("Your relationship to Anika", f'<div class="in" style="justify-content:space-between;">Mother<span style="color:var(--t2);">{svg(I["down"],20)}</span></div>')}
<div role="checkbox" aria-checked="true" class="card pad" style="display:flex;gap:12px;align-items:flex-start;border:2px solid var(--t1);">{tick("none",26)}<span class="body" style="font-size:15px;">I am Anika’s parent or guardian. I agree to her taking part in Bala Chetana, and to the ashram contacting me about classes.</span></div></div>
{actions(P_("Continue"))}''', S)

page('F_EnrolStep2', f'''{detail_header("Step 1")}{title_block("Enrol Anika", "Step 2 of 2 · how we reach you", pad="16px 24px 0")}
<div style="padding:20px 24px 0;display:flex;flex-direction:column;gap:16px;">
{field("Your mobile", f'<div class="in lock">+91 99001 23456{VER}</div>')}
{field("Email", '<div class="in" style="color:var(--t2);">priya@example.com</div>', "Optional, for term letters")}
{field("Anything the teachers should know about Anika?", '<div class="in" style="min-height:80px;align-items:flex-start;padding-top:14px;color:var(--t3);">Allergies, health, anything that helps</div>', "Optional")}
{card(f'<div style="display:flex;justify-content:space-between;gap:12px;align-items:center;"><div><div class="it">Fee</div><div class="sub">Paid by UPI after you enrol, if there is one</div></div><span class="it">{slot("fee per term")}</span></div>', m="0")}</div>
{actions(P_("Enrol Anika"))}''', S)

def enrol_done(name, paid):
    fee = (fact("rupee", "Fee", f"{slot('fee per term')} · paid 21 Nov · receipt in Profile") if paid
           else fact("rupee", "Fee", f"{slot('fee per term')} · not paid yet"))
    pay = '' if paid else P_("Pay the fee by UPI")
    page(name, f'''{done_head("Anika is enrolled", "Bala Chetana, from " + slot("term start"))}
{rows(fact("cal","When",slot("day and time"),first=True), fact("pin","Mahagathe Ashram",f"{slot('city')} · Get directions"), fee, fact("bell","We’ll message you before each class","Only you, never Anika."), m="22px 20px 0")}
{actions(*( [pay] if pay else [] ), (S_ if pay else P_)("Add class dates to calendar","cal"), T_("Plans change? Cancel the enrolment"))}''', S)
enrol_done('F_EnrolDone', False); enrol_done('F_EnrolDonePaid', True)

# ── Give ──
AMTS = ['₹101', '₹501', '₹1,001', 'Other']
def give(name, filled):
    amts = ''.join(f'<a role="radio" aria-checked="{"true" if filled and a=="₹1,001" else "false"}" class="opt{" on" if filled and a=="₹1,001" else ""}" style="justify-content:center;font-size:18px;">{svg(I["check"],16,sw=2.6) if filled and a=="₹1,001" else ""}{a}</a>' for a in AMTS)
    panin = '<div class="in">ABCPR1234K</div>'
    pan = (f'<div style="padding:0 16px 14px 62px;">{field("PAN", panin)}</div>' if filled else '')
    sub1 = 'On the 18th. Stop any time in Profile.' if filled else 'By UPI AutoPay. Stop any time in Profile.'
    sub2 = '' if filled else 'We’ll ask for your PAN.'
    btn = P_('Give ₹1,001 every month') if filled else '<a class="p off" aria-disabled="true">Choose an amount</a>'
    body = f'''{detail_header("Sangha")}{title_block("Give dāna", pad="16px 24px 0")}
{card(f'<div style="display:flex;gap:14px;align-items:center;"><div style="width:84px;flex-shrink:0;">{photo(PH["bhandara"],64,radius=12)}</div><div style="flex:1;"><div class="sub">Your gift goes to</div><div class="it">Bhaṇḍāra, food for all</div></div><a class="t">Change</a></div>', m="16px 20px 0")}
{section("How much would you like to give?", top=24)}
<div role="radiogroup" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 20px;">{amts}</div>
<div class="card" style="margin:16px 20px 0;overflow:hidden;">{row("Repeat every month", sub1, icon="repeat", right=toggle(filled), first=True)}{row("80G tax receipt", sub2, icon="receipt", right=toggle(filled))}{pan}</div>
{actions(btn, note="Paid securely through your UPI app. Receipt by SMS.")}
<div style="display:flex;justify-content:center;padding:0 0 24px;margin-top:-20px;">{T_("Giving from outside India","t dim","globe")}</div>'''
    page(name, body, S)
    return body
give('F_Give', False); GIVE_FILLED = give('F_GiveFilled', True)

page('F_UpiHandoff', sheet(f'''<p class="sub">₹1,001 every month to Bhaṇḍāra</p><div class="h2">Pay with your UPI app</div>
<p class="body" style="margin-top:6px;color:var(--t2);">Your app will ask you to approve a monthly AutoPay. Come back here when it’s done.</p>
<div class="card" style="margin-top:14px;overflow:hidden;">{"".join(row(a, "", lead=f'<span style="width:34px;height:34px;border-radius:10px;border:1px solid var(--hl);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:var(--t2);">{a[0]}</span>', first=(i == 0)) for i, a in enumerate(["Google Pay","PhonePe","Paytm","BHIM"]))}{row("Another UPI app","",icon="phone")}</div>
<p class="sub" style="margin-top:12px;text-align:center;">Or pay to UPI ID <b style="color:var(--t1);">{slot("UPI ID")}</b></p>''', GIVE_FILLED), S, h=844)

RC = [('Amount', '₹1,001'), ('To', 'Mahagathe Foundation, for Bhaṇḍāra'), ('Date', '18 Nov 2026, 7:52 PM'), ('Receipt no.', 'MGF-2026-11-04817'),
      ('UPI reference', '631254879012'), ('Repeats', 'Monthly, on the 18th'), ('80G receipt', 'Yes, PAN ending 234K')]
page('F_GiveThanks', f'''{done_head("Thank you, Arjun", "Your ₹1,001 goes to Bhaṇḍāra. The next gift is on 18 December.")}
{card(f'<div style="display:flex;justify-content:space-between;align-items:baseline;"><div class="h2">Receipt</div><span class="sub">Also sent by SMS</span></div>' + "".join(f'<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid var(--hl);font-size:15px;"><span style="color:var(--t2);">{k}</span><span style="font-weight:600;text-align:right;">{v}</span></div>' for k, v in RC), m="22px 20px 0", extra="padding-bottom:6px;")}
{actions(S_("Download receipt (PDF)","receipt"), T_("Done","t"))}''', S)

page('F_GiveFailed', f'''{focus_header("none", right=circlebtn("x","Close"))}
<div style="padding:40px 24px 0;text-align:center;display:flex;flex-direction:column;align-items:center;">{badge("none","alert",bg="var(--sk)",fg="var(--t2)")}
<div class="h1" style="margin-top:16px;">The payment didn’t go through</div><p class="body" style="margin-top:8px;color:var(--t2);">No money was taken. If you cancelled in your UPI app, that’s fine; nothing was charged.</p></div>
{card(note("info","If your bank shows a debit, it is usually returned to you automatically. The reference is MGF-2026-11-04816 if you need to ask us."), m="22px 20px 0")}
{actions(P_("Try again"), S_("Use another UPI app"), T_("Not now"))}''', S)

page('F_ManageGift', f'''{detail_header("You")}{title_block("Your monthly gift", pad="16px 24px 0")}
{card(f'<div style="font-family:Eczar;font-size:34px;font-weight:600;line-height:1;color:var(--ti);">₹1,001 <span style="font-family:Mukta;font-size:16px;font-weight:400;color:var(--t2);">a month</span></div><p class="body" style="margin-top:8px;">To Bhaṇḍāra, food for all</p><p class="sub">Next on 18 December · UPI AutoPay · 80G receipt</p>', m="16px 20px 0")}
{rows(row("Change the amount","",icon="rupee",first=True), row("Change where it goes","",icon="gift"), row("Skip next month","Gives nothing on 18 December, then carries on",icon="clock"), m="12px 20px 0")}
{section("This gift so far")}
{rows(row("18 November 2026","",right=f'<span class="it" style="display:flex;align-items:center;gap:6px;">₹1,001{svg(I["chev"],18,sw=2)}</span>',first=True))}
{actions(T_("Stop the monthly gift","t red"), note="Stops future gifts and cancels the AutoPay. Past receipts stay here.")}''')

page('F_Receipts', f'''{detail_header("You")}{title_block("Receipts", "Every gift made in the app. Tap one to download it.", pad="16px 24px 0")}
<p class="sub" style="margin:20px 20px 8px;font-weight:600;">2026–27 · total ₹1,502</p>
{rows(*[row(t, d, icon="receipt", right=f'<span class="it">{a}</span>', first=(i == 0)) for i, (t, d, a) in enumerate([("Bhaṇḍāra, monthly","18 Nov 2026 · MGF-2026-11-04817 · 80G","₹1,001"),("Adhyaya","2 Oct 2026 · MGF-2026-10-02231","₹501")])])}
<div style="padding:16px 20px 0;">{S_("Download all for 2026–27 (PDF)","receipt")}</div>
<p class="sub" style="padding:14px 24px 34px;">The 80G certificate for the year comes from the Foundation after 31 March.</p>''')

# ── Profile ──
def profile_body():
    return f'''{detail_header("Home")}
<div style="padding:16px 20px 0;display:flex;align-items:center;gap:14px;">
  <span style="width:56px;height:56px;border-radius:50%;background:var(--t1);color:var(--g);display:flex;align-items:center;justify-content:center;font-family:Eczar;font-size:24px;font-weight:600;">A</span>
  <div style="flex:1;"><div class="h1">Arjun</div><div class="sub">{NUM}</div></div><a class="ss">Edit</a></div>
{section("Your part in Mahagathe", top=24)}
{rows(row("Samatha meditation","Practising · 10 of 40 lamps lit",lead=lamps(10,34,num=False),first=True),
      row("The Churning of the Ocean","Reading · episode 3 of 10",mark="आदि"),
      row("Seva with "+slot("vibhāga"),"Volunteering since "+slot("month"),icon="people"),
      row("₹1,001 a month to Bhaṇḍāra","Last given 18 Nov · next on 18 Dec",icon="gift"),
      row("Yuva Chetana","Member",mark="युवा"),
      row("Your guna: Rajas","Gunometer · 12 November · View or take it again",mark="गुण"))}
{section("Your plans")}
{rows(row("Yuva Chetana class","Sat 21 Nov, 4 PM at the ashram · you’re going",icon="cal",first=True))}
{section("Reminders")}
{rows(row("Daily practice","Tap the time to change it",icon="bell",right=f'<div style="display:flex;gap:10px;align-items:center;">{timepill("6:00 AM")}{toggle(True)}</div>',first=True),
      row("Mahamuni’s word","",icon="leafi",right=f'<div style="display:flex;gap:10px;align-items:center;">{timepill("7:00 AM",False)}{toggle(False)}</div>'),
      row("Gatherings I’m going to","The day before",icon="cal",right=toggle(True)))}
{rows(row("Saved","4 words and episodes",icon="save",first=True), row("Receipts","",icon="receipt"), row("About Mahagathe","",icon="info"), m="12px 20px 0")}
{section("Settings")}
{rows(row("Language","",icon="globe",right='<span class="sub">English</span>',first=True), row("Appearance","",icon="moon",right='<span class="sub">Follow phone</span>'), row("Your age band","",icon="users",right='<span class="sub">18–24</span>'))}
{section("Account")}
{rows(row("Change phone number","",icon="phone",first=True), row("Sign out","",icon="back",right=""), row("Delete account","",icon="x",right="",tcol="var(--red)"), m="0 20px 34px")}'''
page('F_Profile', profile_body())

page('F_ProfileFirstDay', f'''{detail_header("Home")}
<div style="padding:16px 20px 0;display:flex;align-items:center;gap:14px;">
  <span style="width:56px;height:56px;border-radius:50%;background:var(--t1);color:var(--g);display:flex;align-items:center;justify-content:center;font-family:Eczar;font-size:24px;font-weight:600;">S</span>
  <div style="flex:1;"><div class="h1">Sneha</div><div class="sub">On this phone only</div></div><a class="ss">Edit</a></div>
{card(f'<div class="h2">Keep your lamps safe</div><p class="body" style="margin-top:4px;color:var(--t2);">Sign in with your mobile number to keep your progress if you change phones. Optional.</p><a class="ss" style="margin-top:12px;">Sign in</a>', m="18px 20px 0")}
{section("Your part in Mahagathe", top=24)}
{rows(row("No lamps lit yet","See your Mandala",lead=lamps(0,34,num=False),first=True), row("Find your guna","You haven’t taken the Gunometer yet. About five minutes, private.",mark="गुण"))}
{section("Reminders")}
{rows(row("Daily practice","Off until you choose a time",icon="bell",right=toggle(False),first=True), row("Mahamuni’s word","",icon="leafi",right=toggle(False)), row("Gatherings I’m going to","The day before",icon="cal",right=toggle(True)))}
{rows(row("Saved","Nothing saved yet",icon="save",first=True), row("Give dāna","",icon="gift"), row("About Mahagathe","",icon="info"), row("Your age band","",icon="users",right='<span class="sub">18–24</span>'), m="12px 20px 34px")}''')

def wheel(vals, sel):
    return '<div style="flex:1;display:flex;flex-direction:column;">' + ''.join(f'<span style="height:44px;display:flex;align-items:center;justify-content:center;font-size:{22 if v == sel else 18}px;font-weight:{600 if v == sel else 400};color:{"var(--t1)" if v == sel else "var(--t3)"};">{v}</span>' for v in vals) + '</div>'
page('F_TimePicker', sheet(f'''<div class="h2">Daily practice reminder</div><p class="sub" style="margin-top:4px;font-size:15px;">One gentle reminder at this time each day. Uses your phone’s own time picker.</p>
<div style="position:relative;display:flex;margin-top:14px;padding:0 30px;"><div style="position:absolute;left:0;right:0;top:88px;height:44px;border-radius:12px;background:var(--fill);"></div>
<div style="position:relative;display:flex;width:100%;">{wheel(["4","5","6","7","8"],"6")}{wheel(["50","55","00","05","10"],"00")}{wheel(["","","AM","PM",""],"AM")}</div></div>
<div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;"><a class="p">Save, 6:00 AM</a><a class="t dim">Turn this reminder off</a></div>''', profile_body()), h=844)

li = lambda t: f'<li style="margin:2px 0;">{t}</li>'
page('F_DeleteAccount', sheet(f'''<div class="h2">Delete your account?</div><p class="body" style="margin-top:4px;color:var(--t2);">This can’t be undone.</p>
<div class="it" style="margin-top:14px;">Deleted</div><ul class="sub" style="font-size:15px;margin:2px 0 0;padding-left:20px;">{li("Your lamps, Mandala and guna")}{li("Saved words, reading place and reminders")}{li("Your plans; places you hold are released")}</ul>
<div class="it" style="margin-top:10px;">Stopped</div><ul class="sub" style="font-size:15px;margin:2px 0 0;padding-left:20px;">{li("Your monthly gift of ₹1,001")}</ul>
<div class="it" style="margin-top:10px;">Kept</div><ul class="sub" style="font-size:15px;margin:2px 0 0;padding-left:20px;">{li("Gift receipts, for as long as tax law requires")}</ul>
<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;"><a class="p">Delete my account</a><a class="t">Keep my account</a></div>''', profile_body()), h=844)

page('F_GunaRetake', sheet(f'''<div class="h2">Take the Gunometer again?</div>
<p class="body" style="margin-top:6px;">Your new answers replace the result from 12 November (Rajas). Only one result is kept.</p>
<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;"><a class="p">Take it again</a><a class="t">Keep my result</a></div>''', profile_body()), h=844)
print('fs ok')
