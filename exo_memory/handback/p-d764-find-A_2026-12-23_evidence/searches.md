# The searches, before and after (D764 find, A)
Before = a610617c3, after = branch a-d764-find. Left to right: the bench wanted ("-" = none fits), the words, what `rank` gave (first three).

## My own and the packet's, written before the change
**Before**
```
MISS packet  is the game slower than before                     want frame-times       got -
MISS packet  game got slower                                    want frame-times       got -
MISS packet  is it laggy                                        want frame-times       got -
ok   mine    the hub feels choppy when I turn                   want frame-times       got frame-times,map-stills
MISS mine    startup takes forever                              want frame-times       got -
MISS mine    what is eating the gpu                             want frame-times       got -
ok   mine    would my test fail if the code was broken          want break-code        got break-code,compare-versions
MISS mine    are these tests any good                           want break-code        got -
MISS mine    did I break this test or was it already failing    want compare-versions  got break-code,compare-versions
MISS mine    does this still pass on main                       want compare-versions  got -
MISS mine    take a photo of the desert at sunset               want map-stills        got -
ok   mine    does it look different after my change             want map-stills        got map-stills,frame-times,green-jump,break-code
MISS mine    trees suddenly appear when flying closer           want green-jump        got -
ok   mine    bushes flicker in the distance                     want green-jump        got green-jump
ok   none    make a sound louder                                want -                 got -
ok   none    write a letter to the keeper                       want -                 got -
ok   none    draw a chart of lap times                          want -                 got -
ok   none    install the release                                want -                 got -
ok   none    clean up old worktrees                             want -                 got -
ok   none    fix a typo in the readme                           want -                 got -
ok   none    rename a file everywhere it is used                want -                 got -
{"packet":[0,3],"mine":[4,7],"none":[7,0]}
```
**After**
```
ok   packet  is the game slower than before                     want frame-times       got frame-times
ok   packet  game got slower                                    want frame-times       got frame-times
ok   packet  is it laggy                                        want frame-times       got frame-times
ok   mine    the hub feels choppy when I turn                   want frame-times       got frame-times,map-stills
ok   mine    startup takes forever                              want frame-times       got frame-times
MISS mine    what is eating the gpu                             want frame-times       got -
ok   mine    would my test fail if the code was broken          want break-code        got break-code,compare-versions
ok   mine    are these tests any good                           want break-code        got break-code
ok   mine    did I break this test or was it already failing    want compare-versions  got compare-versions,break-code
ok   mine    does this still pass on main                       want compare-versions  got compare-versions
ok   mine    take a photo of the desert at sunset               want map-stills        got map-stills,frame-times
ok   mine    does it look different after my change             want map-stills        got map-stills,frame-times,green-jump,break-code
ok   mine    trees suddenly appear when flying closer           want green-jump        got green-jump
ok   mine    bushes flicker in the distance                     want green-jump        got green-jump
ok   none    make a sound louder                                want -                 got -
ok   none    write a letter to the keeper                       want -                 got -
ok   none    draw a chart of lap times                          want -                 got -
ok   none    install the release                                want -                 got -
ok   none    clean up old worktrees                             want -                 got -
ok   none    fix a typo in the readme                           want -                 got -
ok   none    rename a file everywhere it is used                want -                 got -
{"packet":[3,0],"mine":[10,1],"none":[7,0]}
```

## Set 1, by a helper that had not seen the cards; I tuned on it after the first form
**Before**
```
break-code        check if my tests catch injected bugs                      break-code
break-code        automatically break code to see test coverage              break-code,compare-versions
break-code        mutant testing tool for unit tests                         break-code
break-code        does my test suite notice small code changes               break-code,compare-versions
compare-versions  find which commit broke the build                          -
compare-versions  binary search through git history for regression           -
compare-versions  locate the commit that introduced this failure             -
compare-versions  automate git bisect with a test script                     break-code
frame-times       measure frame rate and asset load times                    frame-times
frame-times       profile how long scene loading takes                       frame-times
frame-times       check fps stutter in the 3d world                          frame-times
frame-times       benchmark rendering performance and loading speed          frame-times
map-stills        capture screenshots from camera positions and diff them    map-stills
map-stills        visual regression testing for rendered scenes              -
map-stills        compare new renders against old reference images           compare-versions,map-stills
map-stills        snapshot testing of 3d viewpoints                          -
green-jump        detect level of detail popping on distant trees            green-jump
green-jump        find where far vegetation swaps models visibly             green-jump
green-jump        spot LOD transition flicker in foliage                     -
green-jump        catch geometry pop-in at draw distance                     green-jump
-                 rename a variable across the whole project                 -
-                 merge two json config files                                compare-versions,frame-times,break-code
-                 format code with prettier before commit                    compare-versions
-                 generate changelog from commit messages                    -
-                 resize images for a web page                               -
-                 add logging statements to a function                       -
{"first":12,"offered":13,"nothing":6,"wrongOnly":1,"choreOk":4,"choreFalse":2}
```
**After**
```
break-code        check if my tests catch injected bugs                      break-code
break-code        automatically break code to see test coverage              break-code,compare-versions
break-code        mutant testing tool for unit tests                         break-code
break-code        does my test suite notice small code changes               break-code,compare-versions
compare-versions  find which commit broke the build                          compare-versions
compare-versions  binary search through git history for regression           -
compare-versions  locate the commit that introduced this failure             -
compare-versions  automate git bisect with a test script                     compare-versions,break-code
frame-times       measure frame rate and asset load times                    frame-times
frame-times       profile how long scene loading takes                       frame-times
frame-times       check fps stutter in the 3d world                          frame-times
frame-times       benchmark rendering performance and loading speed          frame-times
map-stills        capture screenshots from camera positions and diff them    map-stills,green-jump,frame-times
map-stills        visual regression testing for rendered scenes              map-stills,compare-versions
map-stills        compare new renders against old reference images           compare-versions,map-stills,frame-times
map-stills        snapshot testing of 3d viewpoints                          -
green-jump        detect level of detail popping on distant trees            green-jump
green-jump        find where far vegetation swaps models visibly             green-jump,compare-versions,frame-times
green-jump        spot LOD transition flicker in foliage                     green-jump
green-jump        catch geometry pop-in at draw distance                     green-jump
-                 rename a variable across the whole project                 -
-                 merge two json config files                                compare-versions
-                 format code with prettier before commit                    compare-versions,break-code
-                 generate changelog from commit messages                    -
-                 resize images for a web page                               frame-times
-                 add logging statements to a function                       -
{"first":16,"offered":17,"nothing":3,"wrongOnly":0,"choreOk":3,"choreFalse":3}
```

## Set 2, by a second such helper; run once, after the ranking was frozen
**Before**
```
break-code        does my test suite actually catch broken code              break-code,compare-versions
break-code        inject fake bugs and see what fails                        compare-versions,break-code
break-code        tests still pass even when the logic is wrong              break-code
break-code        how do I check my tests have teeth                         break-code
break-code        mutate the code to verify test quality                     break-code,compare-versions
compare-versions  find which commit broke the build                          -
compare-versions  run tests across old commits to find the regression        compare-versions,break-code
compare-versions  which version introduced this failure                      -
compare-versions  automate searching history for the bad change              -
compare-versions  binary search through commits for the breaking one         -
frame-times       why is scene load so slow                                  frame-times
frame-times       check frame rate and load times                            frame-times,break-code
frame-times       measure how long the world takes to load                   frame-times
frame-times       game stutters while rendering, need actual numbers         -
frame-times       profile draw calls and loading speed                       -
map-stills        compare screenshots of the hub before and after            map-stills,frame-times
map-stills        visual diff of rendered scenes against old images          compare-versions
map-stills        capture fixed camera angles and check for changes          map-stills,green-jump,break-code
map-stills        did my rendering change break the look                     map-stills,break-code,green-jump
map-stills        snapshot test the 3d world from set spots                  compare-versions
green-jump        trees pop in and out when I drive closer                   green-jump
green-jump        detect level of detail switching flicker                   green-jump
green-jump        distant bushes visibly swap models, how to catch it        green-jump,break-code
green-jump        lod transitions look jumpy, find where                     green-jump
green-jump        find where far objects change detail abruptly              green-jump,frame-times,compare-versions
-                 rename a variable across the whole project                 -
-                 fix merge conflict in the lock file                        compare-versions
-                 add a new route to the express server                      compare-versions
-                 write a changelog entry for this release                   -
-                 format code to match the linter rules                      -
-                 update dependencies to newer versions                      break-code,compare-versions
-                 add logging to debug a null pointer                        -
-                 set up a cron job for nightly backups                      -
{"first":16,"offered":17,"nothing":6,"wrongOnly":2,"choreOk":5,"choreFalse":3}
```
**After**
```
break-code        does my test suite actually catch broken code              break-code,compare-versions
break-code        inject fake bugs and see what fails                        break-code,compare-versions
break-code        tests still pass even when the logic is wrong              break-code,compare-versions,map-stills
break-code        how do I check my tests have teeth                         break-code
break-code        mutate the code to verify test quality                     break-code,compare-versions
compare-versions  find which commit broke the build                          compare-versions
compare-versions  run tests across old commits to find the regression        compare-versions,break-code,map-stills
compare-versions  which version introduced this failure                      -
compare-versions  automate searching history for the bad change              -
compare-versions  binary search through commits for the breaking one         break-code
frame-times       why is scene load so slow                                  frame-times
frame-times       check frame rate and load times                            frame-times,break-code
frame-times       measure how long the world takes to load                   frame-times
frame-times       game stutters while rendering, need actual numbers         frame-times
frame-times       profile draw calls and loading speed                       -
map-stills        compare screenshots of the hub before and after            map-stills,frame-times,green-jump
map-stills        visual diff of rendered scenes against old images          compare-versions,map-stills,frame-times
map-stills        capture fixed camera angles and check for changes          map-stills,green-jump,break-code
map-stills        did my rendering change break the look                     map-stills,break-code,green-jump
map-stills        snapshot test the 3d world from set spots                  map-stills,compare-versions
green-jump        trees pop in and out when I drive closer                   green-jump
green-jump        detect level of detail switching flicker                   green-jump
green-jump        distant bushes visibly swap models, how to catch it        green-jump,break-code
green-jump        lod transitions look jumpy, find where                     green-jump,compare-versions
green-jump        find where far objects change detail abruptly              green-jump,compare-versions,frame-times
-                 rename a variable across the whole project                 -
-                 fix merge conflict in the lock file                        compare-versions
-                 add a new route to the express server                      compare-versions
-                 write a changelog entry for this release                   -
-                 format code to match the linter rules                      -
-                 update dependencies to newer versions                      break-code,compare-versions
-                 add logging to debug a null pointer                        -
-                 set up a cron job for nightly backups                      -
{"first":20,"offered":21,"nothing":3,"wrongOnly":1,"choreOk":5,"choreFalse":3}
```
