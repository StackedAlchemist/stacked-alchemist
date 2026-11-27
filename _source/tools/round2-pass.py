# Release 1, round 2 (founder direction, Nov 27): "Why hire me if you can use AI yourself?" on Services, the workshop
# line on Home, and entry types on the Evolution Log. Existing components only: no redesign.
# Founder copy is used as written, except one em dash replaced with a colon (brand rule: no em dashes in site copy).
P = 'C:/dev/sa2-build/_source/pages/'
def edit(name, old, new):
    t = open(P + name, encoding='utf-8').read(); assert t.count(old) == 1, (name, old[:70])
    open(P + name, 'w', encoding='utf-8').write(t.replace(old, new)); print('edited', name)

edit('services.html', '<section class="sec sec-alt" aria-labelledby="ho-h">', '''<section class="sec" id="do-it-yourself" aria-labelledby="diy-h">
  <div class="wrap">
    <div class="diy">
      <p class="eyebrow">An honest question</p>
      <h2 id="diy-h">Why should you hire me if you can <span class="g">use AI yourself?</span></h2>
      <p class="lede">You're absolutely right. You don't need to hire me.</p>
      <p>The AI tools I use are available to you, too. You can learn how to work with them, build your own website, configure your hosting, manage your databases and deploy your own applications.</p>
      <p>In fact, I encourage you to explore that possibility. That's one of the reasons I created Alchemy AI: to share what I've learned and help others discover what they can accomplish with artificial intelligence.</p>
      <p>What I bring to the table is experience, established workflows and the time I've already invested in learning how to work effectively with these tools.</p>
      <p>I've developed working relationships with my AI collaborators. I've established development standards, security requirements, testing procedures and a process for reviewing and refining what we create together.</p>
      <p>I've researched hosting platforms, development tools and cost-effective alternatives so that you don't necessarily have to start from scratch.</p>
      <p>But perhaps the most important question is this:</p>
      <p class="diy-q">Do you want to spend your time building your business's technology, or running your business?</p>
      <p>My job is to help get you up and running with as little unnecessary headache as possible.</p>
      <p>We'll work together to understand your vision, explore different approaches, refine the design and build something that meets your needs.</p>
      <p>When the project is complete, you retain ownership of your agreed custom deliverables, source code, domain, accounts and data, subject to applicable third-party software licenses and our agreed project terms.</p>
      <p>I'm not here to make you dependent on me.</p>
      <p>If you want to learn how to build it yourself, I'll point you toward the resources.</p>
      <p>If you want someone to help guide you through the process, that's what Stacked Alchemist is here for.</p>
      <p class="diy-end">Either way, I want you to succeed.</p>
    </div>
    <div class="paths2 diy-paths">
      <div class="path2"><p class="k">Build it yourself</p><h3>Explore Alchemy AI</h3><p>Free guides, tool comparisons and a step-by-step path, written so you remain the builder.</p><a class="btn btn-line btn-sm" href="https://alchemy-ai.dev/">Explore Alchemy AI ↗</a></div>
      <div class="path2"><p class="k">Build it with me</p><h3>Consult the Alchemist</h3><p>Tell me what you're building. We'll shape it together, and you get back to running your business.</p><a class="btn btn-line btn-sm" href="consult.html">Consult the Alchemist</a></div>
    </div>
  </div>
</section>

<section class="sec sec-alt" aria-labelledby="ho-h">''')

edit('index.html', "Working software can be complete and reliable and still have room to grow; experiments are always labelled, so you know which parts to rely on.</p>",
     "Working software can be complete and reliable and still have room to grow; experiments are always labelled, so you know which parts to rely on.</p>\n      <p class=\"evo-motto\">The engineering is serious. The imagination is unrestricted.</p>")

# Evolution Log: every entry carries its type, from a fixed vocabulary shown in a key.
t = open(P + 'evolution.html', encoding='utf-8').read()
if 'aria-label="Entry types"' in t:
    print('evolution.html already typed'); raise SystemExit
old = '    <h2 id="log-h" style="margin-bottom:22px">The log</h2>'
assert t.count(old) == 1
t = t.replace(old, '''    <h2 id="log-h" style="margin-bottom:14px">The log</h2>
    <div class="legend" aria-label="Entry types"><span class="chip c-prod">Production release</span><span class="chip c-beta">Development build</span><span class="chip c-demo">Experiment</span><span class="chip c-concept">Concept</span></div>
    <p class="note-small" style="margin:10px 0 22px">Only production releases are live on this site. Development builds, experiments and concepts are recorded here so you can see where things are heading.</p>''')
for cat in ['Mission', 'Site']:
    old = f'<p class="meta"><span class="cat">{cat}</span><span>November 2026</span></p>'
    assert t.count(old) == 1, cat
    t = t.replace(old, f'<p class="meta"><span class="chip c-prod">Production release</span><span class="cat">{cat}</span><span>November 2026</span></p>')
open(P + 'evolution.html', 'w', encoding='utf-8').write(t); print('edited evolution.html (entry types)')
