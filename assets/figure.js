// Live wardrobe preview. All drawing coordinates are local to the figure.
// Hair and facial features belong to face, expression and gestures to person.
// Clothing only controls the garments, never the wearer's identity.
window.AtlasFigure = (() => {
  const styles = [
    // Head tilt, torso lean, left/right hand, stride, expression, pose description
    [-8,  3,'hip','across',  'brace','pout','片手を腰に当て、顔をそらして頬を染める'],
    [ 1, -1,'low','back',    'close','calm','背筋を伸ばし、静かに目を細める'],
    [ 9, -4,'low','low',     'tilt','tired','肩の力を抜き、片脚に体重を預ける'],
    [-7,  4,'wave','out',    'kick','joy','大きく手を振り、片足を跳ね上げる'],
    [12, -3,'low','heart',   'toe','wonder','胸に手を添え、不思議そうに首をかしげる'],
    [-9,  5,'hip','cheek',   'cross','wink','頬に指を添え、片目を閉じて笑う'],
    [ 2, -2,'fold','across', 'tilt','sharp','腕を組んで、鋭い目で見つめる'],
    [-6,  1,'meet','meet',   'close','still','前で手を重ね、光を抑えた目で微笑む'],
    [13,  2,'point','low',   'cross','dream','頭を傾け、ふと気づいたように指を立てる'],
    [-3, -2,'heart','out',   'toe','smile','胸元に手を置き、優雅に片足を引く'],
    [ 5, -3,'hip','hip',     'wide','sure','両手を腰に当て、堂々と微笑む'],
    [-6,  4,'out','temple',  'wide','smirk','こめかみに指をかざし、不敵に笑う'],
    [ 8, -3,'hug','hug',     'shy','shy','両手を胸元に寄せ、内股でおずおずと立つ'],
    [-5, -4,'fist','hip',    'step','fang','拳を上げ、片足を踏み出して八重歯を見せる']
  ];
  const alternate=[
    ['fold','across','tilt','腕を組み、頬を膨らませる'],
    ['back','back','toe','手を後ろに回して横目で見る'],
    ['low','temple','cross','眠そうに片手をこめかみに添える'],
    ['fist','fist','wide','両拳を上げ、満面の笑みで応援する'],
    ['meet','meet','shy','手を前で重ね、きょとんと見つめる'],
    ['peace','back','kick','片足を浮かせ、ピースしながらウインクする'],
    ['hip','point','brace','片方の眉を上げ、指を立てて指摘する'],
    ['hug','hug','shy','胸の前で手を寄せてじっと微笑む'],
    ['out','cheek','toe','頬に指を添え、遠くを眺める'],
    ['meet','meet','close','手を揃え、上品な微笑みで立つ'],
    ['out','hip','step','片手を広げ、頼もしく一歩前へ出る'],
    ['point','across','brace','片腕を体の前に置き、指先を高く掲げる'],
    ['back','heart','close','片手で胸を押さえ、少しうつむく'],
    ['hip','peace','kick','片手でピースを作り、足を弾ませる']
  ];
  function pose(person,variation,outfit){
    let [tilt,lean,left,right,feet,mood,note]=styles[+person.no-1];
    if(variation%2){
      [left,right,feet,note]=alternate[+person.no-1];
      tilt=-tilt*.78;lean=-lean;
    }
    if(outfit&&/袴|着物|くるぶし|ロング|ミモレ/.test(outfit.clothes)){
      if(feet==='kick'){
        feet='step';
        note=note.replace('片足を跳ね上げる','軽く一歩踏み出す').replace('片足を浮かせ','片足を引き').replace('足を弾ませる','爪先を外に向ける');
      }
      if(feet==='cross')feet='toe';
    }
    return {tilt,lean,left,right,feet,mood,note};
  }
  const paints={
    'オフホワイト':'#f5ebdc','白':'#fffbf5','黒':'#373346','チャコール':'#505062',
    'ミント':'#8bdecd','若草':'#9bc876','深緑':'#225d56','緑':'#41996b','オリーブ':'#83824c',
    'カーキ':'#7f8357','紺':'#36446b','青':'#4278cd','ブルー':'#639bdd','水色':'#8bc9f0',
    'ラベンダー':'#bea4eb','紫':'#8052a8','モカ':'#946e60','ブラウン':'#81533e','茶':'#905745',
    'くすみピンク':'#ce8696','ライトピンク':'#ffcadb','ピンク':'#f78bae','ローズ':'#d74978',
    'テラコッタ':'#c66946','金':'#e7aa42','黄':'#ffcf53','クリーム':'#ffe8b9','オレンジ':'#fb883b',
    'ワインレッド':'#96304b','臙脂':'#912d4d','赤':'#da3953','ベージュ':'#ddbd96','デニム':'#5279ab',
    'スレートグレー':'#707992','グレー':'#b6bbcc'
  };
  const tones=Object.keys(paints).sort((a,b)=>b.length-a.length);
  const dye=(s,defaultColor)=>paints[tones.find(k=>s.includes(k))]||defaultColor;
  const hairPalette={
    'キャラメル':'#cb7745','銀髪':'#cbcce8','紫がかった黒':'#534063','赤みのある':'#994233',
    '明るい茶':'#c18563','青みがかった':'#323959','黒髪':'#373146','ミント':'#93d6ca',
    '脱色':'#e6c08b','金髪':'#f0be69','紫がかったこげ':'#64475d','こげ茶':'#62403c',
    '栗色':'#a75841','ミルクティー':'#d6a991','ラベンダー':'#b79ada','赤茶':'#ab534a',
    'ワインレッド':'#9f354f','コーラル':'#f67755','水色':'#78c7ee','茶髪':'#945438'
  };
  const irisPalette={'青':'#2673cd','薄紫':'#9b74d5','オレンジ':'#ff8b21','紫':'#8850c6','ローズピンク':'#d82b79','青緑':'#128d93','ワインレッド':'#b32753','琥珀色':'#db8325','赤':'#e5233d','水色':'#51acfa','緑':'#30935d','ピンク':'#f25692','青みがかったグレー':'#708bab','深紅':'#a20e32','ブラウン':'#99492b','オリーブグリーン':'#7f9e34','深緑':'#167352','金色':'#eda524','マゼンタ':'#d32b8c','コーラル':'#ff6755','若草色':'#83b52b','ローズ':'#c62b61','ターコイズ':'#11b8c7'};
  const tone=(c,t)=>'#'+[1,3,5].map((i,j)=>{
    let v=parseInt(c.slice(i,i+2),16);
    return Math.round(v+((t<0?[29,15,44][j]:[255,250,248][j])-v)*Math.abs(t)).toString(16).padStart(2,'0');
  }).join('');
  const ink='#352339',skin='#ffdfcd',shade='#db8f85',none='none';
  const path=(d,fill=none,line=ink,w=1.35,alpha=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'" opacity="'+alpha+'"/>';
  const fill=(d,c,a=1)=>path(d,c,none,0,a);
  const line=(d,c=ink,w=1,a=1)=>path(d,none,c,w,a);
  const oval=(x,y,rx,ry,c,b=none,w=1,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" opacity="'+a+'"/>';
  const disc=(x,y,r,c,b,w,a)=>oval(x,y,r,r,c,b,w,a);
  const group=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';
  const at=(x,y,s,r=0,k=1)=>group('translate('+x+' '+y+') rotate('+r+') scale('+k+')',s);
  const both=fn=>[-1,1].map(side=>group('scale('+side+' 1)',fn(side))).join('');
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(x,y,r,c,b=none)=>path('M'+seq(10,i=>{
    const a=Math.PI*i/5,dist=i%2?r*.47:r;
    return (x+Math.sin(a)*dist)+' '+(y-Math.cos(a)*dist)+' ';
  })+'Z',c,b,.9);
  const bow=(x,y,size,c,r=0)=>at(x,y,both(()=>path('M0 0L12 8L18 30L9 26L5 32Z',tone(c,-.22))+
    path('M0 -4Q28 -23 27 -12L25 8Q25 17 0 5Z',c)+fill('M2 1Q16 -6 23 -3L8 2L22 8Z',tone(c,-.44))+
    line('M7 -5L22 -12',tone(c,.6),1.4))+
    path('M-5 -6Q0 -8 5 -6L5 6Q1 9 -5 6Z',tone(c,.12)),r,size);
  const flower=(x,y,size,c)=>at(x,y,seq(5,i=>group('rotate('+i*72+')',oval(0,-6,4.6,6,c,tone(c,-.3),.6)))+disc(0,0,3.1,'#ffcd65'),0,size);

  function draw(person,face,outfit,variation=0){
    const {tilt,lean,left,right,feet,mood}=pose(person,variation,outfit);
    const id=+face.no,hair=face.hair,acc=face.accessory,clothes=outfit.clothes;
    const petite=[4,6,13,14,16,20,30,33,39,46].includes(id);
    const tall=[2,7,10,11,19,22,26,27,35,43,45,48].includes(id);
    const athletic=[4,11,14,25,26,27,40,48].includes(id);
    const color=hairPalette[Object.keys(hairPalette).find(k=>hair.includes(k))];
    const eye=irisPalette[face.eyes.split('の')[0]];
    const hairDark=tone(color,-.64),hairEdge=tone(color,-.78),shine=tone(color,.52);
    let defs='';
    function gradient(key,colors,dir='v'){
      const type=dir==='r'?'radialGradient':'linearGradient';
      const axis=dir==='v'?'x2="0" y2="1"':dir==='r'?'':'x2="1" y2="0"';
      defs+='<'+type+' id="'+key+'" '+axis+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+type+'>';
      return 'url(#'+key+')';
    }
    const facePaint=gradient('face',['#fff7eb','#ffecdc','#ffd5c7'],'r');
    const locks=gradient('locks',[tone(color,.15),color,tone(color,-.25),id===38?'#ff89ba':tone(color,.22)]);
    const bangs=gradient('fringe',[tone(color,-.14),tone(color,.22),color,tone(color,-.17)]);
    const pupils=gradient('iris',[tone(eye,-.9),tone(eye,-.28),eye,tone(eye,.68)]);
    const blush=gradient('blush',['#f27b7c','#ffb3a2','#ffe5d8'],'r');
    const skinPaint=gradient('skin',[shade,skin,'#fff3e5',skin,'#eab39b'],'h');
    function eyes(side){
      const wink=mood==='wink'&&side===-1, fierce=['pout','sharp','sure','smirk'].includes(mood);
      const low=['tired','calm','sharp'].includes(mood),soft=['wonder','shy','tired','smile'].includes(mood);
      const corner=fierce?-5:soft?3:-1,top=low?0:-8,shift=mood==='pout'?-3:mood==='dream'?3:0;
      const d='M9 1 Q18 '+(top-5)+' 32 '+top+' Q37 '+top+' 40 '+corner+' Q39 12 32 14 Q16 17 9 1Z';
      const brow=fierce?'M8 -11 Q24 -13 40 -23 Q27 -12 10 -8Z':soft?'M8 -20 Q24 -11 39 -15 Q24 -8 9 -17Z':'M9 -15 Q23 -23 39 -17 Q24 -20 10 -12Z';
      let result=fill(brow,hairDark)+line('M13 -7Q26 -15 37 -10','#bd756e',.85);
      if(wink)return result+path('M9 6Q22 -3 37 0L43 -4L40 2L45 2Q26 4 9 6Z',ink);
      defs+='<clipPath id="eye'+side+'">'+fill(d,'white')+'</clipPath>';
      const dark=mood==='still';
      const iris=oval(0,1,11.1,14.4,dark?tone(eye,-.62):pupils,ink,1.3)+oval(0,1,4.7,8,tone(eye,-.83))+
        (!dark?fill('M-9 7 Q-2 12 9 5 Q6 15 0 13 Q-6 14 -9 7',tone(eye,.62),.82)+
        oval(-4*side,-4,3.7,3.1,'#fff')+disc(6*side,4,1.7,'#fff')+disc(-6*side,8,1,'#fff')+
        (mood==='joy'||mood==='dream'?star(2,4,4,'#fffbd5'):''):'');
      result+=fill(d,'#fff')+'<g clip-path="url(#eye'+side+')">'+at(24+side*shift,low?3:0,iris)+fill('M7 -20H43V6Q23 -6 7 5Z','#362038',.14)+'</g>'+
        fill('M8 2 Q19 '+(top-8)+' 36 '+(top-2)+' L43 '+(top-7)+' L41 '+top+' L46 '+(top-2)+' L40 '+(corner+3)+' Q32 '+(top-6)+' 8 2Z',ink)+
        line('M38 7Q36 13 28 14M34 12l2 2M37 10l2 1',ink,1.15)+line('M12 11L16 14','#bc7471',.75);
      return result;
    }
    function expression(){
      const open=['joy','fang'].includes(mood);
      const mouths={pout:'M-7 39Q-4 36 0 37Q3 35 7 38',tired:'M-4 38l9 1',calm:'M-4 38h8',sharp:'M-6 38l12 -1',smirk:'M-8 39Q4 40 10 34',sure:'M-11 35Q0 43 11 35',wink:'M-9 35Q2 43 10 34Q3 50 -9 35Z'};
      let mouth=open?path('M-12 34Q0 37 12 33Q9 48 1 49Q-7 48 -12 34Z','#9e414e','#723442',1)+fill('M-6 44Q0 39 7 43Q1 53 -6 44','#ff9891')+fill('M-11 34Q0 37 11 34L9 37L-9 38Z','#fff'):
        ['shy','dream','wonder'].includes(mood)?oval(0,38,mood==='shy'?2.7:4,mood==='shy'?2:4.4,'#db8586','#8e4d4c',1):
        path(mouths[mood]||'M-8 36Q0 42 8 36',mood==='wink'?'#ee9190':none,'#844443',1.55);
      if(mood==='fang')mouth+=fill('M-9 37L-5 42L-2 37Z','white');
      const hot=['shy','pout'].includes(mood);
      return both(()=>oval(52,11,10,14,skin,shade,1.2))+
        path('M-54 -14Q-51 -56 0 -59Q52 -54 54 -16L49 21C46 37 14 59 1 60C-10 61 -43 40 -48 24Z',facePaint,'#8e5351',1.4)+
        fill('M-49 19Q-44 43 1 59Q-15 59 -43 33Z','#f6b09d')+
        both(s=>oval(32,22,17,8,blush,none,0,hot?.87:.42)+line('M25 20l-3 5M30 20l-3 5M35 19l-3 5M40 18l-3 5','#d65c68',.86,hot?.7:.33)+
          at(0,5,eyes(s))+disc(41,20,1.25,'#fff'))+
        fill('M-1 24l3 -2l-1 4Z','#c57667')+mouth+line('M-3 47l6 0','#fff9f4',1.4);
    }

    // Hair is layered behind the shoulders and in front of the forehead.
    function cascade(x,y,length,width,flow=1){
      let a=path('M0 0C48 -32 68 14 62 62C58 103 100 145 77 198Q74 169 51 157Q72 189 41 225C58 181 5 164 20 116C-3 156 34 179 11 208C20 157 -22 154 -3 89Q13 31 0 0Z',locks,hairEdge)+
        fill('M0 1Q46 36 24 92Q7 128 21 139Q4 130 6 110L1 171Q-12 126 3 62Z',hairDark,.68)+
        fill('M15 2C84 4 35 106 74 119C55 84 83 3 15 2Z',shine,.5)+
        fill('M19 21L57 14L56 26L51 22L48 31L39 26L26 35Z',shine,.48)+
        line('M14 5C79 17 15 81 54 147C79 188 50 221 34 224 M23 2C86 2 46 82 83 119Q115 155 88 179 M9 88C-30 158 36 155 6 202',hairEdge,.85);
      return group('translate('+x+' '+y+') scale('+width/90*flow+' '+length/225+')',a);
    }
    function backHair(){
      let a=oval(0,-5,62,65,hairDark,hairEdge,1.5);
      if(/ロング|ボブ/.test(hair)){
        const len=hair.includes('ボブ')?78:hair.includes('セミ')?151:242;
        a=group('scale(1 '+len/210+')',path('M-52 -12Q-66 16 -65 94Q-69 146 -85 197L-65 175L-71 203L-39 191Q0 210 40 187L68 204L66 178L89 189C59 127 77 18 49 -18Z',hairDark,hairEdge)+
          both(()=>path('M43 -27C79 19 42 98 87 162Q88 195 65 210Q76 184 54 161L46 204Q36 76 43 -27Z',locks,hairEdge)+
            fill('M55 2Q58 114 71 133Q50 134 55 2Z',shine,.4)+
            line('M56 40Q60 124 85 148Q111 177 82 195 M63 99Q94 192 55 209',hairEdge,.95)))+a;
        if([5,17,35,47].includes(id))a+=both(()=>cascade(39,8,235,68));
      }
      if(hair.includes('ツイン'))a+=both(()=>cascade(54,-37,id===39?166:id===15?234:192,78));
      if(hair.includes('ポニー'))a+=cascade(21,id===27?-3:-49,id===27?220:183,102);
      if(hair.includes('サイド'))a+=cascade(42,-32,id===38?199:148,102);
      if(hair.includes('縦ロール'))a+=both(()=>seq(4,i=>at(52+8*Math.sin(i),-32+48*i,
        path('M-4 -8C57 -20 70 25 38 47Q62 50 38 66L-2 48Q-30 13 8 14L28 15Q25 2 -4 -8Z',locks,hairEdge)+
        fill('M2 42Q34 24 51 13L46 33Q21 35 9 50Z',shine,.69)+line('M-9 35Q30 29 47 6',hairEdge,.8),i*5,1.06-.1*i)));
      if(hair.includes('お団子')){
        const bun=path('M-27 0Q-34 -15 -17 -24Q0 -34 18 -25Q34 -15 26 10Q9 33 -16 22Q-30 19 -27 0Z',locks,hairEdge)+
          line('M-26 8Q-21 -24 10 -25M-17 18Q-14 -12 23 -19M-2 21Q0 -4 27 -7',hairDark,1.2)+fill('M-18 -16Q5 -6 22 -17Q2 1 -18 -16Z',shine,.8);
        a+=id===20?both(()=>at(54,-50,bun)):at(20,-57,bun,18,1.06);
      }
      return a;
    }
    function braids(){
      if(!hair.includes('三つ編み'))return '';
      return both(()=>at(47,23,seq(9,i=>at(-i*.7+Math.sin(i*.7)*4,i*12,
        path('M-11 -8Q5 -7 11 8L-3 17Q-14 9 -11 -8Z',locks,hairEdge)+fill('M-9 -4Q4 0 6 8L-2 8Z',shine,.55),i%2?35:-36,1-i*.028))+
        path('M-15 111Q-2 116 0 145Q-16 134 -15 111Z',locks,hairEdge)+bow(-9,111,.43,id===42?'#305299':'#c79060')));
    }
    function fringe(){
      const split=hair.includes('センター'),swept=hair.includes('流した'),rough=hair.includes('ラフ'),short=hair.includes('ショート'),hime=hair.includes('姫カット');
      let a=path('M-55 3C-79 -37 -40 -78 0 -72C51 -76 78 -24 55 9L44 -12Q0 -61 -45 -8Z',bangs,hairEdge);
      const strand=(d,s,light)=>path(d,bangs,hairEdge,1.05)+line(s,hairDark,.9,.85)+fill(light,shine,.48);
      a+=both(()=>short?
        strand('M35 -31Q62 -22 73 13L59 3L68 34L55 21L50 45Q43 6 35 -31Z','M48 -18L54 18','M46 -9L59 0L57 9Z'):
        strand('M37 -43Q67 -25 59 24Q55 50 '+(hime?'57 61L35 58':'68 82Q47 74 44 52')+'Q45 27 40 -1Z','M49 -27Q57 3 50 44M42 -6Q52 20 44 53','M47 -25L56 -14L51 16Z'));
      if(split||swept){
        const k=split?0:hair.includes('大きく')?28:17;
        a+=group('translate('+k+' -1)',group('scale('+((54+k)/54)+' 1)',strand('M6 -55C-1 -24 -16 -18 -46 -10Q-57 -4 -55 20Q-77 -40 -24 -62','M0 -47Q-10 -31 -37 -21Q-50 -16 -53 1M0 -37Q-9 -15 -37 -10','M-7 -44L-20 -25L-23 -34L-34 -25L-47 -27Q-36 -47 -7 -44Z'))+
          group('scale('+((56-k)/56)+' 1)',strand('M5 -54Q12 -19 47 -8L52 14Q76 -35 18 -59','M16 -48Q24 -29 45 -18','M15 -40L36 -27L40 -36Z'))+
          line('M0 -53Q5 -21 -11 -9M7 -51Q6 -19 28 -15',hairDark,.87));
      }else{
        const n=rough?7:8;
        for(let i=0;i<n;i++){
          const x=-49+i*99/n, w=99/n;
          const tip=rough?-4-(i%3)*6:hime?-12:hair.includes('シースルー')?-7:-9-(i%2)*3;
          const v=hair.includes('シースルー')?w*.57:w;
          const dx=x*.42;
          let shape='M'+(x-dx)+' -58Q'+(x-3)+' -42 '+x+' '+tip+'l'+(rough?v+6:v*.78)+' '+(rough?5:1)+'l1 -5l3 4Q'+(x+v-4)+' -34 '+(x+v-dx)+' -56';
          a+=fill(shape,bangs)+line('M'+x+' '+tip+'l'+(rough?v+6:v*.78)+' '+(rough?5:1)+'M'+x+' '+tip+'q-2 -12 '+dx*.23+' -24',hairEdge,.9)+fill('M'+(x+3)+' -31l'+v*.66+' -2l-1 8l-3 -4l-3 4Z',shine,.7);
        }
      }
      a+=fill('M-48 -38Q-18 -75 30 -57Q6 -60 -12 -49L-9 -54Q-23 -45 -33 -40L-31 -46Z',shine,.49)+
        both(()=>line('M11 -65Q49 -56 51 -29M25 -66Q66 -49 68 -6M48 -25Q69 16 57 49',hairEdge,.72,.8));
      if([4,5,9,14,46,49].includes(id))a+=path('M1 -66Q-17 -110 -38 -78Q-16 -101 1 -66Z',color,hairEdge,.9);
      return a;
    }
    function ornaments(){
      let a='';
      if([1,15,16,39].includes(id))a+=both(()=>bow(54,-39,.72,id===15?'#373046':id===16?'#eaaac7':'#ba3154',26));
      if(acc.includes('ヘッドドレス')||acc==='カチューシャ'){
        a+=path('M-58 -17Q-10 -116 58 -17Q-2 -135 -58 -17Z',id===19?'#423549':'#f5eadd');
        if(id!==18)a+=seq(13,i=>group('rotate('+(i*8-48)+')',oval(0,-72,6,9,id===19?'#51415c':'#ffefe2',hairDark,.86)))+both(()=>bow(56,-26,.72,'#993047',25));
      }
      if(acc.includes('リボン'))a+=bow(43,-52,.95,'#a72244',27);
      if(acc.includes('かんざし'))a+=line('M40 -34L76 -62M49 -39L64 -65','#bd8631',3)+line('M66 -44V6M72 -50V-2','#ce4538',2)+disc(66,6,4,'#fde1ae')+flower(55,-37,1.3,id===50?'#e73740':'#ffe4d5');
      if(acc.includes('花'))a+=flower(45,-27,1.2,'#ffb9c9');
      if(acc.includes('ヘアピン')&&!/花|星/.test(acc))a+=at(43,-24,line('M-10 -6H8M-10 0H8','#f7d48c',3)+(acc.includes('クロス')?line('M0 -11v16','#f8db9b',3):''),25);
      if(acc.includes('星'))a+=star(44,-30,12,'#ffdb6e','#a96b32')+star(36,-18,7,'#fff0a0','#a96b32');
      if(acc.includes('ハート'))a+=at(-45,-26,path('M0 9C-23 -4 -6 -17 0 -8C8 -18 19 -5 0 9Z','#fc789e','#992151'),-15);
      if(acc.includes('キャップ'))a+=path('M-62 -21Q-52 -100 20 -77Q57 -67 62 -21Q0 -44 -62 -21Z','#38394b')+
        path('M-60 -23Q0 -46 56 -26L-62 -9Q-96 -9 -60 -23Z','#2b253e')+star(-15,-51,11,'#ffcd65');
      if(acc.includes('ベレー帽'))a+=at(0,-52,path('M-63 21C-96 -28 56 -57 65 -3L61 16Q0 -8 -63 21Z','#8f375a')+line('M-7 -27l-4 -8','#622042',6)+star(39,0,9,'#fcc56e'),-8);
      if(acc.includes('ヘアバンド'))a+=path('M-59 -30Q0 -48 58 -27L59 -16Q0 -34 -59 -20Z','#309365');
      if(acc.includes('絆創膏'))a+=at(-34,26,path('M-9 -3H9V3H-9Z','#f2bc7e','#b38057',.75)+line('M-2 -3V3M2 -3V3','#c07d4a',.8),23);
      if(acc.includes('メガネ'))a+=both(()=>at(25,6,(acc.includes('丸')?disc(0,0,18,none,ink,2.4):path('M-19 -8Q-12 -12 19 -9Q20 9 13 10Q-19 17 -19 -8Z',none,ink,2.3))+line('M6 -8l-12 18','#fff',2,.53)+line('M18 -5l9 -2',ink,2)))+line('M-7 4Q0 1 7 4',ink,2);
      if(acc.includes('眼帯'))a+=line('M-52 0L28 -33M-47 19L-7 32',ink,2)+at(-25,8,path('M-22 -13H18Q21 20 0 17Q-20 16 -22 -13Z','#2c2537')+line('M0 -9v20M-7 -3H7','#fff',1.7),-11);
      if(acc.includes('ヘッドホン')){
        const c=id===37?'#ba6bf7':id===38?'#ff6999':face.color;
        a+=line('M-64 8C-76 -111 76 -111 64 8','#30273f',7)+both(()=>
          (id===37?path('M21 -70L48 -90L56 -44Z',ink)+line('M31 -69L45 -80L51 -56',c,3):'')+
          oval(60,12,11,23,'#31293d',ink,2)+oval(66,12,7,17,c,ink,2)+oval(67,12,4,11,'#56476d'));
      }
      return a;
    }

    const has=re=>re.test(clothes);
    const pieces=clothes.split('、'),item=re=>pieces.find(x=>re.test(x))||'';
    const top=pieces[0],bottom=item(/スカート|パンツ|スキニー|フレアデニム|袴/);
    const sailor=has(/セーラー/),hood=has(/^.*?パーカー/)&&!has(/腰に/),suit=has(/ブレザー|ジャケット/),cardi=has(/カーディガン/);
    const track=has(/ジャージ、|ジャージ\(/),knit=has(/ニット/),tee=has(/Tシャツ|練習着/),goth=has(/レースのワンピース/);
    const kimono=has(/着物/),shrine=has(/緋袴/),hakama=has(/袴/),wrap=kimono||hakama;
    const pants=/パンツ|デニム/.test(bottom),wide=/ワイド|ジャージ|フレアデニム/.test(bottom);
    const short=/ハーフ/.test(bottom),ruffle=has(/フリル|レースの/);
    const first=goth?'#34243f':sailor?'#fffbf5':top.includes('スモック')?'#5c9fa8':dye(top.split('(')[0].replace('白ブラウスに',''),'#fff8ef');
    const second=goth?'#36273d':shrine?'#d63434':kimono?'#a3c983':dye(bottom,'#384165');
    const trim=dye(item(/リボン|ネクタイ|スカーフ/),'#b02948');
    const coat=gradient('coat',[tone(first,-.26),tone(first,.14),first,tone(first,-.07),tone(first,-.32)],'h');
    const skirt=gradient('skirt',[tone(second,-.28),second,tone(second,.17)]);
    const silk=gradient('silk',[tone(trim,.24),trim,tone(trim,-.3)]);
    const hem=hakama||kimono?737:has(/くるぶし/)?724:has(/ロング/)?682:has(/ミモレ/)?618:ruffle?546:536;
    const jacket=cardi||suit||track, oversize=hood||knit||cardi;
    const stance={
      brace:[-51,71],tilt:[-63,27],close:[-21,22],toe:[-14,42],wide:[-84,85],
      step:[-64,44],cross:[17,-30],shy:[-43,40],kick:[-122,21]
    }[feet];
    const drift=feet==='tilt'?-11:feet==='kick'?15:feet==='cross'?6:0;
    const isRaised=feet==='kick';
    function leg(side){
      let x=side===1?stance[1]:stance[0],up=isRaised&&side===-1;
      if(wrap||hem>620)x*=kimono?.49:.76;
      const y=up?657:754;
      let k=feet==='shy'?side*18:side*22+x*.28;
      if(up)k=-37;
      const hip=side*35,high=up?518:551;
      const hose=has(/タイツ/),stocking=dye(item(/ソックス/),'#f8f1e9');
      const shape='M'+(hip-30)+' 360Q'+(hip-44)+' 390 '+(k-20)+' '+(high-10)+'q1 10 -1 20 C'+(k-32)+' '+(high+45)+' '+(x-12)+' '+(y-53)+' '+(x-12)+' '+y+'l24 0 C'+(x+10)+' '+(y-53)+' '+(k+32)+' '+(high+59)+' '+(k+20)+' '+(high+9)+'q-2 -10 1 -24Q'+(hip+36)+' 421 '+(hip+31)+' 360Z';
      const ankles=has(/ハイソックス/)?high+32:has(/ルーズ/)?high+(up?30:70):y-(has(/スポーツ/)?89:53);
      let a=path(shape,hose?'#413749':skinPaint,hose?ink:'#9d5f62',1.25);
      defs+='<clipPath id="leg'+side+'">'+fill(shape,'white')+'</clipPath>';
      a+='<g clip-path="url(#leg'+side+')">'+fill('M-130 365H130V'+(hem+25)+'L-130 '+(hem+2)+'Z',ink,.23)+
        oval(k,high,18,30,hose?'#716881':'#fdb899',none,0,.22);
      const socks=has(/ソックス|足袋/);
      if(socks){
        a+=path('M-175 '+ankles+'H175V800H-175Z',stocking)+line('M-175 '+(ankles+6)+'H175',tone(stocking,-.35),2)+
           line('M'+(k-13)+' '+high+'L'+(x-12)+' '+y,ink,7,.14);
        if(has(/スポーツ/))a+=line('M-175 '+(ankles+13)+'H175M-175 '+(ankles+20)+'H175',first,3);
      }
      a+='</g>';
      if(has(/ルーズ/))a+=seq(6,i=>at(k+(x-k)*(.33+.67*i/5),ankles+i*(y-ankles-10)/5,path('M-25 -9Q-9 -1 25 -8Q30 -1 23 19L-22 24Z','#fcf9f5','#ae9aa6')));
      if(pants){
        if(!short)a='';
        const half=short?high-12:y+7,ankle=short?k:x,sw=wide?37:short?32:16;
        const outer='M'+(hip-34)+' 340Q'+(hip-48)+' 389 '+(k-(wide?39:26))+' '+(high-37)+'L'+(ankle-sw)+' '+half+'q'+sw+' 10 '+sw*2+' 0 L'+(k+(wide?35:22))+' '+(high-37)+'Q'+(hip+35)+' 400 '+(hip+34)+' 340Z';
        a+=path(outer,skirt)+fill('M'+(hip-28)+' 382L'+(k-(wide?39:26))+' '+(high-37)+'L'+(ankle-sw)+' '+half+'l14 -8L'+(k-10)+' '+(high-37)+'Z',ink,.19)+
           line('M'+(hip+side*31)+' 360L'+(k+side*(wide?32:19))+' '+(high-37)+'L'+(ankle+side*(sw-6))+' '+(half-2),track||short?(has(/金のライン/)?'#ffbf55':'#fff7dd'):tone(second,.28),track?6:2)+
           at(ankle,half,fill('M-'+sw+' -18l33 8l-16 -9l20 9l-12 -2l-14 9Z',ink,.25));
        if(bottom.includes('ワイド')&&bottom.includes('カーキ'))a+=at(hip+side*17,450,path('M-15 -23H15V19L0 24L-15 19Z',second)+path('M-16 -24H16V-13L0 -7L-16 -13Z',tone(second,.15))+disc(0,-14,2,'#d9c7a8'));
      }
      const sneaker=has(/スニーカー|厚底シューズ/),boot=has(/ブーツ/),sandal=has(/草履/);
      const leather=dye(item(/ブーツ|スニーカー|シューズ/),'#53343a');
      const shoe=boot?path('M-20 -67L20 -67L16 1L-17 4Z',leather)+line('M-16 -63H18M-12 -12L9 -6',tone(leather,.4),2)+
          seq(5,i=>line('M-6 '+(-58+i*10)+'l15 8m0 -8l-15 8',tone(leather,.54),1.9)):'';
      const flip=feet==='shy'||feet==='cross'?-side:side;
      const bottomShoe=path('M-16 -1Q0 3 14 -3L20 9C28 20 47 19 48 31Q50 42 -9 39L-17 36Z',sandal?'#fff5ee':leather)+
        path('M-17 31Q9 36 48 29L48 37Q26 44 -17 39Z',sneaker?'#fffbef':sandal?'#d4ac69':'#342536')+
        line('M22 19Q30 24 39 24','#fff',3,.38)+line('M-12 6L3 6L10 13',tone(leather,.45),2)+
        (sneaker?seq(3,i=>line('M'+(i*4-1)+' '+(8+i*4)+'l17 -4','#fff',2.3)):sandal?line('M-14 5L19 23L16 10','#e34846',4):
          path('M0 17L17 10L20 15L4 23Z',tone(leather,.24))+disc(5,18,2.6,'#e3b55b'));
      return a+at(x,y,group('scale('+flip+' 1)',shoe+(has(/道着/)?path('M-13 -1Q2 5 12 -2L36 24Q32 40 -12 32Z','#fff9ef'):bottomShoe)),up?48:0);
    }
    function lower(){
      if(pants)return path('M-66 308Q-80 363 -60 403L-10 390L0 376L10 390L65 402L64 313Z',second)+
        line('M-64 366Q-29 365 -34 327M64 366Q29 365 34 327M0 340v39',tone(second,.36),1.25);
      const r=kimono?65:hakama?108:ruffle?145:hem>610?127:117;
      const d='M-58 306Q-77 342 '+(-r)+' '+(hem-14)+'Q0 '+(hem+20)+' '+r+' '+(hem-14)+'Q76 336 58 306Z';
      defs+='<clipPath id="skirtShape">'+fill(d,'white')+'</clipPath>';
      let a=path(d,skirt)+'<g clip-path="url(#skirtShape)">';
      if(has(/チェック/)){
        defs+='<pattern id="check" width="31" height="31" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">'+
          line('M7 0V31M0 9H31',ink,9,.34)+line('M16 0V31M0 18H31','#fff',1.9,.55)+line('M21 0V31M0 22H31',trim,1.4,.85)+'</pattern>';
        a+=fill(d,'url(#check)');
      }
      if(!kimono){
        const n=hakama?8:has(/フレア/)?7:12;
        a+=seq(n,i=>{
          const f=(i+.42)/n*2-1;
          return fill('M'+f*112+' '+(hem+8)+'L'+f*51+' 309L'+(f*r+11)+' '+(hem+8)+'Z',ink,.21)+
            line('M'+f*51+' 309L'+f*r+' '+(hem+8),ink,.95,.53)+
            fill('M'+(f*r+10)+' '+(hem+5)+'L'+(f*51+6)+' 362L'+(f*r+17)+' '+(hem+5)+'Z','#fff',.14);
        });
      }else a+=line('M23 340Q41 441 37 748',tone(second,-.49),2)+seq(14,i=>flower((i*39)%105-52,hem-18-(i%5)*23,.35+(i%4)*.13,i%3?'#fff8ef':'#e5c256'));
      a+=line('M-'+r+' '+(hem-20)+'Q0 '+(hem+12)+' '+r+' '+(hem-20),tone(second,-.37),1.4);
      a+='</g>';
      if(ruffle)a+=seq(3,j=>{
        const width=108+j*18;
        return at(0,hem-115+j*53,seq(18,i=>{
          const t=i/9-1;
          return at(width*t,16*(1-t*t),path('M-5 -13L10 -13L16 14Q6 21 -7 14Z',tone(second,i%2?.05:-.13),tone(second,-.44),1)+
          line('M-6 10Q5 16 15 11','#fff4e2',2,.9),-t*12);
        }));
      });
      if(hakama)a+=line('M0 370L-4 738',tone(second,-.65),2);
      if(has(/エプロン/))a+=path('M-52 306H52L84 502Q0 539 -84 502Z','#fb8941')+path('M-46 393H46L41 448Q0 464 -41 448Z','#f7a663')+line('M-75 491Q0 522 75 491','#ffe6be',6);
      return a;
    }
    const bodyColor=sailor?dye(top,'#343653'):first;
    function topHalf(){
      const length=wrap?323:jacket||hood||knit||tee||has(/スモック/)?369:319;
      const half=oversize?83:70;
      const outline='M-20 158Q-42 162 -63 175L-68 235Q-53 278 -58 299L-'+half+' '+length+'Q-16 '+(length+7)+' 0 '+(length-1)+'Q27 '+(length+7)+' '+half+' '+length+'L57 298Q51 277 68 235L63 175Q47 165 20 158Z';
      let a=path(outline,coat)+both(()=>fill('M60 188Q71 219 60 256L54 245L53 272L33 288L50 270Q58 226 60 188',tone(first,-.36),.7)+
        fill('M52 302L15 294L44 303L18 319L53 311Z',tone(first,-.45),.55)+line('M18 305L39 301',tone(first,.78),1.6));
      a+=path('M-15 129L-17 159L-32 171L0 198L32 171L17 159L15 129Z',skin,'#ac6c63')+fill('M-16 149L-15 131H14L17 161L-16 170Z','#df8b83');
      if(sailor){
        a+=path('M-61 173L-24 160L0 205L24 160L61 173L44 201L0 236L-44 201Z',bodyColor)+
          both(()=>line('M4 226L38 198L56 176M6 220L35 195L52 174','#fff2e5',2));
      }else if(wrap){
        a+=path('M-24 156L51 248L40 265L-39 163Z',tone(first,.55))+path('M24 156L-58 263L-47 276L39 163Z',tone(first,.46))+
          line('M23 163L-54 265',shrine?'#c92645':'#d5ad79',3)+
          path('M-60 262H60L63 326H-63Z',kimono?'#dfa344':second)+line('M-60 299H60','#fff2be',4)+bow(0,304,.63,kimono?'#ae5036':second);
        if(has(/道着/))a+=path('M-54 186L-15 220L60 188L58 252H-58Z','#3e3849');
        if(kimono)a+=both(()=>flower(43,193,.82,'#fff1d0')+flower(29,222,.47,'#ffeeba'));
      }else if(hood||knit||tee||track||has(/スモック/)){
        if(hood){
          a+=path('M-54 198Q-98 136 -20 151L0 185L20 151Q98 136 54 198L0 218Z',coat)+both(()=>line('M20 200L18 256','#fff5da',2.8)+disc(20,201,3,'#d7af72'))+
            path('M-35 280H35Q35 304 59 316V337Q0 345 -59 337V316Q-35 304 -35 280Z',first,tone(first,-.49))+
            line('M-70 355Q0 360 70 355',tone(first,-.29),10);
          if(!has(/スカート/))a+=seq(11,i=>line('M'+(i*8-40)+' '+(247-((i*13)%21))+'v'+(8+2*((i*13)%21)),first==='#373346'?'#82ecaf':'#f8b0ea',4));
        }else if(tee){
          a+=path('M-30 162Q0 221 30 162L22 159Q0 195 -22 159Z',tone(first,-.22));
          if(has(/背番号/))a+='<text x="0" y="269" text-anchor="middle" font-size="64" font-weight="bold" fill="white">'+(has(/番号7/)?7:4)+'</text>';
          else a+=star(0,241,28,has(/黄/)?'#e88048':tone(first,-.16));
        }else{
          a+=path('M-25 149Q0 163 25 149L31 176Q0 202 -31 176Z',coat)+seq(9,i=>line('M'+(i*6-24)+' 159v19',tone(first,-.4),.89));
          if(track)a+=line('M0 162V366','#eee9d7',3)+both(()=>line('M24 202L64 192M26 209L62 200',has(/金の/)?'#ffcd55':'#fff',3));
          if(knit)a+=seq(7,i=>at(i*14-42,206,line('M0 0'+('q10 14 0 24q-10 14 0 24').repeat(3),tone(first,-.34),1,.5)));
          if(has(/スモック/))a+=seq(15,i=>disc((i*21)%92-46,196+i*10,3+i%5,['#efd561','#e4765f','#4975c1'][i%3]));
        }
      }else{
        if(jacket){
          a+=path('M-29 161L0 280L29 161L0 176Z',has(/バンド/)?'#bf4271':'#fff8ee')+
            line('M0 279L-6 363',tone(first,-.48),2)+both(()=>line('M19 328L56 320',tone(first,-.45),6));
          if(suit)a+=both(()=>path('M25 157L53 185L37 193L53 204L1 288Z',tone(first,.12))+
             line('M24 166L44 184L31 194L45 205L10 261',has(/ブレザー/)?'#e8bb73':'#ddced3',1.4));
          if(cardi)a+=both(()=>line('M28 164L3 277',tone(first,-.19),8));
        }
        if(!has(/ジャケット/))a+=both(()=>path('M0 179L19 153L34 180L20 204Z',goth?'#fff0e5':tone(first,.85)));
        if(ruffle)a+=both(()=>seq(9,i=>at(17+i*.45,193+i*11,disc(0,0,6.5,goth?'#fff4e3':tone(first,.3),tone(first,-.34),.8))));
        if(!cardi&&!suit)a+=line('M0 194V308',tone(first,-.29),1.6);
        a+=seq(3,i=>disc(jacket?5:0,jacket?283+i*26:233+i*32,3.6,'#eebc67',tone(first,-.53),.85));
        if(!jacket)a+=path('M-61 307H61V326H-61Z',second)+path('M-10 310H10V322H-10Z',none,'#dfad65',2);
      }
      if(has(/ライダース/))a+=line('M-33 183L28 280V356M-50 303L-24 314M45 292L28 303','#ede1df',3)+
        path('M-70 329H70V350H-70Z','#322b3b')+path('M-2 333H26V346H-2Z',none,'#fff4e5',2);
      if(has(/ネクタイ/))a+=path('M-11 180H11L5 201L12 249L0 269L-12 249L-5 201Z',silk)+line('M-8 230l16 -8M-10 237l18 -9','#fff6dc',2,.75);
      if(sailor)a+=path('M-27 192L0 213L27 192L8 222L24 267L0 243L-19 271L-9 222Z',silk)+path('M-12 207H12L8 226H-8Z',trim);
      if(has(/リボン/)||goth)a+=bow(0,193,has(/大きな/)?1.54:1.08,trim);
      if(has(/エプロン/))a+=path('M-51 170L-43 167L-28 226H28L43 167L51 170L39 237L51 316H-51L-39 237Z','#f8853a');
      if(has(/腰に/))a+=path('M-65 311Q0 344 65 311L81 415L60 410L41 346L-59 349L-67 406L-79 412Z','#da5778')+bow(20,337,1.04,'#df6288');
      return a;
    }

    // Positions in a right-facing local arm frame. Left arms share the paths by reflection.
    const gestures={
      hip:[114,269,66,300,37,'rest'],across:[87,284,-36,247,107,'grip'],
      fold:[86,275,-44,265,94,'rest'],low:[76,282,84,381,-10,'rest'],
      back:[90,276,35,348,23,'rest'],meet:[79,281,8,367,28,'grip'],
      hug:[75,276,13,224,163,'grip'],heart:[88,277,16,213,140,'rest'],
      wave:[107,246,147,153,195,'wave'],peace:[107,256,134,162,188,'peace'],
      point:[95,269,132,182,188,'point'],temple:[103,227,66,144,151,'point'],
      cheek:[110,243,56,167,156,'point'],out:[98,276,145,354,-48,'rest'],
      fist:[97,265,120,184,182,'grip']
    };
    function hand(kind){
      const raised=['peace','point','wave'].includes(kind);
      let a='';
      if(raised){
        const fingers=kind==='wave'?4:kind==='peace'?2:1;
        a+=path('M-9 -4L-16 17Q-17 27 -5 31L12 29L14 15L9 -4Z',skin,'#995855');
        for(let i=0;i<fingers;i++){
          const lng=[23,27,25,18][i];
          a+=at(-10+7*i,24,path('M-3 -1L-3 '+lng+'q3 7 6 0L4 -5',skin,'#985857',1.2),[19,-10,-20,-31][i]);
        }
        a+=seq(4-fingers,i=>at(12-6*i,23,path('M-3 -3L-3 6Q-2 13 3 8L4 -3Z',skin,'#985857',1.1),20));
        a+=path(kind==='wave'?'M-8 3Q-31 13 -26 18Q-21 20 -13 14L-8 22':'M-12 9Q-22 21 -4 25Q13 27 7 20L-3 16L-1 12',skin,'#985857');
      }else if(kind==='grip'){
        a+=path('M-9 -6L-16 13L-14 26Q-7 35 12 30L16 18L10 -6Z',skin,'#9d5958')+
         seq(3,i=>line('M'+(i*7-6)+' 22v8','#bf7671'))+
         path('M-14 19Q-11 8 2 13Q6 19 -5 20',skin,'#9d5958');
      }else{
        a+=path('M-9 -4Q-12 5 -15 10L-21 22Q-19 28 -11 17L-9 28L-7 46Q-3 51 -1 45L1 50Q6 52 6 43Q10 45 11 40L13 31L16 33Q20 27 13 10L9 -4Z',skin,'#9d5958',1.15)+
        line('M-1 45L-3 26M6 43L4 25M13 31L10 21','#bd746f',.9);
      }
      return a;
    }
    function arm(side,gesture){
      const [ex,ey,wx,wy,angle,kind]=gestures[gesture];
      const p=[58,194],q=[ex,ey],r=[wx,wy];
      let str='';
      const sleeve=oversize?26:wrap?29:21;
      function segment(a,b,w,v,c,end){
        let dx=b[0]-a[0],dy=b[1]-a[1],h=Math.hypot(dx,dy);
        const bare=c===skin,stroke=bare?'#ae6b65':tone(c,-.63);
        const shape='M-'+w+' 0Q-'+(w+4)+' '+(-w)+' 0 -'+w+'Q'+w+' -'+w+' '+w+' 0 Q'+(w+1)+' '+(h*.55)+' '+(v+1)+' '+(h-13)+'L'+v+' '+h+' Q0 '+(h+(end?7:v*1.9))+' -'+v+' '+h+'L-'+(v+2)+' '+(h-13)+'Q-'+(w+1)+' '+(h*.56)+' -'+w+' 0Z';
        let g=path(shape,c,stroke,1.2)+fill('M-'+w+' 0Q-'+(w*.6)+' '+(h*.4)+' -'+v+' '+h+'L-'+(v-3)+' '+(h-3)+'L-'+(v-.8)+' '+(h-12)+'Z',tone(c,-.38),.75)+
          fill('M'+(w-4)+' -2Q'+(w*.5)+' '+(h*.3)+' '+(v-4)+' '+(h-12)+'L'+(w*.51)+' 0Z',tone(c,.75),.4);
        if(!bare){
          g+=at(0,h-22,fill('M-'+v+' 5l'+(v+7)+' -9l-14 8l21 2l-16 4Z',tone(c,-.34),.8)+
            line('M'+v+' 12l-13 -4',stroke,.7));
          if(track)g+=line('M'+(w-6)+' 0L'+(v-5)+' '+h,has(/金の/)?'#f7bf48':'#fffcf1',4);
          if(end){
            const cuff=sailor?bodyColor:tone(c,-.1);
            g+=at(0,h-14,path('M-'+v+' 0Q0 5 '+v+' 0V17Q0 21 -'+v+' 17Z',cuff,stroke,1.2)+
              (sailor?line('M-'+v+' 6h'+2*v+'M-'+v+' 11h'+2*v,'#fff',1.65):
              suit?disc(v-6,10,2.4,'#eaba5e'):line('M-'+v+' 12h'+2*v,tone(c,-.3),1.3)));
          }
        }
        return at(a[0],a[1],g,-Math.atan2(dx,dy)*180/Math.PI);
      }
      if(wrap){
        const y=Math.max(ey,wy);
        str+=path('M55 185Q'+(ex+30)+' 211 '+(Math.max(ex,wx)+20)+' '+(y+116)+'L'+(wx-10)+' '+(y+138)+'L'+(wx-30)+' '+wy+'Z',coat)+
             line('M'+(wx-8)+' '+(y+127)+'l38 -13',shrine?'#bf2946':'#ebb662',3);
      }
      if(tee){
        str+=segment(p,q,16,13,skin,false)+segment(q,r,13,9,skin,true)+segment(p,[61+(ex-61)*.52,194+(ey-194)*.52],22,24,first,true);
      }else{
        str+=segment(p,q,sleeve,sleeve-2,first,false)+segment(q,r,sleeve-2,oversize?20:wrap?25:15,first,true);
        if(side===1&&has(/包帯/))str+=at(ex,ey,seq(6,i=>path('M-19 '+(i*10)+'l39 4v11l-39 -5Z','#fffef3','#988793',1)),-Math.atan2(wx-ex,wy-ey)*180/Math.PI);
        if(side===1&&has(/腕章/))str+=at(61+(ex-61)*.49,194+(ey-194)*.49,path('M-25 -15H25V15H-25Z',has(/会長/)?'#f5b639':'#c23145')+star(0,0,11,'#fff'),-Math.atan2(ex-61,ey-194)*180/Math.PI);
      }
      str+=at(wx,wy,hand(kind),angle);
      return group('scale('+side+' 1)',str);
    }
    function belongings(){
      const bag=item(/ショルダー|トート|ハンドバッグ|学生カバン|リュック/);
      const c=dye(bag,'#4d3940');
      let s='';
      if(has(/ギターケース/))s+=at(87,260,path('M-24 -203Q0 -221 24 -203V-61Q63 -39 49 -2Q74 37 61 106Q0 141 -61 106Q-77 23 -45 -2Q-58 -30 -24 -61Z','#393745')+line('M14 -199V-62Q44 -44 38 -15','#f787a9',2)+star(18,56,21,'#ffecb2'),13);
      if(bag){
        const luggage=has(/リュック/);
        s+=at(-94,luggage?280:355,
          (!luggage?path('M-25 0Q-34 -137 45 -172Q-17 -129 -14 0Z',c):'')+
          path('M-49 -39Q-45 -68 18 -54Q45 -51 47 -35L48 43Q36 61 -47 47Z',c)+
          path('M-41 -7H34V38H-41Z',tone(c,.13),tone(c,-.58))+line('M-34 -1H25','#f6bc78',2)+
          line('M-42 -38H20',tone(c,.52),1.7)+disc(-31,10,5,'#fec56b')+star(-37,-27,11,face.color),14,luggage?1:.79);
      }
      return s;
    }
    function props(){
      if(has(/一眼カメラ/))return line('M-38 172L-35 260H35L38 172','#493947',4)+
        at(0,278,path('M-41 -23H-14L-9 -31H11L18 -23H41V24H-41Z','#393746')+
          disc(1,1,23,'#827889',ink,3)+disc(1,1,18,'#152335',ink,3)+disc(6,-4,8,'#55728a')+disc(9,-8,3,'white'));
      return '';
    }
    const packageAtSide=has(/本|スケッチブック|バインダー|楽器ケース|バスケットボール|推しうちわ|スマホ/);
    function carried(){
      const ball=has(/バスケット/),book=has(/本|スケッチブック|バインダー/);
      let content=ball?disc(0,0,46,'#f18b3b',ink,2)+line('M-46 0H46M0 -46V46M-30 -34Q12 0 -31 33M29 -35Q-12 0 30 35',ink,2.5):
        book?path('M-39 -56H39V56H-39Z',has(/本/)?'#854a44':'#536887')+line('M-31 -55V55M-26 -41H28','#e9c882',2)+star(0,0,17,'#fff3d6'):
        has(/楽器/)?path('M-68 -36H68V36H-68Z','#383445')+line('M-65 -22H66M-21 -32V-55H21V-32','#ddbf88',4):
        has(/スマホ/)?path('M-20 -33H20V33H-20Z','#e68db5')+disc(-11,-22,6,ink)+star(0,5,10,'#fff'):
        disc(0,-55,38,'#ff91b3',ink)+star(0,-55,22,'#ffe69c')+line('M0 -18V25','#9b7b66',5);
      // A shoulder sling keeps the prop supported while the pose changes.
      const x=98,y=334;
      const strap=line('M48 180Q116 217 99 317M40 181Q80 220 75 314',book?'#8a4a47':'#453751',5);
      if(ball)content+=line('M-46 -20Q-39 44 0 47Q39 44 46 -20M-25 38L0 -17L25 38M-40 19L32 19','#fff1c9',3);
      return strap+at(x,y,content,14);
    }
    const backArms=(left==='back'?arm(-1,left):'')+(right==='back'?arm(1,right):'');
    const base=leg(-1)+leg(1)+lower();
    const head=expression()+fringe()+ornaments();
    const torso=at(0,95,backHair(),tilt)+
      topHalf()+props()+(packageAtSide?carried():'')+
      (left==='back'?'':arm(-1,left))+(right==='back'?'':arm(1,right))+
      at(0,95,braids()+head,tilt);
    const leanAtWaist='rotate('+lean+' 0 310)';
    const stature=petite?.91:tall?1:.965;
    const frame=athletic?1.06:petite?.95:tall?.98:1;
    const body=group('translate('+drift+' '+(794*(1-stature))+') scale('+frame+' '+stature+')',
      group(leanAtWaist,belongings()+backArms)+base+group(leanAtWaist,torso));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-230 -18 460 836" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+body+'</svg>';
  }
  return {draw,pose};
})();
