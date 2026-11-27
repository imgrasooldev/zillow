/* house illustrations (from the kit) */
(function(){
let uid=0;
const SK=[['#BFDDF6','#FDF1E2'],['#F9C9A6','#FDEFE2'],['#B9D9EE','#EEF6F3'],['#D9D2F2','#FBEFE8'],['#BFE3E0','#F6F3E6'],['#FAC4B4','#FDEBDD']];
const FAC=[{w:'#FBFAF7',w2:'#E4DFD4',t:'#23272B',a:'#A8744A',a2:'#7C5332'},{w:'#F3EADB',w2:'#D6C6AB',t:'#3A322A',a:'#62786B',a2:'#46584E'},{w:'#F4F5F6',w2:'#CDD3D8',t:'#1E2428',a:'#B98A5C',a2:'#8C6540'},{w:'#F8EEE2',w2:'#E0CDB9',t:'#2D2521',a:'#B56A48',a2:'#8A4D32'}];
window.art=function(l,o){o=o||{};const id='h'+(++uid),Rr=rng(l.id*13+7),N=!!o.night;
 const S=o.sky||(N?['#131A3A','#3D3470']:SK[l.id%SK.length]);const F=FAC[l.id%FAC.length];
 const W1=N?'#444456':F.w,W2=N?'#2B2B3A':F.w2,TR=N?'#101018':F.t;
 let s='<svg class="art" viewBox="'+(o.vb||'0 0 400 250')+'" preserveAspectRatio="'+(o.par||'xMidYMid slice')+'" xmlns="http://www.w3.org/2000/svg"><defs>'+
 '<linearGradient id="'+id+'s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+S[0]+'"/><stop offset="1" stop-color="'+S[1]+'"/></linearGradient>'+
 '<linearGradient id="'+id+'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+W1+'"/><stop offset="1" stop-color="'+W2+'"/></linearGradient>'+
 '<linearGradient id="'+id+'g" x1="0" y1="0" x2="1" y2="1">'+(N?'<stop offset="0" stop-color="#FFE2A6"/><stop offset="1" stop-color="#F3A04E"/>':'<stop offset="0" stop-color="#274355"/><stop offset=".5" stop-color="#7FA3B8"/><stop offset="1" stop-color="#2B4352"/>')+'</linearGradient>'+
 '<linearGradient id="'+id+'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(N?'#1D2B26':'#A9CF93')+'"/><stop offset="1" stop-color="'+(N?'#141C1B':'#86B576')+'"/></linearGradient>'+
 '<linearGradient id="'+id+'d" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="'+(N?'#5A4334':F.a)+'"/><stop offset="1" stop-color="'+(N?'#3E2D22':F.a2)+'"/></linearGradient>'+
 '<radialGradient id="'+id+'u"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".95"/><stop offset=".35" stop-color="#FFE9B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="'+id+'t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(N?'#2B4A36':'#6FA867')+'"/><stop offset="1" stop-color="'+(N?'#1B3024':'#3F7A49')+'"/></linearGradient></defs>'+
 '<rect x="-400" y="-300" width="1200" height="650" fill="url(#'+id+'s)"/>';
 const sx=Rr()>.5?320:90;s+='<circle cx="'+sx+'" cy="52" r="70" fill="url(#'+id+'u)"/><circle cx="'+sx+'" cy="52" r="'+(N?13:17)+'" fill="#FFF8E2"/>';
 if(N){for(let i=0;i<34;i++)s+='<circle cx="'+(-100+Rr()*600)+'" cy="'+(Rr()*130-20)+'" r="'+(Rr()*1.1+.3)+'" fill="#fff" opacity="'+(.35+Rr()*.6)+'"/>'}
 else{[[70+Rr()*60,58,34],[250+Rr()*60,36,26]].forEach(c=>{s+='<g fill="#fff" opacity=".75"><ellipse cx="'+c[0]+'" cy="'+c[1]+'" rx="'+c[2]+'" ry="'+c[2]*.32+'"/><ellipse cx="'+(c[0]+c[2]*.4)+'" cy="'+(c[1]-c[2]*.2)+'" rx="'+c[2]*.55+'" ry="'+c[2]*.32+'"/></g>'})}
 s+='<path d="M-400 205Q-200 150 -40 178T230 168T520 176T800 160V260H-400Z" fill="'+(N?'#1A2244':'#9DBFB0')+'" opacity="'+(N?.8:.45)+'"/>';
 for(let i=0;i<11;i++){const cx=-60+i*52+Rr()*20,r=17+Rr()*15;s+='<circle cx="'+cx+'" cy="'+(198-Rr()*10)+'" r="'+r+'" fill="url(#'+id+'t)" opacity="'+(N?.75:.55)+'"/>'}
 s+='<rect x="-400" y="204" width="1200" height="60" fill="url(#'+id+'l)"/>';
 if(l.type==='Plot'){
  s+='<path d="M50 240L120 204H300L360 240Z" fill="#D2BE95"/><path d="M50 240L120 204H300L360 240Z" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/>';
  [[50,240],[120,204],[300,204],[360,240]].forEach(p=>{s+='<rect x="'+(p[0]-2.5)+'" y="'+(p[1]-14)+'" width="5" height="14" fill="#C2412D"/>'});
  s+='<rect x="212" y="150" width="5" height="62" fill="#3A332B"/><rect x="170" y="124" width="90" height="38" rx="4" fill="#fff" stroke="#3A332B" stroke-width="2.5"/><text x="215" y="149" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#12201A">PLOT '+(l.plotNo||'')+'</text>';
 } else if(l.type==='Apartment'){
  s+='<ellipse cx="205" cy="208" rx="150" ry="9" fill="#000" opacity=".16"/><rect x="236" y="62" width="100" height="146" fill="'+(N?'#2A2A3A':'#DCDAD3')+'"/>';
  for(let f=0;f<7;f++)for(let c=0;c<3;c++)s+='<rect x="'+(246+c*30)+'" y="'+(76+f*19)+'" width="21" height="11" rx="1" fill="'+(N&&Rr()>.35?'#FAD08A':'#8FA3AF')+'" opacity=".9"/>';
  s+='<rect x="104" y="30" width="140" height="178" fill="url(#'+id+'w)"/><rect x="98" y="24" width="152" height="8" rx="1" fill="'+TR+'"/>';
  for(let f=0;f<8;f++){s+='<rect x="112" y="'+(42+f*20)+'" width="100" height="13" fill="url(#'+id+'g)"/><path d="M118 '+(55+f*20)+'l16-13h8l-16 13z" fill="#fff" opacity="'+(N?0:.22)+'"/><rect x="108" y="'+(57+f*20)+'" width="108" height="3" rx="1" fill="'+TR+'" opacity=".55"/>'}
  s+='<rect x="218" y="30" width="26" height="178" fill="url(#'+id+'d)"/><rect x="140" y="182" width="56" height="26" fill="'+TR+'"/><rect x="146" y="186" width="44" height="22" fill="url(#'+id+'g)" opacity=".9"/>';
 } else {
  const x0=62+Rr()*14,w=262+Rr()*20,cant=Rr()>.5,ux=cant?x0-14:x0+46,uw=w*.7;
  s+='<ellipse cx="'+(x0+w/2)+'" cy="208" rx="'+w*.6+'" ry="9" fill="#000" opacity=".18"/><rect x="'+x0+'" y="140" width="'+w+'" height="68" fill="url(#'+id+'w)"/>';
  s+='<rect x="'+(x0+16)+'" y="151" width="'+w*.38+'" height="50" fill="'+TR+'"/><rect x="'+(x0+19)+'" y="154" width="'+(w*.38-6)+'" height="44" fill="url(#'+id+'g)"/><path d="M'+(x0+30)+' 198l34-44h14l-34 44z" fill="#fff" opacity="'+(N?0:.2)+'"/><rect x="'+(x0+19+(w*.38-6)/2)+'" y="154" width="2" height="44" fill="'+TR+'"/>';
  s+='<rect x="'+(x0+w*.47)+'" y="158" width="26" height="50" fill="url(#'+id+'d)"/><rect x="'+(x0+w*.62)+'" y="150" width="'+w*.3+'" height="58" fill="'+(N?'#30303E':F.w2)+'"/>';
  for(let k=0;k<6;k++)s+='<rect x="'+(x0+w*.62)+'" y="'+(156+k*9)+'" width="'+w*.3+'" height="1.4" fill="#000" opacity=".12"/>';
  s+='<rect x="'+x0+'" y="140" width="'+w+'" height="7" fill="#000" opacity=".14"/><rect x="'+ux+'" y="80" width="'+uw+'" height="62" fill="url(#'+id+'w)"/><rect x="'+(ux+uw-66)+'" y="80" width="66" height="62" fill="url(#'+id+'d)"/>';
  for(let k=0;k<9;k++)s+='<rect x="'+(ux+uw-62+k*7)+'" y="84" width="1.8" height="54" fill="#000" opacity=".16"/>';
  s+='<rect x="'+(ux+14)+'" y="92" width="'+(uw-98)+'" height="38" fill="'+TR+'"/><rect x="'+(ux+17)+'" y="95" width="'+(uw-104)+'" height="32" fill="url(#'+id+'g)"/><path d="M'+(ux+26)+' 127l24-32h12l-24 32z" fill="#fff" opacity="'+(N?0:.22)+'"/><rect x="'+(ux+17+(uw-104)/2)+'" y="95" width="2" height="32" fill="'+TR+'"/>';
  s+='<rect x="'+(ux-8)+'" y="73" width="'+(uw+16)+'" height="8" rx="1" fill="'+TR+'"/><rect x="'+(x0-8)+'" y="133" width="'+(w+16)+'" height="8" rx="1" fill="'+TR+'"/>';
  if(N)s+='<ellipse cx="'+(x0+19+w*.19)+'" cy="212" rx="'+w*.26+'" ry="9" fill="#F7B55E" opacity=".28"/>';
  s+='<path d="M'+(x0+w*.47-4)+' 208h34l14 44h-70z" fill="'+(N?'#3B3F4A':'#E9E2D4')+'" opacity=".9"/>';
  s+='<rect x="18" y="190" width="'+(x0+w*.6-18)+'" height="20" fill="'+(N?'#34343F':F.w2)+'"/><rect x="'+(x0+w*.6+72)+'" y="190" width="'+(382-(x0+w*.6+72))+'" height="20" fill="'+(N?'#34343F':F.w2)+'"/><rect x="18" y="187" width="364" height="4" fill="'+TR+'" opacity=".9"/><rect x="'+(x0+w*.6)+'" y="190" width="72" height="20" fill="'+TR+'"/>';
  for(let k=0;k<9;k++)s+='<rect x="'+(x0+w*.6+5+k*7.6)+'" y="193" width="1.8" height="15" fill="#fff" opacity=".28"/>';
  s+='<path d="M36 190q-2-26 2-42" stroke="#6B5140" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="38" cy="138" r="22" fill="url(#'+id+'t)"/><circle cx="52" cy="150" r="15" fill="url(#'+id+'t)"/><circle cx="26" cy="152" r="13" fill="url(#'+id+'t)"/>';
  s+='<path d="M362 190q5-40-4-74" stroke="#7A6250" stroke-width="5" fill="none" stroke-linecap="round"/>';
  for(let k=0;k<7;k++){const a=(k*51-20)*Math.PI/180;s+='<path d="M358 116q'+Math.cos(a)*16+' '+(Math.sin(a)*8-8)+' '+Math.cos(a)*30+' '+(Math.sin(a)*14+4)+'" stroke="url(#'+id+'t)" stroke-width="5.5" fill="none" stroke-linecap="round"/>'}
 }
 for(let i=0;i<7;i++){const bx=10+i*62+Rr()*20;s+='<ellipse cx="'+bx+'" cy="'+(l.type==='Plot'?246:214)+'" rx="'+(14+Rr()*8)+'" ry="'+(7+Rr()*3)+'" fill="url(#'+id+'t)"/>'}
 return s+'</svg>'};


})();
