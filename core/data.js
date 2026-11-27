/* Sample data for four countries. Every listing, person, bank rate and figure here is made up for the design preview. */
(function(){
function rng(seed){let s=(seed*9301+49297)%233280;return ()=>{s=(s*9301+49297)%233280;return s/233280}}
window.rng=rng;

/* country settings */
const C={
 ae:{code:'ae',name:'UAE',full:'United Arab Emirates',cur:'AED',unit:'sqft',rentPer:'yr',lang:'English · العربية',
   cities:{'Dubai':[['Downtown Dubai',2900,'apt',[520,300]],['Dubai Marina',2100,'apt',[180,250]],['Palm Jumeirah',3800,'villa',[110,120]],['Business Bay',2000,'apt',[600,360]],['Jumeirah Village Circle',1200,'apt',[300,520]],['Dubai Hills Estate',2300,'villa',[430,470]],['Arabian Ranches',1600,'villa',[380,620]],['Jumeirah Lake Towers',1500,'apt',[230,330]]],
           'Abu Dhabi':[['Saadiyat Island',2600,'villa',[420,180]],['Yas Island',1500,'apt',[650,380]],['Al Reem Island',1400,'apt',[480,300]]],
           'Sharjah':[['Aljada',950,'apt',[480,360]],['Al Majaz',800,'apt',[360,280]]]},
   banks:[['EN','#0D3B66','Emirates NBD','Fixed for 3 years',4.19,25,80,0],['AD','#B3001B','ADCB','Variable · EIBOR + 1.5%',4.35,25,80,0],['FA','#1B4D9B','First Abu Dhabi Bank','Fixed for 5 years',4.49,25,80,0],['DI','#0F6E5C','Dubai Islamic Bank','Islamic Ijara',4.25,25,80,1]],
   loan:{rate:4.2,down:20,term:25,max:30},fees:[['DLD transfer fee',4],['Agent commission',2],['Mortgage registration',.25]],
   trust:'DLD permit on every listing',scheme:'Golden Visa',schemeTxt:'Properties of AED 2M or more can qualify you for a 10-year Golden Visa.',
   landmarks:['Dubai Mall','DXB Airport','Dubai Marina Mall','DIFC'],schools:['GEMS Wellington Academy','Dubai British School','Kings School Al Barsha'],
   phone:'+971 50 000 0000',regulator:'RERA',areaWord:'community'},
 sa:{code:'sa',name:'KSA',full:'Saudi Arabia',cur:'SAR',unit:'sqm',rentPer:'yr',lang:'English · العربية',
   cities:{'Riyadh':[['Al Malqa',7400,'villa',[420,160]],['Hittin',8200,'villa',[300,220]],['Al Narjis',6100,'villa',[560,140]],['Al Yasmin',6800,'villa',[520,240]],['KAFD',14500,'apt',[460,360]],['Al Olaya',11000,'apt',[420,430]]],
           'Jeddah':[['Obhur',6900,'villa',[260,160]],['Al Shati',9200,'apt',[300,320]],['Al Rawdah',7000,'apt',[480,360]]],
           'Khobar':[['Al Khobar Corniche',6500,'apt',[520,300]],['Al Aqrabiyah',4800,'villa',[400,420]]]},
   banks:[['RJ','#1C3F94','Al Rajhi Bank','Islamic · Murabaha',5.2,25,90,1],['SN','#00704A','Saudi National Bank','Islamic · fixed 5 years',5.35,25,90,1],['RB','#2E3192','Riyad Bank','Islamic · Ijara',5.45,25,85,1],['AL','#8C1D40','Alinma Bank','Islamic · Ijara',5.5,25,85,1]],
   loan:{rate:5.3,down:10,term:25,max:30},fees:[['Real estate transaction tax',5],['Brokerage',2.5]],
   trust:'REGA licence on every listing',scheme:'Sakani',schemeTxt:'First-time Saudi buyers can get Sakani support on the down payment and profit rate.',
   landmarks:['Kingdom Centre','KAFD','King Khalid Airport','Riyadh Park'],schools:['Kingdom Schools','British International School Riyadh','Al Rowad International'],
   phone:'+966 55 000 0000',regulator:'REGA',areaWord:'district'},
 pk:{code:'pk',name:'Pakistan',full:'Pakistan',cur:'PKR',unit:'sqft',rentPer:'mo',lang:'English · اردو',
   cities:{'Lahore':[['DHA Phase 6',47e5,'house',[560,360]],['Bahria Town',34e5,'house',[180,560]],['Johar Town',40e5,'house',[320,380]],['Gulberg III',20000,'apt',[520,240]],['Model Town',62e5,'house',[430,470]],['Lake City',28e5,'house',[120,640]],['DHA Phase 9 Prism',19e5,'plot',[880,300]]],
           'Karachi':[['Clifton',22000,'apt',[360,520]],['DHA Phase 8',55e5,'house',[420,600]],['Bahria Town Karachi',24e5,'house',[760,200]]],
           'Islamabad':[['F-11',72e5,'house',[360,200]],['DHA Phase 2',38e5,'house',[620,420]],['Gulberg Greens',17000,'apt',[700,300]]]},
   banks:[['MB','#0E7C66','Meezan Bank','Islamic · Diminishing Musharakah',12.9,25,70,1],['HB','#00796B','HBL','Fixed for 3 years',13.2,25,75,0],['UB','#1565C0','UBL','Floating · KIBOR + 2%',13.5,20,70,0],['BA','#B71C1C','Bank Alfalah','Islamic option',13.7,20,65,1]],
   loan:{rate:13.5,down:30,term:20,max:25},fees:[['Stamp duty and CVT',3],['Agent commission',1],['Society transfer fee',.5]],
   trust:'Checked against society records',scheme:'Instalments',schemeTxt:'Many new projects let you book with 20 to 30% and pay the rest in quarterly instalments.',
   landmarks:['Liberty Market','Allama Iqbal Airport','Emporium Mall','Arfa Tower'],schools:['Lahore Grammar School','Beaconhouse School','Aitchison College'],
   phone:'0300 000 0000',regulator:'LDA / CDA',areaWord:'society'},
 us:{code:'us',name:'USA',full:'United States',cur:'USD',unit:'sqft',rentPer:'mo',lang:'English · Español',
   cities:{'Austin, TX':[['Zilker',720,'house',[360,420]],['Mueller',520,'house',[560,220]],['East Austin',560,'house',[620,360]],['Downtown Austin',780,'apt',[480,330]]],
           'Miami, FL':[['Brickell',690,'apt',[560,380]],['Coconut Grove',820,'house',[420,520]],['Coral Gables',760,'house',[300,480]]],
           'Seattle, WA':[['Ballard',640,'house',[260,180]],['Capitol Hill',700,'apt',[520,300]],['Queen Anne',730,'house',[380,240]]]},
   banks:[['WF','#B31E1E','Wells Fargo','30-year fixed',6.38,30,97,0],['CH','#117ACA','Chase','30-year fixed',6.42,30,97,0],['RK','#1E2A5A','Rocket Mortgage','30-year fixed',6.29,30,97,0],['ZH','#006AFF','Basera Home Loans','30-year fixed',6.21,30,97,0]],
   loan:{rate:6.3,down:20,term:30,max:30},fees:[['Closing costs',3],['Title insurance',.5]],
   trust:'MLS data refreshed every 15 minutes',scheme:'Down payment help',schemeTxt:'First-time buyers may qualify for state down payment assistance programs.',
   landmarks:['Downtown','Airport','University','Hospital'],schools:['Lincoln Elementary','Roosevelt Middle School','Jefferson High School'],
   phone:'(555) 000-0000',regulator:'MLS',areaWord:'neighborhood'}};
window.COUNTRIES=C;window.CC=['ae','sa','pk','us'];

/* agents and agencies */
window.AGENTS={
 ae:[['OH','Omar Haddad','Marina Bay Realty',142,6,4.9],['PN','Priya Nair','Skyline Homes Dubai',118,9,4.9],['JC','James Carter','Palm Living',96,12,4.8],['FM','Fatima Al Mansoori','Desert Rose Properties',88,7,4.9]],
 sa:[['AQ','Abdullah Al Qahtani','Najd Real Estate',74,10,4.8],['NH','Noura Al Harbi','Riyadh Key Homes',69,8,4.9],['FO','Faisal Al Otaibi','Red Sea Properties',55,14,4.7],['SG','Sara Al Ghamdi','Eastern Gate Realty',48,11,4.8]],
 pk:[['AS','Ayesha Siddiqui','Crescent Realty',46,8,4.9],['HQ','Hamza Qureshi','Canal View Estates',31,15,4.8],['BA','Bilal Ahmed','Independent agent',18,22,4.7],['SK','Sana Khan','Prime Homes',27,11,4.8]],
 us:[['EJ','Emily Johnson','Hill Country Realty',58,5,4.9],['ML','Marcus Lee','Bayfront Realty',47,9,4.8],['SM','Sofia Martinez','Sunset Homes',52,7,4.9],['DK','David Kim','Emerald City Realty',39,12,4.8]]};
window.AGENT_COLORS=[['#E11D2E','#8E1020'],['#2B2D42','#545780'],['#E07A2F','#A0501A'],['#5B5FC7','#383B8A']];

/* new projects */
window.PROJECTS={
 ae:[['Marina Crest Residences','Dubai Marina','Dubai','Crestline Developers',1450000,'60/40',62,'Q4 2027','apt'],['Hills Grove Villas','Dubai Hills Estate','Dubai','Greenline Properties',4200000,'70/30',35,'Q2 2028','villa'],['Saadiyat Shore','Saadiyat Island','Abu Dhabi','Pearl Coast Developers',2900000,'50/50',18,'Q1 2029','villa']],
 sa:[['Malqa Gardens','Al Malqa','Riyadh','Najd Development',2600000,'Sakani eligible',48,'Q3 2027','villa'],['KAFD Sky Residences','KAFD','Riyadh','Capital Towers',1850000,'30/70',27,'Q4 2028','apt'],['Obhur Bay Villas','Obhur','Jeddah','Red Sea Homes',3400000,'40/60',55,'Q2 2027','villa']],
 pk:[['Lake City Residences','Lake City','Lahore','Canal Developers',9500000,'25% + 12 quarterly',64,'Dec 2028','plot'],['Gulberg Heights','Gulberg III','Lahore','Skyline Group',18000000,'30% + 12 quarterly',42,'Jun 2028','apt'],['Clifton Towers','Clifton','Karachi','Seaview Builders',31000000,'30% + 12 quarterly',23,'Dec 2029','apt']],
 us:[['The Mueller Commons','Mueller','Austin, TX','Lone Star Builders',549000,'From $549K · move-in ready',100,'Now','house'],['Brickell One','Brickell','Miami, FL','Biscayne Partners',875000,'20% deposit',58,'Q3 2027','apt'],['Ballard Row','Ballard','Seattle, WA','Sound Homes',995000,'10% deposit',71,'Q1 2027','house']]};

/* listings */
const TYPES={apt:['Apartment','Penthouse'],villa:['Villa','Townhouse'],house:['House','House'],plot:['Plot','Plot']};
const L=[];let id=1;
CC.forEach((cc,ci)=>{const c=C[cc];Object.keys(c.cities).forEach(city=>{c.cities[city].forEach((a,ai)=>{const [area,ppu,kind,xy]=a;
 for(let k=0;k<2;k++){const R=rng(ci*997+ai*31+k*7+city.length);const rent=k===1&&kind!=='plot';
  const type=kind==='plot'?'Plot':TYPES[kind][R()>.82?1:0];
  let beds=type==='Plot'?0:kind==='apt'?1+Math.floor(R()*3):3+Math.floor(R()*3);
  if(type==='Penthouse')beds=Math.max(3,beds);
  let size,price;
  if(cc==='pk'&&kind!=='apt'){const marla=[5,7,8,10,20][Math.floor(R()*5)];size=marla*225;price=Math.round(ppu*marla*(.9+R()*.25)/1e5)*1e5}
  else{size=cc==='sa'?(kind==='apt'?80+Math.round(R()*140):280+Math.round(R()*420)):cc==='us'?(kind==='apt'?650+Math.round(R()*900):1400+Math.round(R()*1900)):(kind==='apt'?650+Math.round(R()*1600):2400+Math.round(R()*4200));
   if(type==='Penthouse')size=Math.round(size*1.8);price=Math.round(size*ppu*(.92+R()*.2)/1000)*1000}
  if(rent){price=cc==='pk'?Math.round(price*.0045/5000)*5000:cc==='us'?Math.round(price*.0055/50)*50:Math.round(price*.058/1000)*1000}
  const offplan=!rent&&(cc==='ae'||cc==='sa')&&R()>.68;
  L.push({id:id++,c:cc,city,area,kind,type,purpose:rent?'rent':'buy',price,beds,baths:type==='Plot'?0:Math.max(1,beds+(R()>.5?1:0)),size,
   year:type==='Plot'?null:offplan?null:2008+Math.floor(R()*17),offplan,handover:offplan?['Q4 2026','Q2 2027','Q4 2027','Q3 2028'][Math.floor(R()*4)]:null,
   furnished:kind==='apt'&&R()>.5,verified:R()>.25,owner:R()>.75,hot:R()>.62,cut:R()>.78?Math.round(2+R()*6):0,open:R()>.7,tour:R()>.4,video:R()>.55,
   days:1+Math.floor(R()*40),agent:Math.floor(R()*4),x:Math.min(940,Math.max(60,xy[0]+(k?60:-30)+R()*40)),y:Math.min(660,Math.max(60,xy[1]+(k?40:-20)+R()*40)),
   views:200+Math.floor(R()*1800),saves:10+Math.floor(R()*300),plotNo:type==='Plot'?String.fromCharCode(65+Math.floor(R()*20))+'-'+(100+Math.floor(R()*400)):null,
   pets:R()>.5,parking:1+Math.floor(R()*3),pool:kind!=='apt'?R()>.4:R()>.7,view:['City','Sea','Park','Garden','Community'][Math.floor(R()*5)],
   permit:cc==='ae'?String(7100000000+Math.floor(R()*899999999)):cc==='sa'?'REGA '+(1200000000+Math.floor(R()*99999999)):null,
   hoa:cc==='us'&&kind==='apt'?250+Math.floor(R()*450):cc==='us'?Math.floor(R()*120):0,ppu,seed:id*13})}})})});
window.LISTINGS=L;

/* formatting */
window.money=function(cc,v,full){const c=C[cc];if(cc==='pk'){if(v>=1e7)return 'PKR '+(v/1e7).toFixed(2).replace(/\.?0+$/,'')+' Cr';if(v>=1e5)return 'PKR '+(v/1e5).toFixed(1).replace(/\.0$/,'')+' Lakh';return 'PKR '+Math.round(v).toLocaleString('en-US')}
 const sym=cc==='us'?'$':c.cur+' ';if(full)return sym+Math.round(v).toLocaleString('en-US');if(v>=1e6)return sym+(v/1e6).toFixed(v>=1e7?1:2).replace(/\.?0+$/,'')+'M';if(v>=1e4)return sym+Math.round(v/1e3)+'K';return sym+Math.round(v).toLocaleString('en-US')};
window.price=function(l){return money(l.c,l.price)+(l.purpose==='rent'?(C[l.c].rentPer==='yr'?' / yr':' / mo'):'')};
window.sizeTxt=function(l){if(l.c==='pk'&&l.kind!=='apt'){const m=Math.round(l.size/225);return m>=20?(m/20)+' Kanal':m+' Marla'}return Math.round(l.size).toLocaleString('en-US')+' '+(C[l.c].unit)};
window.perUnit=function(l){if(l.purpose==='rent')return '';if(l.c==='pk'&&l.kind!=='apt')return money('pk',l.price/(l.size/225))+' / marla';const u=C[l.c].unit;return money(l.c,l.price/l.size,true)+' / '+u};
window.title=function(l){const b=l.type==='Plot'?sizeTxt(l)+' plot':l.beds+'-bed '+l.type.toLowerCase();return (l.offplan?'Off-plan ':'')+b+' in '+l.area};
window.estimate=function(l){const k=1+((l.id*37)%9-4)/100;return Math.round(l.price*k)};
window.rentEst=function(l){if(l.purpose==='rent')return l.price;return l.c==='pk'?l.price*.0045:l.c==='us'?l.price*.0055:l.price*.058};
})();
