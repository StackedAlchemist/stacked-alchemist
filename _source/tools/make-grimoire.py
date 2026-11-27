# Production (release 1): builds _source/pages/grimoire.html. Posts stay on the standalone Grimoire site and are linked out.
# Builds src/grimoire.html from the Grimoire's posts.json so titles, subtitles and excerpts stay verbatim.
import json, html, datetime
posts = json.load(open('C:/dev/sa2-build/_source/data/grimoire-posts.json', encoding='utf-8'))
CW = {  # proposed content notes; wording is the owner's call
    'why-i-actually-built-this': 'childhood hardship, pregnancy loss and grief',
    'why-im-building-vault': 'pregnancy loss and grief',
}
CAT = {'fiction': 'Fiction', 'poetry': 'Poetry', 'reflection': 'Reflection', 'devjournal': 'Dev journal', 'mission': 'Mission Journal'}
order = ['the-bound-soul-prologue', 'why-i-started-coding', 'why-i-actually-built-this', 'why-im-building-vault', 'salvation', 'religion']
by = {p['id']: p for p in posts}
e = html.escape
assert set(order) == set(by), set(by) ^ set(order)
FILTERS = [('all', 'All'), ('fiction', 'Fiction · Winglord Saga'), ('poetry', 'Poetry'), ('reflection', 'Reflections'), ('devjournal', 'Dev journals'), ('mission', 'Mission Journal')]
HEAD = {'all': 'All writing', 'fiction': 'Fiction and the Winglord Saga', 'poetry': 'Poetry', 'reflection': 'Reflections', 'devjournal': 'Dev journals', 'mission': 'The Mission Journal'}
EMPTY = {'fiction': 'No fiction has been published yet.', 'poetry': 'No poetry has been published yet.', 'reflection': 'No reflections have been published yet.', 'devjournal': 'No dev journals have been published yet.', 'mission': 'No Mission Journal entries yet. This is where the residential community research will be documented as it happens: feasibility, land, design, costs, nonprofit formation and funding, including the mistakes and revisions. Nothing appears here until it is real.'}
def keys(p):
    k = {p['category']}
    if 'winglord' in ' '.join(p.get('tags', [])) or p['category'] == 'fiction':
        k.add('fiction')
    return ' '.join(sorted(k))
cards = []
for pid in order:
    p = by[pid]
    d = datetime.date.fromisoformat(p['date']).strftime('%b %-d, %Y') if False else datetime.date.fromisoformat(p['date']).strftime('%b %d, %Y').replace(' 0', ' ')
    cat = CAT.get(p['category'], p['category'].title())
    if 'winglord' in ' '.join(p.get('tags', [])):
        cat += ' · The Winglord Saga'
    href = 'https://the-grimoire-vert.vercel.app/post.html?id=' + pid
    body = (f'<details class="cw"><summary>Content note: {CW[pid]}. Show the summary.</summary><div class="cw-body">{e(p["excerpt"])}<p class="read-on"><a class="link-arrow" href="{href}">Read it on the Grimoire ↗</a></p></div></details>'
            if pid in CW else f'<p class="ex">{e(p["excerpt"])}</p><p class="read-on"><a class="link-arrow" href="{href}">Read it on the Grimoire ↗</a></p>')
    cards.append(f'''      <article class="post" data-cat="{keys(p)}">
        <p class="meta"><span class="cat">{e(cat)}</span><span>{d}</span><span>{p["readTime"]} min</span></p>
        <h3>{e(p["title"]) if pid in CW else f'<a href="{href}">' + e(p["title"]) + '</a>'}</h3><p class="sub">{e(p["subtitle"])}</p>
        {body}
      </article>''')
page = '''<!-- {"title":"The Grimoire · Writing by Billy Williams","desc":"Fiction, poetry, reflections and dev journals by Billy Williams, including the Winglord Saga. Personal pieces carry content notes.","active":"grimoire","grim":true,"body":"grim"} -->

<section class="grim-hero" aria-labelledby="ph">
  {{pic name="sigil" alt="" sizes="100vw" eager}}
  <div class="wrap">
    <p class="eyebrow" style="justify-content:center">The Grimoire</p>
    <h1 id="ph">Stories behind <span class="g">the creator.</span></h1>
    <p>Fiction, poetry, reflections, dev journals and the Mission Journal. Personal pieces open with a content note, so you choose what to read.</p>
    <fieldset class="grim-filter">
      <legend>Show</legend>
      <div class="opts">
''' + ''.join(f'''        <input type="radio" name="gf" id="gf-{k}" value="{k}"{' checked' if k == 'all' else ''}><label for="gf-{k}">{e(v)}</label>
''' for k, v in FILTERS) + '''      </div>
    </fieldset>
    <script src="/assets/js/grimoire-filter.js" defer></script>
  </div>
</section>

<section class="sec grim" aria-labelledby="sh-h">
  <div class="wrap">
    <h2 id="sh-h" class="sr-only">''' + ''.join(f'<span class="gh" data-for="{k}">{v}</span>' for k, v in HEAD.items()) + '''</h2>
    <div class="posts">
''' + '\n'.join(cards) + '\n' + ''.join(f'      <p class="grim-empty" data-for="{k}">{v} Choose All to see every entry.</p>\n' for k, v in EMPTY.items()) + '''    </div>
    <div style="max-width:1040px;margin:0 auto"><span class="rn">Titles, subtitles and excerpts are verbatim from the Grimoire's posts.json, original punctuation included. AI attribution appears on a piece only after Billy confirms what, if anything, AI contributed; none is confirmed yet, so none is shown. Content-note wording is proposed. Old Vercel URLs will redirect here. Filtering works in this mockup without JavaScript (native radio buttons and CSS); the production build uses real category pages, see the founder acceptance notes.</span></div>
  </div>
</section>
'''
open('C:/dev/sa2-build/_source/pages/grimoire.html', 'w', encoding='utf-8').write(page)
print('grimoire.html written with', len(cards), 'posts')
