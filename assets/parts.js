// Prepainted WebP portraits and outfits, combined on selection.
window.AtlasParts=(()=>{
  const base='assets/images/parts/';
  const width=560,height=1120;
  const tones=["青","薄紫","オレンジ","紫","ローズピンク","青緑","ワインレッド","琥珀色","赤","水色","緑","ピンク","青みがかったグレー","深紅","ブラウン","オリーブグリーン","深緑","金色","マゼンタ","コーラル","若草色","ローズ","ターコイズ"];
  // First letter describes wear/, second describes pose/. The last column
  // of each personality below ranks these gestures in order of preference.
  const gestures={
    s:'両手を体の前に寄せて控えめに立つ',
    k:'腰に手を添えて堂々と立つ',
    f:'腕を組むように体の前で構える',
    q:'背筋を伸ばして静かに立つ',
    w:'片脚に重心を寄せて肩の力を抜く',
    c:'胸元に手を寄せる',
    d:'片足を弾ませるように上げる',
    a:'顔の近くに手を上げる',
    p:'片足を前に踏み出す'
  };
  const stances={
    "No01":'sk',    "No01-casual":'fc',    "No02":'qf',    "No02-casual":'wd',    "No03":'qp',
    "No03-casual":'ad',    "No04":'ds',    "No04-casual":'dc',    "No05":'sd',    "No05-casual":'qk',
    "No06":'cs',    "No06-casual":'wc',    "No07":'qf',    "No07-casual":'qw',    "No08":'sk',
    "No08-casual":'cd',    "No09":'sf',    "No09-casual":'ad',    "No10":'kd',    "No10-casual":'cs',
    "No11":'ks',    "No11-casual":'kc',    "No12":'cd',    "No12-casual":'as',    "No13":'sk',
    "No13-casual":'sd',    "No14":'wf',    "No14-casual":'wd',    "No15-casual":'kp',    "No15":'sd',
    "No16-casual":'ac',    "No16":'sf',    "No17":'wc',    "No17-casual":'ks',    "No18":'sd',
    "No18-casual":'qc',    "No19-casual":'cf',    "No19":'sd',    "No20-casual":'dq',    "No20":'cd',
    "No21-casual":'wf',    "No21":'wd',    "No22-casual":'dw',    "No22":'as',    "No23-casual":'cd',
    "No23":'cf',    "No24-casual":'cp',    "No24":'sk',    "No25-club":'ps',    "No25-track":'dw',
    "No25":'ac',    "No26-club":'qw',    "No26":'qs',    "No27-club":'qd',    "No27":'sa',
    "No28":'sf',    "No28-casual":'pw',    "No29":'as',    "No29-casual":'aq',    "No30":'cf',
    "No30-casual":'cf',    "No31":'qd',    "No31-casual":'qk',    "No32":'sd',    "No32-casual":'ac',
    "No33":'aw',    "No33-casual":'sd',    "No34-club":'sp',    "No34":'sd',    "No35":'qw',
    "No35-casual":'wq',    "No36":'qp',    "No36-casual":'wk',    "No37":'sd',    "No37-casual":'wf',
    "No38-casual":'aq',    "No38":'as',    "No39-lesson":'ks',    "No39-casual":'ds',    "No39":'sf',
    "No40-club":'qd',    "No40":'cs',    "No41":'sd',    "No41-casual":'wc',    "No42":'kc',
    "No42-casual":'qd',    "No43":'ks',    "No43-casual":'wd',    "No44":'qf',    "No44-casual":'qd',
    "No45":'ac',    "No45-casual":'as',    "No46":'cd',    "No46-casual":'df',    "No47":'ac',
    "No47-casual":'wp',    "No48":'fs',    "No48-casual":'wd',    "No49":'qf',    "No49-casual":'ws',
    "No50-shrine":'sp',    "No50":'sd'
  };
  const moods=[
    ['むっとして視線をそらす','眉を寄せ、言い返そうと口を開く',-6,7,'fkwcpqsad'],
    ['涼しい半目で静かに見つめる','横目で見ながら少し口元を緩める',1,-4,'qfwsckpad'],
    ['困り眉で眠そうに目を細める','涙を浮かべながら小さなあくびをする',8,-8,'wscqfpakd'],
    ['目を輝かせて声を上げて笑う','頬を染めて元気に笑う',-6,8,'dapkcwqsf'],
    ['目を丸くして口を小さく開く','何かに気づき、驚いて笑う',11,-7,'cwsapqdkf'],
    ['片目を閉じていたずらっぽく笑う','ウインクして舌をのぞかせる',-8,9,'awkdcpfsq'],
    ['目を細めて鋭く見つめる','眉を寄せて横目でちらりと見る',-2,6,'fkqwcspad'],
    ['光の少ない目で静かに微笑む','瞳の光を落とし、唇を少し開いて笑う',-6,5,'csqwfpkad'],
    ['目を見開いて上を見る','何かを見つけてふと微笑む',10,-10,'wcasqpfdk'],
    ['目元を和らげて上品に微笑む','口を開いて嬉しそうに笑う',-3,6,'qcswpkfad'],
    ['きりっとした目で朗らかに笑う','歯を見せて頼もしく笑う',4,-5,'kpfacqdws'],
    ['片眉を上げて不敵に微笑む','口角を上げて得意げに笑う',-7,8,'kafpwdqcs'],
    ['不安そうに眉を寄せて口を開く','涙を浮かべて口元を震わせる',6,-6,'scwqfpakd'],
    ['八重歯を見せて笑う','片目を閉じて弾けるように笑う',-5,9,'dpakwfcqs']
  ];
  const ornaments=['','黒縁メガネ','丸メガネ','赤縁メガネ','金縁の丸メガネ','黒い眼帯','頬の絆創膏'];
  const standard={7:1,12:5,24:2,25:6,30:4,36:3,42:1,48:6};
  const pad=n=>String(n).padStart(2,'0');
  function outfitId(d,o){
    return portraitPath(d,o).split('/').pop().replace('.webp','');
  }
  function expressionId(person,stance){
    return stance*moods.length+Number(person.no)-1;
  }
  function describe(slot){
    if(slot===28)return '目を閉じて穏やかに微笑む';
    if(slot===29)return '目を閉じて声を上げて笑う';
    return moods[slot%moods.length][Math.floor(slot/moods.length)];
  }
  function stance(person,d,o,alternate){
    const item=outfitId(d,o);
    const pair=stances[item];
    const order=moods[Number(person.no)-1][4];
    const first=order.indexOf(pair[0])<order.indexOf(pair[1])?0:1;
    const index=alternate?1-first:first;
    return {path:(index?'pose/':'wear/')+item, note:gestures[pair[index]]};
  }
  // Each tile already contains the fringe, forehead, eyes, nose, cheeks,
  // mouth and jaw. Only optional iris tints and glasses need an eye anchor.
  // [bridge x, eye height above chin, scale of the original iris artwork].
  const eyeAnchors=[
    [4.5,69,0.361], [0.5,71,0.361], [0.5,70,0.357], [0.5,72,0.357], [2.5,64.5,0.337],
    [1,71,0.364], [0,71,0.364], [-0.5,70,0.357], [0,70,0.357], [4,69,0.364],
    [3,72,0.361], [0.5,72,0.364], [1.5,71,0.354], [-1,71,0.351], [0.5,71,0.354],
    [4,70,0.357], [8,71,0.354], [1.5,71,0.351], [1,68,0.331], [-0.5,71,0.357],
    [0.5,72,0.354], [1,72,0.361], [-0.5,71,0.347], [-0.5,71,0.354], [1,71,0.357],
    [1,71,0.361], [0.5,70,0.347], [1,72,0.364], [0.5,73,0.357], [0,71,0.357],
    [1.5,73,0.371], [0,72,0.364], [-1,71,0.367], [1,73,0.371], [-0.5,73,0.371],
    [0.5,71,0.361], [0.5,68.5,0.351], [1.5,71,0.364], [0.5,71,0.367], [2,71,0.371],
    [1,71,0.357], [1.5,69,0.341], [2,72,0.367], [0.5,72,0.367], [0,74,0.364],
    [0,71,0.361], [4.5,72,0.364], [-7.5,73,0.357], [0.5,71,0.344], [0.5,70,0.341]
  ];
  const columns=6;
  function layers(m){
    const id=+m.face.no, head='No'+pad(id), slot=m.expression;
    const scale=[4,9,20,21,24,25,31,33,34,37,39,49].includes(id) ? .685 : .713;
    const angle=moods[+m.person.no-1][2+m.poseIndex]*.65;
    const stack=[];
    function add(path,x,y,w,h,{sw=w,sh=h,tile=0,flip=false,body=false}={}){
      stack.push({path:base+path+'.webp',x,y,w,h,sw,sh,flip,body,
        sx:tile%columns*sw,sy:Math.floor(tile/columns)*sh});
    }
    add('hair/'+head,-226,-340,452,696);
    add(m.stance.path,0,0,width,height,{body:true});
    add('heads/'+head,-84,-150,168,166,{sw:336,sh:332,tile:slot});
    const [cx,ey,s]=eyeAnchors[id-1];
    if(m.customEyes&&slot<28){
      const color=tones.indexOf(m.face.eyes.split('の')[0])+1;
      // Pixel centers on the tint sheets align with the painted eye anchors.
      add('irises/'+pad(color),cx-144.5*s,-ey-58.5*s,288*s,116*s,{sw:288,sh:116,tile:slot});
    }
    const prop=m.ornament;
    if(prop){
      const factor=s*(prop<=4?2.57:2.73);
      add('detail/'+pad(prop),cx-84*factor,-ey-65*factor,
        168*factor,144*factor,{sw:168,sh:144,flip:prop===5&&[5,19,27].includes(slot)});
    }
    return {stack,angle,scale};
  }

  // Assemble the selected print once at export resolution. No separately
  // scaled DOM layers in the full view, inset, comparison or saved PNG.
  async function assemble({stack,angle,scale}){
    const images=await Promise.all(stack.map(async part=>{
      const img=new Image();
      img.src=part.path;
      await img.decode();
      if(part.sx+part.sw>img.naturalWidth||part.sy+part.sh>img.naturalHeight){
        throw new Error('Missing illustration tile in '+part.path);
      }
      return img;
    }));
    const canvas=document.createElement('canvas');
    canvas.width=width*2;
    canvas.height=height*2;
    const ctx=canvas.getContext('2d');
    ctx.scale(2,2);
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,width,height);
    ctx.imageSmoothingQuality='high';
    for(let i=0;i<stack.length;i++){
      const part=stack[i];
      ctx.save();
      if(!part.body){
        // Anchor the head on the neck under the jaw, including for tilted poses.
        ctx.translate(280,222);
        ctx.rotate(angle*Math.PI/180);
        ctx.translate(0,18);
        ctx.scale(scale,scale);
        if(part.flip){
          ctx.translate(part.x*2+part.w,0);
          ctx.scale(-1,1);
        }
      }
      ctx.drawImage(images[i],part.sx,part.sy,part.sw,part.sh,part.x,part.y,part.w,part.h);
      ctx.restore();
    }
    try{
      return await new Promise((resolve,reject)=>canvas.toBlob(
        blob=>blob?resolve(blob):reject(new Error('PNG export failed')),'image/png'));
    }finally{
      canvas.width=canvas.height=0;
    }
  }

  // Share in-flight work, including between the preview and its magnifier.
  // Keep just a few finished prints in memory; never cache failed requests.
  const prints=new Map();
  function getPrint(plan){
    const key=JSON.stringify(plan);
    let result=prints.get(key);
    if(result)prints.delete(key);
    else{
      result=assemble(plan).then(blob=>({blob,url:URL.createObjectURL(blob)}));
      result.catch(()=>{if(prints.get(key)===result)prints.delete(key)});
    }
    prints.set(key,result);
    if(prints.size>6){
      const [old,entry]=prints.entries().next().value;
      prints.delete(old);
      entry.then(print=>URL.revokeObjectURL(print.url),()=>{});
    }
    return result;
  }
  class Look extends HTMLElement{
    connectedCallback(){
      this.resizeObserver=new ResizeObserver(entries=>{
        const {width:w,height:h}=entries[0].contentRect;
        this.style.setProperty('--fit',Math.min(w/width,h/height));
        this.style.setProperty('--close',Math.min(w,h)/(this.classList.contains('inset')?145:258));
      });
      this.resizeObserver.observe(this);
    }
    disconnectedCallback(){this.resizeObserver?.disconnect()}
  }
  customElements.define('atlas-look',Look);
  function image(m,className,label){
    const view=document.createElement('atlas-look');
    view.className=className;
    view.setAttribute('role','img');
    view.setAttribute('aria-label',label);
    view.plan=layers(m);
    const print=getPrint(view.plan);
    view.ready=print.then(async result=>{
      const img=new Image();
      img.alt='';
      img.className='look-grid';
      img.draggable=false;
      img.src=result.url;
      await img.decode();
      view.blob=result.blob;
      view.append(img);
      view.classList.add('loaded');
      return true;
    }).catch(()=>{
      const msg=document.createElement('span');
      msg.className='load-error';
      msg.textContent='パーツを読み込めませんでした。タップして再試行';
      view.append(msg);
      view.onclick=e=>{e.stopPropagation();view.replaceWith(image(m,className,label))};
      return false;
    });
    return view;
  }
  async function png(view){
    if(!await view.ready)throw new Error('Incomplete image layers');
    return view.blob;
  }
  return {image,png,stance,expressionId,describe,ornaments,standard};
})();
