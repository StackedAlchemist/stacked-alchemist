# "Never Finished. Always Evolving." (founder direction, Nov 27): compact Home section and Grimoire link to the
# Evolution Log. An addition to Concept 4.2, not a redesign: existing components only.
P = 'C:/dev/sa2-build/_source/pages/'
def edit(name, old, new):
    t = open(P + name, encoding='utf-8').read(); assert t.count(old) == 1, (name, old[:70])
    open(P + name, 'w', encoding='utf-8').write(t.replace(old, new)); print('edited', name)

edit('index.html', '<section class="sec" aria-labelledby="allies-h">', '''<section class="sec sec-alt evolving" aria-labelledby="evo-h">
  <div class="wrap evolving-box">
    <div>
      <p class="eyebrow">Never finished. Always evolving.</p>
      <h2 id="evo-h">A living <span class="g">workshop.</span></h2>
      <p>This site grows as I learn. New tools, better approaches and fresh experiments show up here as they're discovered. Working software can be complete and reliable and still have room to grow; experiments are always labelled, so you know which parts to rely on.</p>
    </div>
    <div class="actions"><a class="btn btn-line" href="grimoire-evolution.html">Recent developments</a><a class="link-arrow" href="grimoire-evolution.html#philosophy">The development philosophy</a></div>
  </div>
</section>

<section class="sec" aria-labelledby="allies-h">''')

edit('grimoire.html', '    <fieldset class="grim-filter">', '''    <p class="evo-link"><a class="link-arrow" href="grimoire-evolution.html">The Evolution Log: what's changed, and why</a></p>
    <fieldset class="grim-filter">''')
