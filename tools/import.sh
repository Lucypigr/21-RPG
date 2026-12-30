#!/bin/bash
set -eu
convert assets/forest.png -quality 92 public/forest.webp
i=0
for region in 398x384+0+0 385x384+400+0 380x384+790+0 380x384+1180+0 390x384+1590+0 400x400+0+390 370x400+404+390 350x400+778+390 420x400+1132+390 410x400+1570+390; do
convert assets/cast.png -crop "$region" +repage -channel A -alpha on -fx 'g>0.42 && g>1.38*max(r,b)?0:1' +channel -trim +repage -filter box -resize 144x144 -gravity south -background none -extent 148x148 public/$i.png
i=$((i+1))
done
