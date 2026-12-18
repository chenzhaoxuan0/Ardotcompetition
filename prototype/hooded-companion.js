/* 折行 · 连帽小旅伴 A. Local coordinates in toy units, Y up, +Z toward viewer. */
(function (T) {
  'use strict';
  const palettes = [
    ['蜜桃','fff1de','ffad97','ff826c','763d32','peach'],
    ['海盐','e6f9ff','86d4eb','499eca','314a68','soda'],
    ['葡萄','f7eeff','caaff1','9963d7','54325e','grape'],
    ['青提','f3ffe4','bade91','6ab491','345141','lime']
  ];
  const slots = [
    ['palette','配色',palettes.map(p => p[0])], ['hood','兜帽',['原款','小熊','短兔','新芽','脱帽']],
    ['hair','发型',['短碎刘海','侧分波波','卷卷短发','双丸子']], ['face','表情',['好奇','眯眼笑','眨眼']], ['coat','雨衣',['渐染','撞色','双层','泡泡']],
    ['boots','鞋履',['果冻鞋','雨靴','云朵鞋']], ['gear','随身物',['轻装','相机','斜挎包','背包']]
  ];
  const HOOD_OFF=4;
  const defaults = Object.fromEntries(slots.map(([key]) => [key,0]));
  const rgb = hex => [0,2,4].map(i => parseInt(hex.slice(i,i+2),16)/255);
  const mix = (a,b,f) => a.map((v,i) => v+(b[i]-v)*Math.min(1,Math.max(0,f)));
  const bell = a => Math.exp(-a*a);
  const tau = Math.PI*2;
  const v3 = a => new T.Vector3(...a);
  function add(parent, obj, name, xyz) {
    obj.name=name;
    if (xyz) obj.position.set(...xyz);
    parent.add(obj);
    return obj;
  }
  const group = (parent,name,xyz) => add(parent,new T.Group(),name,xyz);

  // A continuous loft through control rings. The seam is welded by indexing modulo n.
  function loft(rows, n=64, reverse=false) {
    const points=[], indices=[];
    rows.forEach((row,i) => {
      for(let j=0;j<n;j++) {
        points.push(...row(tau*j/n));
        if (!i) continue;
        const a=(i-1)*n+j, b=(i-1)*n+(j+1)%n;
        if (reverse) indices.push(a,a+n,b, b,a+n,b+n);
        else indices.push(a,b,a+n, b,b+n,a+n);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  // Interpolate each coordinate of a profile with uniform Catmull-Rom tangents.
  function smooth(knots,steps=4) {
    const rows=[];
    for(let i=0;i<knots.length-1;i++) {
      const a=knots[Math.max(0,i-1)], b=knots[i], c=knots[i+1], d=knots[Math.min(knots.length-1,i+2)];
      for(let k=0;k<steps;k++) {
        const t=k/steps;
        rows.push(b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*(v-c[j])+d[j]-a[j])))));
      }
    }
    return rows.concat([knots.at(-1)]);
  }
  // y, half-width, half-depth, forward offset
  function shape(knots,n=56,steps=4) {
    return loft(smooth(knots,steps).map(([y,w,d,z=0])=>t=>[w*Math.sin(t),y,z+d*Math.cos(t)]),n);
  }
  // The studio is evaluated in view space so reflections move when the toy rotates.
  // Vertex pigments and shader output use display RGB; convert to linear when exporting glTF.
  const vertexShader=`
    varying vec3 pigment, N;
    void main(){
      pigment=color;
      N=normalMatrix*normal;
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
    }`;
  const fragmentShader=`
    varying vec3 pigment, N;
    uniform float gloss, milk;
    float boxLight(vec2 q, vec2 center,vec2 size,float power){
      vec2 d=abs((q-center)/size);
      return exp(-pow(d.x,power)-pow(d.y,power));
    }
    void main(){
      vec3 n=normalize(N);
      float rim=pow(1.-clamp(n.z,0.,1.),2.4);
      float key=dot(n,normalize(vec3(-.55,.78,.6)));
      float shade=.5-.5*key;
      vec3 c=pigment*(1.006-vec3(.19,.265,.29)*shade);
      c+=milk*vec3(.078,.052,.026)*smoothstep(.4,.92,shade);
      c=mix(c,vec3(1.,.936,.91),rim*(.09+.62*milk));
      vec2 q=1.414*n.xy;
      float mainLight=boxLight(q,vec2(.4,.74),vec2(.136,.079),2.8);
      float soft=boxLight(q,vec2(-.47,.55),vec2(.64,.5),2.);
      float strip=boxLight(q,vec2(1.12,.19),vec2(.032,.50),2.4);
      float edge=boxLight(q,vec2(-1.10,.15),vec2(.055,.54),2.);
      float bounce=boxLight(q,vec2(.01,-1.25),vec2(.97,.085),2.);
      float spec=gloss*(1.15*mainLight+.99*strip+.98*edge+.26*soft+.33*rim+.22*bounce);
      if(milk<.1){
        // Dark glass reflects a wide horizon and a pair of rectangular softboxes.
        c+=vec3(.16,.137,.132)*(1.-smoothstep(-.57,.04,q.y));
        spec=.12*soft+.8*boxLight(q,vec2(-.69,.45),vec2(.06,.108),4.)
          +.47*boxLight(q,vec2(-.76,.23),vec2(.042,.32),2.)+.22*rim;
      }
      c=mix(c,vec3(1.),min(1.,spec));
      gl_FragColor=vec4(c,1.);
    }`;
  function part(parent,name,geo,paint,gloss=.85,milk=.8,xyz) {
    const p=geo.attributes.position, cols=[];
    for(let i=0;i<p.count;i++) cols.push(...(typeof paint==='function'?paint(p.getX(i),p.getY(i),p.getZ(i),i):paint));
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    const material=new T.ShaderMaterial({vertexColors:true,vertexShader,fragmentShader,
      uniforms:{gloss:{value:gloss},milk:{value:milk}}});
    return add(parent,new T.Mesh(geo,material),name,xyz);
  }
  function oval(parent,name,xyz,scale,paint,gloss,milk) {
    const g=new T.SphereGeometry(1,40,28);
    g.scale(...scale);
    return part(parent,name,g,paint,gloss,milk,xyz);
  }
  function line(parent,name,path,width,paint,gloss=.6,closed=false) {
    const curve=new T.CatmullRomCurve3(path.map(v3),closed);
    return part(parent,name,new T.TubeGeometry(curve,closed?64:32,width,10,closed),paint,gloss,.45);
  }
  // Closed section from the brow down to the zip, mirrored around the sagittal plane.
  // Travel from the back pole over the crown, roll around the lip, return inside.
  function makeHood(parent,style,[cream,peach,accent],earsOut) {
    if(style===HOOD_OFF){
      part(parent,'领口内衬',shape([[1.17,.147,.147],[1.29,.155,.159],[1.38,.191,.17]]),peach,.3);
      // Cross sections of the folded hood taper to a point between the shoulders.
      const folds=smooth([
        [.82,0,0,-.328],[.856,.125,.072,-.32],[.973,.256,.129,-.284],
        [1.106,.37,.208,-.203],[1.19,.403,.275,-.116],[1.234,.395,.285,-.11],
        [1.266,.35,.265,-.105],[1.246,.295,.207,-.105],[1.135,.154,.093,-.128],[1.11,0,0,-.16]
      ],5);
      part(parent,'后垂兜帽',loft(folds.map(([y,w,d,z])=>t=>[
        w*Math.sin(t),y-(.055+.04*bell((y-1.24)/.064))*Math.cos(t)**2,z+d*Math.cos(t)
      ]),80),(x,y,z,i)=>mix(cream,peach,.28*bell((y-.79)/.21)+Math.max(0,(i/80-29)/9)),.76);
      return;
    }
    const crown=[[0,2.47],[.245,2.423],[.46,2.28],[.61,2.04],[.69,1.77],[.723,1.54],[.656,1.37],[.48,1.28],[.225,1.24],[.08,1.235],[0,1.235]];
    const aperture=[[0,2.216],[.18,2.18],[.36,2.079],[.513,1.927],[.618,1.656],[.636,1.50],[.574,1.395],[.44,1.337],[.218,1.32],[.069,1.312],[0,1.274]];
    // depth, size, morph into opening, inner warmth
    const profile=smooth([
      [-.648,0,0,0],[-.617,.34,0,0],[-.50,.65,0,0],[-.29,.894,0,0],[-.045,.995,0,0],
      [.109,1,0,0],[.296,.994,.105,0],[.448,.994,.36,0],[.533,1.018,.695,0],
      [.562,1.066,.873,.11],[.588,1.058,.955,.04],[.599,1.034,.992,.01],
      [.594,1.005,1,.16],[.58,.99,1,.42],[.551,.991,1,.68],
      [.48,.984,.91,.82],[.305,.96,.44,.97],[.04,.932,.14,1],[-.28,.8,0,1],[-.55,0,0,1]
    ],5);
    const rows=profile.map(([z,k,m])=>{
      const half=crown.map(([x,y],i)=>{
        const [a,b]=aperture[i];
        const h=1.82+k*(y-1.82+m*(b-y));
        // The visor projects forward at the forehead; the neckline tucks under the chin.
        return [(x+m*(a-x))*k,h,z+m*(.037+.155*(h-1.75)-.145*bell((i-10)/1.6))];
      });
      const ring=half.concat(half.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z]));
      const spline=new T.CatmullRomCurve3(ring.map(v3),true,'catmullrom');
      return t=>spline.getPoint(t/tau).toArray();
    });
    const lining=mix(peach,accent,.15);
    part(parent,'翻边帽壳与暖色内衬',loft(rows,160,true),(x,y,z,i)=>{
      const warmth=profile[Math.floor(i/160)][3];
      const pigment=mix(cream,lining,warmth*(.94-.22*(y-1.5))+.12*bell((y-1.38)/.21));
      return mix(pigment,rgb('c57950'),.28*warmth*bell((z-.19)/.226));
    },.98,.9);
    for(const side of [-1,1]){
      if(style===1||style===2){
        const rabbit=style===2;
        const baseZ=-side*(rabbit?.23:.48);
        const ear=group(parent,'帽耳',[side*(rabbit?.29:.407),rabbit?2.534:2.395,0]);
        ear.rotation.z=baseZ;
        ear.userData.baseZ=baseZ;
        ear.userData.side=side;
        if(earsOut)earsOut.push(ear);
        const w=rabbit?.105:.169,h=rabbit?.30:.178;
        oval(ear,'奶油外耳',[0,0,0],[w,h,.116],cream);
        oval(ear,'果冻内耳',[0,.02,.068],[w*.66,h*.69,.057],peach);
      }
      if(style===3){
        const baseZ=-side*.87;
        const sprout=oval(parent,'嫩芽',[side*.112,2.548,0],[.084,.192,.068],accent);
        sprout.rotation.z=baseZ;
        sprout.userData.baseZ=baseZ;
        sprout.userData.side=side;
        if(earsOut)earsOut.push(sprout);
      }
    }
  }
  const skin=rgb('ffe4d7');
  function makeFace(parent,expression) {
    parent.rotation.z=.106;
    parent.position.set(.19,.034,0);
    const eyeY=1.616,eyeX=.25;
    const closed=x=>expression===1||(expression===2&&x>0);
    const radius=y=>.513*Math.pow(Math.max(0,1-Math.abs((y-1.795)/.498)**2.58),1/2.58);
    const socket=(x,y)=>Math.hypot((Math.abs(x)-eyeX)/.111,(y-eyeY)/.117);
    const nose=(x,y)=>bell(x/.035)*bell((y-1.538)/.027);
    function surface(x,y) {
      const curvature=.86*Math.sqrt(Math.max(0,radius(y)**2-x*x));
      return .117+curvature+.015*nose(x,y)-(closed(x)?0:.026*bell(socket(x,y)**3));
    }
    const rows=Array.from({length:113},(_,i)=>{
      const y=1.795-.498*Math.cos(Math.PI*i/112);
      return t=>{
        const x=radius(y)*Math.sin(t);
        return [x,y,Math.cos(t)>0?surface(x,y):.117+.86*radius(y)*Math.cos(t)];
      };
    });
    part(parent,'桃肌脸胚',loft(rows,192),(x,y,z)=>{
      const blush=bell((Math.abs(x)-.319)/.121)*bell((y-1.482)/.086);
      const shadow=bell((y-2.12+1.22*x*x)/.132);
      const lid=closed(x)?0:bell(socket(x,y)/1.16);
      const base=mix(skin,rgb('ff806b'),.68*blush+.38*nose(x,y)+.21*bell((y-1.29)/.046));
      return mix(base,rgb('bc704c'),z>.12?.40*shadow+.49*lid+.23*bell((Math.abs(x)-.5)/.077):0);
    },.16,.72);
    for(const side of [-1,1]){
      const cx=side*eyeX;
      oval(parent,'小耳朵',[.487*side,1.536,.085],[.069,.081,.064],rgb('ffb396'),.3);
      if(closed(cx)){
        const curve=Array.from({length:9},(_,i)=>{
          const u=i/4-1,x=cx+.083*u,y=eyeY+.024-.053*u*u;
          return [x,y,surface(x,y)+.004];
        });
        line(parent,'弯月眼',curve,.009,rgb('68382a'),.15);
        continue;
      }
      // Curved inset eye: convex lens, iris, sclera, shaded socket edge.
      const eye=group(parent,'琥珀玻璃眼');
      const rings=[[0,.08],[.4,.074],[.72,.049],[.83,.031],[.91,.02],[.965,.014],[1,.011],[1.043,0],[1.08,-.014]];
      const iris=smooth(rings,4);
      const geometry=loft(iris.map(([r,d])=>t=>{
        const x=cx+.111*r*Math.cos(t)-.009*side*(1-r**8),y=eyeY+.117*r*Math.sin(t);
        return [x,y,surface(x,y)+d];
      }),80,true);
      part(eye,'渐层虹膜',geometry,(x,y,z,i)=>{
        const r=iris[Math.floor(i/80)][0];
        if(r>.995)return mix(rgb('ffccac'),rgb('7b3928'),.61+4.4*(y-eyeY));
        if(r>.885)return mix(rgb('ffdfc9'),rgb('8a4431'),.43+4*(y-eyeY));
        const brown=mix(rgb('311712'),rgb('ad6b4c'),.75*bell((y-eyeY+.082)/.053));
        const irisColor=mix(brown,rgb('120807'),.58*bell(r/.53));
        const reflection=bell((x-cx+.057)/.008)*bell((y-eyeY-.037)/.019);
        return mix(irisColor,[1,.98,.97],.93*reflection);
      },.68,.02);
      const x=cx+.023,y=eyeY+.058;
      oval(eye,'眼神光',[x,y,surface(x,y)+.067],[.011,.009,.007],rgb('fff9ed'),.9);
    }
    if(expression===0)oval(parent,'小圆嘴',[0,1.453,surface(0,1.453)],[.027,.015,.007],rgb('ef704f'),.26);
    else line(parent,'微笑',[-1,-.5,0,.5,1].map(t=>{
      const x=.036*t,y=1.449+.016*t*t;
      return [x,y,surface(x,y)+.002];
    }),.006,rgb('b5513a'),.12);
  }
  // Longitude in radians, hairline height and depth of a moulded parting.
  // The same silhouette continues behind the ears and around the nape.
  const hairlines=[
    [[-1.33,1.57,0],[-1.17,1.61,.1],[-1.04,1.818,.8],[-.91,1.749,0],[-.82,1.744,0],
     [-.65,1.901,1],[-.52,1.825,0],[-.38,1.79,0],[-.29,1.805,0],[-.18,1.933,1],
     [-.055,1.843,0],[.142,1.781,0],[.23,1.795,0],[.36,1.957,1],[.52,1.876,0],
     [.71,1.82,0],[.8,1.84,0],[.895,1.919,.9],[1.04,1.655,0],[1.22,1.573,0],[1.34,1.62,0]],
    [[-1.45,1.33,0],[-1.09,1.362,0],[-.92,1.467,0],[-.78,1.901,1],[-.68,1.871,0],
     [-.36,1.908,0],[.11,2.036,0],[.23,2.092,1],[.32,2.019,0],[.67,1.90,0],
     [.82,1.816,.6],[.96,1.464,0],[1.16,1.33,0],[1.43,1.321,0]],
    [[-1.4,1.55,0],[-1.19,1.542,0],[-1.03,1.724,1],[-.84,1.69,0],[-.65,1.805,1],
     [-.47,1.785,0],[-.25,1.929,1],[.01,1.824,0],[.24,1.895,1],[.46,1.769,0],
     [.67,1.816,.9],[.82,1.758,0],[1.05,1.81,1],[1.22,1.606,0],[1.41,1.626,0]],
    [[-1.37,1.65,0],[-1.12,1.544,0],[-.90,1.832,0],[-.78,1.901,.6],[-.54,1.893,0],
     [-.14,1.889,0],[.09,1.894,0],[.19,1.992,1],[.22,1.898,0],[.60,1.893,0],[.82,1.916,.6],
     [.96,1.841,0],[1.17,1.537,0],[1.42,1.65,0]]
  ];
  function makeHair(parent,style,ink,down) {
    parent.rotation.z=.106;
    parent.position.set(.19,.034,0);
    const bob=style===1,curly=style===2,buns=style===3;
    const n=288, top=down?2.394:2.346;
    const extentAt=y=>Math.pow(Math.max(0,1-Math.abs((y-1.793)/(top-1.793))**2.36),1/2.36);
    const nape=bob?1.37:buns?1.538:1.485;
    const profile=smooth([[-Math.PI,nape,0],[-2.52,nape+.015,0],[-1.94,nape+.045,0],
      ...hairlines[style],[1.94,nape+.05,0],[2.52,nape+.015,0],[Math.PI,nape,0]],12);
    const meridians=Array.from({length:n},(_,i)=>{
      const a=tau*i/n-Math.PI;
      const k=profile.findIndex(p=>p[0]>a);
      const left=profile[k-1],right=profile[k];
      const f=(a-left[0])/(right[0]-left[0]);
      const back=Math.min(1,Math.max(0,(Math.abs(a)-1.32)*2.4));
      const wave=Math.cos((curly?12:bob?6:9)*a+.86*Math.sin(3*a)+.4);
      const bottom=left[1]+f*(right[1]-left[1])+back*(bob||buns?.01:.044)*wave;
      const groove=hairlines[style].reduce((sum,[angle,,weight])=>sum+weight*bell((a-angle)/.087),0)
        +back*(buns?0:bob?.58:.95)*Math.pow((1+wave)/2,2);
      return {a,bottom,groove,back};
    });
    // Shape the short layers directly in the crown so the roots blend into it.
    const layers=down && style===0 ? [
      [-.62,.21,2.112,.228],[.41,-.4,2.083,.259],[1.48,.38,2.013,.27],
      [-1.74,.51,2.044,.254],[2.81,-.41,2.092,.28],[-2.64,.54,2.13,.23]
    ] : [];
    const rows=[];
    // A turned edge, then a smooth dome. A shallow spiral pulls the fringe sideways.
    const rings=[[0,-.28,.12],[0,-.125,.057],[0,-.072,.015],[0,-.047,.001],[0,-.024,.005],[0,-.009,.018]];
    for(let i=0;i<=50;i++)rings.push([Math.sin(i*Math.PI/100),0,.052]);
    for(const [u,inset,lift] of rings){
      rows.push(t=>{
        const {a,bottom,groove,back}=meridians[Math.round(t*n/tau)%n];
        const y=bottom+lift+(top-bottom-lift)*u;
        const front=bell(a/1.28);
        const twist=bob?.52:curly?-.23:buns?-.08:-.38;
        const angle=a+twist*Math.sin(u*2.55)*front+back*.16*Math.sin(u*3);
        const curl=curly?-.037*Math.cos(12*a+u*2)*bell(u/.68):0;
        // Draw gathered hair towards each bun in two curved, shallow channels.
        const gathering=y-.32*Math.sin(Math.abs(a))**2;
        const comb=buns?back*.016*(bell((gathering-1.746)/.04)+bell((gathering-1.875)/.047)):0;
        const cut=(down?.038:.027)*groove*(1-u)**1.2+comb;
        const extent=extentAt(y);
        const flare=bob?(down?.242:.131)*bell((y-1.333)/.16):0;
        let relief=0;
        for(const [center,lean,tip,width] of layers){
          const h=y-tip, axis=angle-center-lean*h;
          const edge=h-.16*(Math.sin(axis/2)*2/width)**2;
          const rise=.5+.5*Math.tanh(edge/.041);
          relief+=(.067*rise-.013*bell(edge/.042))*bell(h/.19);
        }
        const offset=inset+curl+flare-cut+relief;
        const r=(down?.624:.57)+offset;
        const depth=(down?.559:.511)+offset;
        return [r*extent*Math.sin(angle),y,.095+depth*extent*Math.cos(angle)];
      });
    }
    const base=mix(ink,rgb('9b4931'),.21), honey=mix(ink,rgb('ffc18a'),.65);
    const hair=loft(rows,n);
    part(parent,'发冠与立体刘海',hair,(x,y,z,i)=>{
      const {groove}=meridians[i%n],row=Math.floor(i/n);
      const light=.48*bell((y-2.136)/.33)+.12*bell((y-1.69)/.19);
      const color=mix(base,honey,light);
      return mix(color,ink.map(v=>v*.58),.41*groove*(1-rings[row][0])+.45*bell(row/4));
    },.32,.23);
    if(down && style===0){
      const crest=loft(smooth([
        [2.295,.162,.141,-.006],[2.36,.19,.147,-.042],[2.405,.137,.092,-.085],
        [2.435,.082,.065,-.151],[2.443,.032,.033,-.192],[2.445,0,0,-.202]
      ],6).map(([y,w,d,x])=>t=>[x+w*Math.sin(t),y,.12+d*Math.cos(t)]));
      part(parent,'翘起的发梢',crest,(x,y)=>mix(base,honey,.32*bell((y-2.33)/.145)),.28,.23);
    }
    if(buns)for(const side of [-1,1]){
      const bun=group(parent,'丸子髻',down?[side*.534,2.117,-.078]:[side*.5,1.55,.143]);
      const size=down?.206:.121;
      const knot=loft(Array.from({length:41},(_,i)=>{
        const angle=Math.PI*(i/40-.5);
        return t=>{
          const r=size*Math.cos(angle)*(1-.053*bell(Math.sin(t*2+.85*angle)/.37));
          return [r*Math.sin(t),size*.96*Math.sin(angle),r*Math.cos(t)];
        };
      }));
      part(bun,'花苞',knot,(x,y)=>mix(base,honey,.43*bell((y-size*.46)/size)),.37,.3);
    }
  }
  function makeCoat(parent,style,[cream,peach,accent]){
    const puff=style===3;
    const coat=shape([
      [.474,0,0],[.474,.38,.306],[.48,.421,.345],[.505,.443,.36],
      [.55,puff?.467:.437,.354],[.72,puff?.471:.382,puff?.38:.325],
      [.985,puff?.388:.304,.27],[1.149,.259,.226],[1.218,.207,.193],[1.25,0,0]
    ],96,7);
    part(parent,'钟形雨衣',coat,(x,y)=>{
      const dye=style===1?.82:style===2?.66:.91*bell((y-.49)/.232);
      const base=mix(cream,accent,dye*(1-.26*bell((y-.48)/.044)));
      return mix(base,peach,.46*bell((y-1.245)/.084)+.28*bell((Math.abs(x)-.31)/.05));
    },1,.82);
    if(style===2)part(parent,'短披肩',shape([[.89,.293,.273],[.902,.36,.312],[.95,.357,.305],[1.19,.257,.22],[1.25,0,0]]),cream);
    part(parent,'立领',shape([[1.147,.161,.181],[1.165,.221,.214],[1.235,.246,.261],[1.286,.21,.209],[1.29,0,0]]),cream);
    const pull=group(parent,'水滴拉链',[0,1.171,.247]);
    oval(pull,'滑块',[0,.048,0],[.027,.037,.035],accent);
    line(pull,'拉环',[[0,.057,.023],[.022,.029,.033],[.031,-.043,.041],[0,-.061,.042],[-.031,-.043,.041],[-.022,.029,.033]],.009,accent,1.35,true);
  }
  function makeArm(armPivot,side,[cream,peach]){
    part(armPivot,'卷边袖口',shape([[-.272,0,0],[-.27,.122,.144],[-.254,.141,.157],[-.204,.138,.15],[.124,.119,.135],[.216,.098,.105],[.268,.023,.027],[.269,0,0]]),
      (x,y)=>mix(cream,peach,.25*bell((y+.23)/.1)+.21*bell((y-.24)/.095)),.97);
    oval(armPivot,'小手',[0,-.319,.018],[.094,.126,.097],(x,y)=>mix(skin,rgb('ff9779'),.46*bell((y+.09)/.094)+.34*bell((y-.07)/.05)),.43);
    oval(armPivot,'拇指',[-side*.056,-.314,.086],[.038,.058,.036],rgb('ffc5ad'),.26);
  }
  function makeLeg(legPivot,side,style,[cream,peach,accent]){
    const leg=group(legPivot,'腿与鞋履',[0,0,0]);
    part(leg,'小腿',shape([[-.34,.118,.119],[-.205,.13,.133],[-.045,.145,.15],[.072,.123,.128]]),
      (x,y)=>mix(skin,rgb('ef9374'),.51*bell((y+.035)/.126)+.15*bell((y+.28)/.03)),.36);
    const shoe=group(leg,'果冻鞋',[side*.009,-.52,.004]);
    shoe.rotation.y=side*.076;
    const high=style===1,cloud=style===2;
    const top=high?.353:.248;
    part(shoe,'鞋身',shape([[0,0,0,.068],[.003,.112,.175,.068],[.033,.163,.22,.068],
      [.098,.177,.239,.077],[.152,.166,.224,.06],[.192,.15,.183,.03],
      [top-.024,.147,.148,0],[top,.142,.144,0],[top,.112,.116,0]],72),
      (x,y,z)=>mix(cloud?cream:accent,peach,.21+.49*bell((y-top)/.065)+.23*bell((y-.028)/.021)),1.16,.68);
    if(!high){
      oval(shoe,'圆头鞋尖',[0,.112,.17],[.168,.105,.157],
        (x,y)=>mix(accent,peach,.32+.25*bell((y-.085)/.035)),1.12,.69);
    }
    if(cloud)part(shoe,'云朵底',shape([[0,0,0,.07],[.01,.16,.221,.07],[.046,.189,.242,.07],[.083,.163,.221,.07]]),peach);
    return legPivot;
  }
  function makeGear(parent,style,[cream,peach,accent,ink]){
    if(!style)return;
    const bag=style===3;
    const kit=group(parent,'旅途小物');
    if(bag)kit.rotation.y=Math.PI;
    if(style===2)line(kit,'背带',[[-.205,1.194,.088],[-.121,1.067,.25],[.06,.924,.3],[.30,.736,.269]],.019,ink);
    else for(const side of [-1,1])line(kit,'挂带',[[side*.19,1.183,.075],[side*.177,1.09,.225],[side*.114,.938,.319]],.015,ink);
    if(style===1){
      const cam=group(kit,'相机',[0,.876,.341]);
      part(cam,'机身',shape([[-.107,0,0],[-.103,.14,.066],[-.081,.17,.078],[.081,.17,.078],[.103,.14,.066],[.107,0,0]]),ink);
      oval(cam,'镜头',[0,0,.079],[.073,.073,.047],rgb('271d21'));
      part(cam,'镜头圈',new T.TorusGeometry(.072,.011,12,48),peach,1,.5,[0,0,.084]);
      oval(cam,'快门',[-.106,.106,0],[.03,.016,.029],accent);
    }else{
      const pouch=group(kit,'旅行包',bag?[0,.89,.329]:[.276,.744,.26]);
      if(!bag)pouch.rotation.y=.59;
      oval(pouch,'包身',[0,0,0],bag?[.265,.309,.144]:[.188,.147,.099],accent);
      oval(pouch,'外袋',[0,-.032,bag?.111:.074],bag?[.203,.15,.075]:[.146,.086,.042],peach);
      oval(pouch,'搭扣',[0,.015,bag?.186:.114],[.025,.023,.012],cream);
    }
  }
  const POSE_KEYS=[
    'yaw','pitch','roll','pelvisY','pelvisRx','pelvisRz',
    'torsoRx','torsoRy','torsoRz','neckRx','neckRy','neckRz',
    'armLRx','armLRz','armRRx','armRRz','legLRx','legRRx','legLRz','legRRz','earWiggle'
  ];
  const zeroPose=()=>{const o={};for(const k of POSE_KEYS)o[k]=0;return o;};
  class HoodedCompanion {
    constructor(container,options={}) {
      this.container=container;
      this.mode=options.mode||'workshop';
      this.isStage=this.mode==='stage';
      this.ready=false; this.autoSpin=!this.isStage; this.rotY=-.24; this.targetY=-.24;
      this.rotX=.035; this.targetX=.035; this.clock=0; this.sprites={idle:'',walkA:'',walkB:''};
      this.poseCur=zeroPose();
      this.poseTarget=zeroPose();
      this.legs=[];
      try {
        const w=Math.max(this.isStage?60:240,options.width||container.clientWidth||(this.isStage?124:330));
        const h=Math.max(this.isStage?80:200,options.height||container.clientHeight||(this.isStage?162:244));
        this.scene=new T.Scene();
        if(this.isStage){
          this.camera=new T.PerspectiveCamera(28,w/h,.1,30);
          this.camera.position.set(0,.10,8.4);
          this.camera.lookAt(0,.10,0);
        }else{
          this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,20);
          this.camera.position.set(0,0,6);
          this.snapCamera=this.camera.clone();
        }
        this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
        this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
        this.renderer.setSize(w,h,false);
        this.renderer.domElement.style.cssText=this.isStage
          ? 'width:100%;height:100%;display:block;pointer-events:none;user-select:none'
          : 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
        container.replaceChildren(this.renderer.domElement);
        this.turntable=group(this.scene,'turntable');
        this.root=group(this.turntable,'连帽小旅伴 A',[0,-1.24,0]);
        const pelvis=group(this.root,'rig_pelvis',[0,.52,0]);
        const legL=group(pelvis,'rig_legL',[-.18,0,0]);
        const legR=group(pelvis,'rig_legR',[.18,0,0]);
        const torso=group(pelvis,'rig_torso',[0,0,0]);
        const coatMount=group(torso,'rig_coat_mount',[0,-.52,0]);
        const armL=group(torso,'rig_armL',[-.331,.453,0]);
        const armR=group(torso,'rig_armR',[.331,.453,0]);
        armL.rotation.z=-.502;
        armR.rotation.z=.502;
        const neck=group(torso,'rig_neck',[0,.72,0]);
        const headMount=group(neck,'rig_head_mount',[0,-1.24,0]);
        this.rig={pelvis,legL,legR,torso,coatMount,armL,armR,neck,headMount,ears:[]};
        if(!this.isStage){
          this.resize=new ResizeObserver(()=>{
            const {clientWidth:cw,clientHeight:ch}=container;
            if(!cw||!ch)return;
            this.renderer.setSize(cw,ch,false);
            this._frame(this.camera,cw/ch);
          });
          this.resize.observe(container);
          this._pointer();
          this.ready=true;
          this._animate();
        }else{
          this.ready=true;
        }
      } catch(error) { console.error('[HoodedCompanion] WebGL initialization failed',error); }
    }
    _pointer(){
      const el=this.renderer.domElement;let drag=null;
      el.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];this.autoSpin=false;el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'});
      el.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];this.targetY+=dx*.012;this.targetX=T.MathUtils.clamp(this.targetX+dy*.008,-.16,.2)});
      const end=()=>{drag=null;el.style.cursor='grab'};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
    }
    setViewAngle(a){this.autoSpin=false;this.targetY=a;this.targetX=.035}
    _disposeGroup(parent,name){
      const prev=parent.getObjectByName(name);
      if(prev){
        parent.remove(prev);
        prev.traverse(node=>{
          node.geometry?.dispose();
          node.material?.dispose();
        });
      }
    }
    _replace(parent,name,make){
      this._disposeGroup(parent,name);
      make(group(parent,name));
    }
    _frame(cam,aspect){
      if(this.isStage)return;
      const height=[2.48,2.63,2.84,2.68,2.47][this.currentState?.hood||0];
      const half=Math.max(height*.56,.91/aspect);
      cam.top=half;cam.bottom=-half;cam.right=half*aspect;cam.left=-cam.right;
      cam.position.y=height/2-1.24;cam.updateProjectionMatrix();
    }
    resetPose(){
      const p=zeroPose();
      this.poseCur={...p};
      this.poseTarget={...p};
      this._applyPose(p);
      if(this.isStage)this.turntable.rotation.set(0,0,0);
    }
    setPoseTarget(spec={},snap=false){
      for(const k of POSE_KEYS){
        const val=typeof spec[k]==='number'?spec[k]:0;
        this.poseTarget[k]=val;
        if(snap)this.poseCur[k]=val;
      }
      if(snap)this._applyPose(this.poseCur);
    }
    stepPose(dt=.016,damp=11){
      const alpha=1-Math.exp(-damp*Math.min(.05,Math.max(.001,dt)));
      for(const k of POSE_KEYS){
        this.poseCur[k]+=(this.poseTarget[k]-this.poseCur[k])*alpha;
      }
      this._applyPose(this.poseCur);
    }
    _applyPose(p){
      if(!this.rig)return;
      const r=this.rig;
      r.pelvis.position.set(0,.52+p.pelvisY,0);
      r.pelvis.rotation.set(p.pelvisRx,0,p.pelvisRz);
      r.torso.rotation.set(p.torsoRx,p.torsoRy,p.torsoRz);
      r.neck.rotation.set(p.neckRx,p.neckRy,p.neckRz);
      r.armL.rotation.set(p.armLRx,0,-.502+p.armLRz);
      r.armR.rotation.set(p.armRRx,0,.502+p.armRRz);
      r.legL.rotation.set(p.legLRx,0,p.legLRz);
      r.legR.rotation.set(p.legRRx,0,p.legRRz);
      for(const ear of r.ears){
        if(typeof ear.userData.baseZ==='number'){
          ear.rotation.z=ear.userData.baseZ+ear.userData.side*p.earWiggle;
        }
      }
      if(this.isStage){
        this.turntable.rotation.set(p.pitch,p.yaw,p.roll);
      }
    }
    renderNow(){
      if(!this.ready)return;
      this.renderer.render(this.scene,this.camera);
    }
    build(state){
      if(!this.ready)return;
      const prev=this.currentState;
      const next=this.currentState={...defaults,...state};
      const colors=palettes[next.palette].slice(1,5).map(rgb);
      const changed=key=>!prev||prev.palette!==next.palette||prev[key]!==next[key];
      const r=this.rig;
      if(changed('hood')){
        this._disposeGroup(r.headMount,'兜帽');
        this._disposeGroup(r.coatMount,'兜帽');
        r.ears=[];
        const hoodParent=next.hood===HOOD_OFF?r.coatMount:r.headMount;
        this._replace(hoodParent,'兜帽',g=>makeHood(g,next.hood,colors,r.ears));
      }
      const down=next.hood===HOOD_OFF;
      if(changed('hair')||down!==(prev?.hood===HOOD_OFF)){
        this._replace(r.headMount,'发型',g=>makeHair(g,next.hair,colors[3],down));
      }
      if(prev?.face!==next.face)this._replace(r.headMount,'脸与五官',g=>makeFace(g,next.face));
      if(changed('coat')){
        this._replace(r.coatMount,'雨衣',g=>makeCoat(g,next.coat,colors));
        this._replace(r.armL,'左臂',g=>makeArm(g,-1,colors));
        this._replace(r.armR,'右臂',g=>makeArm(g,1,colors));
      }
      if(changed('boots')){
        this._replace(r.legL,'左腿',g=>makeLeg(g,-1,next.boots,colors));
        this._replace(r.legR,'右腿',g=>makeLeg(g,1,next.boots,colors));
        this.legs=[r.legL,r.legR];
      }
      if(changed('gear'))this._replace(r.coatMount,'随身物',g=>makeGear(g,next.gear,colors));
      if(this.isStage){
        this._applyPose(this.poseCur);
        this.renderNow();
      }else{
        const savedPose={...this.poseCur};
        this.resetPose();
        this._frame(this.camera,this.renderer.domElement.width/this.renderer.domElement.height);
        this._frame(this.snapCamera,.75);
        this._captureSprites();
        this.poseCur=savedPose;
        this._applyPose(this.poseCur);
      }
    }
    _pose(phase){
      this.root.position.y=-1.24+.012*Math.abs(Math.sin(phase));
      this.legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*phase*.48);
    }
    _captureSprites(){
      if(this.isStage)return;
      const {x:w,y:h}=this.renderer.getSize(new T.Vector2());
      const oldRot=this.turntable.rotation.clone();
      const take=phase=>{
        this._pose(phase);
        this.renderer.render(this.scene,this.snapCamera);
        return this.renderer.domElement.toDataURL('image/png');
      };
      this.turntable.rotation.set(0,-.22,0);
      this.renderer.setSize(240,320,false);
      this.sprites.idle=take(0);
      this.sprites.walkA=take(.6);
      this.sprites.walkB=take(-.6);
      this._pose(0);
      this.renderer.setSize(w,h,false);
      this.turntable.rotation.copy(oldRot);
      this.renderer.render(this.scene,this.camera);
    }
    getSpriteHTML(phase=0){
      if(!this.ready||this.isStage)return null;
      const src=phase?this.sprites[Math.sin(phase)>=0?'walkA':'walkB']:this.sprites.idle;
      return `<img src="${src}" alt="连帽小旅伴" style="width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;user-select:none" />`;
    }
    _animate(){
      requestAnimationFrame(()=>this._animate());
      const modal=this.container.closest('.workshop-modal');
      if(!this.ready||modal?.classList.contains('hidden'))return;
      this.clock+=.024;
      if(this.autoSpin)this.targetY=-.24+Math.sin(this.clock*.35)*.23;
      this.rotY+=(this.targetY-this.rotY)*.09;
      this.rotX+=(this.targetX-this.rotX)*.09;
      this.turntable.rotation.set(this.rotX,this.rotY,0);
      // 轻呼吸与微微点头的活体手感
      if(this.rig){
        const br=Math.sin(this.clock*1.4);
        this.rig.pelvis.position.y=.52+br*.007;
        this.rig.neck.rotation.z=Math.sin(this.clock*.7)*.022;
        this.rig.armL.rotation.z=-.502+br*.025;
        this.rig.armR.rotation.z=.502-br*.025;
      }
      this.renderer.render(this.scene,this.camera);
    }
  }
  window.HoodedCompanion=HoodedCompanion;
  window.HoodedCompanion.HOOD_OFF=HOOD_OFF;
  window.HoodedCompanionPalettes=palettes.map(p=>({id:p[5],primary:'#'+p[3]}));
  window.HoodedCompanionSlots=slots;
  window.HoodedCompanionDefaults=defaults;
})(window.THREE);
