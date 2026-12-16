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
    ['palette','配色',palettes.map(p => p[0])], ['hood','兜帽',['原款','小熊','短兔','新芽']],
    ['hair','发型',['软糯刘海','侧分鬓发','卷翘刘海','双丸子']], ['face','表情',['好奇','眯眼笑','眨眼']], ['coat','雨衣',['渐染','撞色','双层','泡泡']],
    ['boots','鞋履',['果冻鞋','雨靴','云朵鞋']], ['gear','随身物',['轻装','相机','斜挎包','背包']]
  ];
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
  function makeHood(parent,style,[cream,peach,accent]) {
    const crown=[[0,2.47],[.245,2.423],[.46,2.28],[.61,2.04],[.69,1.77],[.723,1.54],[.656,1.37],[.48,1.28],[.225,1.24],[.08,1.235],[0,1.235]];
    const aperture=[[0,2.119],[.18,2.08],[.36,1.97],[.513,1.816],[.618,1.656],[.636,1.50],[.574,1.395],[.44,1.337],[.218,1.32],[.069,1.312],[0,1.274]];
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
        return [(x+m*(a-x))*k,h,z+m*(.155*(h-1.75)-.145*bell((i-10)/1.6))];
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
        const ear=group(parent,'帽耳',[side*(rabbit?.29:.407),rabbit?2.534:2.395,0]);
        ear.rotation.z=-side*(rabbit?.23:.48);
        const w=rabbit?.105:.169,h=rabbit?.30:.178;
        oval(ear,'奶油外耳',[0,0,0],[w,h,.116],cream);
        oval(ear,'果冻内耳',[0,.02,.068],[w*.66,h*.69,.057],peach);
      }
      if(style===3)oval(parent,'嫩芽',[side*.112,2.548,0],[.084,.192,.068],accent).rotation.z=-side*.87;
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
  function makeHair(parent,style,ink) {
    parent.rotation.z=.106;
    parent.position.set(.19,.034,0);
    const fringe=new T.Shape();
    fringe.moveTo(-.442,2.075);
    if(style===2) {
      fringe.bezierCurveTo(-.396,2.009,-.346,1.988,-.285,2.014);
      fringe.bezierCurveTo(-.243,1.946,-.177,1.934,-.106,1.99);
      fringe.bezierCurveTo(-.052,1.914,.03,1.911,.087,1.987);
      fringe.bezierCurveTo(.14,1.937,.218,1.954,.252,2.013);
      fringe.bezierCurveTo(.31,1.977,.376,2.015,.417,2.075);
    } else if(style===1) {
      fringe.bezierCurveTo(-.382,2.067,-.298,2.098,-.202,2.106);
      fringe.bezierCurveTo(-.063,2.119,.051,2.082,.156,2.014);
      fringe.bezierCurveTo(.235,1.957,.331,1.969,.417,2.075);
    } else {
      fringe.bezierCurveTo(-.414,2.006,-.376,1.998,-.328,2.007);
      fringe.bezierCurveTo(-.281,1.962,-.206,1.962,-.143,2.009);
      fringe.bezierCurveTo(-.091,1.955,-.003,1.954,.054,2.01);
      fringe.bezierCurveTo(.111,1.964,.187,1.956,.245,1.99);
      fringe.bezierCurveTo(.306,1.943,.372,1.963,.417,2.075);
    }
    fringe.bezierCurveTo(.396,2.166,.364,2.226,.312,2.229);
    fringe.bezierCurveTo(.172,2.29,-.12,2.29,-.266,2.223);
    fringe.bezierCurveTo(-.359,2.192,-.404,2.132,-.442,2.075);
    fringe.closePath();
    const cap=new T.ShapeGeometry(fringe,36);
    const points=cap.attributes.position;
    for(let i=0;i<points.count;i++){
      const x=points.getX(i),y=points.getY(i);
      const faceRadius=.513*Math.pow(Math.max(0,1-Math.abs((y-1.795)/.498)**2.58),1/2.58);
      points.setZ(i,.117+.86*Math.sqrt(Math.max(.012,faceRadius*faceRadius-x*x))+.038);
    }
    cap.computeVertexNormals();
    part(parent,'顺滑刘海',cap,(x,y)=>{
      const sweep=style===1?x-.38*(y-2.08):x;
      const strand=Math.pow(.5+.5*Math.cos(sweep*39+(style===2?1.2:0)),8)*.14;
      const crown=bell((y-2.16)/.13)*.13;
      return mix(ink,[.94,.66,.53],strand+crown);
    },.96,.18);

    if(style===1||style===3) {
      for(const side of [-1,1]) {
        if(style===1) {
          const lock=shape([
            [1.368,.025,.038,0],[1.405,.058,.067,.015],[1.49,.078,.075,.028],
            [1.624,.084,.073,.032],[1.755,.101,.071,.025],[1.884,.12,.063,.006],
            [1.997,.071,.052,-.014],[2.062,.012,.016,-.018]
          ],40,5);
          part(parent,side<0?'左侧长鬓发':'右侧长鬓发',lock,(x,y,z)=>{
            const wisp=bell((Math.abs(x)-.06)/.02)*.08;
            return mix(ink,[.94,.68,.54],wisp+.09*bell((y-1.94)/.12));
          },.9,.19,[side*.408,0,.23]);
        } else {
          const bun=group(parent,side<0?'左侧丸子':'右侧丸子',[side*.415,2.205,-.015]);
          oval(bun,'圆润发髻',[0,0,0],[.137,.148,.116],ink,.87,.16);
          const wrap=Array.from({length:17},(_,i)=>{
            const a=tau*i/16;
            return [Math.cos(a)*.138,Math.sin(a)*.147,.075+.018*Math.cos(a*2)];
          });
          line(bun,'发髻缎带',wrap,.011,mix(ink,[1,.76,.59],.37),.66,true);
        }
      }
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
    for(const side of [-1,1]){
      const arm=group(parent,'喇叭袖',[side*.331,.973,0]);
      arm.rotation.z=side*.502;
      part(arm,'卷边袖口',shape([[-.272,0,0],[-.27,.122,.144],[-.254,.141,.157],[-.204,.138,.15],[.124,.119,.135],[.216,.098,.105],[.268,.023,.027],[.269,0,0]]),
        (x,y)=>mix(cream,peach,.25*bell((y+.23)/.1)+.21*bell((y-.24)/.095)),.97);
      oval(arm,'小手',[0,-.319,.018],[.094,.126,.097],(x,y)=>mix(skin,rgb('ff9779'),.46*bell((y+.09)/.094)+.34*bell((y-.07)/.05)),.43);
      oval(arm,'拇指',[-side*.056,-.314,.086],[.038,.058,.036],rgb('ffc5ad'),.26);
    }
    const pull=group(parent,'水滴拉链',[0,1.171,.247]);
    oval(pull,'滑块',[0,.048,0],[.027,.037,.035],accent);
    line(pull,'拉环',[[0,.057,.023],[.022,.029,.033],[.031,-.043,.041],[0,-.061,.042],[-.031,-.043,.041],[-.022,.029,.033]],.009,accent,1.35,true);
  }
  function makeLeg(root,side,style,[cream,peach,accent]){
    const leg=group(root,'腿与鞋履',[side*.18,.52,0]);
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
    return leg;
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
  class HoodedCompanion {
    constructor(container) {
      this.container=container;

      this.ready=false; this.autoSpin=true; this.rotY=-.24; this.targetY=-.24;
      this.rotX=.035; this.targetX=.035; this.clock=0; this.sprites={idle:'',walkA:'',walkB:''};
      try {
        const w=Math.max(240,container.clientWidth||330),h=Math.max(200,container.clientHeight||244);
        this.scene=new T.Scene();
        this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,20);
        this.camera.position.set(0,0,6);
        this.snapCamera=this.camera.clone();
        this.renderer=new T.WebGLRenderer({antialias:true,alpha:true});
        this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
        this.renderer.setSize(w,h,false);
        this.renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';
        container.replaceChildren(this.renderer.domElement);
        this.turntable=group(this.scene,'turntable');
        this.root=group(this.turntable,'连帽小旅伴 A',[0,-1.24,0]);
        this.resize=new ResizeObserver(()=>{
          const {clientWidth:w,clientHeight:h}=container;
          if(!w||!h)return;
          this.renderer.setSize(w,h,false);
          this._frame(this.camera,w/h);
        });
        this.resize.observe(container);
        this._pointer();this.ready=true;this._animate();
      } catch(error) { console.error('[HoodedCompanion] WebGL initialization failed',error); }
    }
    _pointer(){
      const el=this.renderer.domElement;let drag=null;
      el.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];this.autoSpin=false;el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'});
      el.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];this.targetY+=dx*.012;this.targetX=T.MathUtils.clamp(this.targetX+dy*.008,-.16,.2)});
      const end=()=>{drag=null;el.style.cursor='grab'};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
    }
    setViewAngle(a){this.autoSpin=false;this.targetY=a;this.targetX=.035}
    _replace(name,make){
      const prev=this.root.getObjectByName(name);
      if(prev){
        this.root.remove(prev);
        prev.traverse(node=>{
          node.geometry?.dispose();
          node.material?.dispose();
        });
      }
      make(group(this.root,name));
    }
    _frame(cam,aspect){
      const height=[2.48,2.63,2.84,2.68][this.currentState?.hood||0];
      const half=Math.max(height*.56,.91/aspect);
      cam.top=half;cam.bottom=-half;cam.right=half*aspect;cam.left=-cam.right;
      cam.position.y=height/2-1.24;cam.updateProjectionMatrix();
    }
    build(state){
      if(!this.ready)return;
      const prev=this.currentState;
      const next=this.currentState={...defaults,...state};
      const colors=palettes[next.palette].slice(1,5).map(rgb);
      const changed=key=>!prev||prev.palette!==next.palette||prev[key]!==next[key];
      if(changed('hood'))this._replace('兜帽',g=>makeHood(g,next.hood,colors));
      if(changed('hair'))this._replace('发型',g=>makeHair(g,next.hair,colors[3]));
      if(prev?.face!==next.face)this._replace('脸与五官',g=>makeFace(g,next.face));
      if(changed('coat'))this._replace('雨衣',g=>makeCoat(g,next.coat,colors));
      if(changed('boots'))this._replace('鞋履',g=>{
        this.legs=[-1,1].map(side=>makeLeg(g,side,next.boots,colors));
      });
      if(changed('gear'))this._replace('随身物',g=>makeGear(g,next.gear,colors));
      this._frame(this.camera,this.renderer.domElement.width/this.renderer.domElement.height);
      this._frame(this.snapCamera,.75);
      this._captureSprites();
    }
    _pose(phase){
      this.root.position.y=-1.24+.012*Math.abs(Math.sin(phase));
      this.legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*phase*.48);
    }
    _captureSprites(){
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
      if(!this.ready)return null;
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
      this.renderer.render(this.scene,this.camera);
    }
  }
  window.HoodedCompanion=HoodedCompanion;
  window.HoodedCompanionPalettes=palettes.map(p=>({id:p[5],primary:'#'+p[3]}));
  window.HoodedCompanionSlots=slots;
  window.HoodedCompanionDefaults=defaults;
})(window.THREE);
