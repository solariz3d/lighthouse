# lay-out.sh <T-180 checkout> <show folder>: puts the page together where he opens it (the cars, pictures.js are made by pack-car.cjs and round.cjs)
set -e; here=$(cd "$(dirname "$0")" && pwd); mkdir -p "$2/app/lib" "$2/app/home/drive" "$2/app/themes/tex"
cp "$here"/{index.html,paint.css,numbers.js,gl.js,designs.js,paint.js,tour.js} "$2/"
cp -r "$1/app/lib/tokens.css" "$1/app/lib/chrome.css" "$1/app/lib/fonts" "$2/app/lib/"; cp "$1/app/home/home.css" "$2/app/home/"; cp "$1/app/home/drive/drive.css" "$2/app/home/drive/"; cp "$1/app/themes/hub.css" "$2/app/themes/"; cp "$1/app/themes/tex/hub.png" "$2/app/themes/tex/"
