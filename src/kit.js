/* ---------- tiny matrix and mesh kit ---------- */
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const o=Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const RX=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],RY=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],RZ=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
const RA=([x,y,z],a)=>{const c=cos(a),s=sin(a),t=1-c;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1]};
const M=(...m)=>m.reduce(mul);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]};
const ortho=(s,n,f)=>[1/s,0,0,0,0,1/s,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t,u=[0,1,0])=>{const z=nrm(sub(e,t)),x=nrm(crs(u,z)),y=crs(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
class Mesh{
  constructor(){this.v=[];this.i=[];this.n=0}
  vert(p,n,c){this.v.push(...p,...n,...c);if(this.of)this.o.push(...this.of);return this.n++}
  // everything drawn from here on is one object, with this middle and size, so it can be taken out of the view as a whole. No arguments: back to plain ground
  tag(p,r){this.o??=[];while(this.o.length<this.n*4)this.o.push(0,0,0,0);this.of=p?[...p,r]:null}
  // spin a [radius,height] outline round the y axis; col is a hex or one hex per ring
  lathe(m,pr,col,seg=12){
    const cs=(Array.isArray(col)?col:[col]).map(hex),base=this.n,k=pr.length;
    const c0=[m[0],m[1],m[2]],c1=[m[4],m[5],m[6]],c2=[m[8],m[9],m[10]],a=crs(c1,c2),b=crs(c2,c0),d=crs(c0,c1),s=dot(c0,a)<0?-1:1;
    for(let j=0;j<k;j++){
      const p=pr[max(0,j-1)],q=pr[min(k-1,j+1)];let nr=q[1]-p[1],ny=p[0]-q[0];const l=hypot(nr,ny)||1;nr/=l;ny/=l;
      for(let i=0;i<=seg;i++){
        const t=i/seg*2*PI,x=cos(t)*pr[j][0],z=sin(t)*pr[j][0],y=pr[j][1],nx=cos(t)*nr,nz=sin(t)*nr;
        this.vert([m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]],
          nrm([0,1,2].map(e=>s*(a[e]*nx+b[e]*ny+d[e]*nz))),cs[j%cs.length]);
      }}
    for(let j=0;j<k-1;j++)for(let i=0;i<seg;i++){const o=base+j*(seg+1)+i;this.i.push(o,o+seg+1,o+1,o+1,o+seg+1,o+seg+2)}
    return this}
  ball(m,col,seg=12,rings=8){return this.lathe(m,Array.from({length:rings+1},(_,j)=>[sin(j/rings*PI),-cos(j/rings*PI)]),col,seg)}
  tube(pts,r,col,seg=6){ // straight pieces between points
    for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=sub(b,a),l=hypot(...d),y=nrm(d),x=nrm(crs(abs(y[1])>.95?[1,0,0]:[0,1,0],y)),z=crs(x,y);
      const r0=typeof r=='function'?r(i/(pts.length-1)):r,r1=typeof r=='function'?r((i+1)/(pts.length-1)):r;
      this.lathe([...x,0,...y,0,...z,0,...a,1],[[r0,0],[r1,l]],col,seg)}
    return this}
}
