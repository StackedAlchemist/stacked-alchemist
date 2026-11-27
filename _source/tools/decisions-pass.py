# Founder decision register resolution (Frank, approved by Billy, Nov 27, 2026): D7 "You Are Not Alone." crisis
# resources, D9 "Building Toward Something Greater" (future nonprofit, stated transparently), D8 wording on Get Involved.
# Copy is Frank's, as written (no em dashes). Crisis details checked against 988lifeline.org and veteranscrisisline.net
# on Nov 27, 2026. Nothing here implies a nonprofit, board, donations, tax deductibility, land or facilities exist.
P = 'C:/dev/sa2-build/_source/pages/'
def edit(name, old, new):
    t = open(P + name, encoding='utf-8').read(); assert t.count(old) == 1, (name, old[:80])
    open(P + name, 'w', encoding='utf-8').write(t.replace(old, new)); print('edited', name)

M = 'mission.html'
# hero: a direct route to help, before anything else
edit(M, 'regain independence and feel alive again.</p>\n',
     'regain independence and feel alive again.</p>\n    <p class="hero-help"><a class="link-arrow" href="#not-alone">Need support right now? You are not alone</a></p>\n')
# keep the section rhythm alternating after inserting two sections
edit(M, '<section class="sec" id="initiatives"', '<section class="sec sec-alt" id="initiatives"')
edit(M, '<section class="sec sec-alt" id="journey"', '''<section class="sec sec-alt" id="building-toward" aria-labelledby="bt-h">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">Where we are today</p><h2 id="bt-h">Building toward <span class="g">something greater.</span></h2></div>
    <p>The Mission is a long-term commitment, not an overnight undertaking.</p></div>
    <div class="bt-prose">
      <p>As Stacked Alchemist grows, my goal is to build the financial foundation, professional relationships and knowledge necessary to establish a separate nonprofit organization and pursue recognition under Section 501(c)(3).</p>
      <p>That organization would work toward developing sustainable residential communities where displaced veterans can find stability, dignity, opportunity and a place to call home.</p>
      <p><strong>We are currently in the vision, research and planning stages.</strong></p>
      <p>There are no established residential facilities, and nonprofit status has not yet been obtained.</p>
      <p>Rather than making promises we cannot currently fulfill, we invite you to follow our progress through the <a href="grimoire.html#gf-mission">Mission Journal in the Grimoire</a>.</p>
      <p class="bt-close">Every great creation begins somewhere. This is ours.</p>
    </div>
    <table class="tf">
      <caption>Where we are, and where we're heading</caption>
      <thead><tr><th scope="col">Today</th><th scope="col">In the future</th></tr></thead>
      <tbody>
        <tr><td>Stacked Alchemist LLC</td><td>A successful development business</td></tr>
        <tr><td>Mission vision</td><td>Residential communities</td></tr>
        <tr><td>Research and planning</td><td>Feasibility and implementation</td></tr>
        <tr><td>Professional networking</td><td>Qualified organizational leadership</td></tr>
        <tr><td>Building financial resources</td><td>Nonprofit formation</td></tr>
        <tr><td>Public crisis resources</td><td>Expanded support services</td></tr>
        <tr><td>Mission Journal</td><td>A documented journey from concept to reality</td></tr>
      </tbody>
    </table>
    <p class="status-line"><span class="chip c-concept">Vision · research · planning</span> Stacked Alchemist does not accept donations, and no contribution to it is tax-deductible.</p>
  </div>
</section>

<section class="sec" id="journey"''')
edit(M, '<section class="sec sec-alt" id="get-involved"', '''<section class="sec" id="not-alone" aria-labelledby="na-h">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">Help is available now</p><h2 id="na-h">You are <span class="g">not alone.</span></h2></div>
    <p>You don't need to wait for our vision to become reality to reach out for help. If you or someone you know is struggling, support is available right now.</p></div>
    <div class="pillars crisis">
      <div class="pillar"><p class="k">For everyone</p><h3>988 Suicide &amp; Crisis Lifeline</h3>
        <p>For anyone experiencing emotional distress, a mental health crisis or suicidal thoughts.</p>
        <p class="crisis-act"><a href="tel:988">Call 988</a> or <a href="sms:988">text 988</a></p>
        <p>Free, confidential support, 24/7 in the United States.</p>
        <p><a href="https://988lifeline.org/">988lifeline.org</a></p></div>
      <div class="pillar"><p class="k">For veterans</p><h3>Veterans Crisis Line</h3>
        <p>For veterans, service members, National Guard and Reserve members, and those who support them. You don't need to be enrolled in VA benefits or health care.</p>
        <p class="crisis-act"><a href="tel:988">Dial 988, then press 1</a></p>
        <p class="crisis-act"><a href="sms:838255">Text 838255</a></p>
        <p><a href="https://www.veteranscrisisline.net/">VeteransCrisisLine.net</a></p></div>
      <div class="pillar urgent"><p class="k">Emergency</p><h3>Immediate danger or a medical emergency</h3>
        <p class="crisis-act"><a href="tel:911">Call 911</a></p></div>
    </div>
    <p class="care">Stacked Alchemist is not a crisis response or healthcare provider. These resources are provided to help connect visitors with qualified support.</p>
  </div>
</section>

<section class="sec sec-alt" id="get-involved"''')
edit(M, 'or text 838255.</p>', 'or text 838255. <a href="#not-alone">More support resources</a>.</p>')
edit(M, "I'd like to hear from you. This is separate from client project inquiries.</p>",
     "I'd like to hear from you. This is separate from client project inquiries.</p>\n      <p>There are no positions, board seats or donation requests here, just an open conversation with people who believe in the mission and want to share what they know.</p>")
