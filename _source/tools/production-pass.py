# Release 1 production pass over the Concept 4.2 page sources (run once, after copying them from C:\dev\sa2-concept42\src).
# Every edit is an exact replacement that must match once. Review notes (.rn) and mockup links are handled in build.mjs.
# Policy (Founder direction, Nov 27): show verified content; hide unverified claims, pricing, credentials and client
# content; keep labelled placeholders; preserve existing integrations and payloads.
import json, re
P = 'C:/dev/sa2-build/_source/pages/'
CFG = json.load(open('C:/dev/sa2-build/_source/site.config.json', encoding='utf-8'))
F = CFG['forms']

def edit(name, pairs):
    p = P + name
    t = open(p, encoding='utf-8').read()
    for old, new in pairs:
        n = t.count(old)
        assert n == 1, f'{name}: expected 1 match, found {n}: {old[:90]!r}'
        t = t.replace(old, new)
    open(p, 'w', encoding='utf-8').write(t)
    print('edited', name, len(pairs))

# Get Involved options: production text by default; renames apply only when listed in site.config.json (owner-confirmed).
import html as _h
_REN = CFG.get('supporterOptionRenames') or {}
_DROP = set(CFG.get('supporterOptionRemove') or [])
SUPPORTER_OPTS = ''.join('<option>' + _h.escape(_REN.get(o, o)) + '</option>' for o in [x for x in ['Board Member / Advisor', 'Grant Writer', 'Mental Health Professional', 'Veteran Community Connection', 'General Supporter', 'I want to share the mission', 'Something else'] if x not in _DROP])
HP = '<div aria-hidden="true" class="hp"><label>Leave this field empty<input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>'
NEXT = '<input type="hidden" name="_next" value="https://stackedalchemist.dev/sent/">'

# ---------- Home ----------
edit('index.html', [
    ('<dl class="facts"><dt>Availability</dt><dd><span class="chip c-prod">Production</span></dd><dt>Activity</dt><dd class="a-paused">Temporarily paused</dd></dl><span class="rn">Label pending (site says Beta).</span>',
     '<dl class="facts"><dt>Availability</dt><dd><span class="chip c-concept">Status being confirmed</span></dd><dt>Activity</dt><dd class="a-paused">Temporarily paused</dd></dl>'),
    ('<section class="sec lab-band" aria-labelledby="lab-h">', '<section class="sec lab-band lab-only" aria-labelledby="lab-h">'),
])
# Both demo-brand cards use the identical Creative Lab link: tag exactly those two.
_p = P + 'index.html'; _t = open(_p, encoding='utf-8').read()
_old = '<a class="link-arrow" href="https://stackedalchemist.dev/creative-lab/">Explore in the Creative Lab</a>'
assert _t.count(_old) == 2, _t.count(_old)
open(_p, 'w', encoding='utf-8').write(_t.replace(_old, _old.replace('class="link-arrow"', 'class="link-arrow lab-only"')))
print('edited index.html (2 lab links)')

# ---------- Forge ----------
edit('forge.html', [
    ('<dl class="facts"><dt>Availability</dt><dd><span class="chip c-prod">Production</span></dd><dt>Activity</dt><dd class="a-maint">Maintenance only</dd><dt>Pricing</dt><dd>To be confirmed</dd></dl>\n        <div class="links"><a class="link-arrow" href="#">Visit Lottery Oracle</a></div>',
     '<dl class="facts"><dt>Availability</dt><dd><span class="chip c-prod">Production</span></dd><dt>Activity</dt><dd class="a-maint">Maintenance only</dd></dl>\n        <div class="links"><a class="link-arrow" href="https://lotteryoracle.app">Visit Lottery Oracle</a></div>'),
    ('<dl class="facts"><dt>Availability</dt><dd><span class="chip c-prod">Production</span></dd><dt>Activity</dt><dd class="a-paused">Temporarily paused</dd><dt>Pricing</dt><dd>Subscription · to be confirmed</dd></dl>\n        <div class="links"><a class="link-arrow" href="#">Visit Axiom Writer</a></div>',
     '<dl class="facts"><dt>Availability</dt><dd><span class="chip c-concept">Status being confirmed</span></dd><dt>Activity</dt><dd class="a-paused">Temporarily paused</dd></dl>\n        <div class="links"><a class="link-arrow" href="https://axiomwriter.com">Visit Axiom Writer</a></div>'),
    ('<dt>Pricing</dt><dd>Not finalized</dd></dl>\n        <div class="links"><a class="link-arrow" href="forge-arcane-ledger.html">Read the case study</a><a class="link-arrow" href="#">Try the beta</a></div>',
     '</dl>\n        <div class="links"><a class="link-arrow" href="forge-arcane-ledger.html">Read the case study</a><a class="link-arrow" href="https://stackedalchemist.github.io/arcane-ledger/">Try the beta</a></div>'),
    ('<dt>Pricing</dt><dd>None advertised</dd></dl>\n        <div class="links"><a class="link-arrow" href="#">Open the demo</a></div>',
     '</dl>\n        <div class="links"><a class="link-arrow" href="https://stackedalchemist.github.io/ironhold/">Open the demo</a></div>'),
    ('<dt>Pricing</dt><dd>Planned free for everyone</dd></dl>', '</dl>'),
    ('Interface screenshot to capture<br>(sample data only)', 'Screenshot coming soon'),
    ('Interface screenshot to capture<br>(sample manuscript)', 'Screenshot coming soon'),
    ('Interface screenshot to capture<br>(demo mode, sample data)', 'Screenshot coming soon'),
    ('<p>A secondary overview. In production it\'s generated from the same product list as the cards above.</p>', '<p>The same facts as the cards above, side by side.</p>'),
    ('<th scope="col">Activity</th><th scope="col">Pricing</th>', '<th scope="col">Activity</th>'),
    ('<td data-label="Activity" class="a-maint">Maintenance only</td><td data-label="Pricing">To be confirmed</td>', '<td data-label="Activity" class="a-maint">Maintenance only</td>'),
    ('<td data-label="Availability"><span class="chip c-prod">Production</span></td><td data-label="Activity" class="a-paused">Temporarily paused</td><td data-label="Pricing">To be confirmed</td>',
     '<td data-label="Availability"><span class="chip c-concept">Status being confirmed</span></td><td data-label="Activity" class="a-paused">Temporarily paused</td>'),
    ('<td data-label="Activity" class="a-periodic">Periodic development</td><td data-label="Pricing">Not finalized</td>', '<td data-label="Activity" class="a-periodic">Periodic development</td>'),
    ('<td data-label="Activity" class="a-paused">Temporarily paused</td><td data-label="Pricing">None advertised</td>', '<td data-label="Activity" class="a-paused">Temporarily paused</td>'),
    ('<td data-label="Activity" class="a-pending">Rebuild pending</td><td data-label="Pricing">Planned free for everyone</td>', '<td data-label="Activity" class="a-pending">Rebuild pending</td>'),
    ('<section class="sec" id="workshop" aria-labelledby="ws-h">', '<section class="sec release-hold" id="workshop" aria-labelledby="ws-h">'),
])

# ---------- Arcane Ledger case study ----------
edit('forge-arcane-ledger.html', [
    ('<div class="cs-block"><p class="k">Engineering challenges</p>', '<div class="cs-block release-hold"><p class="k">Engineering challenges</p>'),
    ('<a class="btn btn-gold" href="#">Try the demo</a>', '<a class="btn btn-gold" href="https://stackedalchemist.github.io/arcane-ledger/">Try the demo</a>'),
])

# ---------- Services ----------
edit('services.html', [
    ('    <div class="tiers">', '    <div class="tiers release-hold">'),
    ('<div class="ally-slot ph">', '<div class="ally-slot ph release-hold">'),
])

# ---------- Credentials: only the verified shelf ships; empty shelves are hidden (owner decision) ----------
edit('credentials.html', [
    ('<div class="shelf"><p class="k">Shelf II</p>', '<div class="shelf release-hold"><p class="k">Shelf II</p>'),
    ('<div class="shelf"><p class="k">Shelf III</p>', '<div class="shelf release-hold"><p class="k">Shelf III</p>'),
    ('"desc":"Billy Williams\' education and verified credentials: a B.S. in Software Engineering in progress at SNHU, plus verified course completions."',
     '"desc":"Billy Williams\' education: a B.S. in Software Engineering in progress at SNHU. Verified course completions are added as they are confirmed."'),
])

# ---------- Alchemist: real resume link ----------
edit('alchemist.html', [
    ('<a class="btn btn-gold btn-sm" href="#">Download résumé (PDF)</a>',
     '<a class="btn btn-gold btn-sm" href="/resume-coverletter/softwaredev-resume.pdf">Download résumé (PDF)</a>'),
])

# ---------- Consult: quick note wired to the existing Client Inquiry form (same endpoint, fields and option values);
# the full brief is today's five-step Intake, unchanged. ----------
t = open(P + 'consult.html', encoding='utf-8').read()
a = t.index('    <form class="form-card" id="quick"'); b = t.index('</form>', a) + len('</form>')
quick = f'''    <form class="form-card" id="quick" action="{F['client']}" method="POST" aria-labelledby="quick-h" style="max-width:760px">
      <h3 id="quick-h" style="font-size:1.25rem;margin-bottom:6px">Start a conversation</h3>
      <p class="hint">A few details is plenty. You don't need a finalized budget or a full plan.</p>
      <div class="row2"><div class="field"><label for="q-name">Your name</label><input id="q-name" name="name" type="text" maxlength="100" autocomplete="name" required></div><div class="field"><label for="q-email">Email</label><input id="q-email" name="email" type="email" maxlength="254" autocomplete="email" required></div></div>
      <div class="field"><label for="q-subject">What do you need?</label><select id="q-subject" name="subject"><option>SaaS Application</option><option>Marketplace Platform</option><option>AI-Powered Tool</option><option>Mobile Web App</option><option>Dashboard / Admin System</option><option>Collaboration</option><option>Something else entirely</option></select></div>
      <div class="field"><label for="q-msg">What are you thinking about building?</label><textarea id="q-msg" name="message" maxlength="4000" required></textarea></div>
      <p class="hint">Please leave out passwords, health information and account numbers.</p>
      {HP}
      <input type="hidden" name="_subject" value="New Client Inquiry">
      {NEXT}
      <div class="form-actions"><button type="submit" class="btn btn-gold">Send</button></div>
    </form>'''
t = t[:a] + quick + t[b:]
a = t.index('<section class="sec" id="brief"'); b = t.index('</section>', a) + len('</section>')
brief = '''<section class="sec" id="brief" aria-labelledby="form-h">
  <div class="wrap consult">
    <div>
      <h2 id="form-h" style="font-size:1.5rem;margin-bottom:14px">Project brief</h2>
      <ol class="steps" role="list" aria-label="What the brief covers">
        <li>1 · Client profile</li><li>2 · Project overview</li><li>3 · Design &amp; branding</li><li>4 · Technical</li><li>5 · Timeline &amp; budget</li>
      </ol>
      <div class="form-card">
        <p>The project brief walks you through five short steps covering your business, goals, design, technical needs, timeline and budget. It takes about ten minutes, and you can skip anything you're unsure about.</p>
        <p class="hint">Please don't include passwords, health information or financial account details. I'll ask for anything sensitive through a secure channel if it's ever needed.</p>
        <div class="form-actions"><a class="btn btn-gold" href="/intake.html">Open the project brief</a></div>
      </div>
    </div>
    <aside aria-label="What happens next">
      <div class="side-card"><h3>What happens next</h3><ol><li>I read your brief myself.</li><li>I reply with questions, a rough scope and a suggested Blueprint option.</li><li>If we're a fit, you get a written quote with deliverables, fees and assumptions.</li><li>Nothing starts until you approve it.</li></ol></div>
      <div class="side-card"><h3>I build it. You own it.</h3><p>Your domain, code, accounts and data. <a href="services.html">How ownership works</a></p></div>
      <div class="side-card"><h3>Not a client inquiry?</h3><p>Want to help with the Mission or collaborate? <a href="mission.html#get-involved">Get involved here</a>.</p></div>
    </aside>
  </div>
</section>'''
t = t[:a] + brief + t[b:]
t = t.replace('"desc":"Tell Billy what you\'re building. A five-step project brief with flexible budget options and human-reviewed guidance."',
              '"desc":"Tell Billy what you\'re building: send a quick note, or complete the five-step project brief."')
open(P + 'consult.html', 'w', encoding='utf-8').write(t); print('edited consult.html (forms)')

# ---------- Mission: corrected crisis wording; Get Involved = existing supporter form; Vault early access preserved ----------
t = open(P + 'mission.html', encoding='utf-8').read()
old = '<p class="care">Vault isn\'t a replacement for professional mental health care. If you\'re in crisis in the US, call or text 988 (Veterans: press 1).</p>'
assert t.count(old) == 1
t = t.replace(old, '''<p class="care">Vault isn't a replacement for professional mental health care. If you're in crisis in the US, call or text 988. Veterans: dial 988 and press 1, or text 838255.</p>
      <details class="ea" id="vault-early-access"><summary>Get notified when Vault launches</summary>
      <form class="form-card" action="''' + F['earlyAccess'] + '''" method="POST">
        <div class="row2"><div class="field"><label for="ea-name">Your name</label><input type="text" id="ea-name" name="name" maxlength="100" autocomplete="name" required></div>
        <div class="field"><label for="ea-email">Email</label><input type="email" id="ea-email" name="email" maxlength="254" autocomplete="email" required></div></div>
        <div class="field"><label for="ea-status">Are you a veteran or active military?</label><select id="ea-status" name="veteran_status" required><option value="" disabled selected>Select one</option><option value="veteran">Yes · Veteran</option><option value="active">Yes · Active Military</option><option value="supporter">No · I support the mission</option><option value="needed">No · but I need a space like this</option></select></div>
        <div class="field"><label for="ea-msg">Anything you want to share <span class="muted">(optional)</span></label><textarea maxlength="4000" id="ea-msg" name="message" rows="3"></textarea></div>
        ''' + HP + '''
        <input type="hidden" name="_subject" value="Vault Early Access Signup">
        ''' + NEXT + '''
        <div class="form-actions"><button type="submit" class="btn btn-gold">Notify me</button></div>
        <p class="hint">Your information is never sold or shared. Only used to notify you at launch.</p>
      </form></details>''')
old = '<div class="actions"><a class="btn btn-line" href="#">Get in touch about the Mission</a><a class="link-arrow" href="consult.html">Client project instead?</a></div>'
assert t.count(old) == 1
t = t.replace(old, '''<form class="form-card" id="supporter" action="''' + F['supporter'] + '''" method="POST" aria-label="Get in touch about the Mission" style="margin-top:18px">
        <div class="row2"><div class="field"><label for="s-name">Your name</label><input type="text" id="s-name" name="name" maxlength="100" autocomplete="name" required></div>
        <div class="field"><label for="s-email">Email</label><input type="email" id="s-email" name="email" maxlength="254" autocomplete="email" required></div></div>
        <div class="field"><label for="s-type">How do you want to help?</label><select id="s-type" name="involvement_type">''' + SUPPORTER_OPTS + '''</select></div>
        <div class="field"><label for="s-msg">Tell me more</label><textarea maxlength="4000" id="s-msg" name="message" required></textarea></div>
        ''' + HP + '''
        <input type="hidden" name="_subject" value="Collaboration / Support Inquiry">
        ''' + NEXT + '''
        <div class="form-actions"><button type="submit" class="btn btn-gold">Get in touch</button><a class="link-arrow" href="consult.html">Client project instead?</a></div>
      </form>''')
open(P + 'mission.html', 'w', encoding='utf-8').write(t); print('edited mission.html (forms, care line)')
