/* b366: the sprite sheets load from web/art/*.js before this script. A copy without them (an old build, a test page) gets empty art, never a crash. */
const DLOGO=window.DLOGO||{}, PXL=window.PXL||{}, PXW=window.PXW||(window.PXW={}); window.PXA=window.PXA||{}; window.PXB=window.PXB||{}; window.PXE=window.PXE||{}; window.PXT=window.PXT||{};
if (!PXW.me_walk && PXW.town0_se_walk){ PXW.me_walk=PXW.town0_se_walk; PXW.me_side=Object.assign({},PXW.town0_se_walk,{n:1}); }   /* your own walker is private (ci/me.bin); a townsperson stands in without it */
