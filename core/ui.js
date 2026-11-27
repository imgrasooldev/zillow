/* Shared shell for the three design variations: themes, headers, footers, cards, flags, skylines and maps. */
(function(){
const Q=new URLSearchParams(location.search);
const V=window.V=+(window.FORCE_V||Q.get('v')||1);window.CCODE=(location.hash.match(/^#\/(ae|sa|pk|us)/)||[0,'ae'])[1];window.CX=COUNTRIES[window.CCODE];
const THEMES={
 1:{name:'Souk Red',p:'#D7141A',p2:'#A30E14',ink:'#1F2428',m:'#6A737B',l:'#E6E9EC',bg:'#FFFFFF',surface:'#FFFFFF',tint:'#F5F6F7',soft:'#FDECEC',ok:'#13A36B',f:'Mulish',fh:'Mulish',fhw:800,r:8,fonts:'Mulish:wght@400;500;600;700;800;900'},
 2:{name:'Oasis Green',p:'#1E9E63',p2:'#0F5B4A',ink:'#1F2A26',m:'#66746D',l:'#E3E8E5',bg:'#FFFFFF',surface:'#FFFFFF',tint:'#F3F7F5',soft:'#E6F6EE',ok:'#1E9E63',f:'Lato',fh:'Lato',fhw:900,r:10,fonts:'Lato:wght@400;700;900'},
 3:{name:'Atlas Night',p:'#E9B949',p2:'#7C93FF',ink:'#E9EDF6',m:'#98A2BC',l:'#232D45',bg:'#0A0F1E',surface:'#121A2E',tint:'#18213A',soft:'#2A2614',ok:'#4ADE9A',f:'Manrope',fh:'Fraunces',fhw:600,r:18,fonts:'Manrope:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,500;9..144,600'},
 4:{name:'Terracotta Sand',p:'#C65A2E',p2:'#1F6F6B',ink:'#2B1E16',m:'#7A6A5E',l:'#EADFD3',bg:'#FBF7F1',surface:'#FFFFFF',tint:'#F4ECE2',soft:'#FBE9DF',ok:'#2E8B57',f:'DM Sans',fh:'DM Serif Display',fhw:400,r:14,fonts:'DM+Sans:wght@400;500;700;800&family=DM+Serif+Display'},
 5:{name:'Aurora Bento',p:'#6D4AFF',p2:'#FF6B4A',ink:'#151233',m:'#6B6889',l:'#E7E4F5',bg:'#F7F6FD',surface:'#FFFFFF',tint:'#EFECFB',soft:'#ECE7FF',ok:'#16A34A',f:'Plus Jakarta Sans',fh:'Instrument Serif',fhw:400,r:16,fonts:'Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1'},
 6:{name:'Startup Pakistan',p:'#E7B10A',p2:'#B8860B',ink:'#F5F5F5',m:'#A3A3A3',l:'#262626',bg:'#0B0B0B',surface:'#141414',tint:'#1A1A1A',soft:'#2A220A',ok:'#34D399',f:'Inter',fh:'Montserrat',fhw:800,r:14,fonts:'Inter:wght@400;500;600;700;800&family=Montserrat:wght@700;800;900'},
 7:{name:'Cobalt Market',p:'#2453FF',p2:'#0B1B4D',ink:'#14182B',m:'#5E6680',l:'#E3E7F0',bg:'#FFFFFF',surface:'#FFFFFF',tint:'#F4F6FB',soft:'#EAF0FF',ok:'#0E9F6E',f:'Nunito Sans',fh:'Poppins',fhw:700,r:10,fonts:'Nunito+Sans:wght@400;600;700;800;900&family=Poppins:wght@600;700;800'},
 8:{name:'Nova',p:'#4F46E5',p2:'#06B6D4',ink:'#0B0B1A',m:'#5B5F77',l:'#E6E8F0',bg:'#FAFAFD',surface:'#FFFFFF',tint:'#F2F3F9',soft:'#EEF0FF',ok:'#10B981',f:'Inter',fh:'Sora',fhw:700,r:16,fonts:'Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800'}};
const T=window.TH=THEMES[V];
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family='+T.fonts+'&display=swap';document.head.appendChild(lk);
const R=document.documentElement.style;Object.entries({p:T.p,p2:T.p2,ink:T.ink,m:T.m,l:T.l,bg:T.bg,surface:T.surface,tint:T.tint,soft:T.soft,ok:T.ok,r:T.r+'px'}).forEach(([k,v])=>R.setProperty('--'+k,v));
R.setProperty('--f','"'+T.f+'",system-ui,sans-serif');R.setProperty('--fh','"'+T.fh+'",system-ui,sans-serif');R.setProperty('--fhw',T.fhw);
R.setProperty('--onp',V===3||V===6?'#1A1405':'#FFFFFF');R.setProperty('--pill',V===1||V===2||V===7?'8px':'999px');
document.documentElement.classList.add('v'+V);

/* icons */
const ic=(d,x)=>'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(x||'')+'<path d="'+d+'"/></svg>';
window.I={home:ic('M4 11l8-6 8 6v9H4zM10 20v-5h4v5'),bed:ic('M3 18v-8m0 4h18v4m0-4v-2a3 3 0 0 0-3-3h-7v5'),bath:ic('M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2zM6 12V6a2 2 0 0 1 4 0'),area:ic('M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5'),heart:ic('M12 20.5s-6.8-4.3-9.2-8.3C1 9 2.6 5.3 6.1 5.1c2.2-.1 3.9 1.1 5.9 3.3 2-2.2 3.7-3.4 5.9-3.3 3.5.2 5.1 3.9 3.3 7.1-2.4 4-9.2 8.3-9.2 8.3z'),pin:ic('M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z','<circle cx="12" cy="9.5" r="2.4"/>'),check:ic('M5 12.5l4.5 4.5L19 7'),arrow:ic('M5 12h14M13 6l6 6-6 6'),search:ic('M16.5 16.5L21 21','<circle cx="11" cy="11" r="7"/>'),shield:ic('M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4'),bank:ic('M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18'),cal:ic('M4 10h16M9 3v4M15 3v4','<rect x="4" y="5" width="16" height="15" rx="2"/>'),chat:ic('M4 5h16v11H10l-6 4z'),bell:ic('M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0'),user:ic('M4 20c0-4 4-6 8-6s8 2 8 6','<circle cx="12" cy="8" r="4"/>'),grid:ic('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),list:ic('M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'),map:ic('M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14'),phone:ic('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z'),mail:ic('M4 6h16v12H4zM4 7l8 6 8-6'),spark:ic('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'),trend:ic('M3 17l5-5 4 3 8-8M15 7h5v5'),build:ic('M6 20V4h12v16M9 8h2M13 8h2M9 12h2M13 12h2M10 20v-3h4v3'),key:ic('M14 10h7M18 10v3','<circle cx="9" cy="10" r="5"/>'),tag:ic('M3 12V4h8l9 9-8 8z','<circle cx="7.5" cy="8.5" r="1.5"/>'),cube:ic('M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5'),play:ic('M8 5l11 7-11 7z'),doc:ic('M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6'),car:ic('M5 16V11l2-5h10l2 5v5M5 16h14M7 19v-3M17 19v-3'),walk:ic('M13 4.5a1.5 1.5 0 1 1 0 .01M10 21l2-6 3 3v3M9 11l3-3 3 3 3 1M12 8l-1 7'),bike:ic('M5 17a3 3 0 1 0 0-.01M19 17a3 3 0 1 0 0-.01M5 17l4-7h6l4 7M9 10l3 7M14 6h3'),bus:ic('M6 17V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v11M6 12h12M8 20v-3M16 20v-3'),school:ic('M3 9l9-5 9 5-9 5zM7 11v5c3 2 7 2 10 0v-5'),drop:ic('M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z'),fire:ic('M12 21c4 0 7-3 7-7 0-4-3-6-4-9-2 2-2 4-3 5-1-2-2-3-3-4-1 3-4 5-4 8 0 4 3 7 7 7z'),sun:ic('M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2',`<circle cx="12" cy="12" r="4"/>`),plus:ic('M12 5v14M5 12h14'),filter:ic('M4 5h16M7 12h10M10 19h4'),draw:ic('M4 20l4-1 11-11-3-3L5 16zM14 6l3 3'),wa:ic('M4 20l1.5-4A8 8 0 1 1 8 19zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1 0-3-2-3-3l1-1-1-2z'),compare:ic('M8 4v16M16 4v16M4 8h8M12 16h8'),eye:ic('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z','<circle cx="12" cy="12" r="3"/>'),globe:ic('M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18','<circle cx="12" cy="12" r="9"/>'),star:ic('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z')};

/* flags (simple drawings) */
window.flag=function(cc,w){w=w||22;const h=Math.round(w*.68);const f={
 ae:'<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.7" fill="#00732F"/><rect y="13.3" width="30" height="6.7" fill="#000"/><rect width="8" height="20" fill="#FF0000"/>',
 sa:'<rect width="30" height="20" fill="#006C35"/><path d="M8 8h14M9 11.5h12" stroke="#fff" stroke-width="1.2"/><path d="M9 14.5h13l-1.5 1" stroke="#fff" stroke-width="1"/>',
 pk:'<rect width="30" height="20" fill="#01411C"/><rect width="7.5" height="20" fill="#fff"/><circle cx="19" cy="10" r="5" fill="#fff"/><circle cx="20.5" cy="8.8" r="4.4" fill="#01411C"/><path d="M22.5 6.2l.6 1.6 1.7.1-1.3 1 .5 1.7-1.5-1-1.4 1 .4-1.7-1.3-1 1.7-.1z" fill="#fff"/>',
 us:'<rect width="30" height="20" fill="#fff"/>'+[0,2,4,6,8,10,12].map(k=>'<rect y="'+(k*20/13)+'" width="30" height="'+(20/13)+'" fill="#B22234"/>').join('')+'<rect width="13" height="10.8" fill="#3C3B6E"/>'}[cc];
 return '<svg class="flag" width="'+w+'" height="'+h+'" viewBox="0 0 30 20" style="border-radius:3px;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.12)">'+f+'</svg>'};

/* property picture */
window.img=function(l,o){o=o||{};return art({id:l.seed||l.id,type:l.kind==='apt'?'Apartment':l.kind==='plot'?'Plot':'House',plotNo:l.plotNo},o)};

/* country skyline silhouettes */
window.skyline=function(cc,W,H,c1,c2,win){const R=rng(cc.charCodeAt(0)*7);let s='',x=-20;
 while(x<W){const w=34+R()*60,h=H*(.18+R()*.38);s+='<rect x="'+x+'" y="'+(H-h)+'" width="'+w+'" height="'+h+'" fill="'+c1+'"/>';x+=w+5}
 const m=W*.62,b=H;
 if(cc==='ae'){s+='<path fill="'+c2+'" d="M'+(m-26)+' '+b+'L'+(m-14)+' '+(b-H*.55)+'L'+(m-6)+' '+(b-H*.72)+'L'+(m-2)+' '+(b-H*.95)+'L'+m+' '+(b-H*1.05)+'L'+(m+2)+' '+(b-H*.95)+'L'+(m+6)+' '+(b-H*.72)+'L'+(m+14)+' '+(b-H*.55)+'L'+(m+26)+' '+b+'Z"/>';
  s+='<path fill="'+c2+'" d="M'+(W*.3)+' '+b+'V'+(b-H*.5)+'Q'+(W*.3+40)+' '+(b-H*.62)+' '+(W*.3+70)+' '+(b-H*.4)+'V'+b+'Z"/>'}
 if(cc==='sa'){s+='<path fill="'+c2+'" d="M'+(m-30)+' '+b+'L'+(m-20)+' '+(b-H*.8)+'Q'+m+' '+(b-H*1.02)+' '+(m+20)+' '+(b-H*.8)+'L'+(m+30)+' '+b+'Z"/><ellipse cx="'+m+'" cy="'+(b-H*.78)+'" rx="12" ry="'+H*.09+'" fill="'+c1+'"/>';
  s+='<rect x="'+(W*.32)+'" y="'+(b-H*.6)+'" width="40" height="'+H*.6+'" fill="'+c2+'"/><path fill="'+c2+'" d="M'+(W*.32)+' '+(b-H*.6)+'L'+(W*.32+20)+' '+(b-H*.72)+'L'+(W*.32+40)+' '+(b-H*.6)+'Z"/>'}
 if(cc==='pk'){s+='<path fill="'+c2+'" d="M'+(m-26)+' '+b+'L'+(m-12)+' '+(b-H*.45)+'L'+(m-8)+' '+(b-H*.85)+'L'+(m-4)+' '+(b-H*.92)+'L'+m+' '+(b-H*1.02)+'L'+(m+4)+' '+(b-H*.92)+'L'+(m+8)+' '+(b-H*.85)+'L'+(m+12)+' '+(b-H*.45)+'L'+(m+26)+' '+b+'Z"/>';
  const dx=W*.28;s+='<rect x="'+(dx-70)+'" y="'+(b-H*.32)+'" width="140" height="'+H*.32+'" fill="'+c2+'"/><path fill="'+c2+'" d="M'+(dx-30)+' '+(b-H*.32)+'Q'+dx+' '+(b-H*.62)+' '+(dx+30)+' '+(b-H*.32)+'Z"/>'+[-60,60].map(o=>'<path fill="'+c2+'" d="M'+(dx+o-14)+' '+(b-H*.32)+'Q'+(dx+o)+' '+(b-H*.48)+' '+(dx+o+14)+' '+(b-H*.32)+'Z"/><rect x="'+(dx+o+(o<0?-26:20))+'" y="'+(b-H*.6)+'" width="6" height="'+H*.6+'" fill="'+c2+'"/>').join('')}
 if(cc==='us'){[[m-60,.7],[m-20,.86],[m+24,.62],[m+60,.76]].forEach(t=>{s+='<rect x="'+t[0]+'" y="'+(b-H*t[1])+'" width="36" height="'+H*t[1]+'" fill="'+c2+'"/><path fill="'+c2+'" d="M'+t[0]+' '+(b-H*t[1])+'L'+(t[0]+18)+' '+(b-H*t[1]-16)+'L'+(t[0]+36)+' '+(b-H*t[1])+'Z"/>'});
  s+='<path d="M'+(W*.12)+' '+(b-H*.18)+'Q'+(W*.3)+' '+(b-H*.42)+' '+(W*.45)+' '+(b-H*.18)+'" stroke="'+c2+'" stroke-width="5" fill="none"/>'}
 if(win){const R2=rng(5);for(let k=0;k<160;k++)s+='<rect x="'+R2()*W+'" y="'+(H*.45+R2()*H*.52)+'" width="3" height="4" fill="'+win+'" opacity="'+(.3+R2()*.6)+'"/>'}
 return s};

/* stylised city map with price pins */
window.mapSVG=function(cc,list,opt){opt=opt||{};const W=1000,H=700;let s='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">';
 const land=(V===3||V===6)?'#141C30':'#EEF1EA',blk=(V===3||V===6)?'#1B2440':'#FFFFFF',park=(V===3||V===6)?'#183327':'#D3EBD3',road=(V===3||V===6)?'#0F1628':'#E4E8E1',water=(V===3||V===6)?'#13294A':'#BFDDF2',lab=(V===3||V===6)?'#6C7896':'#8A948C';
 s+='<rect width="'+W+'" height="'+H+'" fill="'+land+'"/>';
 for(let x=0;x<11;x++)for(let y=0;y<8;y++){const pk=(x*7+y*3)%11===0;s+='<rect x="'+(x*92+6)+'" y="'+(y*90+6)+'" width="80" height="78" rx="9" fill="'+(pk?park:blk)+'"/>'}
 if(cc==='ae')s+='<path d="M-10 0H180Q120 200 90 360T60 720H-10Z" fill="'+water+'"/><path d="M120 120c40-20 80-10 90 20s-30 50-60 40-60-40-30-60z" fill="'+water+'"/>';
 if(cc==='sa')s+='<path d="M-20 420C200 380 380 470 560 430S880 360 1020 400" stroke="'+water+'" stroke-width="22" fill="none"/>';
 if(cc==='pk')s+='<path d="M-20 110C200 170 360 60 560 170S860 430 1020 360" stroke="'+water+'" stroke-width="16" fill="none"/>';
 if(cc==='us')s+='<path d="M-20 560C220 520 360 640 600 560S900 470 1020 500" stroke="'+water+'" stroke-width="26" fill="none"/>';
 s+='<rect x="0" y="'+(H*.42)+'" width="'+W+'" height="14" fill="'+road+'"/><rect x="'+(W*.48)+'" y="0" width="14" height="'+H+'" fill="'+road+'"/>';
 if(opt.zone)s+='<path d="'+opt.zone+'" fill="'+T.p+'" fill-opacity=".1" stroke="'+T.p+'" stroke-width="2.5" stroke-dasharray="8 6"/>';
 const lbl={ae:['DUBAI MARINA','DOWNTOWN','SHEIKH ZAYED RD'],sa:['AL MALQA','KAFD','KING FAHD RD'],pk:['LAHORE CANAL','GULBERG','MAIN BOULEVARD'],us:['RIVER','DOWNTOWN','I-35']}[cc];
 s+='<text x="40" y="'+(H*.42-8)+'" font-family="'+T.f+'" font-size="12" font-weight="700" letter-spacing="2" fill="'+lab+'">'+lbl[2]+'</text><text x="'+(W*.55)+'" y="80" font-family="'+T.f+'" font-size="12" font-weight="700" letter-spacing="2" fill="'+lab+'">'+lbl[1]+'</text>';
 list.forEach((l,i)=>{const t=money(l.c,l.price).replace(/^(AED|SAR|PKR) /,''),w=t.length*8.2+22,on=opt.active===l.id;const bg=on?T.p:((V===3||V===6)?'#121A2E':'#fff'),fg=on?((V===3||V===6)?'#1A1405':'#fff'):T.ink;
  s+='<g transform="translate('+l.x+' '+l.y+')"><path d="M-6 -1L0 7L6 -1Z" fill="'+bg+'"/><rect x="'+(-w/2)+'" y="-30" width="'+w+'" height="29" rx="'+(V===1?7:14.5)+'" fill="'+bg+'" stroke="'+((V===3||V===6)?'#2A3555':'#D5DAD6')+'"/><text y="-11" text-anchor="middle" font-family="'+T.f+'" font-weight="800" font-size="13" fill="'+fg+'">'+t+'</text>'+(l.hot?'<circle cx="'+(w/2-3)+'" cy="-28" r="5" fill="#F5A524" stroke="#fff" stroke-width="2"/>':'')+'</g>'});
 return s+'</svg>'};

/* header */
const NAV=['Buy','Rent','Off-Plan','New Projects','Commercial','Sold','Home Loans','Agents','Market'];
window.header=function(active){active=active||'Buy';const cs=CC.map(k=>'<span class="cty '+(k===CCODE?'on':'')+'">'+flag(k,20)+COUNTRIES[k].name+'</span>').join('');
 if(V===1)return '<div class="vbar">'+I.shield+' Join us in building a safer community. Get verified to boost your credibility with buyers and agents. <span>Verify now</span></div><header class="h1"><div class="w hrow"><div class="logo">basera<i></i></div><div class="cpick">'+flag(CCODE,20)+'<b>'+CX.name+'</b><span>▾</span></div>'+
  '<div class="util">'+[[I.bell,'Notifications'],[I.search,'My Searches'],[I.heart,'Favorites'],[I.chat,'Chats'],[I.doc,'My Ads'],[I.cal,'Tours']].map(u=>'<span>'+u[0]+u[1]+'</span>').join('')+'</div><span class="lg">Log in or sign up</span><span class="cta">Place Your Ad</span></div>'+
  '<nav class="cbar"><div class="w">'+NAV.map(n=>'<span class="'+(n===active?'on':'')+'">'+n+(n==='Off-Plan'||n==='Home Loans'?'<em>NEW</em>':'')+'</span>').join('')+'</div></nav></header>';
 if(V===2)return '<header class="h2"><div class="w hrow"><div class="logo"><i></i>basera</div><nav>'+['Find my Agent','Sell My Property','Estimate','Transactions','New Projects','Home Loans','Market'].map(n=>'<span class="'+(n===active?'on':'')+'">'+n+'</span>').join('')+'</nav><div class="cpick">'+flag(CCODE,20)+'<b>'+CX.name+'</b>▾</div><span class="lg">Sign up or Log in</span></div></header>';
 return '<header class="h3"><div class="w hrow"><div class="logo">Basera<i>.</i></div><nav class="glass">'+['Buy','Rent','New Projects','Home Loans','Sell','Agents','Market'].map(n=>'<span class="'+(n===active?'on':'')+'">'+n+'</span>').join('')+'</nav><div class="cseg">'+CC.map(k=>'<span class="'+(k===CCODE?'on':'')+'">'+flag(k,18)+'</span>').join('')+'</div><span class="lg">Sign in</span><span class="cta">List property</span></div></header>'};

window.footer=function(){const col=(t,a)=>'<div><h4>'+t+'</h4>'+a.map(x=>'<span>'+x+'</span>').join('')+'</div>';
 return '<footer class="ft"><div class="w fg"><div><div class="logo">'+(V===3?'Basera<i>.</i>':V===2?'<i></i>basera':'basera<i></i>')+'</div><p class="m">Homes, plots and rentals in the UAE, Saudi Arabia, Pakistan and the USA, with a fair price for every address.</p><div class="apps"><span>App Store</span><span>Google Play</span><span>AppGallery</span></div></div>'+
 col('Countries',CC.map(k=>flag(k,16)+' '+COUNTRIES[k].full))+col('Buy and rent',['Homes for sale','Homes for rent','Off-plan and new projects','Commercial','Land and plots','Sold homes'])+col('Tools',['Home value estimate','Buy Ability','Mortgage calculator','Rent vs buy','Market reports','Map search'])+col('Company',['About us','Careers','Help centre','Contact us','Terms','Privacy'])+
 '</div><div class="w fb"><span>Design preview. All listings, prices, people and bank rates are sample data.</span><span>© 2026 Basera · English · العربية · اردو</span></div></footer>'};

/* listing card */
window.card=function(l,o){o=o||{};const C2=COUNTRIES[l.c];const badges=[l.verified?'<span class="bdg v">'+I.check+(l.c==='ae'?'DLD verified':l.c==='sa'?'REGA':'Verified')+'</span>':'',l.offplan?'<span class="bdg o">Off-plan</span>':'',l.hot&&!l.offplan?'<span class="bdg h">'+(l.purpose==='rent'?'Renting':'Selling')+' fast</span>':'',l.cut?'<span class="bdg c">Price cut '+l.cut+'%</span>':''].filter(Boolean).slice(0,2).join('');
 return '<div class="card '+(o.cls||'')+'"><div class="im">'+img(l,o.night?{night:true}:{})+'<div class="bdgs">'+badges+'</div><span class="hrt">'+I.heart+'</span><div class="med">'+(l.tour?'<span>'+I.cube+'3D</span>':'')+(l.video?'<span>'+I.play+'Video</span>':'')+'<span>'+(8+l.id%24)+' photos</span></div></div>'+
 '<div class="bd"><div class="pr"><b>'+price(l)+'</b>'+(perUnit(l)?'<span>'+perUnit(l)+'</span>':'')+'</div><div class="ti">'+title(l)+'</div><div class="ar">'+I.pin+l.area+', '+l.city+'</div>'+
 '<div class="sp">'+(l.type==='Plot'?'<span>'+I.area+sizeTxt(l)+'</span><span>Plot '+l.plotNo+'</span>':'<span>'+I.bed+l.beds+'</span><span>'+I.bath+l.baths+'</span><span>'+I.area+sizeTxt(l)+'</span>')+'</div>'+
 (o.foot!==false?'<div class="cf"><span class="ag">'+(l.owner?'Owner':AGENTS[l.c][l.agent][2])+'</span><span>'+(o.footR||('Est. '+money(l.c,estimate(l))))+'</span></div>':'')+'</div></div>'};

window.pick=function(cc,f,n){return LISTINGS.filter(l=>l.c===cc&&(!f||f(l))).slice(0,n||8)};
})();

