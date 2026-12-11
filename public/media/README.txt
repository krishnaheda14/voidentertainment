DROP YOUR PHOTOS AND VIDEOS HERE
================================

venues/   -> photos per venue. The lead photo is <slug>.jpg (this is the
             one the admin panel's upload replaces); extra slideshow photos
             are <slug>-2.jpg, <slug>-3.jpg ... and are listed in the
             venue's `images` array in src/data/site.js. Slugs:
             mercii, belmarose, alta-stella, bar-bank, baglami, onrique,
             bastian-beach, megumi, all-saints, linking-house
             Recommended: 1600px wide, JPG, under 400 KB each.

reels/    -> cover stills for the Instagram reels strip, named
             <reel-code>.jpg (the code is the part after /reel/ in the
             reel's link). The list lives in `reels` in src/data/site.js.

gallery/  -> poster stills for the "Past nights" wall:
             nye-bastian.jpg
             onrique-012.jpg
             baglami-bolly.jpg
             mercii-low.jpg
             holi-bastian.jpg
             Recommended: 1600x1000, JPG, under 400 KB each.

videos/   -> aftermovie MP4s if you are self-hosting them.
             Keep each file under ~15 MB or use YouTube instead
             (set `youtube: 'VIDEO_ID'` in src/data/site.js).

You do NOT have to add any of these to launch. Missing files fall back to a
generated gradient tile labelled "Photo pending" — nothing breaks.
