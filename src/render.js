/* ---------- renderer ---------- */
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
if(!gl){$('#homecard').innerHTML='<p style="margin:4px;text-align:center">Cosmutts needs 3D graphics (WebGL 2), and this browser has them turned off or does not support them. Try another browser, or update this one.</p>';throw Error('no webgl2')}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);gl.deleteShader(o)}
  ['p','n','c','W'].forEach((k,i)=>gl.bindAttribLocation(p,i,k));gl.bindAttribLocation(p,7,'tn');gl.bindAttribLocation(p,8,'gg');gl.bindAttribLocation(p,9,'ob');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i),n=a.name.replace('[0]','');u[n]=gl.getUniformLocation(p,a.name)}return{p,u}};
// sky colours come from the level: k0 low, k1 high, k2-k4 clouds or nebula
const SKY=`uniform vec3 k[5],uu;uniform vec4 sk;vec3 sky(vec3 d){return mix(k[0],k[1],smoothstep(sk.x,sk.y,dot(d,uu)));}`;
const SPACE=`float hh(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(hh(i),hh(i+e.yxx),f.x),mix(hh(i+e.xyx),hh(i+e.yyx),f.x),f.y),mix(mix(hh(i+e.xxy),hh(i+e.yxy),f.x),mix(hh(i+e.xyy),hh(i+e.yyy),f.x),f.y),f.z);}
vec3 space(vec3 d){vec3 c=sky(d);float a=vn(d*2.2+3.)*.6+vn(d*5.)*.3+vn(d*11.)*.1,b=vn(d*1.8+9.)*.65+vn(d*4.6+2.)*.35,m=sk.z*mix(1.,smoothstep(.02,.3,dot(d,uu)),step(-.5,sk.x));
c=mix(c,k[2],smoothstep(.48,.85,a)*.75*m);c=mix(c,k[3],smoothstep(.50,.85,b)*.7*m);c=mix(c,k[4],smoothstep(.62,.9,a*b*2.)*.6*m);
if(sk.w>0.)for(int q=0;q<2;q++){vec3 g=d*(q==0?46.:90.),i=floor(g);float h=hh(i+float(q)*7.);if(h>.965){vec3 o=vec3(hh(i+1.),hh(i+2.),hh(i+3.))*.5+.25;c+=sk.w*smoothstep(q==0?.2:.26,0.,length(fract(g)-o))*vec3(1.,.95,.85);}}
return c;}`;
// a clear view: an object standing between the lens and the dog shrinks to nothing before it can get in the way. ob is its middle and size
// (see Mesh.tag), cut the dog's place. drawing.js has the same rule for moving things, in outOfView()
const CLEAR=`in vec4 ob;uniform vec4 cut;vec3 clearOf(vec3 q){if(ob.w<=0.||cut.w<=0.)return q;vec3 d=cut.xyz-eye,m=ob.xyz-eye;float L=length(d);d/=L;float a=dot(m,d);
return mix(ob.xyz,q,max(smoothstep(ob.w+.35,ob.w+1.5,length(m-d*clamp(a,0.,L))),smoothstep(L+.35*ob.w,L+ob.w,a)));}`;
const main=prog(`in vec3 p,n,c;in mat4 W;in vec4 tn;in vec2 gg;uniform mat4 VP,L;uniform vec3 eye;out vec3 w,N,C;out vec3 s;flat out vec4 tint;flat out vec2 G;${CLEAR}void main(){vec4 q=vec4(clearOf((W*vec4(p,1.)).xyz),1.);w=q.xyz;N=mat3(W)*n;C=c;tint=tn;G=gg;vec4 l=L*vec4(w+normalize(N)*.08,1.);s=l.xyz*.5+.5;gl_Position=VP*q;}`,
`in vec3 w,N,C,s;flat in vec4 tint;flat in vec2 G;uniform vec3 eye,a0,a1,fog;uniform float det;uniform sampler2D nz;uniform highp sampler2DShadow sm;out vec4 o;${SKY}
float sh(){if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float t=1.1/2048.,z=s.z-.0012;return(texture(sm,vec3(s.xy+vec2(-t,-t),z))+texture(sm,vec3(s.xy+vec2(t,-t),z))+texture(sm,vec3(s.xy+vec2(-t,t),z))+texture(sm,vec3(s.xy+vec2(t,t),z)))*.25;}
void main(){vec3 n=normalize(N),v=normalize(eye-w),S=normalize(vec3(.45,.8,.35));
vec3 kc=pow(C*tint.rgb,vec3(2.2));
if(det>0.){vec3 b=abs(n);vec2 g=b.y>max(b.x,b.z)?w.xz:b.x>b.z?w.zy:w.xy;kc*=.66+.42*texture(nz,g*.085).r+.27*texture(nz,g*.42).g;} // grain on the ground, one flat texture
float d=max(dot(n,S)*.8+.2,0.),q=d>0.?sh():0.;
vec3 a=mix(a0,a1,dot(n,uu)*.5+.5);
vec3 r=kc*(a*.95+vec3(1.45,1.22,.88)*d*mix(.12,1.,q))+kc*G.x;
float f=1.-max(dot(n,v),0.);f=f*f*f;r+=f*.30*vec3(.7,.85,1.)*(1.-sk.x*0.);
float h=pow(max(dot(reflect(-S,n),v),0.),50.);r+=max(G.y,0.)*q*h*vec3(1.,.95,.8);
r=mix(r,pow(sky(-v),vec3(2.2)),smoothstep(fog.x,fog.y,distance(eye,w))*fog.z);
float al=tint.a;if(al<1.&&G.y>1.)al=clamp(al+f*.6+h,0.,1.);o=vec4(pow(r,vec3(1./2.2)),al);}`);
// outline: the same model drawn a little fatter and pushed back, so only its edge shows
const rim=prog(`in vec3 p,n;in mat4 W;uniform mat4 VP;uniform vec3 eye;uniform vec2 th;void main(){vec3 q=(W*vec4(p,1.)).xyz,N=normalize(mat3(W)*n);float d=distance(eye,q),z=length(W[0].xyz);q+=N*min(max(d*th.x,.02),th.y*z)+normalize(q-eye)*(th.y*z*2.+.06);gl_Position=VP*vec4(q,1.);}`,`out vec4 o;uniform vec3 col;void main(){o=vec4(col,1.);}`);
const nzT=gl.createTexture();{ // tiling noise: broad blotches in red, fine speckle in green
  const n=256,d=new Uint8Array(n*n*2),g=[4,8,16,32,64].map(k=>Float32Array.from({length:k*k},()=>rnd())),v=(o,x,y)=>{const k=[4,8,16,32,64][o],a=x/n*k,b=y/n*k,i=floor(a),j=floor(b),u=sst(0,1,a-i),w=sst(0,1,b-j),q=(p,r)=>g[o][(r%k)*k+p%k];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),w)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const e=(y*n+x)*2;d[e]=255*(v(0,x,y)*.4+v(1,x,y)*.3+v(2,x,y)*.2+v(3,x,y)*.1);d[e+1]=255*clamp(v(4,x,y)*.6+v(3,x,y)*.25+rnd()*.25,0,1)}
  gl.bindTexture(gl.TEXTURE_2D,nzT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,n,n,0,gl.RG,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
const dep=prog(`in vec3 p;in mat4 W;uniform mat4 VP;void main(){gl_Position=VP*W*vec4(p,1.);}`,`void main(){}`);
const bg=prog(`in vec3 p;uniform mat4 VP;out vec3 d;void main(){vec4 a=VP*vec4(p.xy,1.,1.);d=a.xyz/a.w;gl_Position=vec4(p.xy,1.,1.);}`,`in vec3 d;out vec4 o;uniform vec3 eye;${SKY}${SPACE}void main(){o=vec4(space(normalize(d-eye)),1.);}`);
// one shared buffer holds every moving thing's matrix, tint and shine, so each model is one draw call
const IS=22,IB=gl.createBuffer();let iData=new Float32Array(IS*512);
function up(m,inst=true){const a=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
  if(inst)for(let i=3;i<9;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
  let ob=null;if(m.o){m.tag();gl.bindBuffer(gl.ARRAY_BUFFER,ob=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.o),gl.STATIC_DRAW);gl.enableVertexAttribArray(9);gl.vertexAttribPointer(9,4,gl.FLOAT,false,16,0)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.i),gl.STATIC_DRAW);gl.bindVertexArray(null);
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<m.v.length;i+=9)for(let j=0;j<3;j++){const x=m.v[i+j];if(x<lo[j])lo[j]=x;if(x>hi[j])hi[j]=x}
  return{a,vb,ib,ob,k:m.i.length,c:lo.map((v,i)=>(v+hi[i])/2),r:hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2}}
const free=m=>{gl.deleteVertexArray(m.a);gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);if(m.ob)gl.deleteBuffer(m.ob)};gl.vertexAttrib4f(9,0,0,0,0);
const still=(tint=[1,1,1,1],glow=0,gloss=.12)=>{gl.vertexAttrib4f(3,1,0,0,0);gl.vertexAttrib4f(4,0,1,0,0);gl.vertexAttrib4f(5,0,0,1,0);gl.vertexAttrib4f(6,0,0,0,1);gl.vertexAttrib4fv(7,tint);gl.vertexAttrib2f(8,glow,gloss)};
// is a bounding ball inside what this matrix can see?
const seen=(m,c,r)=>{for(let i=0;i<3;i++)for(const s of[1,-1]){const a=m[3]+s*m[i],b=m[7]+s*m[4+i],d=m[11]+s*m[8+i],e=m[15]+s*m[12+i];if(a*c[0]+b*c[1]+d*c[2]+e<-r*hypot(a,b,d))return false}return true};
const SM=2048,smT=gl.createTexture(),smF=gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D,smT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);

