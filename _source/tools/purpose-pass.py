# Founder correction (Billy, Nov 27, 2026): Stacked Alchemist is a business first. It supports his family and gives
# everyday people and small businesses an affordable alternative to big agencies. The END GOAL it builds toward is a
# separate 501(c)(3) and communities in all 50 states: a safe home for people who fell through the cracks, veterans and
# everyday people alike. The site must not say the business itself exists "for" them. Personal history stays private.
P = 'C:/dev/sa2-build/_source/pages/'
def edit(name, old, new):
    t = open(P + name, encoding='utf-8').read(); assert t.count(old) == 1, (name, old[:80])
    open(P + name, 'w', encoding='utf-8').write(t.replace(old, new)); print('edited', name)

# Home: hero motto and the Mission card
edit('index.html', '<p class="motto">Built for the ones who fell through the cracks.</p>',
     '<p class="motto">Built for the little guy. Building toward something bigger.</p>')
edit('index.html', 'For the ones who fell through the cracks, beginning with displaced veterans: a place to live, rebuild and regain independence. The long-term goal is sustainable residential communities across the United States.',
     'The goal behind the business: a home for the ones who fell through the cracks, veterans and everyday people alike. Communities in all 50 states where people can live, rebuild and simply be themselves.')

# Alchemist: why any of this exists (his order of priorities, in his terms)
# Founder origin (Frank's revision of Claude's draft, approved by Billy, Nov 27): learning to code and providing for his
# family came first and still come first; financial success is not apologized for; affordable development for the
# little guy; the charitable vision grew afterward (music, a TV show, years of AI conversations); the nonprofit and
# 50-state communities are the long-term goal, not yet reality. Full stories belong to the Grimoire origin series.
edit('alchemist.html', '{{pic name="app-vault" alt="" sizes="(max-width:900px) 100vw, 600px"}}',
     '{{pic name="forge" alt="" sizes="(max-width:900px) 100vw, 600px"}}')
edit('alchemist.html', '<h2 id="why-h">Built for the ones who <span class="g">fell through the cracks.</span></h2>',
     '<h2 id="why-h">It started with a <span class="g">Udemy course.</span></h2>')
edit('alchemist.html', "<p>Most of us carry things we never talk about, because there's nowhere safe to put them. That's why I'm working toward a place for displaced veterans to live and rebuild, why I'm rebuilding Vault along the way, and why the products I build fund that mission. It's also how I take care of my family. Both things are true.</p>",
     "<p>Several years ago, I began teaching myself to code because I wanted to build websites and applications of my own. More importantly, I wanted a better financial future for my family. I was tired of living paycheck to paycheck. That is still my first motivation, and I fully intend for Stacked Alchemist to be a successful business.</p>\n"
     "      <p>As I kept learning and building with artificial intelligence, I realized how much more was possible, and how many people can't afford what traditional development companies charge. So I want to give individuals and small businesses another option: honest, affordable development without unnecessary corporate overhead, artificial dependency or barriers to ownership.</p>\n"
     "      <p>Somewhere along the way, a bigger question emerged: if this actually takes off, who could I help? Inspiration came from unexpected places. A Five Finger Death Punch video got me thinking about veterans. The Walking Dead got me thinking about what a real community could look like. Years of conversations with my AI collaborators kept the ideas growing, until one community became a dream for all fifty states.</p>\n"
     "      <p>My long-term goal is to establish a separate nonprofit and, when it is financially and operationally feasible, pursue 501(c)(3) recognition and develop communities across the United States: places where people can feel safe, find stability, rebuild their lives and simply be themselves. We are not there yet. For now, I am building a business, supporting my family and creating opportunities for others through technology. If that brings the success I am working toward, I intend to put it to good use.</p>\n"
     "      <p class=\"why-close\">Stacked Alchemist is where the journey begins. <a href=\"mission.html\">The Mission</a> is where I hope it leads.<br><span>Never Finished. Always Evolving.</span></p>")

# Mission: the business funds the goal; the goal is homes in all 50 states
M = 'mission.html'
edit(M, '"desc":"The mission of Stacked Alchemist: a place for people who have fallen through the cracks, beginning with displaced veterans, to live, rebuild their lives, regain indep',
     '"desc":"The goal Stacked Alchemist is building toward: a home for people who have fallen through the cracks, veterans and everyday people alike, to live, rebuild their lives, regain indep')
edit(M, '<p class="lede">The mission of Stacked Alchemist is to give people who have fallen through the cracks, beginning with displaced veterans, a place to live, rebuild their lives, regain independence and feel alive again.</p>',
     '<p class="lede">Stacked Alchemist is a business first: it supports my family and gives everyday people and small businesses an affordable way to get things built. This is the goal it is building toward: a home for the people who fell through the cracks, veterans and everyday people alike, where they can live, rebuild their lives, regain independence and feel alive again.</p>')
edit(M, '<p>The long-term goal is sustainable residential communities across the United States.</p>',
     '<p>The long-term goal: communities in all 50 states, together giving thousands of people a safe place to live and simply be themselves.</p>')
edit(M, '<h3>Residential communities</h3><p>Sustainable communities across the United States, built in phases.</p>',
     '<h3>Communities in every state</h3><p>A safe place to live and be yourself, in all 50 states, built in phases.</p>')
edit(M, 'where displaced veterans can find stability, dignity, opportunity and a place to call home.',
     'where veterans and others who have fallen through the cracks can find stability, dignity, opportunity and a place to call home.')
edit(M, '<tr><td>Mission vision</td><td>Residential communities</td></tr>',
     '<tr><td>Mission vision</td><td>Communities in all 50 states</td></tr>')
