# the hidden checks of the last build, one after another. $1: which
cd Z:/consonance/b-d990; tasklist | grep -iE "^(acs|t180)" && exit 5
E=${2:-new-hub3}
FLY='(async()=>{const k=(c,t)=>window.dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true,cancelable:true}));document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"F7",key:"F7",bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,1500));document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyS",key:"s",bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,1200));document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyS",key:"s",bubbles:true}));})()'
BUILD='(async()=>{document.querySelector(".tab[data-tab=build]").click();const s=(ms)=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<60;i++){await s(250);const f=document.getElementById("builder-frame"),d=f&&f.contentDocument;const b=d&&[...d.querySelectorAll("button")].filter(x=>x.offsetParent&&!x.disabled&&/^(Extend|Add)\b/.test(x.textContent.trim()));if(b&&b.length){b[0].click();await s(2500);console.log("graphics: pressed "+b[0].textContent.trim());setTimeout(()=>{navigator.gpu.requestAdapter=async()=>null;HTMLCanvasElement.prototype.getContext=()=>null;document.querySelector("t180-world")._lost("test","made on purpose");},4500);return;}}console.log("graphics: no button to extend with")})()'
case $1 in
 moves) bash run.sh h_moves $E --moves 30 --gap 900 --wait 35 --most 90;;
 fly) bash run.sh h_fly3 $E --moves 6 --wait 35 --most 90 "--args=--in-process-gpu" "--stand=$FLY";;
 build) bash run.sh h_build2 $E --moves 9 --gap 3000 --wait 35 --most 95 "--stand=$BUILD";;
 fall) bash run.sh h_fall $E --moves 6 --fall yes --backs 2 --gap 6000 --wait 35 --most 110;;
esac >/dev/null 2>&1
echo "== $1"; grep -v "^$\|^Message\|^Reason" h_fly3/look.log | cut -c1-430
