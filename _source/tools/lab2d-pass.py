# Creative Lab 2D-default (founder direction, Nov 27): the Lab now opens in 2D for every visitor and invites them
# into the 3D hall by choice. The Home band (shown only when creativeLabPublic is true) is updated to match, and its
# separate "2D gallery" link is dropped: /creative-lab/ is now the 2D Lab itself.
P = 'C:/dev/sa2-build/_source/pages/'
def edit(name, old, new):
    t = open(P + name, encoding='utf-8').read(); assert t.count(old) == 1, (name, old[:70])
    open(P + name, 'w', encoding='utf-8').write(t.replace(old, new)); print('edited', name)

edit('index.html',
     '<p>An immersive 3D showroom of website concepts, kept separate so this site stays fast. Prefer something lighter? The 2D gallery shows the same work on any device.</p>',
     '<p>A showroom of website concepts, kept separate so this site stays fast. It opens in a light 2D view that works on any device, then invites you into the immersive 3D hall when you want to go further.</p>')
edit('index.html',
     '<a class="link-arrow" href="https://stackedalchemist.dev/creative-lab/gallery.html">2D gallery</a>', '')
