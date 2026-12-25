cd C:/consonance-scratch/e-d814-out/proof; export NODE_NO_WARNINGS=1 KEPT_DIR=C:/consonance-scratch/e-d814-out/proof/kept; M=C:/consonance-scratch/e-d803-farcars; B=C:/consonance-scratch/e-d812-whole
node rows.mjs $M page main.json
node rows.mjs $B worker kept.json
node compare.cjs main.json kept.json
node rows.mjs $M page plant.json plant; node compare.cjs main.json plant.json
# one byte of each kept file changed on the disk: it must be worked out again, and be the same
node -e "const fs=require('fs');for(const f of ['desert-first','desert-sides']){const p=process.env.KEPT_DIR+'/kept-world/'+f,h=fs.openSync(p,'r+'),b=Buffer.alloc(1);fs.readSync(h,b,0,1,2e8+77);b[0]^=4;fs.writeSync(h,b,0,1,2e8+77);fs.closeSync(h)}"
node rows.mjs $B worker mended.json; node compare.cjs main.json mended.json
# cut to half, as a page closed or a disk full would leave it
node -e "const fs=require('fs');for(const f of ['desert-first','desert-sides'])fs.truncateSync(process.env.KEPT_DIR+'/kept-world/'+f,1e8)"
node rows.mjs $B worker cut.json; node compare.cjs main.json cut.json
