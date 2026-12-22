// Izuki in VR, the 3D room: built from vr-scene.src.js by tools/build-vr.cjs. Includes three.js (MIT, notice at the end).
var Ad=0,wh=1,Ed=2;var qa=1,Cd=2,kr=3,Ss=0,An=1,Zn=2,ki=0,bs=1,Qt=2,Th=3,Ah=4,Rd=5;var Gs=100,Pd=101,Id=102,Ld=103,Dd=104,Nd=200,Ud=201,Fd=202,Od=203,Eh=204,Ch=205,Bd=206,kd=207,zd=208,Vd=209,Gd=210,Hd=211,Wd=212,Xd=213,qd=214,Zo=0,$o=1,Jo=2,Sr=3,Ko=4,jo=5,Qo=6,el=7,Dl=0,Yd=1,Zd=2,Ti=0,Rh=1,Ph=2,Ih=3,Lh=4,Dh=5,Nh=6,Uh=7;var Fh=300,ws=301,Hs=302,Nl=303,Ul=304,Ya=306,tl=1e3,Ni=1001,nl=1002,Tn=1003,$d=1004;var Za=1005;var Cn=1006,Fl=1007;var Ts=1008;var $n=1009,Oh=1010,Bh=1011,zr=1012,Ol=1013,Ai=1014,Ei=1015,Ci=1016,Bl=1017,kl=1018,Vr=1020,kh=35902,zh=35899,Vh=1021,Gh=1022,mi=1023,Ui=1026,As=1027,Hh=1028,zl=1029,Es=1030,Vl=1031;var Gl=1033,$a=33776,Ja=33777,Ka=33778,ja=33779,Hl=35840,Wl=35841,Xl=35842,ql=35843,Yl=36196,Zl=37492,$l=37496,Jl=37488,Kl=37489,Qa=37490,jl=37491,Ql=37808,ec=37809,tc=37810,nc=37811,ic=37812,sc=37813,rc=37814,ac=37815,oc=37816,lc=37817,cc=37818,hc=37819,uc=37820,dc=37821,fc=36492,pc=36494,mc=36495,gc=36283,_c=36284,eo=36285,xc=36286;var pa=2300,il=2301,Xo=2302,dh=2303,fh=2400,ph=2401,mh=2402;var Jd=3200;var vc=0,Kd=1,es="",vn="srgb",ma="srgb-linear",ga="linear",Vt="srgb";var qo=7680;var jd=519,Qd=512,ef=513,tf=514,yc=515,nf=516,sf=517,Mc=518,rf=519,Wh=35044;var Xh="300 es",Mi=2e3,br=2001;function jp(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Qp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function wr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function af(){let i=wr("canvas");return i.style.display="block",i}var Vu={},Tr=null;function _a(...i){let e="THREE."+i.shift();Tr?Tr("log",e,...i):console.log(e,...i)}function of(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ct(...i){i=of(i);let e="THREE."+i.shift();if(Tr)Tr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function ht(...i){i=of(i);let e="THREE."+i.shift();if(Tr)Tr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Fs(...i){let e=i.join(" ");e in Vu||(Vu[e]=!0,ct(...i))}function lf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var cf={[Zo]:$o,[Jo]:Qo,[Ko]:el,[Sr]:jo,[$o]:Zo,[Qo]:Jo,[el]:Ko,[jo]:Sr},Fi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Bc=Math.PI/180,sl=180/Math.PI;function $i(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Pn[i&255]+Pn[i>>8&255]+Pn[i>>16&255]+Pn[i>>24&255]+"-"+Pn[e&255]+Pn[e>>8&255]+"-"+Pn[e>>16&15|64]+Pn[e>>24&255]+"-"+Pn[t&63|128]+Pn[t>>8&255]+"-"+Pn[t>>16&255]+Pn[t>>24&255]+Pn[n&255]+Pn[n>>8&255]+Pn[n>>16&255]+Pn[n>>24&255]).toLowerCase()}function Rt(i,e,t){return Math.max(e,Math.min(t,i))}function em(i,e){return(i%e+e)%e}function kc(i,e,t){return(1-t)*i+t*e}function Di(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Wt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Kh=class Kh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Rt(this.x,e.x,t.x),this.y=Rt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Rt(this.x,e,t),this.y=Rt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Kh.prototype.isVector2=!0;var Ce=Kh,fi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],d=n[s+2],f=n[s+3],u=r[a+0],m=r[a+1],y=r[a+2],T=r[a+3];if(f!==T||l!==u||c!==m||d!==y){let v=l*u+c*m+d*y+f*T;v<0&&(u=-u,m=-m,y=-y,T=-T,v=-v);let g=1-o;if(v<.9995){let C=Math.acos(v),L=Math.sin(C);g=Math.sin(g*C)/L,o=Math.sin(o*C)/L,l=l*g+u*o,c=c*g+m*o,d=d*g+y*o,f=f*g+T*o}else{l=l*g+u*o,c=c*g+m*o,d=d*g+y*o,f=f*g+T*o;let C=1/Math.sqrt(l*l+c*c+d*d+f*f);l*=C,c*=C,d*=C,f*=C}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],d=n[s+3],f=r[a],u=r[a+1],m=r[a+2],y=r[a+3];return e[t]=o*y+d*f+l*m-c*u,e[t+1]=l*y+d*u+c*f-o*m,e[t+2]=c*y+d*m+o*u-l*f,e[t+3]=d*y-o*f-l*u-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),d=o(s/2),f=o(r/2),u=l(n/2),m=l(s/2),y=l(r/2);switch(a){case"XYZ":this._x=u*d*f+c*m*y,this._y=c*m*f-u*d*y,this._z=c*d*y+u*m*f,this._w=c*d*f-u*m*y;break;case"YXZ":this._x=u*d*f+c*m*y,this._y=c*m*f-u*d*y,this._z=c*d*y-u*m*f,this._w=c*d*f+u*m*y;break;case"ZXY":this._x=u*d*f-c*m*y,this._y=c*m*f+u*d*y,this._z=c*d*y+u*m*f,this._w=c*d*f-u*m*y;break;case"ZYX":this._x=u*d*f-c*m*y,this._y=c*m*f+u*d*y,this._z=c*d*y-u*m*f,this._w=c*d*f+u*m*y;break;case"YZX":this._x=u*d*f+c*m*y,this._y=c*m*f+u*d*y,this._z=c*d*y-u*m*f,this._w=c*d*f-u*m*y;break;case"XZY":this._x=u*d*f-c*m*y,this._y=c*m*f-u*d*y,this._z=c*d*y+u*m*f,this._w=c*d*f+u*m*y;break;default:ct("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],f=t[10],u=n+o+f;if(u>0){let m=.5/Math.sqrt(u+1);this._w=.25/m,this._x=(d-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(n>o&&n>f){let m=2*Math.sqrt(1+n-o-f);this._w=(d-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>f){let m=2*Math.sqrt(1+o-n-f);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+d)/m}else{let m=2*Math.sqrt(1+f-n-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+d)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Rt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-n*c,this._z=r*d+a*c+n*l-s*o,this._w=a*d-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},jh=class jh{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Gu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Gu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),d=2*(o*t-r*s),f=2*(r*n-a*t);return this.x=t+l*c+a*f-o*d,this.y=n+l*d+o*c-r*f,this.z=s+l*f+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Rt(this.x,e.x,t.x),this.y=Rt(this.y,e.y,t.y),this.z=Rt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Rt(this.x,e,t),this.y=Rt(this.y,e,t),this.z=Rt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return zc.copy(this).projectOnVector(e),this.sub(zc)}reflect(e){return this.sub(zc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};jh.prototype.isVector3=!0;var F=jh,zc=new F,Gu=new fi,Qh=class Qh{constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=n,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],d=n[4],f=n[7],u=n[2],m=n[5],y=n[8],T=s[0],v=s[3],g=s[6],C=s[1],L=s[4],b=s[7],I=s[2],P=s[5],U=s[8];return r[0]=a*T+o*C+l*I,r[3]=a*v+o*L+l*P,r[6]=a*g+o*b+l*U,r[1]=c*T+d*C+f*I,r[4]=c*v+d*L+f*P,r[7]=c*g+d*b+f*U,r[2]=u*T+m*C+y*I,r[5]=u*v+m*L+y*P,r[8]=u*g+m*b+y*U,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-n*r*d+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],f=d*a-o*c,u=o*l-d*r,m=c*r-a*l,y=t*f+n*u+s*m;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let T=1/y;return e[0]=f*T,e[1]=(s*c-d*n)*T,e[2]=(o*n-s*a)*T,e[3]=u*T,e[4]=(d*t-s*l)*T,e[5]=(s*r-o*t)*T,e[6]=m*T,e[7]=(n*l-c*t)*T,e[8]=(a*t-n*r)*T,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Fs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Vc.makeScale(e,t)),this}rotate(e){return Fs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Vc.makeRotation(-e)),this}translate(e,t){return Fs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Vc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Qh.prototype.isMatrix3=!0;var gt=Qh,Vc=new gt,Hu=new gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wu=new gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function tm(){let i={enabled:!0,workingColorSpace:ma,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Vt&&(s.r=Ji(s.r),s.g=Ji(s.g),s.b=Ji(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Vt&&(s.r=Mr(s.r),s.g=Mr(s.g),s.b=Mr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===es?ga:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Fs("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Fs("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ma]:{primaries:e,whitePoint:n,transfer:ga,toXYZ:Hu,fromXYZ:Wu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:vn},outputColorSpaceConfig:{drawingBufferColorSpace:vn}},[vn]:{primaries:e,whitePoint:n,transfer:Vt,toXYZ:Hu,fromXYZ:Wu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:vn}}}),i}var Lt=tm();function Ji(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Mr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ir,rl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ir===void 0&&(ir=wr("canvas")),ir.width=e.width,ir.height=e.height;let s=ir.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=ir}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ji(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ji(t[n]/255)*255):t[n]=Ji(t[n]);return{data:t,width:e.width,height:e.height}}else return ct("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},nm=0,Ar=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=$i(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Gc(s[a].image)):r.push(Gc(s[a]))}else r=Gc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Gc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?rl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ct("Texture: Unable to serialize Texture."),{})}var im=0,Hc=new F,Dn=class i extends Fi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Ni,s=Ni,r=Cn,a=Ts,o=mi,l=$n,c=i.DEFAULT_ANISOTROPY,d=es){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:im++}),this.uuid=$i(),this.name="",this.source=new Ar(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ce(0,0),this.repeat=new Ce(1,1),this.center=new Ce(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Hc).x}get height(){return this.source.getSize(Hc).y}get depth(){return this.source.getSize(Hc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){ct(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ct(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Fh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case tl:e.x=e.x-Math.floor(e.x);break;case Ni:e.x=e.x<0?0:1;break;case nl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case tl:e.y=e.y-Math.floor(e.y);break;case Ni:e.y=e.y<0?0:1;break;case nl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Dn.DEFAULT_IMAGE=null;Dn.DEFAULT_MAPPING=Fh;Dn.DEFAULT_ANISOTROPY=1;var eu=class eu{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],d=l[4],f=l[8],u=l[1],m=l[5],y=l[9],T=l[2],v=l[6],g=l[10];if(Math.abs(d-u)<.01&&Math.abs(f-T)<.01&&Math.abs(y-v)<.01){if(Math.abs(d+u)<.1&&Math.abs(f+T)<.1&&Math.abs(y+v)<.1&&Math.abs(c+m+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let L=(c+1)/2,b=(m+1)/2,I=(g+1)/2,P=(d+u)/4,U=(f+T)/4,w=(y+v)/4;return L>b&&L>I?L<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(L),s=P/n,r=U/n):b>I?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=P/s,r=w/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=U/r,s=w/r),this.set(n,s,r,t),this}let C=Math.sqrt((v-y)*(v-y)+(f-T)*(f-T)+(u-d)*(u-d));return Math.abs(C)<.001&&(C=1),this.x=(v-y)/C,this.y=(f-T)/C,this.z=(u-d)/C,this.w=Math.acos((c+m+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Rt(this.x,e.x,t.x),this.y=Rt(this.y,e.y,t.y),this.z=Rt(this.z,e.z,t.z),this.w=Rt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Rt(this.x,e,t),this.y=Rt(this.y,e,t),this.z=Rt(this.z,e,t),this.w=Rt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};eu.prototype.isVector4=!0;var tn=eu,al=class extends Fi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new tn(0,0,e,t),this.scissorTest=!1,this.viewport=new tn(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:n.depth},r=new Dn(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ar(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qn=class extends al{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},xa=class extends Dn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Tn,this.minFilter=Tn,this.wrapR=Ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ol=class extends Dn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Tn,this.minFilter=Tn,this.wrapR=Ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ll=class Ll{constructor(e,t,n,s,r,a,o,l,c,d,f,u,m,y,T,v){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,d,f,u,m,y,T,v)}set(e,t,n,s,r,a,o,l,c,d,f,u,m,y,T,v){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=d,g[10]=f,g[14]=u,g[3]=m,g[7]=y,g[11]=T,g[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ll().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/sr.setFromMatrixColumn(e,0).length(),r=1/sr.setFromMatrixColumn(e,1).length(),a=1/sr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){let u=a*d,m=a*f,y=o*d,T=o*f;t[0]=l*d,t[4]=-l*f,t[8]=c,t[1]=m+y*c,t[5]=u-T*c,t[9]=-o*l,t[2]=T-u*c,t[6]=y+m*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*d,m=l*f,y=c*d,T=c*f;t[0]=u+T*o,t[4]=y*o-m,t[8]=a*c,t[1]=a*f,t[5]=a*d,t[9]=-o,t[2]=m*o-y,t[6]=T+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*d,m=l*f,y=c*d,T=c*f;t[0]=u-T*o,t[4]=-a*f,t[8]=y+m*o,t[1]=m+y*o,t[5]=a*d,t[9]=T-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*d,m=a*f,y=o*d,T=o*f;t[0]=l*d,t[4]=y*c-m,t[8]=u*c+T,t[1]=l*f,t[5]=T*c+u,t[9]=m*c-y,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,m=a*c,y=o*l,T=o*c;t[0]=l*d,t[4]=T-u*f,t[8]=y*f+m,t[1]=f,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=m*f+y,t[10]=u-T*f}else if(e.order==="XZY"){let u=a*l,m=a*c,y=o*l,T=o*c;t[0]=l*d,t[4]=-f,t[8]=c*d,t[1]=u*f+T,t[5]=a*d,t[9]=m*f-y,t[2]=y*f-m,t[6]=o*d,t[10]=T*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(sm,e,rm)}lookAt(e,t,n){let s=this.elements;return ni.subVectors(e,t),ni.lengthSq()===0&&(ni.z=1),ni.normalize(),as.crossVectors(n,ni),as.lengthSq()===0&&(Math.abs(n.z)===1?ni.x+=1e-4:ni.z+=1e-4,ni.normalize(),as.crossVectors(n,ni)),as.normalize(),_o.crossVectors(ni,as),s[0]=as.x,s[4]=_o.x,s[8]=ni.x,s[1]=as.y,s[5]=_o.y,s[9]=ni.y,s[2]=as.z,s[6]=_o.z,s[10]=ni.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],d=n[1],f=n[5],u=n[9],m=n[13],y=n[2],T=n[6],v=n[10],g=n[14],C=n[3],L=n[7],b=n[11],I=n[15],P=s[0],U=s[4],w=s[8],E=s[12],N=s[1],k=s[5],Y=s[9],K=s[13],V=s[2],$=s[6],se=s[10],ie=s[14],be=s[3],re=s[7],ve=s[11],ge=s[15];return r[0]=a*P+o*N+l*V+c*be,r[4]=a*U+o*k+l*$+c*re,r[8]=a*w+o*Y+l*se+c*ve,r[12]=a*E+o*K+l*ie+c*ge,r[1]=d*P+f*N+u*V+m*be,r[5]=d*U+f*k+u*$+m*re,r[9]=d*w+f*Y+u*se+m*ve,r[13]=d*E+f*K+u*ie+m*ge,r[2]=y*P+T*N+v*V+g*be,r[6]=y*U+T*k+v*$+g*re,r[10]=y*w+T*Y+v*se+g*ve,r[14]=y*E+T*K+v*ie+g*ge,r[3]=C*P+L*N+b*V+I*be,r[7]=C*U+L*k+b*$+I*re,r[11]=C*w+L*Y+b*se+I*ve,r[15]=C*E+L*K+b*ie+I*ge,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],f=e[6],u=e[10],m=e[14],y=e[3],T=e[7],v=e[11],g=e[15],C=l*m-c*u,L=o*m-c*f,b=o*u-l*f,I=a*m-c*d,P=a*u-l*d,U=a*f-o*d;return t*(T*C-v*L+g*b)-n*(y*C-v*I+g*P)+s*(y*L-T*I+g*U)-r*(y*b-T*P+v*U)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],d=e[10];return t*(a*d-o*c)-n*(r*d-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],f=e[9],u=e[10],m=e[11],y=e[12],T=e[13],v=e[14],g=e[15],C=t*o-n*a,L=t*l-s*a,b=t*c-r*a,I=n*l-s*o,P=n*c-r*o,U=s*c-r*l,w=d*T-f*y,E=d*v-u*y,N=d*g-m*y,k=f*v-u*T,Y=f*g-m*T,K=u*g-m*v,V=C*K-L*Y+b*k+I*N-P*E+U*w;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let $=1/V;return e[0]=(o*K-l*Y+c*k)*$,e[1]=(s*Y-n*K-r*k)*$,e[2]=(T*U-v*P+g*I)*$,e[3]=(u*P-f*U-m*I)*$,e[4]=(l*N-a*K-c*E)*$,e[5]=(t*K-s*N+r*E)*$,e[6]=(v*b-y*U-g*L)*$,e[7]=(d*U-u*b+m*L)*$,e[8]=(a*Y-o*N+c*w)*$,e[9]=(n*N-t*Y-r*w)*$,e[10]=(y*P-T*b+g*C)*$,e[11]=(f*b-d*P-m*C)*$,e[12]=(o*E-a*k-l*w)*$,e[13]=(t*k-n*E+s*w)*$,e[14]=(T*L-y*I-v*C)*$,e[15]=(d*I-f*L+u*C)*$,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+n,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,f=o+o,u=r*c,m=r*d,y=r*f,T=a*d,v=a*f,g=o*f,C=l*c,L=l*d,b=l*f,I=n.x,P=n.y,U=n.z;return s[0]=(1-(T+g))*I,s[1]=(m+b)*I,s[2]=(y-L)*I,s[3]=0,s[4]=(m-b)*P,s[5]=(1-(u+g))*P,s[6]=(v+C)*P,s[7]=0,s[8]=(y+L)*U,s[9]=(v-C)*U,s[10]=(1-(u+T))*U,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=sr.set(s[0],s[1],s[2]).length(),o=sr.set(s[4],s[5],s[6]).length(),l=sr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),_i.copy(this);let c=1/a,d=1/o,f=1/l;return _i.elements[0]*=c,_i.elements[1]*=c,_i.elements[2]*=c,_i.elements[4]*=d,_i.elements[5]*=d,_i.elements[6]*=d,_i.elements[8]*=f,_i.elements[9]*=f,_i.elements[10]*=f,t.setFromRotationMatrix(_i),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=Mi,l=!1){let c=this.elements,d=2*r/(t-e),f=2*r/(n-s),u=(t+e)/(t-e),m=(n+s)/(n-s),y,T;if(l)y=r/(a-r),T=a*r/(a-r);else if(o===Mi)y=-(a+r)/(a-r),T=-2*a*r/(a-r);else if(o===br)y=-a/(a-r),T=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=y,c[14]=T,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Mi,l=!1){let c=this.elements,d=2/(t-e),f=2/(n-s),u=-(t+e)/(t-e),m=-(n+s)/(n-s),y,T;if(l)y=1/(a-r),T=a/(a-r);else if(o===Mi)y=-2/(a-r),T=-(a+r)/(a-r);else if(o===br)y=-1/(a-r),T=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=y,c[14]=T,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ll.prototype.isMatrix4=!0;var Xt=Ll,sr=new F,_i=new Xt,sm=new F(0,0,0),rm=new F(1,1,1),as=new F,_o=new F,ni=new F,Xu=new Xt,qu=new fi,Ki=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],f=s[2],u=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(Rt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Rt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Rt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Rt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Rt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-Rt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,m),this._y=0);break;default:ct("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Xu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Xu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return qu.setFromEuler(this),this.setFromQuaternion(qu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ki.DEFAULT_ORDER="XYZ";var Er=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},am=0,Yu=new F,rr=new fi,Hi=new Xt,xo=new F,ia=new F,om=new F,lm=new fi,Zu=new F(1,0,0),$u=new F(0,1,0),Ju=new F(0,0,1),Ku={type:"added"},cm={type:"removed"},ar={type:"childadded",child:null},Wc={type:"childremoved",child:null},yn=class i extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:am++}),this.uuid=$i(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new Ki,n=new fi,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Xt},normalMatrix:{value:new gt}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Er,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return rr.setFromAxisAngle(e,t),this.quaternion.multiply(rr),this}rotateOnWorldAxis(e,t){return rr.setFromAxisAngle(e,t),this.quaternion.premultiply(rr),this}rotateX(e){return this.rotateOnAxis(Zu,e)}rotateY(e){return this.rotateOnAxis($u,e)}rotateZ(e){return this.rotateOnAxis(Ju,e)}translateOnAxis(e,t){return Yu.copy(e).applyQuaternion(this.quaternion),this.position.add(Yu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Zu,e)}translateY(e){return this.translateOnAxis($u,e)}translateZ(e){return this.translateOnAxis(Ju,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?xo.copy(e):xo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ia.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hi.lookAt(ia,xo,this.up):Hi.lookAt(xo,ia,this.up),this.quaternion.setFromRotationMatrix(Hi),s&&(Hi.extractRotation(s.matrixWorld),rr.setFromRotationMatrix(Hi),this.quaternion.premultiply(rr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ht("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ku),ar.child=e,this.dispatchEvent(ar),ar.child=null):ht("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(cm),Wc.child=e,this.dispatchEvent(Wc),Wc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ku),ar.child=e,this.dispatchEvent(ar),ar.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ia,e,om),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ia,lm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),f=a(e.shapes),u=a(e.skeletons),m=a(e.animations),y=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),m.length>0&&(n.animations=m),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let l=[];for(let c in o){let d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};yn.DEFAULT_UP=new F(0,1,0);yn.DEFAULT_MATRIX_AUTO_UPDATE=!0;yn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var jt=class extends yn{constructor(){super(),this.isGroup=!0,this.type="Group"}},hm={type:"move"},Cr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let T of e.hand.values()){let v=t.getJointPose(T,n),g=this._getHandJoint(c,T);v!==null&&(g.matrix.fromArray(v.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=v.radius),g.visible=v!==null}let d=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=d.position.distanceTo(f.position),m=.02,y=.005;c.inputState.pinching&&u>m+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=m-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(hm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new jt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},hf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},os={h:0,s:0,l:0},vo={h:0,s:0,l:0};function Xc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var lt=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Lt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Lt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Lt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Lt.workingColorSpace){if(e=em(e,1),t=Rt(t,0,1),n=Rt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Xc(a,r,e+1/3),this.g=Xc(a,r,e),this.b=Xc(a,r,e-1/3)}return Lt.colorSpaceToWorking(this,s),this}setStyle(e,t=vn){function n(r){r!==void 0&&parseFloat(r)<1&&ct("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ct("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ct("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vn){let n=hf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ct("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ji(e.r),this.g=Ji(e.g),this.b=Ji(e.b),this}copyLinearToSRGB(e){return this.r=Mr(e.r),this.g=Mr(e.g),this.b=Mr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vn){return Lt.workingToColorSpace(In.copy(this),e),Math.round(Rt(In.r*255,0,255))*65536+Math.round(Rt(In.g*255,0,255))*256+Math.round(Rt(In.b*255,0,255))}getHexString(e=vn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Lt.workingColorSpace){Lt.workingToColorSpace(In.copy(this),t);let n=In.r,s=In.g,r=In.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,d=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=d<=.5?f/(a+o):f/(2-a-o),a){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Lt.workingColorSpace){return Lt.workingToColorSpace(In.copy(this),t),e.r=In.r,e.g=In.g,e.b=In.b,e}getStyle(e=vn){Lt.workingToColorSpace(In.copy(this),e);let t=In.r,n=In.g,s=In.b;return e!==vn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(os),this.setHSL(os.h+e,os.s+t,os.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(os),e.getHSL(vo);let n=kc(os.h,vo.h,t),s=kc(os.s,vo.s,t),r=kc(os.l,vo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},In=new lt;lt.NAMES=hf;var va=class extends yn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ki,this.environmentIntensity=1,this.environmentRotation=new Ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},xi=new F,Wi=new F,qc=new F,Xi=new F,or=new F,lr=new F,ju=new F,Yc=new F,Zc=new F,$c=new F,Jc=new tn,Kc=new tn,jc=new tn,Zi=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),xi.subVectors(e,t),s.cross(xi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){xi.subVectors(s,t),Wi.subVectors(n,t),qc.subVectors(e,t);let a=xi.dot(xi),o=xi.dot(Wi),l=xi.dot(qc),c=Wi.dot(Wi),d=Wi.dot(qc),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,m=(c*l-o*d)*u,y=(a*d-o*l)*u;return r.set(1-m-y,y,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Xi)===null?!1:Xi.x>=0&&Xi.y>=0&&Xi.x+Xi.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Xi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Xi.x),l.addScaledVector(a,Xi.y),l.addScaledVector(o,Xi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Jc.setScalar(0),Kc.setScalar(0),jc.setScalar(0),Jc.fromBufferAttribute(e,t),Kc.fromBufferAttribute(e,n),jc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Jc,r.x),a.addScaledVector(Kc,r.y),a.addScaledVector(jc,r.z),a}static isFrontFacing(e,t,n,s){return xi.subVectors(n,t),Wi.subVectors(e,t),xi.cross(Wi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return xi.subVectors(this.c,this.b),Wi.subVectors(this.a,this.b),xi.cross(Wi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;or.subVectors(s,n),lr.subVectors(r,n),Yc.subVectors(e,n);let l=or.dot(Yc),c=lr.dot(Yc);if(l<=0&&c<=0)return t.copy(n);Zc.subVectors(e,s);let d=or.dot(Zc),f=lr.dot(Zc);if(d>=0&&f<=d)return t.copy(s);let u=l*f-d*c;if(u<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(n).addScaledVector(or,a);$c.subVectors(e,r);let m=or.dot($c),y=lr.dot($c);if(y>=0&&m<=y)return t.copy(r);let T=m*c-l*y;if(T<=0&&c>=0&&y<=0)return o=c/(c-y),t.copy(n).addScaledVector(lr,o);let v=d*y-m*f;if(v<=0&&f-d>=0&&m-y>=0)return ju.subVectors(r,s),o=(f-d)/(f-d+(m-y)),t.copy(s).addScaledVector(ju,o);let g=1/(v+T+u);return a=T*g,o=u*g,t.copy(n).addScaledVector(or,a).addScaledVector(lr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},us=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(vi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(vi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=vi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,vi):vi.fromBufferAttribute(r,a),vi.applyMatrix4(e.matrixWorld),this.expandByPoint(vi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),yo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),yo.copy(n.boundingBox)),yo.applyMatrix4(e.matrixWorld),this.union(yo)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,vi),vi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(sa),Mo.subVectors(this.max,sa),cr.subVectors(e.a,sa),hr.subVectors(e.b,sa),ur.subVectors(e.c,sa),ls.subVectors(hr,cr),cs.subVectors(ur,hr),Is.subVectors(cr,ur);let t=[0,-ls.z,ls.y,0,-cs.z,cs.y,0,-Is.z,Is.y,ls.z,0,-ls.x,cs.z,0,-cs.x,Is.z,0,-Is.x,-ls.y,ls.x,0,-cs.y,cs.x,0,-Is.y,Is.x,0];return!Qc(t,cr,hr,ur,Mo)||(t=[1,0,0,0,1,0,0,0,1],!Qc(t,cr,hr,ur,Mo))?!1:(So.crossVectors(ls,cs),t=[So.x,So.y,So.z],Qc(t,cr,hr,ur,Mo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,vi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(vi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(qi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),qi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),qi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),qi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),qi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),qi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),qi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),qi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(qi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},qi=[new F,new F,new F,new F,new F,new F,new F,new F],vi=new F,yo=new us,cr=new F,hr=new F,ur=new F,ls=new F,cs=new F,Is=new F,sa=new F,Mo=new F,So=new F,Ls=new F;function Qc(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ls.fromArray(i,r);let o=s.x*Math.abs(Ls.x)+s.y*Math.abs(Ls.y)+s.z*Math.abs(Ls.z),l=e.dot(Ls),c=t.dot(Ls),d=n.dot(Ls);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}var mn=new F,bo=new Ce,um=0,si=class extends Fi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:um++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Wh,this.updateRanges=[],this.gpuType=Ei,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)bo.fromBufferAttribute(this,t),bo.applyMatrix3(e),this.setXY(t,bo.x,bo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix3(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix4(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyNormalMatrix(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.transformDirection(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Di(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Wt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Di(t,this.array)),t}setX(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Di(t,this.array)),t}setY(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Di(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Di(t,this.array)),t}setW(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),n=Wt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),n=Wt(n,this.array),s=Wt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),n=Wt(n,this.array),s=Wt(s,this.array),r=Wt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}};var ya=class extends si{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ma=class extends si{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ut=class extends si{constructor(e,t,n){super(new Float32Array(e),t,n)}},dm=new us,ra=new F,eh=new F,ds=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):dm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ra.subVectors(e,this.center);let t=ra.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(ra,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(eh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ra.copy(e.center).add(eh)),this.expandByPoint(ra.copy(e.center).sub(eh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},fm=0,di=new Xt,th=new yn,dr=new F,ii=new us,aa=new us,wn=new F,Ft=class i extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fm++}),this.uuid=$i(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(jp(e)?Ma:ya)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new gt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return di.makeRotationFromQuaternion(e),this.applyMatrix4(di),this}rotateX(e){return di.makeRotationX(e),this.applyMatrix4(di),this}rotateY(e){return di.makeRotationY(e),this.applyMatrix4(di),this}rotateZ(e){return di.makeRotationZ(e),this.applyMatrix4(di),this}translate(e,t,n){return di.makeTranslation(e,t,n),this.applyMatrix4(di),this}scale(e,t,n){return di.makeScale(e,t,n),this.applyMatrix4(di),this}lookAt(e){return th.lookAt(e),th.updateMatrix(),this.applyMatrix4(th.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(dr).negate(),this.translate(dr.x,dr.y,dr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ut(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ct("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new us);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ht("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];ii.setFromBufferAttribute(r),this.morphTargetsRelative?(wn.addVectors(this.boundingBox.min,ii.min),this.boundingBox.expandByPoint(wn),wn.addVectors(this.boundingBox.max,ii.max),this.boundingBox.expandByPoint(wn)):(this.boundingBox.expandByPoint(ii.min),this.boundingBox.expandByPoint(ii.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ht('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ds);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ht("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(ii.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];aa.setFromBufferAttribute(o),this.morphTargetsRelative?(wn.addVectors(ii.min,aa.min),ii.expandByPoint(wn),wn.addVectors(ii.max,aa.max),ii.expandByPoint(wn)):(ii.expandByPoint(aa.min),ii.expandByPoint(aa.max))}ii.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)wn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(wn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)wn.fromBufferAttribute(o,c),l&&(dr.fromBufferAttribute(e,c),wn.add(dr)),s=Math.max(s,n.distanceToSquared(wn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ht('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ht("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new si(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let w=0;w<n.count;w++)o[w]=new F,l[w]=new F;let c=new F,d=new F,f=new F,u=new Ce,m=new Ce,y=new Ce,T=new F,v=new F;function g(w,E,N){c.fromBufferAttribute(n,w),d.fromBufferAttribute(n,E),f.fromBufferAttribute(n,N),u.fromBufferAttribute(r,w),m.fromBufferAttribute(r,E),y.fromBufferAttribute(r,N),d.sub(c),f.sub(c),m.sub(u),y.sub(u);let k=1/(m.x*y.y-y.x*m.y);isFinite(k)&&(T.copy(d).multiplyScalar(y.y).addScaledVector(f,-m.y).multiplyScalar(k),v.copy(f).multiplyScalar(m.x).addScaledVector(d,-y.x).multiplyScalar(k),o[w].add(T),o[E].add(T),o[N].add(T),l[w].add(v),l[E].add(v),l[N].add(v))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let w=0,E=C.length;w<E;++w){let N=C[w],k=N.start,Y=N.count;for(let K=k,V=k+Y;K<V;K+=3)g(e.getX(K+0),e.getX(K+1),e.getX(K+2))}let L=new F,b=new F,I=new F,P=new F;function U(w){I.fromBufferAttribute(s,w),P.copy(I);let E=o[w];L.copy(E),L.sub(I.multiplyScalar(I.dot(E))).normalize(),b.crossVectors(P,E);let k=b.dot(l[w])<0?-1:1;a.setXYZW(w,L.x,L.y,L.z,k)}for(let w=0,E=C.length;w<E;++w){let N=C[w],k=N.start,Y=N.count;for(let K=k,V=k+Y;K<V;K+=3)U(e.getX(K+0)),U(e.getX(K+1)),U(e.getX(K+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new si(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,m=n.count;u<m;u++)n.setXYZ(u,0,0,0);let s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,d=new F,f=new F;if(e)for(let u=0,m=e.count;u<m;u+=3){let y=e.getX(u+0),T=e.getX(u+1),v=e.getX(u+2);s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,T),a.fromBufferAttribute(t,v),d.subVectors(a,r),f.subVectors(s,r),d.cross(f),o.fromBufferAttribute(n,y),l.fromBufferAttribute(n,T),c.fromBufferAttribute(n,v),o.add(d),l.add(d),c.add(d),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(T,l.x,l.y,l.z),n.setXYZ(v,c.x,c.y,c.z)}else for(let u=0,m=t.count;u<m;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),f.subVectors(s,r),d.cross(f),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)wn.fromBufferAttribute(e,t),wn.normalize(),e.setXYZ(t,wn.x,wn.y,wn.z)}toNonIndexed(){function e(o,l){let c=o.array,d=o.itemSize,f=o.normalized,u=new c.constructor(l.length*d),m=0,y=0;for(let T=0,v=l.length;T<v;T++){o.isInterleavedBufferAttribute?m=l[T]*o.data.stride+o.offset:m=l[T]*d;for(let g=0;g<d;g++)u[y++]=c[m++]}return new si(u,d,f)}if(this.index===null)return ct("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let d=0,f=c.length;d<f;d++){let u=c[d],m=e(u,n);l.push(m)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let f=0,u=c.length;f<u;f++){let m=c[f];d.push(m.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],f=r[c];for(let u=0,m=f.length;u<m;u++)d.push(f[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,d=a.length;c<d;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},ll=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Wh,this.updateRanges=[],this.version=0,this.uuid=$i()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$i()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$i()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},kn=new F,Sa=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)kn.fromBufferAttribute(this,t),kn.applyMatrix4(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)kn.fromBufferAttribute(this,t),kn.applyNormalMatrix(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)kn.fromBufferAttribute(this,t),kn.transformDirection(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Di(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Wt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Di(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Di(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Di(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Di(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Wt(t,this.array),n=Wt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Wt(t,this.array),n=Wt(n,this.array),s=Wt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Wt(t,this.array),n=Wt(n,this.array),s=Wt(s,this.array),r=Wt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){_a("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new si(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){_a("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},nh=new F,pm=new F,mm=new gt,yi=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=nh.subVectors(n,t).cross(pm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(nh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||mm.getNormalMatrix(e),s=this.coplanarPoint(nh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},gm=0,Si=class extends Fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=$i(),this.name="",this.type="Material",this.blending=bs,this.side=Ss,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Eh,this.blendDst=Ch,this.blendEquation=Gs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new lt(0,0,0),this.blendAlpha=0,this.depthFunc=Sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=jd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qo,this.stencilZFail=qo,this.stencilZPass=qo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){ct(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ct(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new lt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new yi().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ce().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ce().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},pi=class extends Si{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new lt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},fr,oa=new F,pr=new F,mr=new F,gr=new Ce,la=new Ce,uf=new Xt,wo=new F,ca=new F,To=new F,Qu=new Ce,ih=new Ce,ed=new Ce,bi=class extends yn{constructor(e=new pi){if(super(),this.isSprite=!0,this.type="Sprite",fr===void 0){fr=new Ft;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new ll(t,5);fr.setIndex([0,1,2,0,2,3]),fr.setAttribute("position",new Sa(n,3,0,!1)),fr.setAttribute("uv",new Sa(n,2,3,!1))}this.geometry=fr,this.material=e,this.center=new Ce(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&ht('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),pr.setFromMatrixScale(this.matrixWorld),uf.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),mr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&pr.multiplyScalar(-mr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Ao(wo.set(-.5,-.5,0),mr,a,pr,s,r),Ao(ca.set(.5,-.5,0),mr,a,pr,s,r),Ao(To.set(.5,.5,0),mr,a,pr,s,r),Qu.set(0,0),ih.set(1,0),ed.set(1,1);let o=e.ray.intersectTriangle(wo,ca,To,!1,oa);if(o===null&&(Ao(ca.set(-.5,.5,0),mr,a,pr,s,r),ih.set(0,1),o=e.ray.intersectTriangle(wo,To,ca,!1,oa),o===null))return;let l=e.ray.origin.distanceTo(oa);l<e.near||l>e.far||t.push({distance:l,point:oa.clone(),uv:Zi.getInterpolation(oa,wo,ca,To,Qu,ih,ed,new Ce),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Ao(i,e,t,n,s,r){gr.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(la.x=r*gr.x-s*gr.y,la.y=s*gr.x+r*gr.y):la.copy(gr),i.copy(e),i.x+=la.x,i.y+=la.y,i.applyMatrix4(uf)}var Yi=new F,sh=new F,Eo=new F,Co=new F,Os=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Yi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Yi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Yi.copy(this.origin).addScaledVector(this.direction,t),Yi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){sh.copy(e).add(t).multiplyScalar(.5),Eo.copy(t).sub(e).normalize(),Co.copy(this.origin).sub(sh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Eo),o=Co.dot(this.direction),l=-Co.dot(Eo),c=Co.lengthSq(),d=Math.abs(1-a*a),f,u,m,y;if(d>0)if(f=a*l-o,u=a*o-l,y=r*d,f>=0)if(u>=-y)if(u<=y){let T=1/d;f*=T,u*=T,m=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),m=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),m=-f*f+u*(u+2*l)+c;else u<=-y?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),m=-f*f+u*(u+2*l)+c):u<=y?(f=0,u=Math.min(Math.max(-r,-l),r),m=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),m=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),m=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(sh).addScaledVector(Eo,u),m}intersectSphere(e,t){if(e.radius<0)return null;Yi.subVectors(e.center,this.origin);let n=Yi.dot(this.direction),s=Yi.dot(Yi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,d=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(o=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Yi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,d=o.z,f=e.x-a.x,u=e.y-a.y,m=e.z-a.z,y=t.x-a.x,T=t.y-a.y,v=t.z-a.z,g=n.x-a.x,C=n.y-a.y,L=n.z-a.z,b=Math.abs(l),I=Math.abs(c),P=Math.abs(d),U,w,E,N,k,Y,K,V,$,se,ie,be;if(b>=I&&b>=P?(E=l,Y=f,$=y,be=g,l>=0?(U=c,w=d,N=u,k=m,K=T,V=v,se=C,ie=L):(U=d,w=c,N=m,k=u,K=v,V=T,se=L,ie=C)):I>=P?(E=c,Y=u,$=T,be=C,c>=0?(U=d,w=l,N=m,k=f,K=v,V=y,se=L,ie=g):(U=l,w=d,N=f,k=m,K=y,V=v,se=g,ie=L)):(E=d,Y=m,$=v,be=L,d>=0?(U=l,w=c,N=f,k=u,K=y,V=T,se=g,ie=C):(U=c,w=l,N=u,k=f,K=T,V=y,se=C,ie=g)),E===0)return null;let re=U/E,ve=w/E,ge=1/E,fe=N-re*Y,Ve=k-ve*Y,At=K-re*$,St=V-ve*$,Pt=se-re*be,ue=ie-ve*be,_e=Pt*St-ue*At,Ue=fe*ue-Ve*Pt,it=At*Ve-St*fe;if(s){if(_e<0||Ue<0||it<0)return null}else if((_e<0||Ue<0||it<0)&&(_e>0||Ue>0||it>0))return null;let We=_e+Ue+it;if(We===0)return null;let at=ge*(_e*Y+Ue*$+it*be);return(We>0?at<0:at>0)?null:this.at(at/We,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},on=class extends Si{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ki,this.combine=Dl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},td=new Xt,Ds=new Os,Ro=new ds,nd=new F,Po=new F,Io=new F,Lo=new F,rh=new F,Do=new F,id=new F,No=new F,_t=class extends yn{constructor(e=new Ft,t=new on){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Do.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=o[l],f=r[l];d!==0&&(rh.fromBufferAttribute(f,e),a?Do.addScaledVector(rh,d):Do.addScaledVector(rh.sub(t),d))}t.add(Do)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ro.copy(n.boundingSphere),Ro.applyMatrix4(r),Ds.copy(e.ray).recast(e.near),!(Ro.containsPoint(Ds.origin)===!1&&(Ds.intersectSphere(Ro,nd)===null||Ds.origin.distanceToSquared(nd)>(e.far-e.near)**2))&&(td.copy(r).invert(),Ds.copy(e.ray).applyMatrix4(td),!(n.boundingBox!==null&&Ds.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ds)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,f=r.attributes.normal,u=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,T=u.length;y<T;y++){let v=u[y],g=a[v.materialIndex],C=Math.max(v.start,m.start),L=Math.min(o.count,Math.min(v.start+v.count,m.start+m.count));for(let b=C,I=L;b<I;b+=3){let P=o.getX(b),U=o.getX(b+1),w=o.getX(b+2);s=Uo(this,g,e,n,c,d,f,P,U,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let y=Math.max(0,m.start),T=Math.min(o.count,m.start+m.count);for(let v=y,g=T;v<g;v+=3){let C=o.getX(v),L=o.getX(v+1),b=o.getX(v+2);s=Uo(this,a,e,n,c,d,f,C,L,b),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let y=0,T=u.length;y<T;y++){let v=u[y],g=a[v.materialIndex],C=Math.max(v.start,m.start),L=Math.min(l.count,Math.min(v.start+v.count,m.start+m.count));for(let b=C,I=L;b<I;b+=3){let P=b,U=b+1,w=b+2;s=Uo(this,g,e,n,c,d,f,P,U,w),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let y=Math.max(0,m.start),T=Math.min(l.count,m.start+m.count);for(let v=y,g=T;v<g;v+=3){let C=v,L=v+1,b=v+2;s=Uo(this,a,e,n,c,d,f,C,L,b),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}}};function _m(i,e,t,n,s,r,a,o){let l;if(e.side===An?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Ss,o),l===null)return null;No.copy(o),No.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(No);return c<t.near||c>t.far?null:{distance:c,point:No.clone(),object:i}}function Uo(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Po),i.getVertexPosition(l,Io),i.getVertexPosition(c,Lo);let d=_m(i,e,t,n,Po,Io,Lo,id);if(d){let f=new F;Zi.getBarycoord(id,Po,Io,Lo,f),s&&(d.uv=Zi.getInterpolatedAttribute(s,o,l,c,f,new Ce)),r&&(d.uv1=Zi.getInterpolatedAttribute(r,o,l,c,f,new Ce)),a&&(d.normal=Zi.getInterpolatedAttribute(a,o,l,c,f,new F),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new F,materialIndex:0};Zi.getNormal(Po,Io,Lo,u.normal),d.face=u,d.barycoord=f}return d}var cl=class extends Dn{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Tn,d=Tn,f,u){super(null,a,o,l,c,d,s,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ns=new ds,xm=new Ce(.5,.5),Fo=new F,Rr=class{constructor(e=new yi,t=new yi,n=new yi,s=new yi,r=new yi,a=new yi){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Mi,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],f=r[5],u=r[6],m=r[7],y=r[8],T=r[9],v=r[10],g=r[11],C=r[12],L=r[13],b=r[14],I=r[15];if(s[0].setComponents(c-a,m-d,g-y,I-C).normalize(),s[1].setComponents(c+a,m+d,g+y,I+C).normalize(),s[2].setComponents(c+o,m+f,g+T,I+L).normalize(),s[3].setComponents(c-o,m-f,g-T,I-L).normalize(),n)s[4].setComponents(l,u,v,b).normalize(),s[5].setComponents(c-l,m-u,g-v,I-b).normalize();else if(s[4].setComponents(c-l,m-u,g-v,I-b).normalize(),t===Mi)s[5].setComponents(c+l,m+u,g+v,I+b).normalize();else if(t===br)s[5].setComponents(l,u,v,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ns.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ns.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ns)}intersectsSprite(e){Ns.center.set(0,0,0);let t=xm.distanceTo(e.center);return Ns.radius=.7071067811865476+t,Ns.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ns)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Fo.x=s.normal.x>0?e.max.x:e.min.x,Fo.y=s.normal.y>0?e.max.y:e.min.y,Fo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Fo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ri=class extends Si{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new lt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},hl=new F,ul=new F,sd=new Xt,ha=new Os,Oo=new ds,ah=new F,rd=new F,Oi=class extends yn{constructor(e=new Ft,t=new ri){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)hl.fromBufferAttribute(t,s-1),ul.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=hl.distanceTo(ul);e.setAttribute("lineDistance",new ut(n,1))}else ct("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Oo.copy(n.boundingSphere),Oo.applyMatrix4(s),Oo.radius+=r,e.ray.intersectsSphere(Oo)===!1)return;sd.copy(s).invert(),ha.copy(e.ray).applyMatrix4(sd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){let m=Math.max(0,a.start),y=Math.min(d.count,a.start+a.count);for(let T=m,v=y-1;T<v;T+=c){let g=d.getX(T),C=d.getX(T+1),L=Bo(this,e,ha,l,g,C,T);L&&t.push(L)}if(this.isLineLoop){let T=d.getX(y-1),v=d.getX(m),g=Bo(this,e,ha,l,T,v,y-1);g&&t.push(g)}}else{let m=Math.max(0,a.start),y=Math.min(u.count,a.start+a.count);for(let T=m,v=y-1;T<v;T+=c){let g=Bo(this,e,ha,l,T,T+1,T);g&&t.push(g)}if(this.isLineLoop){let T=Bo(this,e,ha,l,y-1,m,y-1);T&&t.push(T)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Bo(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(hl.fromBufferAttribute(o,s),ul.fromBufferAttribute(o,r),t.distanceSqToSegment(hl,ul,ah,rd)>n)return;ah.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ah);if(!(c<e.near||c>e.far))return{distance:c,point:rd.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var ad=new F,od=new F,Bs=class extends Oi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)ad.fromBufferAttribute(t,s),od.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ad.distanceTo(od);e.setAttribute("lineDistance",new ut(n,1))}else ct("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var fs=class extends Si{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ld=new Xt,gh=new Os,ko=new ds,zo=new F,ks=class extends yn{constructor(e=new Ft,t=new fs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ko.copy(n.boundingSphere),ko.applyMatrix4(s),ko.radius+=r,e.ray.intersectsSphere(ko)===!1)return;ld.copy(s).invert(),gh.copy(e.ray).applyMatrix4(ld);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),m=Math.min(c.count,a.start+a.count);for(let y=u,T=m;y<T;y++){let v=c.getX(y);zo.fromBufferAttribute(f,v),cd(zo,v,l,s,e,t,this)}}else{let u=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let y=u,T=m;y<T;y++)zo.fromBufferAttribute(f,y),cd(zo,y,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function cd(i,e,t,n,s,r,a){let o=gh.distanceSqToPoint(i);if(o<t){let l=new F;gh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ba=class extends Dn{constructor(e=[],t=ws,n,s,r,a,o,l,c,d){super(e,t,n,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ps=class extends Dn{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ms=class extends Dn{constructor(e,t,n=Ai,s,r,a,o=Tn,l=Tn,c,d=Ui,f=1){if(d!==Ui&&d!==As)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:f};super(u,s,r,a,o,l,d,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ar(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},dl=class extends ms{constructor(e,t=Ai,n=ws,s,r,a=Tn,o=Tn,l,c=Ui){let d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,n,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},wa=class extends Dn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ai=class i extends Ft{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],d=[],f=[],u=0,m=0;y("z","y","x",-1,-1,n,t,e,a,r,0),y("z","y","x",1,-1,n,t,-e,a,r,1),y("x","z","y",1,1,e,n,t,s,a,2),y("x","z","y",1,-1,e,n,-t,s,a,3),y("x","y","z",1,-1,e,t,n,s,r,4),y("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(d,3)),this.setAttribute("uv",new ut(f,2));function y(T,v,g,C,L,b,I,P,U,w,E){let N=b/U,k=I/w,Y=b/2,K=I/2,V=P/2,$=U+1,se=w+1,ie=0,be=0,re=new F;for(let ve=0;ve<se;ve++){let ge=ve*k-K;for(let fe=0;fe<$;fe++){let Ve=fe*N-Y;re[T]=Ve*C,re[v]=ge*L,re[g]=V,c.push(re.x,re.y,re.z),re[T]=0,re[v]=0,re[g]=P>0?1:-1,d.push(re.x,re.y,re.z),f.push(fe/U),f.push(1-ve/w),ie+=1}}for(let ve=0;ve<w;ve++)for(let ge=0;ge<U;ge++){let fe=u+ge+$*ve,Ve=u+ge+$*(ve+1),At=u+(ge+1)+$*(ve+1),St=u+(ge+1)+$*ve;l.push(fe,Ve,St),l.push(Ve,At,St),be+=6}o.addGroup(m,be,E),m+=be,u+=ie}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Ta=class i extends Ft{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],d=t/2,f=Math.PI/2*e,u=t,m=2*f+u,y=n*2+r,T=s+1,v=new F,g=new F;for(let C=0;C<=y;C++){let L=0,b=0,I=0,P=0;if(C<=n){let E=C/n,N=E*Math.PI/2;b=-d-e*Math.cos(N),I=e*Math.sin(N),P=-e*Math.cos(N),L=E*f}else if(C<=n+r){let E=(C-n)/r;b=-d+E*t,I=e,P=0,L=f+E*u}else{let E=(C-n-r)/n,N=E*Math.PI/2;b=d+e*Math.sin(N),I=e*Math.cos(N),P=e*Math.sin(N),L=f+u+E*f}let U=Math.max(0,Math.min(1,L/m)),w=0;C===0?w=.5/s:C===y&&(w=-.5/s);for(let E=0;E<=s;E++){let N=E/s,k=N*Math.PI*2,Y=Math.sin(k),K=Math.cos(k);g.x=-I*K,g.y=b,g.z=I*Y,o.push(g.x,g.y,g.z),v.set(-I*K,P,I*Y),v.normalize(),l.push(v.x,v.y,v.z),c.push(N+w,U)}if(C>0){let E=(C-1)*T;for(let N=0;N<s;N++){let k=E+N,Y=E+N+1,K=C*T+N,V=C*T+N+1;a.push(k,Y,K),a.push(Y,V,K)}}}this.setIndex(a),this.setAttribute("position",new ut(o,3)),this.setAttribute("normal",new ut(l,3)),this.setAttribute("uv",new ut(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},zs=class i extends Ft{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new F,d=new Ce;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=t;f++,u+=3){let m=n+f/t*s;c.x=e*Math.cos(m),c.y=e*Math.sin(m),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[u]/e+1)/2,d.y=(a[u+1]/e+1)/2,l.push(d.x,d.y)}for(let f=1;f<=t;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new ut(a,3)),this.setAttribute("normal",new ut(o,3)),this.setAttribute("uv",new ut(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Yn=class i extends Ft{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],f=[],u=[],m=[],y=0,T=[],v=n/2,g=0;C(),a===!1&&(e>0&&L(!0),t>0&&L(!1)),this.setIndex(d),this.setAttribute("position",new ut(f,3)),this.setAttribute("normal",new ut(u,3)),this.setAttribute("uv",new ut(m,2));function C(){let b=new F,I=new F,P=0,U=(t-e)/n;for(let w=0;w<=r;w++){let E=[],N=w/r,k=N*(t-e)+e;for(let Y=0;Y<=s;Y++){let K=Y/s,V=K*l+o,$=Math.sin(V),se=Math.cos(V);I.x=k*$,I.y=-N*n+v,I.z=k*se,f.push(I.x,I.y,I.z),b.set($,U,se).normalize(),u.push(b.x,b.y,b.z),m.push(K,1-N),E.push(y++)}T.push(E)}for(let w=0;w<s;w++)for(let E=0;E<r;E++){let N=T[E][w],k=T[E+1][w],Y=T[E+1][w+1],K=T[E][w+1];(e>0||E!==0)&&(d.push(N,k,K),P+=3),(t>0||E!==r-1)&&(d.push(k,Y,K),P+=3)}c.addGroup(g,P,0),g+=P}function L(b){let I=y,P=new Ce,U=new F,w=0,E=b===!0?e:t,N=b===!0?1:-1;for(let Y=1;Y<=s;Y++)f.push(0,v*N,0),u.push(0,N,0),m.push(.5,.5),y++;let k=y;for(let Y=0;Y<=s;Y++){let V=Y/s*l+o,$=Math.cos(V),se=Math.sin(V);U.x=E*se,U.y=v*N,U.z=E*$,f.push(U.x,U.y,U.z),u.push(0,N,0),P.x=$*.5+.5,P.y=se*.5*N+.5,m.push(P.x,P.y),y++}for(let Y=0;Y<s;Y++){let K=I+Y,V=k+Y;b===!0?d.push(V,V+1,K):d.push(V+1,V,K),w+=3}c.addGroup(g,w,b===!0?1:2),g+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ji=class i extends Yn{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Pr=class i extends Ft{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),c(n),d(),this.setAttribute("position",new ut(r,3)),this.setAttribute("normal",new ut(r.slice(),3)),this.setAttribute("uv",new ut(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(C){let L=new F,b=new F,I=new F;for(let P=0;P<t.length;P+=3)m(t[P+0],L),m(t[P+1],b),m(t[P+2],I),l(L,b,I,C)}function l(C,L,b,I){let P=I+1,U=[];for(let w=0;w<=P;w++){U[w]=[];let E=C.clone().lerp(b,w/P),N=L.clone().lerp(b,w/P),k=P-w;for(let Y=0;Y<=k;Y++)Y===0&&w===P?U[w][Y]=E:U[w][Y]=E.clone().lerp(N,Y/k)}for(let w=0;w<P;w++)for(let E=0;E<2*(P-w)-1;E++){let N=Math.floor(E/2);E%2===0?(u(U[w][N+1]),u(U[w+1][N]),u(U[w][N])):(u(U[w][N+1]),u(U[w+1][N+1]),u(U[w+1][N]))}}function c(C){let L=new F;for(let b=0;b<r.length;b+=3)L.x=r[b+0],L.y=r[b+1],L.z=r[b+2],L.normalize().multiplyScalar(C),r[b+0]=L.x,r[b+1]=L.y,r[b+2]=L.z}function d(){let C=new F;for(let L=0;L<r.length;L+=3){C.x=r[L+0],C.y=r[L+1],C.z=r[L+2];let b=v(C)/2/Math.PI+.5,I=g(C)/Math.PI+.5;a.push(b,1-I)}y(),f()}function f(){for(let C=0;C<a.length;C+=6){let L=a[C+0],b=a[C+2],I=a[C+4],P=Math.max(L,b,I),U=Math.min(L,b,I);P>.9&&U<.1&&(L<.2&&(a[C+0]+=1),b<.2&&(a[C+2]+=1),I<.2&&(a[C+4]+=1))}}function u(C){r.push(C.x,C.y,C.z)}function m(C,L){let b=C*3;L.x=e[b+0],L.y=e[b+1],L.z=e[b+2]}function y(){let C=new F,L=new F,b=new F,I=new F,P=new Ce,U=new Ce,w=new Ce;for(let E=0,N=0;E<r.length;E+=9,N+=6){C.set(r[E+0],r[E+1],r[E+2]),L.set(r[E+3],r[E+4],r[E+5]),b.set(r[E+6],r[E+7],r[E+8]),P.set(a[N+0],a[N+1]),U.set(a[N+2],a[N+3]),w.set(a[N+4],a[N+5]),I.copy(C).add(L).add(b).divideScalar(3);let k=v(I);T(P,N+0,C,k),T(U,N+2,L,k),T(w,N+4,b,k)}}function T(C,L,b,I){I<0&&C.x===1&&(a[L]=C.x-1),b.x===0&&b.z===0&&(a[L]=I/2/Math.PI+.5)}function v(C){return Math.atan2(C.z,-C.x)}function g(C){return Math.atan2(-C.y,Math.sqrt(C.x*C.x+C.z*C.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}},Aa=class i extends Pr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var oi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ct("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let d=n[s],u=n[s+1]-d,m=(a-d)/u;return(s+m)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Ce:new F);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],a=[],o=new F,l=new Xt;for(let m=0;m<=e;m++){let y=m/e;s[m]=this.getTangentAt(y,new F)}r[0]=new F,a[0]=new F;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),f=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=c&&(c=d,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let m=1;m<=e;m++){if(r[m]=r[m-1].clone(),a[m]=a[m-1].clone(),o.crossVectors(s[m-1],s[m]),o.length()>Number.EPSILON){o.normalize();let y=Math.acos(Rt(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(l.makeRotationAxis(o,y))}a[m].crossVectors(s[m],r[m])}if(t===!0){let m=Math.acos(Rt(r[0].dot(r[e]),-1,1));m/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(m=-m);for(let y=1;y<=e;y++)r[y].applyMatrix4(l.makeRotationAxis(s[y],m*y)),a[y].crossVectors(s[y],r[y])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ir=class extends oi{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Ce){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,m=c-this.aY;l=u*d-m*f+this.aX,c=u*f+m*d+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},fl=class extends Ir{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function qh(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,f){let u=(a-r)/c-(o-r)/(c+d)+(o-a)/d,m=(o-a)/d-(l-a)/(d+f)+(l-o)/f;u*=d,m*=d,s(a,o,u,m)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var hd=new F,ud=new F,oh=new qh,lh=new qh,ch=new qh,gs=class extends oi{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(ud.subVectors(s[0],s[1]).add(s[0]),c=ud);let f=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(hd.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=hd),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,y=Math.pow(c.distanceToSquared(f),m),T=Math.pow(f.distanceToSquared(u),m),v=Math.pow(u.distanceToSquared(d),m);T<1e-4&&(T=1),y<1e-4&&(y=T),v<1e-4&&(v=T),oh.initNonuniformCatmullRom(c.x,f.x,u.x,d.x,y,T,v),lh.initNonuniformCatmullRom(c.y,f.y,u.y,d.y,y,T,v),ch.initNonuniformCatmullRom(c.z,f.z,u.z,d.z,y,T,v)}else this.curveType==="catmullrom"&&(oh.initCatmullRom(c.x,f.x,u.x,d.x,this.tension),lh.initCatmullRom(c.y,f.y,u.y,d.y,this.tension),ch.initCatmullRom(c.z,f.z,u.z,d.z,this.tension));return n.set(oh.calc(l),lh.calc(l),ch.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function dd(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function vm(i,e){let t=1-i;return t*t*e}function ym(i,e){return 2*(1-i)*i*e}function Mm(i,e){return i*i*e}function da(i,e,t,n){return vm(i,e)+ym(i,t)+Mm(i,n)}function Sm(i,e){let t=1-i;return t*t*t*e}function bm(i,e){let t=1-i;return 3*t*t*i*e}function wm(i,e){return 3*(1-i)*i*i*e}function Tm(i,e){return i*i*i*e}function fa(i,e,t,n,s){return Sm(i,e)+bm(i,t)+wm(i,n)+Tm(i,s)}var Ea=class extends oi{constructor(e=new Ce,t=new Ce,n=new Ce,s=new Ce){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Ce){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(fa(e,s.x,r.x,a.x,o.x),fa(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},pl=class extends oi{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(fa(e,s.x,r.x,a.x,o.x),fa(e,s.y,r.y,a.y,o.y),fa(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ca=class extends oi{constructor(e=new Ce,t=new Ce){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ce){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ce){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Lr=class extends oi{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ra=class extends oi{constructor(e=new Ce,t=new Ce,n=new Ce){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Ce){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(da(e,s.x,r.x,a.x),da(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Pa=class extends oi{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(da(e,s.x,r.x,a.x),da(e,s.y,r.y,a.y),da(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ia=class extends oi{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ce){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],f=s[a>s.length-3?s.length-1:a+2];return n.set(dd(o,l.x,c.x,d.x,f.x),dd(o,l.y,c.y,d.y,f.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Ce().fromArray(s))}return this}},ml=Object.freeze({__proto__:null,ArcCurve:fl,CatmullRomCurve3:gs,CubicBezierCurve:Ea,CubicBezierCurve3:pl,EllipseCurve:Ir,LineCurve:Ca,LineCurve3:Lr,QuadraticBezierCurve:Ra,QuadraticBezierCurve3:Pa,SplineCurve:Ia}),Dr=class extends oi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ml[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let d=l[c];n&&n.equals(d)||(t.push(d),n=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new ml[s.type]().fromJSON(s))}return this}},La=class extends Dr{constructor(e){super(),this.type="Path",this.currentPoint=new Ce,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Ca(this.currentPoint.clone(),new Ce(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Ra(this.currentPoint.clone(),new Ce(e,t),new Ce(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new Ea(this.currentPoint.clone(),new Ce(e,t),new Ce(n,s),new Ce(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Ia(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new Ir(e,t,n,s,r,a,o,l);if(this.curves.length>0){let f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);let d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Nr=class extends La{constructor(e){super(e),this.uuid=$i(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new La().fromJSON(s))}return this}};function Am(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=df(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Im(i,e,r,t)),i.length>80*t){o=i[0],l=i[1];let d=o,f=l;for(let u=t;u<s;u+=t){let m=i[u],y=i[u+1];m<o&&(o=m),y<l&&(l=y),m>d&&(d=m),y>f&&(f=y)}c=Math.max(d-o,f-l),c=c!==0?32767/c:0}return Da(r,a,t,o,l,c,0),a}function df(i,e,t,n,s){let r;if(s===Gm(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=fd(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=fd(a/n|0,i[a],i[a+1],r);return r&&Ur(r,r.next)&&(Ua(r),r=r.next),r}function Vs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Ur(t,t.next)||an(t.prev,t,t.next)===0)){if(Ua(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Da(i,e,t,n,s,r,a){if(!i)return;!a&&r&&Fm(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Cm(i,n,s,r):Em(i)){e.push(l.i,i.i,c.i),Ua(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Rm(Vs(i),e),Da(i,e,t,n,s,r,2)):a===2&&Pm(i,e,t,n,s,r):Da(Vs(i),e,t,n,s,r,1);break}}}function Em(i){let e=i.prev,t=i,n=i.next;if(an(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,d=Math.min(s,r,a),f=Math.min(o,l,c),u=Math.max(s,r,a),m=Math.max(o,l,c),y=n.next;for(;y!==e;){if(y.x>=d&&y.x<=u&&y.y>=f&&y.y<=m&&ua(s,o,r,l,a,c,y.x,y.y)&&an(y.prev,y,y.next)>=0)return!1;y=y.next}return!0}function Cm(i,e,t,n){let s=i.prev,r=i,a=i.next;if(an(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,d=s.y,f=r.y,u=a.y,m=Math.min(o,l,c),y=Math.min(d,f,u),T=Math.max(o,l,c),v=Math.max(d,f,u),g=_h(m,y,e,t,n),C=_h(T,v,e,t,n),L=i.prevZ,b=i.nextZ;for(;L&&L.z>=g&&b&&b.z<=C;){if(L.x>=m&&L.x<=T&&L.y>=y&&L.y<=v&&L!==s&&L!==a&&ua(o,d,l,f,c,u,L.x,L.y)&&an(L.prev,L,L.next)>=0||(L=L.prevZ,b.x>=m&&b.x<=T&&b.y>=y&&b.y<=v&&b!==s&&b!==a&&ua(o,d,l,f,c,u,b.x,b.y)&&an(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;L&&L.z>=g;){if(L.x>=m&&L.x<=T&&L.y>=y&&L.y<=v&&L!==s&&L!==a&&ua(o,d,l,f,c,u,L.x,L.y)&&an(L.prev,L,L.next)>=0)return!1;L=L.prevZ}for(;b&&b.z<=C;){if(b.x>=m&&b.x<=T&&b.y>=y&&b.y<=v&&b!==s&&b!==a&&ua(o,d,l,f,c,u,b.x,b.y)&&an(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Rm(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Ur(n,s)&&pf(n,t,t.next,s)&&Na(n,s)&&Na(s,n)&&(e.push(n.i,t.i,s.i),Ua(t),Ua(t.next),t=i=s),t=t.next}while(t!==i);return Vs(t)}function Pm(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&km(a,o)){let l=mf(a,o);a=Vs(a,a.next),l=Vs(l,l.next),Da(a,e,t,n,s,r,0),Da(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Im(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=df(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Bm(c))}s.sort(Lm);for(let r=0;r<s.length;r++)t=Dm(s[r],t);return t}function Lm(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function Dm(i,e){let t=Nm(i,e);if(!t)return e;let n=mf(t,i);return Vs(n,n.next),Vs(t,t.next)}function Nm(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(Ur(i,t))return t;do{if(Ur(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let f=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(f<=n&&f>r&&(r=f,a=t.x<t.next.x?t:t.next,f===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,d=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&ff(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let f=Math.abs(s-t.y)/(n-t.x);Na(t,i)&&(f<d||f===d&&(t.x>a.x||t.x===a.x&&Um(a,t)))&&(a=t,d=f)}t=t.next}while(t!==o);return a}function Um(i,e){return an(i.prev,i,e.prev)<0&&an(e.next,i,i.next)<0}function Fm(i,e,t,n){let s=i;do s.z===0&&(s.z=_h(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Om(s)}function Om(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function _h(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Bm(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function ff(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function ua(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&ff(i,e,t,n,s,r,a,o)}function km(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!zm(i,e)&&(Na(i,e)&&Na(e,i)&&Vm(i,e)&&(an(i.prev,i,e.prev)||an(i,e.prev,e))||Ur(i,e)&&an(i.prev,i,i.next)>0&&an(e.prev,e,e.next)>0)}function an(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Ur(i,e){return i.x===e.x&&i.y===e.y}function pf(i,e,t,n){let s=Go(an(i,e,t)),r=Go(an(i,e,n)),a=Go(an(t,n,i)),o=Go(an(t,n,e));return!!(s!==r&&a!==o||s===0&&Vo(i,t,e)||r===0&&Vo(i,n,e)||a===0&&Vo(t,i,n)||o===0&&Vo(t,e,n))}function Vo(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Go(i){return i>0?1:i<0?-1:0}function zm(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&pf(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Na(i,e){return an(i.prev,i,i.next)<0?an(i,e,i.next)>=0&&an(i,i.prev,e)>=0:an(i,e,i.prev)<0||an(i,i.next,e)<0}function Vm(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function mf(i,e){let t=xh(i.i,i.x,i.y),n=xh(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function fd(i,e,t,n){let s=xh(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ua(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function xh(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Gm(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var vh=class{static triangulate(e,t,n=2){return Am(e,t,n)}},Us=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];pd(e),md(n,e);let a=e.length;t.forEach(pd);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,md(n,t[l]);let o=vh.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function pd(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function md(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Fa=class i extends Ft{constructor(e=new Nr([new Ce(.5,.5),new Ce(-.5,.5),new Ce(-.5,-.5),new Ce(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new ut(s,3)),this.setAttribute("uv",new ut(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,f=t.depth!==void 0?t.depth:1,u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,m=t.bevelThickness!==void 0?t.bevelThickness:.2,y=t.bevelSize!==void 0?t.bevelSize:m-.1,T=t.bevelOffset!==void 0?t.bevelOffset:0,v=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,C=t.UVGenerator!==void 0?t.UVGenerator:Hm,L,b=!1,I,P,U,w;if(g){L=g.getSpacedPoints(d),b=!0,u=!1;let de=g.isCatmullRomCurve3?g.closed:!1;I=g.computeFrenetFrames(d,de),P=new F,U=new F,w=new F}u||(v=0,m=0,y=0,T=0);let E=o.extractPoints(c),N=E.shape,k=E.holes;if(!Us.isClockWise(N)){N=N.reverse();for(let de=0,we=k.length;de<we;de++){let Te=k[de];Us.isClockWise(Te)&&(k[de]=Te.reverse())}}function K(de){let Te=10000000000000001e-36,pe=de[0];for(let Pe=1;Pe<=de.length;Pe++){let rt=Pe%de.length,Xe=de[rt],ot=Xe.x-pe.x,mt=Xe.y-pe.y,z=ot*ot+mt*mt,Nt=Math.max(Math.abs(Xe.x),Math.abs(Xe.y),Math.abs(pe.x),Math.abs(pe.y)),vt=Te*Nt*Nt;if(z<=vt){de.splice(rt,1),Pe--;continue}pe=Xe}}K(N),k.forEach(K);let V=k.length,$=N;for(let de=0;de<V;de++){let we=k[de];N=N.concat(we)}function se(de,we,Te){return we||ht("ExtrudeGeometry: vec does not exist"),de.clone().addScaledVector(we,Te)}let ie=N.length;function be(de,we,Te){let pe,Pe,rt,Xe=de.x-we.x,ot=de.y-we.y,mt=Te.x-de.x,z=Te.y-de.y,Nt=Xe*Xe+ot*ot,vt=Xe*z-ot*mt;if(Math.abs(vt)>Number.EPSILON){let D=Math.sqrt(Nt),S=Math.sqrt(mt*mt+z*z),Z=we.x-ot/D,Q=we.y+Xe/D,le=Te.x-z/S,Re=Te.y+mt/S,Ie=((le-Z)*z-(Re-Q)*mt)/(Xe*z-ot*mt);pe=Z+Xe*Ie-de.x,Pe=Q+ot*Ie-de.y;let ae=pe*pe+Pe*Pe;if(ae<=2)return new Ce(pe,Pe);rt=Math.sqrt(ae/2)}else{let D=!1;Xe>Number.EPSILON?mt>Number.EPSILON&&(D=!0):Xe<-Number.EPSILON?mt<-Number.EPSILON&&(D=!0):Math.sign(ot)===Math.sign(z)&&(D=!0),D?(pe=-ot,Pe=Xe,rt=Math.sqrt(Nt)):(pe=Xe,Pe=ot,rt=Math.sqrt(Nt/2))}return new Ce(pe/rt,Pe/rt)}let re=[];for(let de=0,we=$.length,Te=we-1,pe=de+1;de<we;de++,Te++,pe++)Te===we&&(Te=0),pe===we&&(pe=0),re[de]=be($[de],$[Te],$[pe]);let ve=[],ge,fe=re.concat();for(let de=0,we=V;de<we;de++){let Te=k[de];ge=[];for(let pe=0,Pe=Te.length,rt=Pe-1,Xe=pe+1;pe<Pe;pe++,rt++,Xe++)rt===Pe&&(rt=0),Xe===Pe&&(Xe=0),ge[pe]=be(Te[pe],Te[rt],Te[Xe]);ve.push(ge),fe=fe.concat(ge)}let Ve;if(v===0)Ve=Us.triangulateShape($,k);else{let de=[],we=[];for(let Te=0;Te<v;Te++){let pe=Te/v,Pe=m*Math.cos(pe*Math.PI/2),rt=y*Math.sin(pe*Math.PI/2)+T;for(let Xe=0,ot=$.length;Xe<ot;Xe++){let mt=se($[Xe],re[Xe],rt);Ue(mt.x,mt.y,-Pe),pe===0&&de.push(mt)}for(let Xe=0,ot=V;Xe<ot;Xe++){let mt=k[Xe];ge=ve[Xe];let z=[];for(let Nt=0,vt=mt.length;Nt<vt;Nt++){let D=se(mt[Nt],ge[Nt],rt);Ue(D.x,D.y,-Pe),pe===0&&z.push(D)}pe===0&&we.push(z)}}Ve=Us.triangulateShape(de,we)}let At=Ve.length,St=y+T;for(let de=0;de<ie;de++){let we=u?se(N[de],fe[de],St):N[de];b?(U.copy(I.normals[0]).multiplyScalar(we.x),P.copy(I.binormals[0]).multiplyScalar(we.y),w.copy(L[0]).add(U).add(P),Ue(w.x,w.y,w.z)):Ue(we.x,we.y,0)}for(let de=1;de<=d;de++)for(let we=0;we<ie;we++){let Te=u?se(N[we],fe[we],St):N[we];b?(U.copy(I.normals[de]).multiplyScalar(Te.x),P.copy(I.binormals[de]).multiplyScalar(Te.y),w.copy(L[de]).add(U).add(P),Ue(w.x,w.y,w.z)):Ue(Te.x,Te.y,f/d*de)}for(let de=v-1;de>=0;de--){let we=de/v,Te=m*Math.cos(we*Math.PI/2),pe=y*Math.sin(we*Math.PI/2)+T;for(let Pe=0,rt=$.length;Pe<rt;Pe++){let Xe=se($[Pe],re[Pe],pe);Ue(Xe.x,Xe.y,f+Te)}for(let Pe=0,rt=k.length;Pe<rt;Pe++){let Xe=k[Pe];ge=ve[Pe];for(let ot=0,mt=Xe.length;ot<mt;ot++){let z=se(Xe[ot],ge[ot],pe);b?Ue(z.x,z.y+L[d-1].y,L[d-1].x+Te):Ue(z.x,z.y,f+Te)}}}Pt(),ue();function Pt(){let de=s.length/3;if(u){let we=0,Te=ie*we;for(let pe=0;pe<At;pe++){let Pe=Ve[pe];it(Pe[2]+Te,Pe[1]+Te,Pe[0]+Te)}we=d+v*2,Te=ie*we;for(let pe=0;pe<At;pe++){let Pe=Ve[pe];it(Pe[0]+Te,Pe[1]+Te,Pe[2]+Te)}}else{for(let we=0;we<At;we++){let Te=Ve[we];it(Te[2],Te[1],Te[0])}for(let we=0;we<At;we++){let Te=Ve[we];it(Te[0]+ie*d,Te[1]+ie*d,Te[2]+ie*d)}}n.addGroup(de,s.length/3-de,0)}function ue(){let de=s.length/3,we=0;_e($,we),we+=$.length;for(let Te=0,pe=k.length;Te<pe;Te++){let Pe=k[Te];_e(Pe,we),we+=Pe.length}n.addGroup(de,s.length/3-de,1)}function _e(de,we){let Te=de.length;for(;--Te>=0;){let pe=Te,Pe=Te-1;Pe<0&&(Pe=de.length-1);for(let rt=0,Xe=d+v*2;rt<Xe;rt++){let ot=ie*rt,mt=ie*(rt+1),z=we+pe+ot,Nt=we+Pe+ot,vt=we+Pe+mt,D=we+pe+mt;We(z,Nt,vt,D)}}}function Ue(de,we,Te){l.push(de),l.push(we),l.push(Te)}function it(de,we,Te){at(de),at(we),at(Te);let pe=s.length/3,Pe=C.generateTopUV(n,s,pe-3,pe-2,pe-1);st(Pe[0]),st(Pe[1]),st(Pe[2])}function We(de,we,Te,pe){at(de),at(we),at(pe),at(we),at(Te),at(pe);let Pe=s.length/3,rt=C.generateSideWallUV(n,s,Pe-6,Pe-3,Pe-2,Pe-1);st(rt[0]),st(rt[1]),st(rt[3]),st(rt[1]),st(rt[2]),st(rt[3])}function at(de){s.push(l[de*3+0]),s.push(l[de*3+1]),s.push(l[de*3+2])}function st(de){r.push(de.x),r.push(de.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Wm(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new ml[s.type]().fromJSON(s)),new i(n,e.options)}},Hm={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],d=e[s*3+1];return[new Ce(r,a),new Ce(o,l),new Ce(c,d)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],d=e[n*3+1],f=e[n*3+2],u=e[s*3],m=e[s*3+1],y=e[s*3+2],T=e[r*3],v=e[r*3+1],g=e[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new Ce(a,1-l),new Ce(c,1-f),new Ce(u,1-y),new Ce(T,1-g)]:[new Ce(o,1-l),new Ce(d,1-f),new Ce(m,1-y),new Ce(v,1-g)]}};function Wm(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var _s=class i extends Pr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Oa=class i extends Pr{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Bi=class i extends Ft{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,d=l+1,f=e/o,u=t/l,m=[],y=[],T=[],v=[];for(let g=0;g<d;g++){let C=g*u-a;for(let L=0;L<c;L++){let b=L*f-r;y.push(b,-C,0),T.push(0,0,1),v.push(L/o),v.push(1-g/l)}}for(let g=0;g<l;g++)for(let C=0;C<o;C++){let L=C+c*g,b=C+c*(g+1),I=C+1+c*(g+1),P=C+1+c*g;m.push(L,b,P),m.push(b,I,P)}this.setIndex(m),this.setAttribute("position",new ut(y,3)),this.setAttribute("normal",new ut(T,3)),this.setAttribute("uv",new ut(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},xs=class i extends Ft{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],d=[],f=e,u=(t-e)/s,m=new F,y=new Ce;for(let T=0;T<=s;T++){for(let v=0;v<=n;v++){let g=r+v/n*a;m.x=f*Math.cos(g),m.y=f*Math.sin(g),l.push(m.x,m.y,m.z),c.push(0,0,1),y.x=(m.x/t+1)/2,y.y=(m.y/t+1)/2,d.push(y.x,y.y)}f+=u}for(let T=0;T<s;T++){let v=T*(n+1);for(let g=0;g<n;g++){let C=g+v,L=C,b=C+n+1,I=C+n+2,P=C+1;o.push(L,b,P),o.push(b,I,P)}}this.setIndex(o),this.setAttribute("position",new ut(l,3)),this.setAttribute("normal",new ut(c,3)),this.setAttribute("uv",new ut(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Nn=class i extends Ft{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,d=[],f=new F,u=new F,m=[],y=[],T=[],v=[];for(let g=0;g<=n;g++){let C=[],L=g/n,b=a+L*o,I=e*Math.cos(b),P=Math.sqrt(e*e-I*I),U=0;g===0&&a===0?U=.5/t:g===n&&l===Math.PI&&(U=-.5/t);for(let w=0;w<=t;w++){let E=w/t,N=s+E*r;f.x=-P*Math.cos(N),f.y=I,f.z=P*Math.sin(N),y.push(f.x,f.y,f.z),u.copy(f).normalize(),T.push(u.x,u.y,u.z),v.push(E+U,1-L),C.push(c++)}d.push(C)}for(let g=0;g<n;g++)for(let C=0;C<t;C++){let L=d[g][C+1],b=d[g][C],I=d[g+1][C],P=d[g+1][C+1];(g!==0||a>0)&&m.push(L,b,P),(g!==n-1||l<Math.PI)&&m.push(b,I,P)}this.setIndex(m),this.setAttribute("position",new ut(y,3)),this.setAttribute("normal",new ut(T,3)),this.setAttribute("uv",new ut(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var wi=class i extends Ft{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],d=[],f=[],u=new F,m=new F,y=new F;for(let T=0;T<=n;T++){let v=a+T/n*o;for(let g=0;g<=s;g++){let C=g/s*r;m.x=(e+t*Math.cos(v))*Math.cos(C),m.y=(e+t*Math.cos(v))*Math.sin(C),m.z=t*Math.sin(v),c.push(m.x,m.y,m.z),u.x=e*Math.cos(C),u.y=e*Math.sin(C),y.subVectors(m,u).normalize(),d.push(y.x,y.y,y.z),f.push(g/s),f.push(T/n)}}for(let T=1;T<=n;T++)for(let v=1;v<=s;v++){let g=(s+1)*T+v-1,C=(s+1)*(T-1)+v-1,L=(s+1)*(T-1)+v,b=(s+1)*T+v;l.push(g,C,b),l.push(C,L,b)}this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(d,3)),this.setAttribute("uv",new ut(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Ba=class i extends Ft{constructor(e=new Pa(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new F,l=new F,c=new Ce,d=new F,f=[],u=[],m=[],y=[];T(),this.setIndex(y),this.setAttribute("position",new ut(f,3)),this.setAttribute("normal",new ut(u,3)),this.setAttribute("uv",new ut(m,2));function T(){for(let L=0;L<t;L++)v(L);v(r===!1?t:0),C(),g()}function v(L){d=e.getPointAt(L/t,d);let b=a.normals[L],I=a.binormals[L];for(let P=0;P<=s;P++){let U=P/s*Math.PI*2,w=Math.sin(U),E=-Math.cos(U);l.x=E*b.x+w*I.x,l.y=E*b.y+w*I.y,l.z=E*b.z+w*I.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=d.x+n*l.x,o.y=d.y+n*l.y,o.z=d.z+n*l.z,f.push(o.x,o.y,o.z)}}function g(){for(let L=1;L<=t;L++)for(let b=1;b<=s;b++){let I=(s+1)*(L-1)+(b-1),P=(s+1)*L+(b-1),U=(s+1)*L+b,w=(s+1)*(L-1)+b;y.push(I,P,w),y.push(P,U,w)}}function C(){for(let L=0;L<=t;L++)for(let b=0;b<=s;b++)c.x=L/t,c.y=b/s,m.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new ml[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},Fr=class extends Ft{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,s=new F,r=new F;if(e.index!==null){let a=e.attributes.position,o=e.index,l=e.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,d=l.length;c<d;++c){let f=l[c],u=f.start,m=f.count;for(let y=u,T=u+m;y<T;y+=3)for(let v=0;v<3;v++){let g=o.getX(y+v),C=o.getX(y+(v+1)%3);s.fromBufferAttribute(a,g),r.fromBufferAttribute(a,C),gd(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}}else{let a=e.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let d=3*o+c,f=3*o+(c+1)%3;s.fromBufferAttribute(a,d),r.fromBufferAttribute(a,f),gd(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}this.setAttribute("position",new ut(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function gd(i,e,t){let n=`${i.x},${i.y},${i.z}-${e.x},${e.y},${e.z}`,s=`${e.x},${e.y},${e.z}-${i.x},${i.y},${i.z}`;return t.has(n)===!0||t.has(s)===!0?!1:(t.add(n),t.add(s),!0)}function Ws(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(_d(s))s.isRenderTargetTexture?(ct("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(_d(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Un(i){let e={};for(let t=0;t<i.length;t++){let n=Ws(i[t]);for(let s in n)e[s]=n[s]}return e}function _d(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Xm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Yh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Lt.workingColorSpace}var gf={clone:Ws,merge:Un},qm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ym=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,gn=class extends Si{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=qm,this.fragmentShader=Ym,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ws(e.uniforms),this.uniformsGroups=Xm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new lt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ce().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new tn().fromArray(s.value);break;case"m3":this.uniforms[n].value=new gt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Xt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},gl=class extends gn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Qi=class extends Si{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vc,this.normalScale=new Ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ki,this.combine=Dl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},_l=class extends Si{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},xl=class extends Si{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function _r(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function hh(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var vs=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},vl=class extends vs{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fh,endingEnd:fh}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ph:r=e,o=2*t-n;break;case mh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ph:a=e,l=2*n-t;break;case mh:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,m=this._weightNext,y=(n-t)/(s-t),T=y*y,v=T*y,g=-u*v+2*u*T-u*y,C=(1+u)*v+(-1.5-2*u)*T+(-.5+u)*y+1,L=(-1-m)*v+(1.5+m)*T+.5*y,b=m*v-m*T;for(let I=0;I!==o;++I)r[I]=g*a[d+I]+C*a[c+I]+L*a[l+I]+b*a[f+I];return r}},yl=class extends vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(n-t)/(s-t),f=1-d;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*d;return r}},Ml=class extends vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Sl=class extends vs{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this.inTangents,f=this.outTangents;if(!d||!f){let y=(n-t)/(s-t),T=1-y;for(let v=0;v!==o;++v)r[v]=a[c+v]*T+a[l+v]*y;return r}let u=o*2,m=e-1;for(let y=0;y!==o;++y){let T=a[c+y],v=a[l+y],g=m*u+y*2,C=f[g],L=f[g+1],b=e*u+y*2,I=d[b],P=d[b+1],U=$m(n,t,C,I,s);r[y]=_f(U,T,L,P,v)}return r}};function _f(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Zm(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function $m(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=_f(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Zm(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var li=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=_r(t,this.TimeBufferType),this.values=_r(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:_r(e.times,Array),values:_r(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),hh(e.settings)&&(n.settings={inTangents:_r(e.settings.inTangents,Array),outTangents:_r(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ml(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new yl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new vl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Sl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case pa:t=this.InterpolantFactoryMethodDiscrete;break;case il:t=this.InterpolantFactoryMethodLinear;break;case Xo:t=this.InterpolantFactoryMethodSmooth;break;case dh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ct("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return pa;case this.InterpolantFactoryMethodLinear:return il;case this.InterpolantFactoryMethodSmooth:return Xo;case this.InterpolantFactoryMethodBezier:return dh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;hh(this.settings)&&(xd(this.settings.inTangents,e),xd(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ht("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ht("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){ht("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ht("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Qp(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ht("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Xo,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{let f=o*n,u=f-n,m=f+n;for(let y=0;y!==n;++y){let T=t[f+y];if(T!==t[u+y]||T!==t[m+y]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let f=o*n,u=a*n;for(let m=0;m!==n;++m)t[u+m]=t[f+m]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,hh(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function xd(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}li.prototype.ValueTypeName="";li.prototype.TimeBufferType=Float32Array;li.prototype.ValueBufferType=Float32Array;li.prototype.DefaultInterpolation=il;var ys=class extends li{constructor(e,t,n){super(e,t,n)}};ys.prototype.ValueTypeName="bool";ys.prototype.ValueBufferType=Array;ys.prototype.DefaultInterpolation=pa;ys.prototype.InterpolantFactoryMethodLinear=void 0;ys.prototype.InterpolantFactoryMethodSmooth=void 0;var bl=class extends li{constructor(e,t,n,s){super(e,t,n,s)}};bl.prototype.ValueTypeName="color";var wl=class extends li{constructor(e,t,n,s){super(e,t,n,s)}};wl.prototype.ValueTypeName="number";var Tl=class extends vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let d=c+o;c!==d;c+=4)fi.slerpFlat(r,0,a,c-o,a,c,l);return r}},ka=class extends li{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Tl(this.times,this.values,this.getValueSize(),e)}};ka.prototype.ValueTypeName="quaternion";ka.prototype.InterpolantFactoryMethodSmooth=void 0;var Ms=class extends li{constructor(e,t,n){super(e,t,n)}};Ms.prototype.ValueTypeName="string";Ms.prototype.ValueBufferType=Array;Ms.prototype.DefaultInterpolation=pa;Ms.prototype.InterpolantFactoryMethodLinear=void 0;Ms.prototype.InterpolantFactoryMethodSmooth=void 0;var Al=class extends li{constructor(e,t,n,s){super(e,t,n,s)}};Al.prototype.ValueTypeName="vector";var Yo={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(vd(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!vd(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function vd(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var El=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,f){return c.push(d,f),this},this.removeHandler=function(d){let f=c.indexOf(d);return f!==-1&&c.splice(f,2),this},this.getHandler=function(d){for(let f=0,u=c.length;f<u;f+=2){let m=c[f],y=c[f+1];if(m.global&&(m.lastIndex=0),m.test(d))return y}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},xf=new El,Or=class{constructor(e){this.manager=e!==void 0?e:xf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Or.DEFAULT_MATERIAL_NAME="__DEFAULT";var xr=new WeakMap,Cl=class extends Or{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Yo.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let f=xr.get(a);f===void 0&&(f=[],xr.set(a,f)),f.push({onLoad:t,onError:s})}return a}let o=wr("img");function l(){d(),t&&t(this);let f=xr.get(this)||[];for(let u=0;u<f.length;u++){let m=f[u];m.onLoad&&m.onLoad(this)}xr.delete(this),r.manager.itemEnd(e)}function c(f){d(),s&&s(f),Yo.remove(`image:${e}`);let u=xr.get(this)||[];for(let m=0;m<u.length;m++){let y=u[m];y.onError&&y.onError(f)}xr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Yo.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var za=class extends Or{constructor(e){super(e)}load(e,t,n,s){let r=new Dn,a=new Cl(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Va=class extends yn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new lt(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ga=class extends Va{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(yn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new lt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},uh=new Xt,yd=new F,Md=new F,Rl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ce(512,512),this.mapType=$n,this.map=null,this.mapPass=null,this.matrix=new Xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Rr,this._frameExtents=new Ce(1,1),this._viewportCount=1,this._viewports=[new tn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;yd.setFromMatrixPosition(e.matrixWorld),t.position.copy(yd),Md.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Md),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){uh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(uh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===br||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(uh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ho=new F,Wo=new fi,Li=new F,Ha=class extends yn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=Mi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ho,Wo,Li),Li.x===1&&Li.y===1&&Li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ho,Wo,Li.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Ho,Wo,Li),Li.x===1&&Li.y===1&&Li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ho,Wo,Li.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},hs=new F,Sd=new Ce,bd=new Ce,Ln=class extends Ha{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=sl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Bc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return sl*2*Math.atan(Math.tan(Bc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){hs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hs.x,hs.y).multiplyScalar(-e/hs.z),hs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hs.x,hs.y).multiplyScalar(-e/hs.z)}getViewSize(e,t){return this.getViewBounds(e,Sd,bd),t.subVectors(bd,Sd)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Bc*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Br=class extends Ha{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},yh=class extends Rl{constructor(){super(new Br(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Wa=class extends Va{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(yn.DEFAULT_UP),this.updateMatrix(),this.target=new yn,this.shadow=new yh}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var vr=-90,yr=1,Pl=class extends yn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ln(vr,yr,e,t);s.layers=this.layers,this.add(s);let r=new Ln(vr,yr,e,t);r.layers=this.layers,this.add(r);let a=new Ln(vr,yr,e,t);a.layers=this.layers,this.add(a);let o=new Ln(vr,yr,e,t);o.layers=this.layers,this.add(o);let l=new Ln(vr,yr,e,t);l.layers=this.layers,this.add(l);let c=new Ln(vr,yr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Mi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===br)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,d]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;let T=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let v=!1;e.isWebGLRenderer===!0?v=e.state.buffers.depth.getReversed():v=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=T,e.setRenderTarget(n,5,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(f,u,m),e.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},Il=class extends Ln{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Zh="\\[\\]\\.:\\/",Jm=new RegExp("["+Zh+"]","g"),$h="[^"+Zh+"]",Km="[^"+Zh.replace("\\.","")+"]",jm=/((?:WC+[\/:])*)/.source.replace("WC",$h),Qm=/(WCOD+)?/.source.replace("WCOD",Km),e0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$h),t0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$h),n0=new RegExp("^"+jm+Qm+e0+t0+"$"),i0=["material","materials","bones","map"],Mh=class{constructor(e,t,n){let s=n||Kt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Kt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Jm,"")}static parseTrackName(e){let t=n0.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);i0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ct("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){ht("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ht("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ht("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ht("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ht("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){ht("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){ht("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;ht("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ht("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ht("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Kt.Composite=Mh;Kt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Kt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Kt.prototype.GetterByBindingType=[Kt.prototype._getValue_direct,Kt.prototype._getValue_array,Kt.prototype._getValue_arrayElement,Kt.prototype._getValue_toArray];Kt.prototype.SetterByBindingTypeAndVersioning=[[Kt.prototype._setValue_direct,Kt.prototype._setValue_direct_setNeedsUpdate,Kt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Kt.prototype._setValue_array,Kt.prototype._setValue_array_setNeedsUpdate,Kt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Kt.prototype._setValue_arrayElement,Kt.prototype._setValue_arrayElement_setNeedsUpdate,Kt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Kt.prototype._setValue_fromArray,Kt.prototype._setValue_fromArray_setNeedsUpdate,Kt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ty=new Float32Array(1);var wd=new Xt,Xa=class{constructor(e,t,n=0,s=1/0){this.ray=new Os(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Er,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):ht("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return wd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(wd),this}intersectObject(e,t=!0,n=[]){return Sh(e,this,n,t),n.sort(Td),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Sh(e[s],this,n,t);return n.sort(Td),n}};function Td(i,e){return i.distance-e.distance}function Sh(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Sh(r[a],e,t,!0)}}var tu=class tu{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};tu.prototype.isMatrix2=!0;var bh=tu;function Jh(i,e,t,n){let s=s0(n);switch(t){case Vh:return i*e;case Hh:return i*e/s.components*s.byteLength;case zl:return i*e/s.components*s.byteLength;case Es:return i*e*2/s.components*s.byteLength;case Vl:return i*e*2/s.components*s.byteLength;case Gh:return i*e*3/s.components*s.byteLength;case mi:return i*e*4/s.components*s.byteLength;case Gl:return i*e*4/s.components*s.byteLength;case $a:case Ja:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ka:case ja:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Wl:case ql:return Math.max(i,16)*Math.max(e,8)/4;case Hl:case Xl:return Math.max(i,8)*Math.max(e,8)/2;case Yl:case Zl:case Jl:case Kl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case $l:case Qa:case jl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ql:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ec:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case tc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case nc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ic:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case sc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case rc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ac:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case oc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case lc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case cc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case hc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case uc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case dc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case fc:case pc:case mc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case gc:case _c:return Math.ceil(i/4)*Math.ceil(e/4)*8;case eo:case xc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function s0(i){switch(i){case $n:case Oh:return{byteLength:1,components:1};case zr:case Bh:case Ci:return{byteLength:2,components:1};case Bl:case kl:return{byteLength:2,components:4};case Ai:case Ol:case Ei:return{byteLength:4,components:1};case kh:case zh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?ct("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function zf(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function a0(i){let e=new WeakMap;function t(o,l){let c=o.array,d=o.usage,f=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,d),o.onUploadCallback();let m;if(c instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)m=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=i.SHORT;else if(c instanceof Uint32Array)m=i.UNSIGNED_INT;else if(c instanceof Int32Array)m=i.INT;else if(c instanceof Int8Array)m=i.BYTE;else if(c instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let d=l.array,f=l.updateRanges;if(i.bindBuffer(c,o),f.length===0)i.bufferSubData(c,0,d);else{f.sort((m,y)=>m.start-y.start);let u=0;for(let m=1;m<f.length;m++){let y=f[u],T=f[m];T.start<=y.start+y.count+1?y.count=Math.max(y.count,T.start+T.count-y.start):(++u,f[u]=T)}f.length=u+1;for(let m=0,y=f.length;m<y;m++){let T=f[m];i.bufferSubData(c,T.start*d.BYTES_PER_ELEMENT,d,T.start,T.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var o0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,l0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,c0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,h0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,u0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,d0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,f0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,p0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,m0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,g0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,x0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,v0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,y0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,M0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,S0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,b0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,w0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,T0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,A0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,E0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,C0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,R0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,P0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,I0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,L0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,D0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,N0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,U0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,F0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,O0="gl_FragColor = linearToOutputTexel( gl_FragColor );",B0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,k0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,z0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,V0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,G0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,H0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,W0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,X0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,q0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Y0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Z0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,$0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,J0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,K0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,j0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Q0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,eg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,tg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ng=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ig=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,rg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ag=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,og=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,cg=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,hg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ug=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,pg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,_g=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,yg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Sg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,wg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ag=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Eg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Pg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ig=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ng=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ug=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Fg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Og=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,kg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,zg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Vg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Hg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Wg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Xg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,qg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Yg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,$g=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Kg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Qg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,e_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,t_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,n_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,i_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,s_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,r_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,a_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,o_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,l_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,c_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,h_=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,u_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,d_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,f_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,p_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,m_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,g_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,__=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,x_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,v_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,y_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,M_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,S_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,b_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,w_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,A_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,E_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,C_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,R_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,P_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,I_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,L_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,D_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,N_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,U_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,F_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,B_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,k_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,z_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,wt={alphahash_fragment:o0,alphahash_pars_fragment:l0,alphamap_fragment:c0,alphamap_pars_fragment:h0,alphatest_fragment:u0,alphatest_pars_fragment:d0,aomap_fragment:f0,aomap_pars_fragment:p0,batching_pars_vertex:m0,batching_vertex:g0,begin_vertex:_0,beginnormal_vertex:x0,bsdfs:v0,iridescence_fragment:y0,bumpmap_pars_fragment:M0,clipping_planes_fragment:S0,clipping_planes_pars_fragment:b0,clipping_planes_pars_vertex:w0,clipping_planes_vertex:T0,color_fragment:A0,color_pars_fragment:E0,color_pars_vertex:C0,color_vertex:R0,common:P0,cube_uv_reflection_fragment:I0,defaultnormal_vertex:L0,displacementmap_pars_vertex:D0,displacementmap_vertex:N0,emissivemap_fragment:U0,emissivemap_pars_fragment:F0,colorspace_fragment:O0,colorspace_pars_fragment:B0,envmap_fragment:k0,envmap_common_pars_fragment:z0,envmap_pars_fragment:V0,envmap_pars_vertex:G0,envmap_physical_pars_fragment:Q0,envmap_vertex:H0,fog_vertex:W0,fog_pars_vertex:X0,fog_fragment:q0,fog_pars_fragment:Y0,gradientmap_pars_fragment:Z0,lightmap_pars_fragment:$0,lights_lambert_fragment:J0,lights_lambert_pars_fragment:K0,lights_pars_begin:j0,lights_toon_fragment:eg,lights_toon_pars_fragment:tg,lights_phong_fragment:ng,lights_phong_pars_fragment:ig,lights_physical_fragment:sg,lights_physical_pars_fragment:rg,lights_fragment_begin:ag,lights_fragment_maps:og,lights_fragment_end:lg,lightprobes_pars_fragment:cg,logdepthbuf_fragment:hg,logdepthbuf_pars_fragment:ug,logdepthbuf_pars_vertex:dg,logdepthbuf_vertex:fg,map_fragment:pg,map_pars_fragment:mg,map_particle_fragment:gg,map_particle_pars_fragment:_g,metalnessmap_fragment:xg,metalnessmap_pars_fragment:vg,morphinstance_vertex:yg,morphcolor_vertex:Mg,morphnormal_vertex:Sg,morphtarget_pars_vertex:bg,morphtarget_vertex:wg,normal_fragment_begin:Tg,normal_fragment_maps:Ag,normal_pars_fragment:Eg,normal_pars_vertex:Cg,normal_vertex:Rg,normalmap_pars_fragment:Pg,clearcoat_normal_fragment_begin:Ig,clearcoat_normal_fragment_maps:Lg,clearcoat_pars_fragment:Dg,iridescence_pars_fragment:Ng,opaque_fragment:Ug,packing:Fg,premultiplied_alpha_fragment:Og,project_vertex:Bg,dithering_fragment:kg,dithering_pars_fragment:zg,roughnessmap_fragment:Vg,roughnessmap_pars_fragment:Gg,shadowmap_pars_fragment:Hg,shadowmap_pars_vertex:Wg,shadowmap_vertex:Xg,shadowmask_pars_fragment:qg,skinbase_vertex:Yg,skinning_pars_vertex:Zg,skinning_vertex:$g,skinnormal_vertex:Jg,specularmap_fragment:Kg,specularmap_pars_fragment:jg,tonemapping_fragment:Qg,tonemapping_pars_fragment:e_,transmission_fragment:t_,transmission_pars_fragment:n_,uv_pars_fragment:i_,uv_pars_vertex:s_,uv_vertex:r_,worldpos_vertex:a_,background_vert:o_,background_frag:l_,backgroundCube_vert:c_,backgroundCube_frag:h_,cube_vert:u_,cube_frag:d_,depth_vert:f_,depth_frag:p_,distance_vert:m_,distance_frag:g_,equirect_vert:__,equirect_frag:x_,linedashed_vert:v_,linedashed_frag:y_,meshbasic_vert:M_,meshbasic_frag:S_,meshlambert_vert:b_,meshlambert_frag:w_,meshmatcap_vert:T_,meshmatcap_frag:A_,meshnormal_vert:E_,meshnormal_frag:C_,meshphong_vert:R_,meshphong_frag:P_,meshphysical_vert:I_,meshphysical_frag:L_,meshtoon_vert:D_,meshtoon_frag:N_,points_vert:U_,points_frag:F_,shadow_vert:O_,shadow_frag:B_,sprite_vert:k_,sprite_frag:z_},ze={common:{diffuse:{value:new lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new gt}},envmap:{envMap:{value:null},envMapRotation:{value:new gt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new gt},normalScale:{value:new Ce(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new F},probesMax:{value:new F},probesResolution:{value:new F}},points:{diffuse:{value:new lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0},uvTransform:{value:new gt}},sprite:{diffuse:{value:new lt(16777215)},opacity:{value:1},center:{value:new Ce(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}}},Vi={basic:{uniforms:Un([ze.common,ze.specularmap,ze.envmap,ze.aomap,ze.lightmap,ze.fog]),vertexShader:wt.meshbasic_vert,fragmentShader:wt.meshbasic_frag},lambert:{uniforms:Un([ze.common,ze.specularmap,ze.envmap,ze.aomap,ze.lightmap,ze.emissivemap,ze.bumpmap,ze.normalmap,ze.displacementmap,ze.fog,ze.lights,{emissive:{value:new lt(0)},envMapIntensity:{value:1}}]),vertexShader:wt.meshlambert_vert,fragmentShader:wt.meshlambert_frag},phong:{uniforms:Un([ze.common,ze.specularmap,ze.envmap,ze.aomap,ze.lightmap,ze.emissivemap,ze.bumpmap,ze.normalmap,ze.displacementmap,ze.fog,ze.lights,{emissive:{value:new lt(0)},specular:{value:new lt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:wt.meshphong_vert,fragmentShader:wt.meshphong_frag},standard:{uniforms:Un([ze.common,ze.envmap,ze.aomap,ze.lightmap,ze.emissivemap,ze.bumpmap,ze.normalmap,ze.displacementmap,ze.roughnessmap,ze.metalnessmap,ze.fog,ze.lights,{emissive:{value:new lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:wt.meshphysical_vert,fragmentShader:wt.meshphysical_frag},toon:{uniforms:Un([ze.common,ze.aomap,ze.lightmap,ze.emissivemap,ze.bumpmap,ze.normalmap,ze.displacementmap,ze.gradientmap,ze.fog,ze.lights,{emissive:{value:new lt(0)}}]),vertexShader:wt.meshtoon_vert,fragmentShader:wt.meshtoon_frag},matcap:{uniforms:Un([ze.common,ze.bumpmap,ze.normalmap,ze.displacementmap,ze.fog,{matcap:{value:null}}]),vertexShader:wt.meshmatcap_vert,fragmentShader:wt.meshmatcap_frag},points:{uniforms:Un([ze.points,ze.fog]),vertexShader:wt.points_vert,fragmentShader:wt.points_frag},dashed:{uniforms:Un([ze.common,ze.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:wt.linedashed_vert,fragmentShader:wt.linedashed_frag},depth:{uniforms:Un([ze.common,ze.displacementmap]),vertexShader:wt.depth_vert,fragmentShader:wt.depth_frag},normal:{uniforms:Un([ze.common,ze.bumpmap,ze.normalmap,ze.displacementmap,{opacity:{value:1}}]),vertexShader:wt.meshnormal_vert,fragmentShader:wt.meshnormal_frag},sprite:{uniforms:Un([ze.sprite,ze.fog]),vertexShader:wt.sprite_vert,fragmentShader:wt.sprite_frag},background:{uniforms:{uvTransform:{value:new gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:wt.background_vert,fragmentShader:wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new gt}},vertexShader:wt.backgroundCube_vert,fragmentShader:wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:wt.cube_vert,fragmentShader:wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:wt.equirect_vert,fragmentShader:wt.equirect_frag},distance:{uniforms:Un([ze.common,ze.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:wt.distance_vert,fragmentShader:wt.distance_frag},shadow:{uniforms:Un([ze.lights,ze.fog,{color:{value:new lt(0)},opacity:{value:1}}]),vertexShader:wt.shadow_vert,fragmentShader:wt.shadow_frag}};Vi.physical={uniforms:Un([Vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new gt},clearcoatNormalScale:{value:new Ce(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new gt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new gt},sheen:{value:0},sheenColor:{value:new lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new gt},transmissionSamplerSize:{value:new Ce},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new gt},attenuationDistance:{value:0},attenuationColor:{value:new lt(0)},specularColor:{value:new lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new gt},anisotropyVector:{value:new Ce},anisotropyMap:{value:null},anisotropyMapTransform:{value:new gt}}]),vertexShader:wt.meshphysical_vert,fragmentShader:wt.meshphysical_frag};var Sc={r:0,b:0,g:0},V_=new Xt,Vf=new gt;Vf.set(-1,0,0,0,1,0,0,0,1);function G_(i,e,t,n,s,r){let a=new lt(0),o=s===!0?0:1,l,c,d=null,f=0,u=null;function m(C){let L=C.isScene===!0?C.background:null;if(L&&L.isTexture){let b=C.backgroundBlurriness>0;L=e.get(L,b)}return L}function y(C){let L=!1,b=m(C);b===null?v(a,o):b&&b.isColor&&(v(b,1),L=!0);let I=i.xr.getEnvironmentBlendMode();I==="additive"?t.buffers.color.setClear(0,0,0,1,r):I==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||L)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function T(C,L){let b=m(L);b&&(b.isCubeTexture||b.mapping===Ya)?(c===void 0&&(c=new _t(new ai(1,1,1),new gn({name:"BackgroundCubeMaterial",uniforms:Ws(Vi.backgroundCube.uniforms),vertexShader:Vi.backgroundCube.vertexShader,fragmentShader:Vi.backgroundCube.fragmentShader,side:An,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(I,P,U){this.matrixWorld.copyPosition(U.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=L.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=L.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(V_.makeRotationFromEuler(L.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Vf),c.material.toneMapped=Lt.getTransfer(b.colorSpace)!==Vt,(d!==b||f!==b.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=b,f=b.version,u=i.toneMapping),c.layers.enableAll(),C.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new _t(new Bi(2,2),new gn({name:"BackgroundMaterial",uniforms:Ws(Vi.background.uniforms),vertexShader:Vi.background.vertexShader,fragmentShader:Vi.background.fragmentShader,side:Ss,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=L.backgroundIntensity,l.material.toneMapped=Lt.getTransfer(b.colorSpace)!==Vt,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(d!==b||f!==b.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,d=b,f=b.version,u=i.toneMapping),l.layers.enableAll(),C.unshift(l,l.geometry,l.material,0,0,null))}function v(C,L){C.getRGB(Sc,Yh(i)),t.buffers.color.setClear(Sc.r,Sc.g,Sc.b,L,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(C,L=1){a.set(C),o=L,v(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(C){o=C,v(a,o)},render:y,addToRenderList:T,dispose:g}}function H_(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(k,Y,K,V,$){let se=!1,ie=f(k,V,K,Y);r!==ie&&(r=ie,c(r.object)),se=m(k,V,K,$),se&&y(k,V,K,$),$!==null&&e.update($,i.ELEMENT_ARRAY_BUFFER),(se||a)&&(a=!1,b(k,Y,K,V),$!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function l(){return i.createVertexArray()}function c(k){return i.bindVertexArray(k)}function d(k){return i.deleteVertexArray(k)}function f(k,Y,K,V){let $=V.wireframe===!0,se=n[Y.id];se===void 0&&(se={},n[Y.id]=se);let ie=k.isInstancedMesh===!0?k.id:0,be=se[ie];be===void 0&&(be={},se[ie]=be);let re=be[K.id];re===void 0&&(re={},be[K.id]=re);let ve=re[$];return ve===void 0&&(ve=u(l()),re[$]=ve),ve}function u(k){let Y=[],K=[],V=[];for(let $=0;$<t;$++)Y[$]=0,K[$]=0,V[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:Y,enabledAttributes:K,attributeDivisors:V,object:k,attributes:{},index:null}}function m(k,Y,K,V){let $=r.attributes,se=Y.attributes,ie=0,be=K.getAttributes();for(let re in be)if(be[re].location>=0){let ge=$[re],fe=se[re];if(fe===void 0&&(re==="instanceMatrix"&&k.instanceMatrix&&(fe=k.instanceMatrix),re==="instanceColor"&&k.instanceColor&&(fe=k.instanceColor)),ge===void 0||ge.attribute!==fe||fe&&ge.data!==fe.data)return!0;ie++}return r.attributesNum!==ie||r.index!==V}function y(k,Y,K,V){let $={},se=Y.attributes,ie=0,be=K.getAttributes();for(let re in be)if(be[re].location>=0){let ge=se[re];ge===void 0&&(re==="instanceMatrix"&&k.instanceMatrix&&(ge=k.instanceMatrix),re==="instanceColor"&&k.instanceColor&&(ge=k.instanceColor));let fe={};fe.attribute=ge,ge&&ge.data&&(fe.data=ge.data),$[re]=fe,ie++}r.attributes=$,r.attributesNum=ie,r.index=V}function T(){let k=r.newAttributes;for(let Y=0,K=k.length;Y<K;Y++)k[Y]=0}function v(k){g(k,0)}function g(k,Y){let K=r.newAttributes,V=r.enabledAttributes,$=r.attributeDivisors;K[k]=1,V[k]===0&&(i.enableVertexAttribArray(k),V[k]=1),$[k]!==Y&&(i.vertexAttribDivisor(k,Y),$[k]=Y)}function C(){let k=r.newAttributes,Y=r.enabledAttributes;for(let K=0,V=Y.length;K<V;K++)Y[K]!==k[K]&&(i.disableVertexAttribArray(K),Y[K]=0)}function L(k,Y,K,V,$,se,ie){ie===!0?i.vertexAttribIPointer(k,Y,K,$,se):i.vertexAttribPointer(k,Y,K,V,$,se)}function b(k,Y,K,V){T();let $=V.attributes,se=K.getAttributes(),ie=Y.defaultAttributeValues;for(let be in se){let re=se[be];if(re.location>=0){let ve=$[be];if(ve===void 0&&(be==="instanceMatrix"&&k.instanceMatrix&&(ve=k.instanceMatrix),be==="instanceColor"&&k.instanceColor&&(ve=k.instanceColor)),ve!==void 0){let ge=ve.normalized,fe=ve.itemSize,Ve=e.get(ve);if(Ve===void 0)continue;let At=Ve.buffer,St=Ve.type,Pt=Ve.bytesPerElement,ue=St===i.INT||St===i.UNSIGNED_INT||ve.gpuType===Ol;if(ve.isInterleavedBufferAttribute){let _e=ve.data,Ue=_e.stride,it=ve.offset;if(_e.isInstancedInterleavedBuffer){for(let We=0;We<re.locationSize;We++)g(re.location+We,_e.meshPerAttribute);k.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=_e.meshPerAttribute*_e.count)}else for(let We=0;We<re.locationSize;We++)v(re.location+We);i.bindBuffer(i.ARRAY_BUFFER,At);for(let We=0;We<re.locationSize;We++)L(re.location+We,fe/re.locationSize,St,ge,Ue*Pt,(it+fe/re.locationSize*We)*Pt,ue)}else{if(ve.isInstancedBufferAttribute){for(let _e=0;_e<re.locationSize;_e++)g(re.location+_e,ve.meshPerAttribute);k.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let _e=0;_e<re.locationSize;_e++)v(re.location+_e);i.bindBuffer(i.ARRAY_BUFFER,At);for(let _e=0;_e<re.locationSize;_e++)L(re.location+_e,fe/re.locationSize,St,ge,fe*Pt,fe/re.locationSize*_e*Pt,ue)}}else if(ie!==void 0){let ge=ie[be];if(ge!==void 0)switch(ge.length){case 2:i.vertexAttrib2fv(re.location,ge);break;case 3:i.vertexAttrib3fv(re.location,ge);break;case 4:i.vertexAttrib4fv(re.location,ge);break;default:i.vertexAttrib1fv(re.location,ge)}}}}C()}function I(){E();for(let k in n){let Y=n[k];for(let K in Y){let V=Y[K];for(let $ in V){let se=V[$];for(let ie in se)d(se[ie].object),delete se[ie];delete V[$]}}delete n[k]}}function P(k){if(n[k.id]===void 0)return;let Y=n[k.id];for(let K in Y){let V=Y[K];for(let $ in V){let se=V[$];for(let ie in se)d(se[ie].object),delete se[ie];delete V[$]}}delete n[k.id]}function U(k){for(let Y in n){let K=n[Y];for(let V in K){let $=K[V];if($[k.id]===void 0)continue;let se=$[k.id];for(let ie in se)d(se[ie].object),delete se[ie];delete $[k.id]}}}function w(k){for(let Y in n){let K=n[Y],V=k.isInstancedMesh===!0?k.id:0,$=K[V];if($!==void 0){for(let se in $){let ie=$[se];for(let be in ie)d(ie[be].object),delete ie[be];delete $[se]}delete K[V],Object.keys(K).length===0&&delete n[Y]}}}function E(){N(),a=!0,r!==s&&(r=s,c(r.object))}function N(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:E,resetDefaultState:N,dispose:I,releaseStatesOfGeometry:P,releaseStatesOfObject:w,releaseStatesOfProgram:U,initAttributes:T,enableAttribute:v,disableUnusedAttributes:C}}function W_(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,d){d!==0&&(i.drawArraysInstanced(n,l,c,d),t.update(c,n,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,d);let u=0;for(let m=0;m<d;m++)u+=c[m];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function X_(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let U=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(U.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(U){return!(U!==mi&&n.convert(U)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(U){let w=U===Ci&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(U!==$n&&U!==Ei&&!w&&n.convert(U)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(U){if(U==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";U="mediump"}return U==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(ct("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let f=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&u===!1&&ct("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),T=i.getParameter(i.MAX_TEXTURE_SIZE),v=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),C=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),L=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=i.getParameter(i.MAX_SAMPLES),P=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:m,maxVertexTextures:y,maxTextureSize:T,maxCubemapSize:v,maxAttributes:g,maxVertexUniforms:C,maxVaryings:L,maxFragmentUniforms:b,maxSamples:I,samples:P}}function q_(i){let e=this,t=null,n=0,s=!1,r=!1,a=new yi,o=new gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let m=f.length!==0||u||n!==0||s;return s=u,n=f.length,m},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=d(f,u,0)},this.setState=function(f,u,m){let y=f.clippingPlanes,T=f.clipIntersection,v=f.clipShadows,g=i.get(f);if(!s||y===null||y.length===0||r&&!v)r?d(null):c();else{let C=r?0:n,L=C*4,b=g.clippingState||null;l.value=b,b=d(y,u,L,m);for(let I=0;I!==L;++I)b[I]=t[I];g.clippingState=b,this.numIntersection=T?this.numPlanes:0,this.numPlanes+=C}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(f,u,m,y){let T=f!==null?f.length:0,v=null;if(T!==0){if(v=l.value,y!==!0||v===null){let g=m+T*4,C=u.matrixWorldInverse;o.getNormalMatrix(C),(v===null||v.length<g)&&(v=new Float32Array(g));for(let L=0,b=m;L!==T;++L,b+=4)a.copy(f[L]).applyMatrix4(C,o),a.normal.toArray(v,b),v[b+3]=a.constant}l.value=v,l.needsUpdate=!0}return e.numPlanes=T,e.numIntersection=0,v}}var Hr=4,Y_=6,Z_=20,$_=256,to=new Br,vf=new lt,nu=null,iu=0,su=0,ru=!1,J_=new F,Xs=new F,wc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=J_}=r;nu=this._renderer.getRenderTarget(),iu=this._renderer.getActiveCubeFace(),su=this._renderer.getActiveMipmapLevel(),ru=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(nu,iu,su),this._renderer.xr.enabled=ru,e.scissorTest=!1,Gr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ws||e.mapping===Hs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),nu=this._renderer.getRenderTarget(),iu=this._renderer.getActiveCubeFace(),su=this._renderer.getActiveMipmapLevel(),ru=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Cn,minFilter:Cn,generateMipmaps:!1,type:Ci,format:mi,colorSpace:ma,depthBuffer:!1},s=yf(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=yf(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=K_(r)),this._blurMaterial=Q_(r,e,t),this._ggxMaterial=j_(r,e,t)}return s}_compileMaterial(e){let t=new _t(new Ft,e);this._renderer.compile(t,to)}_sceneToCubeUV(e,t,n,s,r){let l=new Ln(90,1,t,n),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,m=f.toneMapping;f.getClearColor(vf),f.toneMapping=Ti,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new _t(new ai,new on({name:"PMREM.Background",side:An,depthWrite:!1,depthTest:!1})));let T=this._backgroundBox,v=T.material,g=!1,C=e.background;C?C.isColor&&(v.color.copy(C),e.background=null,g=!0):(v.color.copy(vf),g=!0);for(let L=0;L<6;L++){let b=L%3;b===0?(l.up.set(0,c[L],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+d[L],r.y,r.z)):b===1?(l.up.set(0,0,c[L]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+d[L],r.z)):(l.up.set(0,c[L],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+d[L]));let I=this._cubeSize;Gr(s,b*I,L>2?I:0,I,I),f.setRenderTarget(s),g&&f.render(T,l),f.render(e,l)}f.toneMapping=m,f.autoClear=u,e.background=C}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===ws||e.mapping===Hs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sf()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Mf());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Gr(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,to)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let l=a.uniforms,c=n/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),f=Math.sqrt(c*c-d*d),u=c*1.25,m=f*u,{_lodMax:y}=this,T=this._sizeLods[n],v=3*T*(n>y-Hr?n-y+Hr:0),g=4*(this._cubeSize-T);l.envMap.value=e.texture,l.roughness.value=m,l.mipInt.value=y-t,Gr(r,v,g,3*T,2*T),s.setRenderTarget(r),s.render(o,to),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=y-n,Gr(e,v,g,3*T,2*T),s.setRenderTarget(e),s.render(o,to)}_blur(e,t,n,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(e,r,t,n,a),this._blurPass(r,e,n,n,a)}_blurPass(e,t,n,s,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[s];l.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-n;let d=this._sizeLods[s],f=3*d*(s>this._lodMax-Hr?s-this._lodMax+Hr:0),u=4*(this._cubeSize-d);Gr(t,f,u,3*d,2*d),a.setRenderTarget(t),a.render(l,to)}};function K_(i){let e=[],t=[],n=i,s=i-Hr+1+Y_;for(let r=0;r<s;r++){let a=Math.pow(2,n);e.push(a);let o=1/(a-2),l=-o,c=1+o,d=[l,l,c,l,c,c,l,l,c,c,l,c],f=6,u=6,m=3,y=new Float32Array(m*u*f),T=new Float32Array(m*u*f);for(let g=0;g<f;g++){let C=g%3*2/3-1,L=g>2?0:-1,b=[C,L,0,C+2/3,L,0,C+2/3,L+1,0,C,L,0,C+2/3,L+1,0,C,L+1,0];y.set(b,m*u*g);for(let I=0;I<u;I++){let P=d[I*2]*2-1,U=d[I*2+1]*2-1;g===0?Xs.set(1,U,P):g===1?Xs.set(-P,1,-U):g===2?Xs.set(-P,U,1):g===3?Xs.set(-1,U,-P):g===4?Xs.set(-P,-1,U):Xs.set(P,U,-1),Xs.toArray(T,(g*u+I)*m)}}let v=new Ft;v.setAttribute("position",new si(y,m)),v.setAttribute("outputDirection",new si(T,m)),t.push(new _t(v,null)),n>Hr&&n--}return{lodMeshes:t,sizeLods:e}}function yf(i,e,t){let n=new qn(i,e,t);return n.texture.mapping=Ya,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Gr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function j_(i,e,t){return new gn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:$_,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ec(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Q_(i,e,t){return new gn({name:"SphericalGaussianBlur",defines:{SAMPLES:Z_,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Ec(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Mf(){return new gn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ec(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Sf(){return new gn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ec(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Ec(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Tc=class extends qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ba(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ai(5,5,5),r=new gn({name:"CubemapFromEquirect",uniforms:Ws(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:An,blending:ki});r.uniforms.tEquirect.value=t;let a=new _t(s,r),o=t.minFilter;return t.minFilter===Ts&&(t.minFilter=Cn),new Pl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}};function ex(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,m=!1){return u==null?null:m?a(u):r(u)}function r(u){if(u&&u.isTexture){let m=u.mapping;if(m===Nl||m===Ul)if(e.has(u)){let y=e.get(u).texture;return o(y,u.mapping)}else{let y=u.image;if(y&&y.height>0){let T=new Tc(y.height);return T.fromEquirectangularTexture(i,u),e.set(u,T),u.addEventListener("dispose",c),o(T.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let m=u.mapping,y=m===Nl||m===Ul,T=m===ws||m===Hs;if(y||T){let v=t.get(u),g=v!==void 0?v.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new wc(i)),v=y?n.fromEquirectangular(u,v):n.fromCubemap(u,v),v.texture.pmremVersion=u.pmremVersion,t.set(u,v),v.texture;if(v!==void 0)return v.texture;{let C=u.image;return y&&C&&C.height>0||T&&C&&l(C)?(n===null&&(n=new wc(i)),v=y?n.fromEquirectangular(u):n.fromCubemap(u),v.texture.pmremVersion=u.pmremVersion,t.set(u,v),u.addEventListener("dispose",d),v.texture):null}}}return u}function o(u,m){return m===Nl?u.mapping=ws:m===Ul&&(u.mapping=Hs),u}function l(u){let m=0,y=6;for(let T=0;T<y;T++)u[T]!==void 0&&m++;return m===y}function c(u){let m=u.target;m.removeEventListener("dispose",c);let y=e.get(m);y!==void 0&&(e.delete(m),y.dispose())}function d(u){let m=u.target;m.removeEventListener("dispose",d);let y=t.get(m);y!==void 0&&(t.delete(m),y.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function tx(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Fs("WebGLRenderer: "+n+" extension not supported."),s}}}function nx(i,e,t,n){let s={},r=new WeakMap;function a(f){let u=f.target;u.index!==null&&e.remove(u.index);for(let y in u.attributes)e.remove(u.attributes[y]);u.removeEventListener("dispose",a),delete s[u.id];let m=r.get(u);m&&(e.remove(m),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(f,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function l(f){let u=f.attributes;for(let m in u)e.update(u[m],i.ARRAY_BUFFER)}function c(f){let u=[],m=f.index,y=f.attributes.position,T=0;if(y===void 0)return;if(m!==null){let C=m.array;T=m.version;for(let L=0,b=C.length;L<b;L+=3){let I=C[L+0],P=C[L+1],U=C[L+2];u.push(I,P,P,U,U,I)}}else{let C=y.array;T=y.version;for(let L=0,b=C.length/3-1;L<b;L+=3){let I=L+0,P=L+1,U=L+2;u.push(I,P,P,U,U,I)}}let v=new(y.count>=65535?Ma:ya)(u,1);v.version=T;let g=r.get(f);g&&e.remove(g),r.set(f,v)}function d(f){let u=r.get(f);if(u){let m=f.index;m!==null&&u.version<m.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:d}}function ix(i,e,t){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*a),t.update(u,n,1)}function c(f,u,m){m!==0&&(i.drawElementsInstanced(n,u,r,f*a,m),t.update(u,n,m))}function d(f,u,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,m);let T=0;for(let v=0;v<m;v++)T+=u[v];t.update(T,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d}function sx(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:ht("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function rx(i,e,t){let n=new WeakMap,s=new tn;function r(a,o,l){let c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=d!==void 0?d.length:0,u=n.get(o);if(u===void 0||u.count!==f){let E=function(){U.dispose(),n.delete(o),o.removeEventListener("dispose",E)};u!==void 0&&u.texture.dispose();let m=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,T=o.morphAttributes.color!==void 0,v=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],C=o.morphAttributes.color||[],L=0;m===!0&&(L=1),y===!0&&(L=2),T===!0&&(L=3);let b=o.attributes.position.count*L,I=1;b>e.maxTextureSize&&(I=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let P=new Float32Array(b*I*4*f),U=new xa(P,b,I,f);U.type=Ei,U.needsUpdate=!0;let w=L*4;for(let N=0;N<f;N++){let k=v[N],Y=g[N],K=C[N],V=b*I*4*N;for(let $=0;$<k.count;$++){let se=$*w;m===!0&&(s.fromBufferAttribute(k,$),P[V+se+0]=s.x,P[V+se+1]=s.y,P[V+se+2]=s.z,P[V+se+3]=0),y===!0&&(s.fromBufferAttribute(Y,$),P[V+se+4]=s.x,P[V+se+5]=s.y,P[V+se+6]=s.z,P[V+se+7]=0),T===!0&&(s.fromBufferAttribute(K,$),P[V+se+8]=s.x,P[V+se+9]=s.y,P[V+se+10]=s.z,P[V+se+11]=K.itemSize===4?s.w:1)}}u={count:f,texture:U,size:new Ce(b,I)},n.set(o,u),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let m=0;for(let T=0;T<c.length;T++)m+=c[T];let y=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function ax(i,e,t,n,s){let r=new WeakMap;function a(c){let d=s.render.frame,f=c.geometry,u=e.get(c,f);if(r.get(u)!==d&&(e.update(u),r.set(u,d)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==d&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,d))),c.isSkinnedMesh){let m=c.skeleton;r.get(m)!==d&&(m.update(),r.set(m,d))}return u}function o(){r=new WeakMap}function l(c){let d=c.target;d.removeEventListener("dispose",l),n.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}var ox={[Rh]:"LINEAR_TONE_MAPPING",[Ph]:"REINHARD_TONE_MAPPING",[Ih]:"CINEON_TONE_MAPPING",[Lh]:"ACES_FILMIC_TONE_MAPPING",[Nh]:"AGX_TONE_MAPPING",[Uh]:"NEUTRAL_TONE_MAPPING",[Dh]:"CUSTOM_TONE_MAPPING"};function lx(i,e,t,n,s,r){let a=new qn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new Ft;c.setAttribute("position",new ut([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new ut([0,2,0,0,2,0],2));let d=new gl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new _t(c,d),u=new Br(-1,1,1,-1,0,1),m=null,y=null,T=!1,v,g=null,C=[],L=!1;this.setSize=function(b,I){a.setSize(b,I),o!==null&&o.setSize(b,I),l!==null&&l.setSize(b,I);for(let P=0;P<C.length;P++){let U=C[P];U.setSize&&U.setSize(b,I)}},this.setEffects=function(b){C=b,L=C.length>0&&C[0].isRenderPass===!0;let I=a.width,P=a.height;C.length>0&&o===null&&(o=new qn(I,P,{type:Ci,depthBuffer:!1,stencilBuffer:!1}),l=new qn(I,P,{type:Ci,depthBuffer:!1,stencilBuffer:!1}));for(let U=0;U<C.length;U++){let w=C[U];w.setSize&&w.setSize(I,P)}},this.begin=function(b,I){if(T||b.toneMapping===Ti&&C.length===0)return!1;if(g=I,I!==null){let P=I.width,U=I.height;(a.width!==P||a.height!==U)&&this.setSize(P,U)}return L===!1&&b.setRenderTarget(a),v=b.toneMapping,b.toneMapping=Ti,!0},this.hasRenderPass=function(){return L},this.end=function(b,I){b.toneMapping=v,T=!0;let P=a,U=o;for(let w=0;w<C.length;w++){let E=C[w];E.enabled!==!1&&(E.render(b,U,P,I),E.needsSwap!==!1&&(P=U,U=U===o?l:o))}if(m!==b.outputColorSpace||y!==b.toneMapping){m=b.outputColorSpace,y=b.toneMapping,d.defines={},Lt.getTransfer(m)===Vt&&(d.defines.SRGB_TRANSFER="");let w=ox[y];w&&(d.defines[w]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=P.texture,b.setRenderTarget(g),b.render(f,u),g=null,T=!1},this.isCompositing=function(){return T},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),d.dispose()}}var Gf=new Dn,lu=new ms(1,1),Hf=new xa,Wf=new ol,Xf=new ba,bf=[],wf=[],Tf=new Float32Array(16),Af=new Float32Array(9),Ef=new Float32Array(4);function Xr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=bf[s];if(r===void 0&&(r=new Float32Array(s),bf[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Mn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Sn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Cc(i,e){let t=wf[e];t===void 0&&(t=new Int32Array(e),wf[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function cx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function hx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mn(t,e))return;i.uniform2fv(this.addr,e),Sn(t,e)}}function ux(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mn(t,e))return;i.uniform3fv(this.addr,e),Sn(t,e)}}function dx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mn(t,e))return;i.uniform4fv(this.addr,e),Sn(t,e)}}function fx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Sn(t,e)}else{if(Mn(t,n))return;Ef.set(n),i.uniformMatrix2fv(this.addr,!1,Ef),Sn(t,n)}}function px(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Sn(t,e)}else{if(Mn(t,n))return;Af.set(n),i.uniformMatrix3fv(this.addr,!1,Af),Sn(t,n)}}function mx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Sn(t,e)}else{if(Mn(t,n))return;Tf.set(n),i.uniformMatrix4fv(this.addr,!1,Tf),Sn(t,n)}}function gx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function _x(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mn(t,e))return;i.uniform2iv(this.addr,e),Sn(t,e)}}function xx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mn(t,e))return;i.uniform3iv(this.addr,e),Sn(t,e)}}function vx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mn(t,e))return;i.uniform4iv(this.addr,e),Sn(t,e)}}function yx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Mx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mn(t,e))return;i.uniform2uiv(this.addr,e),Sn(t,e)}}function Sx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mn(t,e))return;i.uniform3uiv(this.addr,e),Sn(t,e)}}function bx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mn(t,e))return;i.uniform4uiv(this.addr,e),Sn(t,e)}}function wx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(lu.compareFunction=t.isReversedDepthBuffer()?Mc:yc,r=lu):r=Gf,t.setTexture2D(e||r,s)}function Tx(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Wf,s)}function Ax(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Xf,s)}function Ex(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Hf,s)}function Cx(i){switch(i){case 5126:return cx;case 35664:return hx;case 35665:return ux;case 35666:return dx;case 35674:return fx;case 35675:return px;case 35676:return mx;case 5124:case 35670:return gx;case 35667:case 35671:return _x;case 35668:case 35672:return xx;case 35669:case 35673:return vx;case 5125:return yx;case 36294:return Mx;case 36295:return Sx;case 36296:return bx;case 35678:case 36198:case 36298:case 36306:case 35682:return wx;case 35679:case 36299:case 36307:return Tx;case 35680:case 36300:case 36308:case 36293:return Ax;case 36289:case 36303:case 36311:case 36292:return Ex}}function Rx(i,e){i.uniform1fv(this.addr,e)}function Px(i,e){let t=Xr(e,this.size,2);i.uniform2fv(this.addr,t)}function Ix(i,e){let t=Xr(e,this.size,3);i.uniform3fv(this.addr,t)}function Lx(i,e){let t=Xr(e,this.size,4);i.uniform4fv(this.addr,t)}function Dx(i,e){let t=Xr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Nx(i,e){let t=Xr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Ux(i,e){let t=Xr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Fx(i,e){i.uniform1iv(this.addr,e)}function Ox(i,e){i.uniform2iv(this.addr,e)}function Bx(i,e){i.uniform3iv(this.addr,e)}function kx(i,e){i.uniform4iv(this.addr,e)}function zx(i,e){i.uniform1uiv(this.addr,e)}function Vx(i,e){i.uniform2uiv(this.addr,e)}function Gx(i,e){i.uniform3uiv(this.addr,e)}function Hx(i,e){i.uniform4uiv(this.addr,e)}function Wx(i,e,t){let n=this.cache,s=e.length,r=Cc(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=lu:a=Gf;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Xx(i,e,t){let n=this.cache,s=e.length,r=Cc(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Wf,r[a])}function qx(i,e,t){let n=this.cache,s=e.length,r=Cc(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Xf,r[a])}function Yx(i,e,t){let n=this.cache,s=e.length,r=Cc(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Hf,r[a])}function Zx(i){switch(i){case 5126:return Rx;case 35664:return Px;case 35665:return Ix;case 35666:return Lx;case 35674:return Dx;case 35675:return Nx;case 35676:return Ux;case 5124:case 35670:return Fx;case 35667:case 35671:return Ox;case 35668:case 35672:return Bx;case 35669:case 35673:return kx;case 5125:return zx;case 36294:return Vx;case 36295:return Gx;case 36296:return Hx;case 35678:case 36198:case 36298:case 36306:case 35682:return Wx;case 35679:case 36299:case 36307:return Xx;case 35680:case 36300:case 36308:case 36293:return qx;case 36289:case 36303:case 36311:case 36292:return Yx}}var cu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Cx(t.type)}},hu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zx(t.type)}},uu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},au=/(\w+)(\])?(\[|\.)?/g;function Cf(i,e){i.seq.push(e),i.map[e.id]=e}function $x(i,e,t){let n=i.name,s=n.length;for(au.lastIndex=0;;){let r=au.exec(n),a=au.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Cf(t,c===void 0?new cu(o,i,e):new hu(o,i,e));break}else{let f=t.map[o];f===void 0&&(f=new uu(o),Cf(t,f)),t=f}}}var Wr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);$x(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Rf(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Jx=37297,Kx=0;function jx(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Pf=new gt;function Qx(i){Lt._getMatrix(Pf,Lt.workingColorSpace,i);let e=`mat3( ${Pf.elements.map(t=>t.toFixed(4))} )`;switch(Lt.getTransfer(i)){case ga:return[e,"LinearTransferOETF"];case Vt:return[e,"sRGBTransferOETF"];default:return ct("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function If(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+jx(i.getShaderSource(e),o)}else return r}function ev(i,e){let t=Qx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var tv={[Rh]:"Linear",[Ph]:"Reinhard",[Ih]:"Cineon",[Lh]:"ACESFilmic",[Nh]:"AgX",[Uh]:"Neutral",[Dh]:"Custom"};function nv(i,e){let t=tv[e];return t===void 0?(ct("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var bc=new F;function iv(){Lt.getLuminanceCoefficients(bc);let i=bc.x.toFixed(4),e=bc.y.toFixed(4),t=bc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(io).join(`
`)}function rv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function av(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function io(i){return i!==""}function Lf(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Df(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var ov=/^[ \t]*#include +<([\w\d./]+)>/gm;function du(i){return i.replace(ov,cv)}var lv=new Map;function cv(i,e){let t=wt[e];if(t===void 0){let n=lv.get(e);if(n!==void 0)t=wt[n],ct('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return du(t)}var hv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nf(i){return i.replace(hv,uv)}function uv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Uf(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var dv={[qa]:"SHADOWMAP_TYPE_PCF",[kr]:"SHADOWMAP_TYPE_VSM"};function fv(i){return dv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var pv={[ws]:"ENVMAP_TYPE_CUBE",[Hs]:"ENVMAP_TYPE_CUBE",[Ya]:"ENVMAP_TYPE_CUBE_UV"};function mv(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":pv[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var gv={[Hs]:"ENVMAP_MODE_REFRACTION"};function _v(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":gv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var xv={[Dl]:"ENVMAP_BLENDING_MULTIPLY",[Yd]:"ENVMAP_BLENDING_MIX",[Zd]:"ENVMAP_BLENDING_ADD"};function vv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":xv[i.combine]||"ENVMAP_BLENDING_NONE"}function yv(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Mv(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=fv(t),c=mv(t),d=_v(t),f=vv(t),u=yv(t),m=sv(t),y=rv(r),T=s.createProgram(),v,g,C=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(io).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(io).join(`
`),g.length>0&&(g+=`
`)):(v=[Uf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(io).join(`
`),g=[Uf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ti?"#define TONE_MAPPING":"",t.toneMapping!==Ti?wt.tonemapping_pars_fragment:"",t.toneMapping!==Ti?nv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",wt.colorspace_pars_fragment,ev("linearToOutputTexel",t.outputColorSpace),iv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(io).join(`
`)),a=du(a),a=Lf(a,t),a=Df(a,t),o=du(o),o=Lf(o,t),o=Df(o,t),a=Nf(a),o=Nf(o),t.isRawShaderMaterial!==!0&&(C=`#version 300 es
`,v=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",t.glslVersion===Xh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Xh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let L=C+v+a,b=C+g+o,I=Rf(s,s.VERTEX_SHADER,L),P=Rf(s,s.FRAGMENT_SHADER,b);s.attachShader(T,I),s.attachShader(T,P),t.index0AttributeName!==void 0?s.bindAttribLocation(T,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(T,0,"position"),s.linkProgram(T);function U(k){if(i.debug.checkShaderErrors){let Y=s.getProgramInfoLog(T)||"",K=s.getShaderInfoLog(I)||"",V=s.getShaderInfoLog(P)||"",$=Y.trim(),se=K.trim(),ie=V.trim(),be=!0,re=!0;if(s.getProgramParameter(T,s.LINK_STATUS)===!1)if(be=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,T,I,P);else{let ve=If(s,I,"vertex"),ge=If(s,P,"fragment");ht("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(T,s.VALIDATE_STATUS)+`

Material Name: `+k.name+`
Material Type: `+k.type+`

Program Info Log: `+$+`
`+ve+`
`+ge)}else $!==""?ct("WebGLProgram: Program Info Log:",$):(se===""||ie==="")&&(re=!1);re&&(k.diagnostics={runnable:be,programLog:$,vertexShader:{log:se,prefix:v},fragmentShader:{log:ie,prefix:g}})}s.deleteShader(I),s.deleteShader(P),w=new Wr(s,T),E=av(s,T)}let w;this.getUniforms=function(){return w===void 0&&U(this),w};let E;this.getAttributes=function(){return E===void 0&&U(this),E};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(T,Jx)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(T),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Kx++,this.cacheKey=e,this.usedTimes=1,this.program=T,this.vertexShader=I,this.fragmentShader=P,this}var Sv=0,fu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new pu(e),t.set(e,n)),n}},pu=class{constructor(e){this.id=Sv++,this.code=e,this.usedTimes=0}};function bv(i){return i===Es||i===Qa||i===eo}function wv(i,e,t,n,s,r){let a=new Er,o=new fu,l=new Set,c=[],d=new Map,f=n.logarithmicDepthBuffer,u=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(w){return l.add(w),w===0?"uv":`uv${w}`}function T(w,E,N,k,Y,K){let V=k.fog,$=Y.geometry,se=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?k.environment:null,ie=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap,be=e.get(w.envMap||se,ie),re=be&&be.mapping===Ya?be.image.height:null,ve=m[w.type];w.precision!==null&&(u=n.getMaxPrecision(w.precision),u!==w.precision&&ct("WebGLProgram.getParameters:",w.precision,"not supported, using",u,"instead."));let ge=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,fe=ge!==void 0?ge.length:0,Ve=0;$.morphAttributes.position!==void 0&&(Ve=1),$.morphAttributes.normal!==void 0&&(Ve=2),$.morphAttributes.color!==void 0&&(Ve=3);let At,St,Pt,ue;if(ve){let Gt=Vi[ve];At=Gt.vertexShader,St=Gt.fragmentShader}else{At=w.vertexShader,St=w.fragmentShader;let Gt=o.getVertexShaderStage(w),Ut=o.getFragmentShaderStage(w);o.update(w,Gt,Ut),Pt=Gt.id,ue=Ut.id}let _e=i.getRenderTarget(),Ue=i.state.buffers.depth.getReversed(),it=Y.isInstancedMesh===!0,We=Y.isBatchedMesh===!0,at=!!w.map,st=!!w.matcap,de=!!be,we=!!w.aoMap,Te=!!w.lightMap,pe=!!w.bumpMap&&w.wireframe===!1,Pe=!!w.normalMap,rt=!!w.displacementMap,Xe=!!w.emissiveMap,ot=!!w.metalnessMap,mt=!!w.roughnessMap,z=w.anisotropy>0,Nt=w.clearcoat>0,vt=w.dispersion>0,D=w.retroreflectivity>0,S=w.iridescence>0,Z=w.sheen>0,Q=w.transmission>0,le=z&&!!w.anisotropyMap,Re=Nt&&!!w.clearcoatMap,Ie=Nt&&!!w.clearcoatNormalMap,ae=Nt&&!!w.clearcoatRoughnessMap,ye=S&&!!w.iridescenceMap,Ee=S&&!!w.iridescenceThicknessMap,Qe=Z&&!!w.sheenColorMap,Fe=Z&&!!w.sheenRoughnessMap,Le=!!w.specularMap,et=!!w.specularColorMap,tt=!!w.specularIntensityMap,dt=Q&&!!w.transmissionMap,W=Q&&!!w.thicknessMap,De=!!w.gradientMap,me=!!w.alphaMap,Ne=w.alphaTest>0,Ge=!!w.alphaHash,Se=!!w.extensions,nt=Ti;w.toneMapped&&(_e===null||_e.isXRRenderTarget===!0)&&(nt=i.toneMapping);let je={shaderID:ve,shaderType:w.type,shaderName:w.name,vertexShader:At,fragmentShader:St,defines:w.defines,customVertexShaderID:Pt,customFragmentShaderID:ue,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:u,batching:We,batchingColor:We&&Y._colorsTexture!==null,instancing:it,instancingColor:it&&Y.instanceColor!==null,instancingMorph:it&&Y.morphTexture!==null,outputColorSpace:_e===null?i.outputColorSpace:_e.isXRRenderTarget===!0?_e.texture.colorSpace:Lt.workingColorSpace,alphaToCoverage:!!w.alphaToCoverage,map:at,matcap:st,envMap:de,envMapMode:de&&be.mapping,envMapCubeUVHeight:re,aoMap:we,lightMap:Te,bumpMap:pe,normalMap:Pe,displacementMap:rt,emissiveMap:Xe,normalMapObjectSpace:Pe&&w.normalMapType===Kd,normalMapTangentSpace:Pe&&w.normalMapType===vc,packedNormalMap:Pe&&w.normalMapType===vc&&bv(w.normalMap.format),metalnessMap:ot,roughnessMap:mt,anisotropy:z,anisotropyMap:le,clearcoat:Nt,clearcoatMap:Re,clearcoatNormalMap:Ie,clearcoatRoughnessMap:ae,dispersion:vt,retroreflection:D,iridescence:S,iridescenceMap:ye,iridescenceThicknessMap:Ee,sheen:Z,sheenColorMap:Qe,sheenRoughnessMap:Fe,specularMap:Le,specularColorMap:et,specularIntensityMap:tt,transmission:Q,transmissionMap:dt,thicknessMap:W,gradientMap:De,opaque:w.transparent===!1&&w.blending===bs&&w.alphaToCoverage===!1,alphaMap:me,alphaTest:Ne,alphaHash:Ge,combine:w.combine,mapUv:at&&y(w.map.channel),aoMapUv:we&&y(w.aoMap.channel),lightMapUv:Te&&y(w.lightMap.channel),bumpMapUv:pe&&y(w.bumpMap.channel),normalMapUv:Pe&&y(w.normalMap.channel),displacementMapUv:rt&&y(w.displacementMap.channel),emissiveMapUv:Xe&&y(w.emissiveMap.channel),metalnessMapUv:ot&&y(w.metalnessMap.channel),roughnessMapUv:mt&&y(w.roughnessMap.channel),anisotropyMapUv:le&&y(w.anisotropyMap.channel),clearcoatMapUv:Re&&y(w.clearcoatMap.channel),clearcoatNormalMapUv:Ie&&y(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ae&&y(w.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&y(w.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&y(w.iridescenceThicknessMap.channel),sheenColorMapUv:Qe&&y(w.sheenColorMap.channel),sheenRoughnessMapUv:Fe&&y(w.sheenRoughnessMap.channel),specularMapUv:Le&&y(w.specularMap.channel),specularColorMapUv:et&&y(w.specularColorMap.channel),specularIntensityMapUv:tt&&y(w.specularIntensityMap.channel),transmissionMapUv:dt&&y(w.transmissionMap.channel),thicknessMapUv:W&&y(w.thicknessMap.channel),alphaMapUv:me&&y(w.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(Pe||z),vertexNormals:!!$.attributes.normal,vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:Y.isPoints===!0&&!!$.attributes.uv&&(at||me),fog:!!V,useFog:w.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:w.wireframe===!1&&(w.flatShading===!0||$.attributes.normal===void 0&&Pe===!1&&(w.isMeshLambertMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isMeshPhysicalMaterial)),sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Ue,skinning:Y.isSkinnedMesh===!0,hasPositionAttribute:$.attributes.position!==void 0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Ve,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:K.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:at&&w.map.isVideoTexture===!0&&Lt.getTransfer(w.map.colorSpace)===Vt,decodeVideoTextureEmissive:Xe&&w.emissiveMap.isVideoTexture===!0&&Lt.getTransfer(w.emissiveMap.colorSpace)===Vt,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===Zn,flipSided:w.side===An,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Se&&w.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Se&&w.extensions.multiDraw===!0||We)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return je.vertexUv1s=l.has(1),je.vertexUv2s=l.has(2),je.vertexUv3s=l.has(3),l.clear(),je}function v(w){let E=[];if(w.shaderID?E.push(w.shaderID):(E.push(w.customVertexShaderID),E.push(w.customFragmentShaderID)),w.defines!==void 0)for(let N in w.defines)E.push(N),E.push(w.defines[N]);return w.isRawShaderMaterial===!1&&(g(E,w),C(E,w),E.push(i.outputColorSpace)),E.push(w.customProgramCacheKey),E.join()}function g(w,E){w.push(E.precision),w.push(E.outputColorSpace),w.push(E.envMapMode),w.push(E.envMapCubeUVHeight),w.push(E.mapUv),w.push(E.alphaMapUv),w.push(E.lightMapUv),w.push(E.aoMapUv),w.push(E.bumpMapUv),w.push(E.normalMapUv),w.push(E.displacementMapUv),w.push(E.emissiveMapUv),w.push(E.metalnessMapUv),w.push(E.roughnessMapUv),w.push(E.anisotropyMapUv),w.push(E.clearcoatMapUv),w.push(E.clearcoatNormalMapUv),w.push(E.clearcoatRoughnessMapUv),w.push(E.iridescenceMapUv),w.push(E.iridescenceThicknessMapUv),w.push(E.sheenColorMapUv),w.push(E.sheenRoughnessMapUv),w.push(E.specularMapUv),w.push(E.specularColorMapUv),w.push(E.specularIntensityMapUv),w.push(E.transmissionMapUv),w.push(E.thicknessMapUv),w.push(E.combine),w.push(E.fogExp2),w.push(E.sizeAttenuation),w.push(E.morphTargetsCount),w.push(E.morphAttributeCount),w.push(E.numSunLights),w.push(E.numDirLights),w.push(E.numPointLights),w.push(E.numSpotLights),w.push(E.numSpotLightMaps),w.push(E.numHemiLights),w.push(E.numRectAreaLights),w.push(E.numSunLightShadows),w.push(E.numDirLightShadows),w.push(E.numPointLightShadows),w.push(E.numSpotLightShadows),w.push(E.numSpotLightShadowsWithMaps),w.push(E.numLightProbes),w.push(E.shadowMapType),w.push(E.toneMapping),w.push(E.numClippingPlanes),w.push(E.numClipIntersection),w.push(E.depthPacking)}function C(w,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),w.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),w.push(a.mask)}function L(w){let E=m[w.type],N;if(E){let k=Vi[E];N=gf.clone(k.uniforms)}else N=w.uniforms;return N}function b(w,E){let N=d.get(E);return N!==void 0?++N.usedTimes:(N=new Mv(i,E,w,s),c.push(N),d.set(E,N)),N}function I(w){if(--w.usedTimes===0){let E=c.indexOf(w);c[E]=c[c.length-1],c.pop(),d.delete(w.cacheKey),w.destroy()}}function P(w){o.remove(w)}function U(){o.dispose()}return{getParameters:T,getProgramCacheKey:v,getUniforms:L,acquireProgram:b,releaseProgram:I,releaseShaderCache:P,programs:c,dispose:U}}function Tv(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Av(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Ff(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Of(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let m=0;return u.isInstancedMesh&&(m+=2),u.isSkinnedMesh&&(m+=1),m}function o(u,m,y,T,v,g){let C=i[e];return C===void 0?(C={id:u.id,object:u,geometry:m,material:y,materialVariant:a(u),groupOrder:T,renderOrder:u.renderOrder,z:v,group:g},i[e]=C):(C.id=u.id,C.object=u,C.geometry=m,C.material=y,C.materialVariant=a(u),C.groupOrder=T,C.renderOrder=u.renderOrder,C.z=v,C.group=g),e++,C}function l(u,m,y,T,v,g,C){C.reversedDepth===!0&&(v=-v);let L=o(u,m,y,T,v,g);y.transmission>0?n.push(L):y.transparent===!0?s.push(L):t.push(L)}function c(u,m,y,T,v,g){let C=o(u,m,y,T,v,g);y.transmission>0?n.unshift(C):y.transparent===!0?s.unshift(C):t.unshift(C)}function d(u,m){t.length>1&&t.sort(u||Av),n.length>1&&n.sort(m||Ff),s.length>1&&s.sort(m||Ff)}function f(){for(let u=e,m=i.length;u<m;u++){let y=i[u];if(y.id===null)break;y.id=null,y.object=null,y.geometry=null,y.material=null,y.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:d}}function Ev(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Of,i.set(n,[a])):s>=r.length?(a=new Of,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Cv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new lt};break;case"SpotLight":t={position:new F,direction:new F,color:new lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new lt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new lt,groundColor:new lt};break;case"RectAreaLight":t={color:new lt,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function Rv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Pv=0;function Iv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Lv(i){let e=new Cv,t=Rv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);let s=new F,r=new Xt,a=new Xt;function o(c){let d=0,f=0,u=0;for(let Y=0;Y<9;Y++)n.probe[Y].set(0,0,0);let m=0,y=0,T=0,v=0,g=0,C=0,L=0,b=0,I=0,P=0,U=0,w=0,E=0,N=0;c.sort(Iv);for(let Y=0,K=c.length;Y<K;Y++){let V=c[Y],$=V.color,se=V.intensity,ie=V.distance,be=null;if(V.shadow&&V.shadow.map&&(V.shadow.map.texture.format===Es?be=V.shadow.map.texture:be=V.shadow.map.depthTexture||V.shadow.map.texture),V.isAmbientLight)d+=$.r*se,f+=$.g*se,u+=$.b*se;else if(V.isLightProbe){for(let re=0;re<9;re++)n.probe[re].addScaledVector(V.sh.coefficients[re],se);N++}else if(V.isSunLight){let re=e.get(V);if(re.color.copy(V.color).multiplyScalar(V.intensity),V.castShadow){let ve=V.shadow,ge=t.get(V);ge.shadowIntensity=ve.intensity,ge.shadowBias=ve.bias,ge.shadowNormalBias=ve.normalBias,ge.shadowRadius=ve.radius,ge.shadowMapSize.copy(ve.mapSize).multiply(ve.getFrameExtents()),n.sunShadow[y]=ge,n.sunShadowMap[y]=be;let fe=ve.getViewportCount();for(let Ve=0;Ve<fe;Ve++)n.sunShadowMatrix[T+Ve]=ve.getMatrix(Ve),n.sunShadowCascade[T+Ve]=ve._cascadeData[Ve];T+=fe,y++}n.sun[m]=re,m++}else if(V.isDirectionalLight){let re=e.get(V);if(re.color.copy(V.color).multiplyScalar(V.intensity),V.castShadow){let ve=V.shadow,ge=t.get(V);ge.shadowIntensity=ve.intensity,ge.shadowBias=ve.bias,ge.shadowNormalBias=ve.normalBias,ge.shadowRadius=ve.radius,ge.shadowMapSize=ve.mapSize,n.directionalShadow[v]=ge,n.directionalShadowMap[v]=be,n.directionalShadowMatrix[v]=V.shadow.matrix,I++}n.directional[v]=re,v++}else if(V.isSpotLight){let re=e.get(V);re.position.setFromMatrixPosition(V.matrixWorld),re.color.copy($).multiplyScalar(se),re.distance=ie,re.coneCos=Math.cos(V.angle),re.penumbraCos=Math.cos(V.angle*(1-V.penumbra)),re.decay=V.decay,n.spot[C]=re;let ve=V.shadow;if(V.map&&(n.spotLightMap[w]=V.map,w++,ve.updateMatrices(V),V.castShadow&&E++),n.spotLightMatrix[C]=ve.matrix,V.castShadow){let ge=t.get(V);ge.shadowIntensity=ve.intensity,ge.shadowBias=ve.bias,ge.shadowNormalBias=ve.normalBias,ge.shadowRadius=ve.radius,ge.shadowMapSize=ve.mapSize,n.spotShadow[C]=ge,n.spotShadowMap[C]=be,U++}C++}else if(V.isRectAreaLight){let re=e.get(V);re.color.copy($).multiplyScalar(se),re.halfWidth.set(V.width*.5,0,0),re.halfHeight.set(0,V.height*.5,0),n.rectArea[L]=re,L++}else if(V.isPointLight){let re=e.get(V);if(re.color.copy(V.color).multiplyScalar(V.intensity),re.distance=V.distance,re.decay=V.decay,V.castShadow){let ve=V.shadow,ge=t.get(V);ge.shadowIntensity=ve.intensity,ge.shadowBias=ve.bias,ge.shadowNormalBias=ve.normalBias,ge.shadowRadius=ve.radius,ge.shadowMapSize=ve.mapSize,ge.shadowCameraNear=ve.camera.near,ge.shadowCameraFar=ve.camera.far,n.pointShadow[g]=ge,n.pointShadowMap[g]=be,n.pointShadowMatrix[g]=V.shadow.matrix,P++}n.point[g]=re,g++}else if(V.isHemisphereLight){let re=e.get(V);re.skyColor.copy(V.color).multiplyScalar(se),re.groundColor.copy(V.groundColor).multiplyScalar(se),n.hemi[b]=re,b++}}L>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ze.LTC_FLOAT_1,n.rectAreaLTC2=ze.LTC_FLOAT_2):(n.rectAreaLTC1=ze.LTC_HALF_1,n.rectAreaLTC2=ze.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=f,n.ambient[2]=u;let k=n.hash;(k.sunLength!==m||k.directionalLength!==v||k.pointLength!==g||k.spotLength!==C||k.rectAreaLength!==L||k.hemiLength!==b||k.numSunShadows!==y||k.numDirectionalShadows!==I||k.numPointShadows!==P||k.numSpotShadows!==U||k.numSpotMaps!==w||k.numLightProbes!==N)&&(n.sun.length=m,n.directional.length=v,n.spot.length=C,n.rectArea.length=L,n.point.length=g,n.hemi.length=b,n.sunShadow.length=y,n.sunShadowMap.length=y,n.sunShadowMatrix.length=T,n.sunShadowCascade.length=T,n.directionalShadow.length=I,n.directionalShadowMap.length=I,n.directionalShadowMatrix.length=I,n.pointShadow.length=P,n.pointShadowMap.length=P,n.pointShadowMatrix.length=P,n.spotShadow.length=U,n.spotShadowMap.length=U,n.spotLightMatrix.length=U+w-E,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=N,k.sunLength=m,k.directionalLength=v,k.pointLength=g,k.spotLength=C,k.rectAreaLength=L,k.hemiLength=b,k.numSunShadows=y,k.numDirectionalShadows=I,k.numPointShadows=P,k.numSpotShadows=U,k.numSpotMaps=w,k.numLightProbes=N,n.version=Pv++)}function l(c,d){let f=0,u=0,m=0,y=0,T=0,v=0,g=d.matrixWorldInverse;for(let C=0,L=c.length;C<L;C++){let b=c[C];if(b.isSunLight){let I=n.sun[f];I.direction.setFromMatrixPosition(b.matrixWorld),I.direction.transformDirection(g),f++}else if(b.isDirectionalLight){let I=n.directional[u];I.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(g),u++}else if(b.isSpotLight){let I=n.spot[y];I.position.setFromMatrixPosition(b.matrixWorld),I.position.applyMatrix4(g),I.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(g),y++}else if(b.isRectAreaLight){let I=n.rectArea[T];I.position.setFromMatrixPosition(b.matrixWorld),I.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),I.halfWidth.set(b.width*.5,0,0),I.halfHeight.set(0,b.height*.5,0),I.halfWidth.applyMatrix4(a),I.halfHeight.applyMatrix4(a),T++}else if(b.isPointLight){let I=n.point[m];I.position.setFromMatrixPosition(b.matrixWorld),I.position.applyMatrix4(g),m++}else if(b.isHemisphereLight){let I=n.hemi[v];I.direction.setFromMatrixPosition(b.matrixWorld),I.direction.transformDirection(g),v++}}}return{setup:o,setupView:l,state:n}}function Bf(i){let e=new Lv(i),t=[],n=[],s=[];function r(u){f.camera=u,t.length=0,n.length=0,s.length=0}function a(u){t.push(u)}function o(u){n.push(u)}function l(u){s.push(u)}function c(){e.setup(t)}function d(u){e.setupView(t,u)}let f={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:d,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function Dv(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Bf(i),e.set(s,[o])):r>=a.length?(o=new Bf(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Nv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Uv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Fv=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Ov=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],kf=new Xt,no=new F,ou=new F;function Bv(i,e,t){let n=new Rr,s=new Ce,r=new Ce,a=new tn,o=new _l,l=new xl,c={},d=t.maxTextureSize,f={[Ss]:An,[An]:Ss,[Zn]:Zn},u=new gn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ce},radius:{value:4}},vertexShader:Nv,fragmentShader:Uv}),m=u.clone();m.defines.HORIZONTAL_PASS=1;let y=new Ft;y.setAttribute("position",new si(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let T=new _t(y,u),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=qa;let g=this.type;this.render=function(P,U,w){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||P.length===0)return;this.type===Cd&&(ct("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=qa);let E=i.getRenderTarget(),N=i.getActiveCubeFace(),k=i.getActiveMipmapLevel(),Y=i.state;Y.setBlending(ki),Y.buffers.depth.getReversed()===!0?Y.buffers.color.setClear(0,0,0,0):Y.buffers.color.setClear(1,1,1,1),Y.buffers.depth.setTest(!0),Y.setScissorTest(!1);let K=g!==this.type;K&&U.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach($=>$.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,$=P.length;V<$;V++){let se=P[V],ie=se.shadow;if(ie===void 0){ct("WebGLShadowMap:",se,"has no shadow.");continue}if(ie.autoUpdate===!1&&ie.needsUpdate===!1)continue;s.copy(ie.mapSize);let be=ie.getFrameExtents();s.multiply(be),r.copy(ie.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/be.x),s.x=r.x*be.x,ie.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/be.y),s.y=r.y*be.y,ie.mapSize.y=r.y));let re=i.state.buffers.depth.getReversed();if(ie.camera._reversedDepth=re,ie.map===null||K===!0){if(ie.map!==null&&(ie.map.depthTexture!==null&&(ie.map.depthTexture.dispose(),ie.map.depthTexture=null),ie.map.dispose()),this.type===kr){if(se.isPointLight){ct("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}ie.map=new qn(s.x,s.y,{format:Es,type:Ci,minFilter:Cn,magFilter:Cn,generateMipmaps:!1}),ie.map.texture.name=se.name+".shadowMap",ie.map.depthTexture=new ms(s.x,s.y,Ei),ie.map.depthTexture.name=se.name+".shadowMapDepth",ie.map.depthTexture.format=Ui,ie.map.depthTexture.compareFunction=null,ie.map.depthTexture.minFilter=Tn,ie.map.depthTexture.magFilter=Tn}else se.isPointLight?(ie.map=new Tc(s.x),ie.map.depthTexture=new dl(s.x,Ai)):(ie.map=new qn(s.x,s.y),ie.map.depthTexture=new ms(s.x,s.y,Ai)),ie.map.depthTexture.name=se.name+".shadowMap",ie.map.depthTexture.format=Ui,this.type===qa?(ie.map.depthTexture.compareFunction=re?Mc:yc,ie.map.depthTexture.minFilter=Cn,ie.map.depthTexture.magFilter=Cn):(ie.map.depthTexture.compareFunction=null,ie.map.depthTexture.minFilter=Tn,ie.map.depthTexture.magFilter=Tn);ie.camera.updateProjectionMatrix()}ie.map.isWebGLCubeRenderTarget!==!0&&(ie.map.width!==s.x||ie.map.height!==s.y)&&ie.map.setSize(s.x,s.y);let ve=ie.map.isWebGLCubeRenderTarget?6:ie.getViewportCount();se.isPointLight!==!0&&ie.updateMatrices(se,w);for(let ge=0;ge<ve;ge++){let fe=ie.getCamera(ge);if(se.isPointLight){let Ve=ie.camera,At=ie.matrix,St=se.distance||Ve.far;St!==Ve.far&&(Ve.far=St,Ve.updateProjectionMatrix()),no.setFromMatrixPosition(se.matrixWorld),Ve.position.copy(no),ou.copy(Ve.position),ou.add(Fv[ge]),Ve.up.copy(Ov[ge]),Ve.lookAt(ou),Ve.updateMatrixWorld(),At.makeTranslation(-no.x,-no.y,-no.z),kf.multiplyMatrices(Ve.projectionMatrix,Ve.matrixWorldInverse),ie._frustum.setFromProjectionMatrix(kf,Ve.coordinateSystem,Ve.reversedDepth)}if(ie.map.isWebGLCubeRenderTarget)i.setRenderTarget(ie.map,ge),i.clear();else{ge===0&&(i.setRenderTarget(ie.map),i.clear());let Ve=ie.getViewport(ge);a.set(r.x*Ve.x,r.y*Ve.y,r.x*Ve.z,r.y*Ve.w),Y.viewport(a)}n=ie.getFrustum(ge),b(U,w,fe,se,this.type)}ie.isPointLightShadow!==!0&&this.type===kr&&C(ie,w),ie.needsUpdate=!1}g=this.type,v.needsUpdate=!1,i.setRenderTarget(E,N,k)};function C(P,U){let w=e.update(T);u.defines.VSM_SAMPLES!==P.blurSamples&&(u.defines.VSM_SAMPLES=P.blurSamples,m.defines.VSM_SAMPLES=P.blurSamples,u.needsUpdate=!0,m.needsUpdate=!0),P.mapPass===null?P.mapPass=new qn(s.x,s.y,{format:Es,type:Ci}):(P.mapPass.width!==P.map.width||P.mapPass.height!==P.map.height)&&P.mapPass.setSize(P.map.width,P.map.height),u.uniforms.shadow_pass.value=P.map.depthTexture,u.uniforms.resolution.value.set(P.map.width,P.map.height),u.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(U,null,w,u,T,null),m.uniforms.shadow_pass.value=P.mapPass.texture,m.uniforms.resolution.value.set(P.map.width,P.map.height),m.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(U,null,w,m,T,null)}function L(P,U,w,E){let N=null,k=w.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(k!==void 0)N=k;else if(N=w.isPointLight===!0?l:o,i.localClippingEnabled&&U.clipShadows===!0&&Array.isArray(U.clippingPlanes)&&U.clippingPlanes.length!==0||U.displacementMap&&U.displacementScale!==0||U.alphaMap&&U.alphaTest>0||U.map&&U.alphaTest>0||U.alphaToCoverage===!0){let Y=N.uuid,K=U.uuid,V=c[Y];V===void 0&&(V={},c[Y]=V);let $=V[K];$===void 0&&($=N.clone(),V[K]=$,U.addEventListener("dispose",I)),N=$}if(N.visible=U.visible,N.wireframe=U.wireframe,E===kr?N.side=U.shadowSide!==null?U.shadowSide:U.side:N.side=U.shadowSide!==null?U.shadowSide:f[U.side],N.alphaMap=U.alphaMap,N.alphaTest=U.alphaToCoverage===!0?.5:U.alphaTest,N.map=U.map,N.clipShadows=U.clipShadows,N.clippingPlanes=U.clippingPlanes,N.clipIntersection=U.clipIntersection,N.displacementMap=U.displacementMap,N.displacementScale=U.displacementScale,N.displacementBias=U.displacementBias,N.wireframeLinewidth=U.wireframeLinewidth,N.linewidth=U.linewidth,w.isPointLight===!0&&N.isMeshDistanceMaterial===!0){let Y=i.properties.get(N);Y.light=w}return N}function b(P,U,w,E,N){if(P.visible===!1)return;if(P.layers.test(U.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&N===kr)&&(!P.frustumCulled||P.intersectsFrustum(n))){P.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,P.matrixWorld);let K=e.update(P),V=P.material;if(Array.isArray(V)){let $=K.groups;for(let se=0,ie=$.length;se<ie;se++){let be=$[se],re=V[be.materialIndex];if(re&&re.visible){let ve=L(P,re,E,N);P.onBeforeShadow(i,P,U,w,K,ve,be),i.renderBufferDirect(w,null,K,ve,P,be),P.onAfterShadow(i,P,U,w,K,ve,be)}}}else if(V.visible){let $=L(P,V,E,N);P.onBeforeShadow(i,P,U,w,K,$,null),i.renderBufferDirect(w,null,K,$,P,null),P.onAfterShadow(i,P,U,w,K,$,null)}}let Y=P.children;for(let K=0,V=Y.length;K<V;K++)b(Y[K],U,w,E,N)}function I(P){P.target.removeEventListener("dispose",I);for(let w in c){let E=c[w],N=P.target.uuid;N in E&&(E[N].dispose(),delete E[N])}}}function kv(i,e){function t(){let W=!1,De=new tn,me=null,Ne=new tn(0,0,0,0);return{setMask:function(Ge){me!==Ge&&!W&&(i.colorMask(Ge,Ge,Ge,Ge),me=Ge)},setLocked:function(Ge){W=Ge},setClear:function(Ge,Se,nt,je,Gt){Gt===!0&&(Ge*=je,Se*=je,nt*=je),De.set(Ge,Se,nt,je),Ne.equals(De)===!1&&(i.clearColor(Ge,Se,nt,je),Ne.copy(De))},reset:function(){W=!1,me=null,Ne.set(-1,0,0,0)}}}function n(){let W=!1,De=!1,me=null,Ne=null,Ge=null;return{setReversed:function(Se){if(De!==Se){let nt=e.get("EXT_clip_control");Se?nt.clipControlEXT(nt.LOWER_LEFT_EXT,nt.ZERO_TO_ONE_EXT):nt.clipControlEXT(nt.LOWER_LEFT_EXT,nt.NEGATIVE_ONE_TO_ONE_EXT),De=Se;let je=Ge;Ge=null,this.setClear(je)}},getReversed:function(){return De},setTest:function(Se){Se?_e(i.DEPTH_TEST):Ue(i.DEPTH_TEST)},setMask:function(Se){me!==Se&&!W&&(i.depthMask(Se),me=Se)},setFunc:function(Se){if(De&&(Se=cf[Se]),Ne!==Se){switch(Se){case Zo:i.depthFunc(i.NEVER);break;case $o:i.depthFunc(i.ALWAYS);break;case Jo:i.depthFunc(i.LESS);break;case Sr:i.depthFunc(i.LEQUAL);break;case Ko:i.depthFunc(i.EQUAL);break;case jo:i.depthFunc(i.GEQUAL);break;case Qo:i.depthFunc(i.GREATER);break;case el:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ne=Se}},setLocked:function(Se){W=Se},setClear:function(Se){Ge!==Se&&(Ge=Se,De&&(Se=1-Se),i.clearDepth(Se))},reset:function(){W=!1,me=null,Ne=null,Ge=null,De=!1}}}function s(){let W=!1,De=null,me=null,Ne=null,Ge=null,Se=null,nt=null,je=null,Gt=null;return{setTest:function(Ut){W||(Ut?_e(i.STENCIL_TEST):Ue(i.STENCIL_TEST))},setMask:function(Ut){De!==Ut&&!W&&(i.stencilMask(Ut),De=Ut)},setFunc:function(Ut,zn,Kn){(me!==Ut||Ne!==zn||Ge!==Kn)&&(i.stencilFunc(Ut,zn,Kn),me=Ut,Ne=zn,Ge=Kn)},setOp:function(Ut,zn,Kn){(Se!==Ut||nt!==zn||je!==Kn)&&(i.stencilOp(Ut,zn,Kn),Se=Ut,nt=zn,je=Kn)},setLocked:function(Ut){W=Ut},setClear:function(Ut){Gt!==Ut&&(i.clearStencil(Ut),Gt=Ut)},reset:function(){W=!1,De=null,me=null,Ne=null,Ge=null,Se=null,nt=null,je=null,Gt=null}}}let r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap,d={},f={},u={},m=new WeakMap,y=[],T=null,v=!1,g=null,C=null,L=null,b=null,I=null,P=null,U=null,w=new lt(0,0,0),E=0,N=!1,k=null,Y=null,K=null,V=null,$=null,se=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ie=!1,be=0,re=i.getParameter(i.VERSION);re.indexOf("WebGL")!==-1?(be=parseFloat(/^WebGL (\d)/.exec(re)[1]),ie=be>=1):re.indexOf("OpenGL ES")!==-1&&(be=parseFloat(/^OpenGL ES (\d)/.exec(re)[1]),ie=be>=2);let ve=null,ge={},fe=i.getParameter(i.SCISSOR_BOX),Ve=i.getParameter(i.VIEWPORT),At=new tn().fromArray(fe),St=new tn().fromArray(Ve);function Pt(W,De,me,Ne){let Ge=new Uint8Array(4),Se=i.createTexture();i.bindTexture(W,Se),i.texParameteri(W,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(W,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let nt=0;nt<me;nt++)W===i.TEXTURE_3D||W===i.TEXTURE_2D_ARRAY?i.texImage3D(De,0,i.RGBA,1,1,Ne,0,i.RGBA,i.UNSIGNED_BYTE,Ge):i.texImage2D(De+nt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ge);return Se}let ue={};ue[i.TEXTURE_2D]=Pt(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=Pt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=Pt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=Pt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_e(i.DEPTH_TEST),a.setFunc(Sr),pe(!1),Pe(wh),_e(i.CULL_FACE),we(ki);function _e(W){d[W]!==!0&&(i.enable(W),d[W]=!0)}function Ue(W){d[W]!==!1&&(i.disable(W),d[W]=!1)}function it(W,De){return u[W]!==De?(i.bindFramebuffer(W,De),u[W]=De,W===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=De),W===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=De),!0):!1}function We(W,De){let me=y,Ne=!1;if(W){me=m.get(De),me===void 0&&(me=[],m.set(De,me));let Ge=W.textures;if(me.length!==Ge.length||me[0]!==i.COLOR_ATTACHMENT0){for(let Se=0,nt=Ge.length;Se<nt;Se++)me[Se]=i.COLOR_ATTACHMENT0+Se;me.length=Ge.length,Ne=!0}}else me[0]!==i.BACK&&(me[0]=i.BACK,Ne=!0);Ne&&i.drawBuffers(me)}function at(W){return T!==W?(i.useProgram(W),T=W,!0):!1}let st={[Gs]:i.FUNC_ADD,[Pd]:i.FUNC_SUBTRACT,[Id]:i.FUNC_REVERSE_SUBTRACT};st[Ld]=i.MIN,st[Dd]=i.MAX;let de={[Nd]:i.ZERO,[Ud]:i.ONE,[Fd]:i.SRC_COLOR,[Eh]:i.SRC_ALPHA,[Gd]:i.SRC_ALPHA_SATURATE,[zd]:i.DST_COLOR,[Bd]:i.DST_ALPHA,[Od]:i.ONE_MINUS_SRC_COLOR,[Ch]:i.ONE_MINUS_SRC_ALPHA,[Vd]:i.ONE_MINUS_DST_COLOR,[kd]:i.ONE_MINUS_DST_ALPHA,[Hd]:i.CONSTANT_COLOR,[Wd]:i.ONE_MINUS_CONSTANT_COLOR,[Xd]:i.CONSTANT_ALPHA,[qd]:i.ONE_MINUS_CONSTANT_ALPHA};function we(W,De,me,Ne,Ge,Se,nt,je,Gt,Ut){if(W===ki){v===!0&&(Ue(i.BLEND),v=!1);return}if(v===!1&&(_e(i.BLEND),v=!0),W!==Rd){if(W!==g||Ut!==N){if((C!==Gs||I!==Gs)&&(i.blendEquation(i.FUNC_ADD),C=Gs,I=Gs),Ut)switch(W){case bs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qt:i.blendFunc(i.ONE,i.ONE);break;case Th:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ah:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ht("WebGLState: Invalid blending: ",W);break}else switch(W){case bs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qt:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Th:ht("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ah:ht("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ht("WebGLState: Invalid blending: ",W);break}L=null,b=null,P=null,U=null,w.set(0,0,0),E=0,g=W,N=Ut}return}Ge=Ge||De,Se=Se||me,nt=nt||Ne,(De!==C||Ge!==I)&&(i.blendEquationSeparate(st[De],st[Ge]),C=De,I=Ge),(me!==L||Ne!==b||Se!==P||nt!==U)&&(i.blendFuncSeparate(de[me],de[Ne],de[Se],de[nt]),L=me,b=Ne,P=Se,U=nt),(je.equals(w)===!1||Gt!==E)&&(i.blendColor(je.r,je.g,je.b,Gt),w.copy(je),E=Gt),g=W,N=!1}function Te(W,De){W.side===Zn?Ue(i.CULL_FACE):_e(i.CULL_FACE);let me=W.side===An;De&&(me=!me),pe(me),W.blending===bs&&W.transparent===!1?we(ki):we(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),a.setFunc(W.depthFunc),a.setTest(W.depthTest),a.setMask(W.depthWrite),r.setMask(W.colorWrite);let Ne=W.stencilWrite;o.setTest(Ne),Ne&&(o.setMask(W.stencilWriteMask),o.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),o.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),Xe(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?_e(i.SAMPLE_ALPHA_TO_COVERAGE):Ue(i.SAMPLE_ALPHA_TO_COVERAGE)}function pe(W){k!==W&&(W?i.frontFace(i.CW):i.frontFace(i.CCW),k=W)}function Pe(W){W!==Ad?(_e(i.CULL_FACE),W!==Y&&(W===wh?i.cullFace(i.BACK):W===Ed?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ue(i.CULL_FACE),Y=W}function rt(W){W!==K&&(ie&&i.lineWidth(W),K=W)}function Xe(W,De,me){W?(_e(i.POLYGON_OFFSET_FILL),(V!==De||$!==me)&&(V=De,$=me,a.getReversed()&&(De=-De),i.polygonOffset(De,me))):Ue(i.POLYGON_OFFSET_FILL)}function ot(W){W?_e(i.SCISSOR_TEST):Ue(i.SCISSOR_TEST)}function mt(W){W===void 0&&(W=i.TEXTURE0+se-1),ve!==W&&(i.activeTexture(W),ve=W)}function z(W,De,me){me===void 0&&(ve===null?me=i.TEXTURE0+se-1:me=ve);let Ne=ge[me];Ne===void 0&&(Ne={type:void 0,texture:void 0},ge[me]=Ne),(Ne.type!==W||Ne.texture!==De)&&(ve!==me&&(i.activeTexture(me),ve=me),i.bindTexture(W,De||ue[W]),Ne.type=W,Ne.texture=De)}function Nt(){let W=ge[ve];W!==void 0&&W.type!==void 0&&(i.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function vt(){try{i.compressedTexImage2D(...arguments)}catch(W){ht("WebGLState:",W)}}function D(){try{i.compressedTexImage3D(...arguments)}catch(W){ht("WebGLState:",W)}}function S(){try{i.texSubImage2D(...arguments)}catch(W){ht("WebGLState:",W)}}function Z(){try{i.texSubImage3D(...arguments)}catch(W){ht("WebGLState:",W)}}function Q(){try{i.compressedTexSubImage2D(...arguments)}catch(W){ht("WebGLState:",W)}}function le(){try{i.compressedTexSubImage3D(...arguments)}catch(W){ht("WebGLState:",W)}}function Re(){try{i.texStorage2D(...arguments)}catch(W){ht("WebGLState:",W)}}function Ie(){try{i.texStorage3D(...arguments)}catch(W){ht("WebGLState:",W)}}function ae(){try{i.texImage2D(...arguments)}catch(W){ht("WebGLState:",W)}}function ye(){try{i.texImage3D(...arguments)}catch(W){ht("WebGLState:",W)}}function Ee(W){return f[W]!==void 0?f[W]:i.getParameter(W)}function Qe(W,De){f[W]!==De&&(i.pixelStorei(W,De),f[W]=De)}function Fe(W){At.equals(W)===!1&&(i.scissor(W.x,W.y,W.z,W.w),At.copy(W))}function Le(W){St.equals(W)===!1&&(i.viewport(W.x,W.y,W.z,W.w),St.copy(W))}function et(W,De){let me=c.get(De);me===void 0&&(me=new WeakMap,c.set(De,me));let Ne=me.get(W);Ne===void 0&&(Ne=i.getUniformBlockIndex(De,W.name),me.set(W,Ne))}function tt(W,De){let Ne=c.get(De).get(W);l.get(De)!==Ne&&(i.uniformBlockBinding(De,Ne,W.__bindingPointIndex),l.set(De,Ne))}function dt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),d={},f={},ve=null,ge={},u={},m=new WeakMap,y=[],T=null,v=!1,g=null,C=null,L=null,b=null,I=null,P=null,U=null,w=new lt(0,0,0),E=0,N=!1,k=null,Y=null,K=null,V=null,$=null,At.set(0,0,i.canvas.width,i.canvas.height),St.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_e,disable:Ue,bindFramebuffer:it,drawBuffers:We,useProgram:at,setBlending:we,setMaterial:Te,setFlipSided:pe,setCullFace:Pe,setLineWidth:rt,setPolygonOffset:Xe,setScissorTest:ot,activeTexture:mt,bindTexture:z,unbindTexture:Nt,compressedTexImage2D:vt,compressedTexImage3D:D,texImage2D:ae,texImage3D:ye,pixelStorei:Qe,getParameter:Ee,updateUBOMapping:et,uniformBlockBinding:tt,texStorage2D:Re,texStorage3D:Ie,texSubImage2D:S,texSubImage3D:Z,compressedTexSubImage2D:Q,compressedTexSubImage3D:le,scissor:Fe,viewport:Le,reset:dt}}function zv(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ce,d=new WeakMap,f=new Set,u,m=new WeakMap,y=!1;try{y=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function T(D,S){return y?new OffscreenCanvas(D,S):wr("canvas")}function v(D,S,Z){let Q=1,le=vt(D);if((le.width>Z||le.height>Z)&&(Q=Z/Math.max(le.width,le.height)),Q<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){let Re=Math.floor(Q*le.width),Ie=Math.floor(Q*le.height);u===void 0&&(u=T(Re,Ie));let ae=S?T(Re,Ie):u;return ae.width=Re,ae.height=Ie,ae.getContext("2d").drawImage(D,0,0,Re,Ie),ct("WebGLRenderer: Texture has been resized from ("+le.width+"x"+le.height+") to ("+Re+"x"+Ie+")."),ae}else return"data"in D&&ct("WebGLRenderer: Image in DataTexture is too big ("+le.width+"x"+le.height+")."),D;return D}function g(D){return D.generateMipmaps}function C(D){i.generateMipmap(D)}function L(D){return D.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?i.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(D,S,Z,Q,le,Re=!1){if(D!==null){if(i[D]!==void 0)return i[D];ct("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let Ie;Q&&(Ie=e.get("EXT_texture_norm16"),Ie||ct("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ae=S;if(S===i.RED&&(Z===i.FLOAT&&(ae=i.R32F),Z===i.HALF_FLOAT&&(ae=i.R16F),Z===i.UNSIGNED_BYTE&&(ae=i.R8),Z===i.UNSIGNED_SHORT&&Ie&&(ae=Ie.R16_EXT),Z===i.SHORT&&Ie&&(ae=Ie.R16_SNORM_EXT)),S===i.RED_INTEGER&&(Z===i.UNSIGNED_BYTE&&(ae=i.R8UI),Z===i.UNSIGNED_SHORT&&(ae=i.R16UI),Z===i.UNSIGNED_INT&&(ae=i.R32UI),Z===i.BYTE&&(ae=i.R8I),Z===i.SHORT&&(ae=i.R16I),Z===i.INT&&(ae=i.R32I)),S===i.RG&&(Z===i.FLOAT&&(ae=i.RG32F),Z===i.HALF_FLOAT&&(ae=i.RG16F),Z===i.UNSIGNED_BYTE&&(ae=i.RG8),Z===i.UNSIGNED_SHORT&&Ie&&(ae=Ie.RG16_EXT),Z===i.SHORT&&Ie&&(ae=Ie.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(Z===i.UNSIGNED_BYTE&&(ae=i.RG8UI),Z===i.UNSIGNED_SHORT&&(ae=i.RG16UI),Z===i.UNSIGNED_INT&&(ae=i.RG32UI),Z===i.BYTE&&(ae=i.RG8I),Z===i.SHORT&&(ae=i.RG16I),Z===i.INT&&(ae=i.RG32I)),S===i.RGB_INTEGER&&(Z===i.UNSIGNED_BYTE&&(ae=i.RGB8UI),Z===i.UNSIGNED_SHORT&&(ae=i.RGB16UI),Z===i.UNSIGNED_INT&&(ae=i.RGB32UI),Z===i.BYTE&&(ae=i.RGB8I),Z===i.SHORT&&(ae=i.RGB16I),Z===i.INT&&(ae=i.RGB32I)),S===i.RGBA_INTEGER&&(Z===i.UNSIGNED_BYTE&&(ae=i.RGBA8UI),Z===i.UNSIGNED_SHORT&&(ae=i.RGBA16UI),Z===i.UNSIGNED_INT&&(ae=i.RGBA32UI),Z===i.BYTE&&(ae=i.RGBA8I),Z===i.SHORT&&(ae=i.RGBA16I),Z===i.INT&&(ae=i.RGBA32I)),S===i.RGB&&(Z===i.UNSIGNED_SHORT&&Ie&&(ae=Ie.RGB16_EXT),Z===i.SHORT&&Ie&&(ae=Ie.RGB16_SNORM_EXT),Z===i.UNSIGNED_INT_5_9_9_9_REV&&(ae=i.RGB9_E5),Z===i.UNSIGNED_INT_10F_11F_11F_REV&&(ae=i.R11F_G11F_B10F)),S===i.RGBA){let ye=Re?ga:Lt.getTransfer(le);Z===i.FLOAT&&(ae=i.RGBA32F),Z===i.HALF_FLOAT&&(ae=i.RGBA16F),Z===i.UNSIGNED_BYTE&&(ae=ye===Vt?i.SRGB8_ALPHA8:i.RGBA8),Z===i.UNSIGNED_SHORT&&Ie&&(ae=Ie.RGBA16_EXT),Z===i.SHORT&&Ie&&(ae=Ie.RGBA16_SNORM_EXT),Z===i.UNSIGNED_SHORT_4_4_4_4&&(ae=i.RGBA4),Z===i.UNSIGNED_SHORT_5_5_5_1&&(ae=i.RGB5_A1)}return(ae===i.R16F||ae===i.R32F||ae===i.RG16F||ae===i.RG32F||ae===i.RGBA16F||ae===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ae}function I(D,S){let Z;return D?S===null||S===Ai||S===Vr?Z=i.DEPTH24_STENCIL8:S===Ei?Z=i.DEPTH32F_STENCIL8:S===zr&&(Z=i.DEPTH24_STENCIL8,ct("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Ai||S===Vr?Z=i.DEPTH_COMPONENT24:S===Ei?Z=i.DEPTH_COMPONENT32F:S===zr&&(Z=i.DEPTH_COMPONENT16),Z}function P(D,S){return g(D)===!0||D.isFramebufferTexture&&D.minFilter!==Tn&&D.minFilter!==Cn?Math.log2(Math.max(S.width,S.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?S.mipmaps.length:1}function U(D){let S=D.target;S.removeEventListener("dispose",U),E(S),S.isVideoTexture&&d.delete(S),S.isHTMLTexture&&f.delete(S)}function w(D){let S=D.target;S.removeEventListener("dispose",w),k(S)}function E(D){let S=n.get(D);if(S.__webglInit===void 0)return;let Z=D.source,Q=m.get(Z);if(Q){let le=Q[S.__cacheKey];le.usedTimes--,le.usedTimes===0&&N(D),Object.keys(Q).length===0&&m.delete(Z)}n.remove(D)}function N(D){let S=n.get(D);i.deleteTexture(S.__webglTexture);let Z=D.source,Q=m.get(Z);delete Q[S.__cacheKey],a.memory.textures--}function k(D){let S=n.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),n.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(S.__webglFramebuffer[Q]))for(let le=0;le<S.__webglFramebuffer[Q].length;le++)i.deleteFramebuffer(S.__webglFramebuffer[Q][le]);else i.deleteFramebuffer(S.__webglFramebuffer[Q]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[Q])}else{if(Array.isArray(S.__webglFramebuffer))for(let Q=0;Q<S.__webglFramebuffer.length;Q++)i.deleteFramebuffer(S.__webglFramebuffer[Q]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let Q=0;Q<S.__webglColorRenderbuffer.length;Q++)S.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[Q]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let Z=D.textures;for(let Q=0,le=Z.length;Q<le;Q++){let Re=n.get(Z[Q]);Re.__webglTexture&&(i.deleteTexture(Re.__webglTexture),a.memory.textures--),n.remove(Z[Q])}n.remove(D)}let Y=0;function K(){Y=0}function V(){return Y}function $(D){Y=D}function se(){let D=Y;return D>=s.maxTextures&&ct("WebGLTextures: Trying to use "+(D+1)+" texture units while this GPU supports only "+s.maxTextures),Y+=1,D}function ie(D){let S=[];return S.push(D.wrapS),S.push(D.wrapT),S.push(D.wrapR||0),S.push(D.magFilter),S.push(D.minFilter),S.push(D.anisotropy),S.push(D.internalFormat),S.push(D.format),S.push(D.type),S.push(D.generateMipmaps),S.push(D.premultiplyAlpha),S.push(D.flipY),S.push(D.unpackAlignment),S.push(D.colorSpace),S.join()}function be(D,S){let Z=n.get(D);if(D.isVideoTexture&&z(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&Z.__version!==D.version){let Q=D.image;if(Q===null)ct("WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)ct("WebGLRenderer: Texture marked for update but image is incomplete");else{Ue(Z,D,S);return}}else D.isExternalTexture&&(Z.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,Z.__webglTexture,i.TEXTURE0+S)}function re(D,S){let Z=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&Z.__version!==D.version){Ue(Z,D,S);return}else D.isExternalTexture&&(Z.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,Z.__webglTexture,i.TEXTURE0+S)}function ve(D,S){let Z=n.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&Z.__version!==D.version){Ue(Z,D,S);return}t.bindTexture(i.TEXTURE_3D,Z.__webglTexture,i.TEXTURE0+S)}function ge(D,S){let Z=n.get(D);if(D.isCubeDepthTexture!==!0&&D.version>0&&Z.__version!==D.version){it(Z,D,S);return}t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture,i.TEXTURE0+S)}let fe={[tl]:i.REPEAT,[Ni]:i.CLAMP_TO_EDGE,[nl]:i.MIRRORED_REPEAT},Ve={[Tn]:i.NEAREST,[$d]:i.NEAREST_MIPMAP_NEAREST,[Za]:i.NEAREST_MIPMAP_LINEAR,[Cn]:i.LINEAR,[Fl]:i.LINEAR_MIPMAP_NEAREST,[Ts]:i.LINEAR_MIPMAP_LINEAR},At={[Qd]:i.NEVER,[rf]:i.ALWAYS,[ef]:i.LESS,[yc]:i.LEQUAL,[tf]:i.EQUAL,[Mc]:i.GEQUAL,[nf]:i.GREATER,[sf]:i.NOTEQUAL};function St(D,S){if(S.type===Ei&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===Cn||S.magFilter===Fl||S.magFilter===Za||S.magFilter===Ts||S.minFilter===Cn||S.minFilter===Fl||S.minFilter===Za||S.minFilter===Ts)&&ct("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(D,i.TEXTURE_WRAP_S,fe[S.wrapS]),i.texParameteri(D,i.TEXTURE_WRAP_T,fe[S.wrapT]),(D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY)&&i.texParameteri(D,i.TEXTURE_WRAP_R,fe[S.wrapR]),i.texParameteri(D,i.TEXTURE_MAG_FILTER,Ve[S.magFilter]),i.texParameteri(D,i.TEXTURE_MIN_FILTER,Ve[S.minFilter]),S.compareFunction&&(i.texParameteri(D,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(D,i.TEXTURE_COMPARE_FUNC,At[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Tn||S.minFilter!==Za&&S.minFilter!==Ts||S.type===Ei&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let Z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(D,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Pt(D,S){let Z=!1;D.__webglInit===void 0&&(D.__webglInit=!0,S.addEventListener("dispose",U));let Q=S.source,le=m.get(Q);le===void 0&&(le={},m.set(Q,le));let Re=ie(S);if(Re!==D.__cacheKey){le[Re]===void 0&&(le[Re]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,Z=!0),le[Re].usedTimes++;let Ie=le[D.__cacheKey];Ie!==void 0&&(le[D.__cacheKey].usedTimes--,Ie.usedTimes===0&&N(S)),D.__cacheKey=Re,D.__webglTexture=le[Re].texture}return Z}function ue(D,S,Z){return Math.floor(Math.floor(D/Z)/S)}function _e(D,S,Z,Q){let Re=D.updateRanges;if(Re.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,Z,Q,S.data);else{Re.sort((Qe,Fe)=>Qe.start-Fe.start);let Ie=0;for(let Qe=1;Qe<Re.length;Qe++){let Fe=Re[Ie],Le=Re[Qe],et=Fe.start+Fe.count,tt=ue(Le.start,S.width,4),dt=ue(Fe.start,S.width,4);Le.start<=et+1&&tt===dt&&ue(Le.start+Le.count-1,S.width,4)===tt?Fe.count=Math.max(Fe.count,Le.start+Le.count-Fe.start):(++Ie,Re[Ie]=Le)}Re.length=Ie+1;let ae=t.getParameter(i.UNPACK_ROW_LENGTH),ye=t.getParameter(i.UNPACK_SKIP_PIXELS),Ee=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let Qe=0,Fe=Re.length;Qe<Fe;Qe++){let Le=Re[Qe],et=Math.floor(Le.start/4),tt=Math.ceil(Le.count/4),dt=et%S.width,W=Math.floor(et/S.width),De=tt,me=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,dt),t.pixelStorei(i.UNPACK_SKIP_ROWS,W),t.texSubImage2D(i.TEXTURE_2D,0,dt,W,De,me,Z,Q,S.data)}D.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ae),t.pixelStorei(i.UNPACK_SKIP_PIXELS,ye),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ee)}}function Ue(D,S,Z){let Q=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(Q=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(Q=i.TEXTURE_3D);let le=Pt(D,S),Re=S.source;t.bindTexture(Q,D.__webglTexture,i.TEXTURE0+Z);let Ie=n.get(Re);if(Re.version!==Ie.__version||le===!0){if(t.activeTexture(i.TEXTURE0+Z),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let me=Lt.getPrimaries(Lt.workingColorSpace),Ne=S.colorSpace===es?null:Lt.getPrimaries(S.colorSpace),Ge=S.colorSpace===es||me===Ne?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ge)}t.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let ye=v(S.image,!1,s.maxTextureSize);ye=Nt(S,ye);let Ee=r.convert(S.format,S.colorSpace),Qe=r.convert(S.type),Fe=b(S.internalFormat,Ee,Qe,S.normalized,S.colorSpace,S.isVideoTexture);St(Q,S);let Le,et=S.mipmaps,tt=S.isVideoTexture!==!0,dt=Ie.__version===void 0||le===!0,W=Re.dataReady,De=P(S,ye);if(S.isDepthTexture)Fe=I(S.format===As,S.type),dt&&(tt?t.texStorage2D(i.TEXTURE_2D,1,Fe,ye.width,ye.height):t.texImage2D(i.TEXTURE_2D,0,Fe,ye.width,ye.height,0,Ee,Qe,null));else if(S.isDataTexture)if(et.length>0){tt&&dt&&t.texStorage2D(i.TEXTURE_2D,De,Fe,et[0].width,et[0].height);for(let me=0,Ne=et.length;me<Ne;me++)Le=et[me],tt?W&&t.texSubImage2D(i.TEXTURE_2D,me,0,0,Le.width,Le.height,Ee,Qe,Le.data):t.texImage2D(i.TEXTURE_2D,me,Fe,Le.width,Le.height,0,Ee,Qe,Le.data);S.generateMipmaps=!1}else tt?(dt&&t.texStorage2D(i.TEXTURE_2D,De,Fe,ye.width,ye.height),W&&_e(S,ye,Ee,Qe)):t.texImage2D(i.TEXTURE_2D,0,Fe,ye.width,ye.height,0,Ee,Qe,ye.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){tt&&dt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,Fe,et[0].width,et[0].height,ye.depth);for(let me=0,Ne=et.length;me<Ne;me++)if(Le=et[me],S.format!==mi)if(Ee!==null)if(tt){if(W)if(S.layerUpdates.size>0){let Ge=Jh(Le.width,Le.height,S.format,S.type);for(let Se of S.layerUpdates){let nt=Le.data.subarray(Se*Ge/Le.data.BYTES_PER_ELEMENT,(Se+1)*Ge/Le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,me,0,0,Se,Le.width,Le.height,1,Ee,nt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,me,0,0,0,Le.width,Le.height,ye.depth,Ee,Le.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,me,Fe,Le.width,Le.height,ye.depth,0,Le.data,0,0);else ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else tt?W&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,me,0,0,0,Le.width,Le.height,ye.depth,Ee,Qe,Le.data):t.texImage3D(i.TEXTURE_2D_ARRAY,me,Fe,Le.width,Le.height,ye.depth,0,Ee,Qe,Le.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{tt&&dt&&t.texStorage2D(i.TEXTURE_2D,De,Fe,et[0].width,et[0].height);for(let me=0,Ne=et.length;me<Ne;me++)Le=et[me],S.format!==mi?Ee!==null?tt?W&&t.compressedTexSubImage2D(i.TEXTURE_2D,me,0,0,Le.width,Le.height,Ee,Le.data):t.compressedTexImage2D(i.TEXTURE_2D,me,Fe,Le.width,Le.height,0,Le.data):ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):tt?W&&t.texSubImage2D(i.TEXTURE_2D,me,0,0,Le.width,Le.height,Ee,Qe,Le.data):t.texImage2D(i.TEXTURE_2D,me,Fe,Le.width,Le.height,0,Ee,Qe,Le.data)}else if(S.isDataArrayTexture)if(tt){if(dt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,Fe,ye.width,ye.height,ye.depth),W)if(S.layerUpdates.size>0){let me=Jh(ye.width,ye.height,S.format,S.type);for(let Ne of S.layerUpdates){let Ge=ye.data.subarray(Ne*me/ye.data.BYTES_PER_ELEMENT,(Ne+1)*me/ye.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ne,ye.width,ye.height,1,Ee,Qe,Ge)}S.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ye.width,ye.height,ye.depth,Ee,Qe,ye.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Fe,ye.width,ye.height,ye.depth,0,Ee,Qe,ye.data);else if(S.isData3DTexture)tt?(dt&&t.texStorage3D(i.TEXTURE_3D,De,Fe,ye.width,ye.height,ye.depth),W&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ye.width,ye.height,ye.depth,Ee,Qe,ye.data)):t.texImage3D(i.TEXTURE_3D,0,Fe,ye.width,ye.height,ye.depth,0,Ee,Qe,ye.data);else if(S.isFramebufferTexture){if(dt)if(tt)t.texStorage2D(i.TEXTURE_2D,De,Fe,ye.width,ye.height);else{let me=ye.width,Ne=ye.height;for(let Ge=0;Ge<De;Ge++)t.texImage2D(i.TEXTURE_2D,Ge,Fe,me,Ne,0,Ee,Qe,null),me>>=1,Ne>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in i){let me=i.canvas;if(me.hasAttribute("layoutsubtree")||me.setAttribute("layoutsubtree","true"),ye.parentNode!==me){me.appendChild(ye),f.add(S),me.onpaint=Ne=>{let Ge=Ne.changedElements;for(let Se of f)Ge.includes(Se.image)&&(Se.needsUpdate=!0)},me.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,ye);else{let Ge=i.RGBA,Se=i.RGBA,nt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ge,Se,nt,ye)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(et.length>0){if(tt&&dt){let me=vt(et[0]);t.texStorage2D(i.TEXTURE_2D,De,Fe,me.width,me.height)}for(let me=0,Ne=et.length;me<Ne;me++)Le=et[me],tt?W&&t.texSubImage2D(i.TEXTURE_2D,me,0,0,Ee,Qe,Le):t.texImage2D(i.TEXTURE_2D,me,Fe,Ee,Qe,Le);S.generateMipmaps=!1}else if(tt){if(dt){let me=vt(ye);t.texStorage2D(i.TEXTURE_2D,De,Fe,me.width,me.height)}W&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ee,Qe,ye)}else t.texImage2D(i.TEXTURE_2D,0,Fe,Ee,Qe,ye);g(S)&&C(Q),Ie.__version=Re.version,S.onUpdate&&S.onUpdate(S)}D.__version=S.version}function it(D,S,Z){if(S.image.length!==6)return;let Q=Pt(D,S),le=S.source;t.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+Z);let Re=n.get(le);if(le.version!==Re.__version||Q===!0){t.activeTexture(i.TEXTURE0+Z);let Ie=Lt.getPrimaries(Lt.workingColorSpace),ae=S.colorSpace===es?null:Lt.getPrimaries(S.colorSpace),ye=S.colorSpace===es||Ie===ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ye);let Ee=S.isCompressedTexture||S.image[0].isCompressedTexture,Qe=S.image[0]&&S.image[0].isDataTexture,Fe=[];for(let Se=0;Se<6;Se++)!Ee&&!Qe?Fe[Se]=v(S.image[Se],!0,s.maxCubemapSize):Fe[Se]=Qe?S.image[Se].image:S.image[Se],Fe[Se]=Nt(S,Fe[Se]);let Le=Fe[0],et=r.convert(S.format,S.colorSpace),tt=r.convert(S.type),dt=b(S.internalFormat,et,tt,S.normalized,S.colorSpace),W=S.isVideoTexture!==!0,De=Re.__version===void 0||Q===!0,me=le.dataReady,Ne=P(S,Le);St(i.TEXTURE_CUBE_MAP,S);let Ge;if(Ee){W&&De&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ne,dt,Le.width,Le.height);for(let Se=0;Se<6;Se++){Ge=Fe[Se].mipmaps;for(let nt=0;nt<Ge.length;nt++){let je=Ge[nt];S.format!==mi?et!==null?W?me&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt,0,0,je.width,je.height,et,je.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt,dt,je.width,je.height,0,je.data):ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):W?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt,0,0,je.width,je.height,et,tt,je.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt,dt,je.width,je.height,0,et,tt,je.data)}}}else{if(Ge=S.mipmaps,W&&De){Ge.length>0&&Ne++;let Se=vt(Fe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ne,dt,Se.width,Se.height)}for(let Se=0;Se<6;Se++)if(Qe){W?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,Fe[Se].width,Fe[Se].height,et,tt,Fe[Se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,dt,Fe[Se].width,Fe[Se].height,0,et,tt,Fe[Se].data);for(let nt=0;nt<Ge.length;nt++){let Gt=Ge[nt].image[Se].image;W?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt+1,0,0,Gt.width,Gt.height,et,tt,Gt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt+1,dt,Gt.width,Gt.height,0,et,tt,Gt.data)}}else{W?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,et,tt,Fe[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,dt,et,tt,Fe[Se]);for(let nt=0;nt<Ge.length;nt++){let je=Ge[nt];W?me&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt+1,0,0,et,tt,je.image[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,nt+1,dt,et,tt,je.image[Se])}}}g(S)&&C(i.TEXTURE_CUBE_MAP),Re.__version=le.version,S.onUpdate&&S.onUpdate(S)}D.__version=S.version}function We(D,S,Z,Q,le,Re){let Ie=r.convert(Z.format,Z.colorSpace),ae=r.convert(Z.type),ye=b(Z.internalFormat,Ie,ae,Z.normalized,Z.colorSpace),Ee=n.get(S),Qe=n.get(Z);if(Qe.__renderTarget=S,!Ee.__hasExternalTextures){let Fe=Math.max(1,S.width>>Re),Le=Math.max(1,S.height>>Re);le===i.TEXTURE_3D||le===i.TEXTURE_2D_ARRAY?t.texImage3D(le,Re,ye,Fe,Le,S.depth,0,Ie,ae,null):t.texImage2D(le,Re,ye,Fe,Le,0,Ie,ae,null)}t.bindFramebuffer(i.FRAMEBUFFER,D),mt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Q,le,Qe.__webglTexture,0,ot(S)):(le===i.TEXTURE_2D||le>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&le<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Q,le,Qe.__webglTexture,Re),t.bindFramebuffer(i.FRAMEBUFFER,null)}function at(D,S,Z){if(i.bindRenderbuffer(i.RENDERBUFFER,D),S.depthBuffer){let Q=S.depthTexture,le=Q&&Q.isDepthTexture?Q.type:null,Re=I(S.stencilBuffer,le),Ie=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;mt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ot(S),Re,S.width,S.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ot(S),Re,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Re,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ie,i.RENDERBUFFER,D)}else{let Q=S.textures;for(let le=0;le<Q.length;le++){let Re=Q[le],Ie=r.convert(Re.format,Re.colorSpace),ae=r.convert(Re.type),ye=b(Re.internalFormat,Ie,ae,Re.normalized,Re.colorSpace);mt(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ot(S),ye,S.width,S.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ot(S),ye,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,ye,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function st(D,S,Z){let Q=S.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,D),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let le=n.get(S.depthTexture);if(le.__renderTarget=S,(!le.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),Q){if(le.__webglInit===void 0&&(le.__webglInit=!0,S.depthTexture.addEventListener("dispose",U)),le.__webglTexture===void 0){le.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),St(i.TEXTURE_CUBE_MAP,S.depthTexture);let Ee=r.convert(S.depthTexture.format),Qe=r.convert(S.depthTexture.type),Fe;S.depthTexture.format===Ui?Fe=i.DEPTH_COMPONENT24:S.depthTexture.format===As&&(Fe=i.DEPTH24_STENCIL8);for(let Le=0;Le<6;Le++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Le,0,Fe,S.width,S.height,0,Ee,Qe,null)}}else be(S.depthTexture,0);let Re=le.__webglTexture,Ie=ot(S),ae=Q?i.TEXTURE_CUBE_MAP_POSITIVE_X+Z:i.TEXTURE_2D,ye=S.depthTexture.format===As?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===Ui)mt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ye,ae,Re,0,Ie):i.framebufferTexture2D(i.FRAMEBUFFER,ye,ae,Re,0);else if(S.depthTexture.format===As)mt(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ye,ae,Re,0,Ie):i.framebufferTexture2D(i.FRAMEBUFFER,ye,ae,Re,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function de(D){let S=n.get(D),Z=D.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==D.depthTexture){let Q=D.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),Q){let le=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,Q.removeEventListener("dispose",le)};Q.addEventListener("dispose",le),S.__depthDisposeCallback=le}S.__boundDepthTexture=Q}if(D.depthTexture&&!S.__autoAllocateDepthBuffer)if(Z)for(let Q=0;Q<6;Q++)st(S.__webglFramebuffer[Q],D,Q);else{let Q=D.texture.mipmaps;Q&&Q.length>0?st(S.__webglFramebuffer[0],D,0):st(S.__webglFramebuffer,D,0)}else if(Z){S.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[Q]),S.__webglDepthbuffer[Q]===void 0)S.__webglDepthbuffer[Q]=i.createRenderbuffer(),at(S.__webglDepthbuffer[Q],D,!1);else{let le=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Re=S.__webglDepthbuffer[Q];i.bindRenderbuffer(i.RENDERBUFFER,Re),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,Re)}}else{let Q=D.texture.mipmaps;if(Q&&Q.length>0?t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),at(S.__webglDepthbuffer,D,!1);else{let le=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Re=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Re),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,Re)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function we(D,S,Z){let Q=n.get(D);S!==void 0&&We(Q.__webglFramebuffer,D,D.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Z!==void 0&&de(D)}function Te(D){let S=D.texture,Z=n.get(D),Q=n.get(S);D.addEventListener("dispose",w);let le=D.textures,Re=D.isWebGLCubeRenderTarget===!0,Ie=le.length>1;if(Ie||(Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture()),Q.__version=S.version,a.memory.textures++),Re){Z.__webglFramebuffer=[];for(let ae=0;ae<6;ae++)if(S.mipmaps&&S.mipmaps.length>0){Z.__webglFramebuffer[ae]=[];for(let ye=0;ye<S.mipmaps.length;ye++)Z.__webglFramebuffer[ae][ye]=i.createFramebuffer()}else Z.__webglFramebuffer[ae]=i.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){Z.__webglFramebuffer=[];for(let ae=0;ae<S.mipmaps.length;ae++)Z.__webglFramebuffer[ae]=i.createFramebuffer()}else Z.__webglFramebuffer=i.createFramebuffer();if(Ie)for(let ae=0,ye=le.length;ae<ye;ae++){let Ee=n.get(le[ae]);Ee.__webglTexture===void 0&&(Ee.__webglTexture=i.createTexture(),a.memory.textures++)}if(D.samples>0&&mt(D)===!1){Z.__webglMultisampledFramebuffer=i.createFramebuffer(),Z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let ae=0;ae<le.length;ae++){let ye=le[ae];Z.__webglColorRenderbuffer[ae]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Z.__webglColorRenderbuffer[ae]);let Ee=r.convert(ye.format,ye.colorSpace),Qe=r.convert(ye.type),Fe=b(ye.internalFormat,Ee,Qe,ye.normalized,ye.colorSpace,D.isXRRenderTarget===!0),Le=ot(D);i.renderbufferStorageMultisample(i.RENDERBUFFER,Le,Fe,D.width,D.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,Z.__webglColorRenderbuffer[ae])}i.bindRenderbuffer(i.RENDERBUFFER,null),D.depthBuffer&&(Z.__webglDepthRenderbuffer=i.createRenderbuffer(),at(Z.__webglDepthRenderbuffer,D,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Re){t.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),St(i.TEXTURE_CUBE_MAP,S);for(let ae=0;ae<6;ae++)if(S.mipmaps&&S.mipmaps.length>0)for(let ye=0;ye<S.mipmaps.length;ye++)We(Z.__webglFramebuffer[ae][ye],D,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,ye);else We(Z.__webglFramebuffer[ae],D,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0);g(S)&&C(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ie){for(let ae=0,ye=le.length;ae<ye;ae++){let Ee=le[ae],Qe=n.get(Ee),Fe=i.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(Fe=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Fe,Qe.__webglTexture),St(Fe,Ee),We(Z.__webglFramebuffer,D,Ee,i.COLOR_ATTACHMENT0+ae,Fe,0),g(Ee)&&C(Fe)}t.unbindTexture()}else{let ae=i.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(ae=D.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ae,Q.__webglTexture),St(ae,S),S.mipmaps&&S.mipmaps.length>0)for(let ye=0;ye<S.mipmaps.length;ye++)We(Z.__webglFramebuffer[ye],D,S,i.COLOR_ATTACHMENT0,ae,ye);else We(Z.__webglFramebuffer,D,S,i.COLOR_ATTACHMENT0,ae,0);g(S)&&C(ae),t.unbindTexture()}D.depthBuffer&&de(D)}function pe(D){let S=D.textures;for(let Z=0,Q=S.length;Z<Q;Z++){let le=S[Z];if(g(le)){let Re=L(D),Ie=n.get(le).__webglTexture;t.bindTexture(Re,Ie),C(Re),t.unbindTexture()}}}let Pe=[],rt=[];function Xe(D){if(D.samples>0){if(mt(D)===!1){let S=D.textures,Z=D.width,Q=D.height,le=i.COLOR_BUFFER_BIT,Re=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ie=n.get(D),ae=S.length>1;if(ae)for(let Ee=0;Ee<S.length;Ee++)t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer);let ye=D.texture.mipmaps;ye&&ye.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let Ee=0;Ee<S.length;Ee++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(le|=i.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(le|=i.STENCIL_BUFFER_BIT)),ae){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Ee]);let Qe=n.get(S[Ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Qe,0)}i.blitFramebuffer(0,0,Z,Q,0,0,Z,Q,le,i.NEAREST),l===!0&&(Pe.length=0,rt.length=0,Pe.push(i.COLOR_ATTACHMENT0+Ee),D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&(Pe.push(Re),rt.push(Re),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,rt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Pe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ae)for(let Ee=0;Ee<S.length;Ee++){t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Ee]);let Qe=n.get(S[Ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,Qe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&l){let S=D.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function ot(D){return Math.min(s.maxSamples,D.samples)}function mt(D){let S=n.get(D);return D.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function z(D){let S=a.render.frame;d.get(D)!==S&&(d.set(D,S),D.update())}function Nt(D,S){let Z=D.colorSpace,Q=D.format,le=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||Z!==ma&&Z!==es&&(Lt.getTransfer(Z)===Vt?(Q!==mi||le!==$n)&&ct("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ht("WebGLTextures: Unsupported texture color space:",Z)),S}function vt(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(c.width=D.naturalWidth||D.width,c.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(c.width=D.displayWidth,c.height=D.displayHeight):(c.width=D.width,c.height=D.height),c}this.allocateTextureUnit=se,this.resetTextureUnits=K,this.getTextureUnits=V,this.setTextureUnits=$,this.setTexture2D=be,this.setTexture2DArray=re,this.setTexture3D=ve,this.setTextureCube=ge,this.rebindTextures=we,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=pe,this.updateMultisampleRenderTarget=Xe,this.setupDepthRenderbuffer=de,this.setupFrameBufferTexture=We,this.useMultisampledRTT=mt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Vv(i,e){function t(n,s=es){let r,a=Lt.getTransfer(s);if(n===$n)return i.UNSIGNED_BYTE;if(n===Bl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===kl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===kh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===zh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Oh)return i.BYTE;if(n===Bh)return i.SHORT;if(n===zr)return i.UNSIGNED_SHORT;if(n===Ol)return i.INT;if(n===Ai)return i.UNSIGNED_INT;if(n===Ei)return i.FLOAT;if(n===Ci)return i.HALF_FLOAT;if(n===Vh)return i.ALPHA;if(n===Gh)return i.RGB;if(n===mi)return i.RGBA;if(n===Ui)return i.DEPTH_COMPONENT;if(n===As)return i.DEPTH_STENCIL;if(n===Hh)return i.RED;if(n===zl)return i.RED_INTEGER;if(n===Es)return i.RG;if(n===Vl)return i.RG_INTEGER;if(n===Gl)return i.RGBA_INTEGER;if(n===$a||n===Ja||n===Ka||n===ja)if(a===Vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===$a)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ja)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ja)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===$a)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ja)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ka)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ja)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Hl||n===Wl||n===Xl||n===ql)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Hl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Wl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Xl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ql)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Yl||n===Zl||n===$l||n===Jl||n===Kl||n===Qa||n===jl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Yl||n===Zl)return a===Vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===$l)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Jl)return r.COMPRESSED_R11_EAC;if(n===Kl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Qa)return r.COMPRESSED_RG11_EAC;if(n===jl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ql||n===ec||n===tc||n===nc||n===ic||n===sc||n===rc||n===ac||n===oc||n===lc||n===cc||n===hc||n===uc||n===dc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ql)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ec)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===tc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===nc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ic)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===sc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===rc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ac)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===oc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===lc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===cc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===hc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===uc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===dc)return a===Vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===fc||n===pc||n===mc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===fc)return a===Vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===pc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===mc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===gc||n===_c||n===eo||n===xc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===gc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===_c)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===eo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===xc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Vr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Gv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Hv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,mu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new wa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new gn({vertexShader:Gv,fragmentShader:Hv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _t(new Bi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},gu=class extends Fi{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,f=null,u=null,m=null,y=null,T=typeof XRWebGLBinding<"u",v=new mu,g={},C=t.getContextAttributes(),L=null,b=null,I=[],P=[],U=new Ce,w=null,E=null,N=new Ln;N.viewport=new tn;let k=new Ln;k.viewport=new tn;let Y=[N,k],K=new Il,V=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ue){let _e=I[ue];return _e===void 0&&(_e=new Cr,I[ue]=_e),_e.getTargetRaySpace()},this.getControllerGrip=function(ue){let _e=I[ue];return _e===void 0&&(_e=new Cr,I[ue]=_e),_e.getGripSpace()},this.getHand=function(ue){let _e=I[ue];return _e===void 0&&(_e=new Cr,I[ue]=_e),_e.getHandSpace()};function se(ue){let _e=P.indexOf(ue.inputSource);if(_e===-1)return;let Ue=I[_e];Ue!==void 0&&(Ue.update(ue.inputSource,ue.frame,c||a),Ue.dispatchEvent({type:ue.type,data:ue.inputSource}))}function ie(){s.removeEventListener("select",se),s.removeEventListener("selectstart",se),s.removeEventListener("selectend",se),s.removeEventListener("squeeze",se),s.removeEventListener("squeezestart",se),s.removeEventListener("squeezeend",se),s.removeEventListener("end",ie),s.removeEventListener("inputsourceschange",be);for(let ue=0;ue<I.length;ue++){let _e=P[ue];_e!==null&&(P[ue]=null,I[ue].disconnect(_e))}V=null,$=null,v.reset();for(let ue in g)delete g[ue];if(e.setRenderTarget(L),m=null,u=null,f=null,s=null,b=null,Pt.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(U.width,U.height,!1),E!==null){let ue=E.camera;ue.fov=E.fov,ue.zoom=E.zoom,ue.updateProjectionMatrix(),E=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ue){r=ue,n.isPresenting===!0&&ct("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ue){o=ue,n.isPresenting===!0&&ct("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(ue){c=ue},this.getBaseLayer=function(){return u!==null?u:m},this.getBinding=function(){return f===null&&T&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(ue){if(s=ue,s!==null){if(L=e.getRenderTarget(),s.addEventListener("select",se),s.addEventListener("selectstart",se),s.addEventListener("selectend",se),s.addEventListener("squeeze",se),s.addEventListener("squeezestart",se),s.addEventListener("squeezeend",se),s.addEventListener("end",ie),s.addEventListener("inputsourceschange",be),C.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(U),T&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ue=null,it=null,We=null;C.depth&&(We=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ue=C.stencil?As:Ui,it=C.stencil?Vr:Ai);let at={colorFormat:t.RGBA8,depthFormat:We,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(at),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),b=new qn(u.textureWidth,u.textureHeight,{format:mi,type:$n,depthTexture:new ms(u.textureWidth,u.textureHeight,it,void 0,void 0,void 0,void 0,void 0,void 0,Ue),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Ue={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,Ue),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),b=new qn(m.framebufferWidth,m.framebufferHeight,{format:mi,type:$n,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Pt.setContext(s),Pt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function be(ue){for(let _e=0;_e<ue.removed.length;_e++){let Ue=ue.removed[_e],it=P.indexOf(Ue);it>=0&&(P[it]=null,I[it].disconnect(Ue))}for(let _e=0;_e<ue.added.length;_e++){let Ue=ue.added[_e],it=P.indexOf(Ue);if(it===-1){for(let at=0;at<I.length;at++)if(at>=P.length){P.push(Ue),it=at;break}else if(P[at]===null){P[at]=Ue,it=at;break}if(it===-1)break}let We=I[it];We&&We.connect(Ue)}}let re=new F,ve=new F;function ge(ue,_e,Ue){re.setFromMatrixPosition(_e.matrixWorld),ve.setFromMatrixPosition(Ue.matrixWorld);let it=re.distanceTo(ve),We=_e.projectionMatrix.elements,at=Ue.projectionMatrix.elements,st=We[14]/(We[10]-1),de=We[14]/(We[10]+1),we=(We[9]+1)/We[5],Te=(We[9]-1)/We[5],pe=(We[8]-1)/We[0],Pe=(at[8]+1)/at[0],rt=st*pe,Xe=st*Pe,ot=it/(-pe+Pe),mt=ot*-pe;if(_e.matrixWorld.decompose(ue.position,ue.quaternion,ue.scale),ue.translateX(mt),ue.translateZ(ot),ue.matrixWorld.compose(ue.position,ue.quaternion,ue.scale),ue.matrixWorldInverse.copy(ue.matrixWorld).invert(),We[10]===-1)ue.projectionMatrix.copy(_e.projectionMatrix),ue.projectionMatrixInverse.copy(_e.projectionMatrixInverse);else{let z=st+ot,Nt=de+ot,vt=rt-mt,D=Xe+(it-mt),S=we*de/Nt*z,Z=Te*de/Nt*z;ue.projectionMatrix.makePerspective(vt,D,S,Z,z,Nt),ue.projectionMatrixInverse.copy(ue.projectionMatrix).invert()}}function fe(ue,_e){_e===null?ue.matrixWorld.copy(ue.matrix):ue.matrixWorld.multiplyMatrices(_e.matrixWorld,ue.matrix),ue.matrixWorldInverse.copy(ue.matrixWorld).invert()}this.updateCamera=function(ue){if(s===null)return;let _e=ue.near,Ue=ue.far;v.texture!==null&&(v.depthNear>0&&(_e=v.depthNear),v.depthFar>0&&(Ue=v.depthFar)),K.near=k.near=N.near=_e,K.far=k.far=N.far=Ue,(V!==K.near||$!==K.far)&&(s.updateRenderState({depthNear:K.near,depthFar:K.far}),V=K.near,$=K.far),K.layers.mask=ue.layers.mask|6,N.layers.mask=K.layers.mask&-5,k.layers.mask=K.layers.mask&-3;let it=ue.parent,We=K.cameras;fe(K,it);for(let at=0;at<We.length;at++)fe(We[at],it);We.length===2?ge(K,N,k):K.projectionMatrix.copy(N.projectionMatrix),E===null&&ue.isPerspectiveCamera&&(E={camera:ue,fov:ue.fov,zoom:ue.zoom}),Ve(ue,K,it)};function Ve(ue,_e,Ue){Ue===null?ue.matrix.copy(_e.matrixWorld):(ue.matrix.copy(Ue.matrixWorld),ue.matrix.invert(),ue.matrix.multiply(_e.matrixWorld)),ue.matrix.decompose(ue.position,ue.quaternion,ue.scale),ue.updateMatrixWorld(!0),ue.projectionMatrix.copy(_e.projectionMatrix),ue.projectionMatrixInverse.copy(_e.projectionMatrixInverse),ue.isPerspectiveCamera&&(ue.fov=sl*2*Math.atan(1/ue.projectionMatrix.elements[5]),ue.zoom=1)}this.getCamera=function(){return K},this.getFoveation=function(){if(!(u===null&&m===null))return l},this.setFoveation=function(ue){l=ue,u!==null&&(u.fixedFoveation=ue),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=ue)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(K)},this.getCameraTexture=function(ue){return g[ue]};let At=null;function St(ue,_e){if(d=_e.getViewerPose(c||a),y=_e,d!==null){let Ue=d.views;m!==null&&(e.setRenderTargetFramebuffer(b,m.framebuffer),e.setRenderTarget(b));let it=!1;Ue.length!==K.cameras.length&&(K.cameras.length=0,it=!0);for(let de=0;de<Ue.length;de++){let we=Ue[de],Te=null;if(m!==null)Te=m.getViewport(we);else{let Pe=f.getViewSubImage(u,we);Te=Pe.viewport,de===0&&(e.setRenderTargetTextures(b,Pe.colorTexture,Pe.depthStencilTexture),e.setRenderTarget(b))}let pe=Y[de];pe===void 0&&(pe=new Ln,pe.layers.enable(de),pe.viewport=new tn,Y[de]=pe),pe.matrix.fromArray(we.transform.matrix),pe.matrix.decompose(pe.position,pe.quaternion,pe.scale),pe.projectionMatrix.fromArray(we.projectionMatrix),pe.projectionMatrixInverse.copy(pe.projectionMatrix).invert(),pe.viewport.set(Te.x,Te.y,Te.width,Te.height),de===0&&(K.matrix.copy(pe.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale)),it===!0&&K.cameras.push(pe)}let We=s.enabledFeatures;if(We&&We.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&T){f=n.getBinding();let de=f.getDepthInformation(Ue[0]);de&&de.isValid&&de.texture&&v.init(de,s.renderState)}if(We&&We.includes("camera-access")&&T){e.state.unbindTexture(),f=n.getBinding();for(let de=0;de<Ue.length;de++){let we=Ue[de].camera;if(we){let Te=g[we];Te||(Te=new wa,g[we]=Te);let pe=f.getCameraImage(we);Te.sourceTexture=pe}}}}for(let Ue=0;Ue<I.length;Ue++){let it=P[Ue],We=I[Ue];it!==null&&We!==void 0&&We.update(it,_e,c||a)}At&&At(ue,_e),_e.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:_e}),y=null}let Pt=new zf;Pt.setAnimationLoop(St),this.setAnimationLoop=function(ue){At=ue},this.dispose=function(){}}},Wv=new Xt,qf=new gt;qf.set(-1,0,0,0,1,0,0,0,1);function Xv(i,e){function t(v,g){v.matrixAutoUpdate===!0&&v.updateMatrix(),g.value.copy(v.matrix)}function n(v,g){g.color.getRGB(v.fogColor.value,Yh(i)),g.isFog?(v.fogNear.value=g.near,v.fogFar.value=g.far):g.isFogExp2&&(v.fogDensity.value=g.density)}function s(v,g,C,L,b){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(v,g):g.isMeshLambertMaterial?(r(v,g),g.envMap&&(v.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(v,g),f(v,g)):g.isMeshPhongMaterial?(r(v,g),d(v,g),g.envMap&&(v.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(v,g),u(v,g),g.isMeshPhysicalMaterial&&m(v,g,b)):g.isMeshMatcapMaterial?(r(v,g),y(v,g)):g.isMeshDepthMaterial?r(v,g):g.isMeshDistanceMaterial?(r(v,g),T(v,g)):g.isMeshNormalMaterial?r(v,g):g.isLineBasicMaterial?(a(v,g),g.isLineDashedMaterial&&o(v,g)):g.isPointsMaterial?l(v,g,C,L):g.isSpriteMaterial?c(v,g):g.isShadowMaterial?(v.color.value.copy(g.color),v.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(v,g){v.opacity.value=g.opacity,g.color&&v.diffuse.value.copy(g.color),g.emissive&&v.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(v.map.value=g.map,t(g.map,v.mapTransform)),g.alphaMap&&(v.alphaMap.value=g.alphaMap,t(g.alphaMap,v.alphaMapTransform)),g.bumpMap&&(v.bumpMap.value=g.bumpMap,t(g.bumpMap,v.bumpMapTransform),v.bumpScale.value=g.bumpScale,g.side===An&&(v.bumpScale.value*=-1)),g.normalMap&&(v.normalMap.value=g.normalMap,t(g.normalMap,v.normalMapTransform),v.normalScale.value.copy(g.normalScale),g.side===An&&v.normalScale.value.negate()),g.displacementMap&&(v.displacementMap.value=g.displacementMap,t(g.displacementMap,v.displacementMapTransform),v.displacementScale.value=g.displacementScale,v.displacementBias.value=g.displacementBias),g.emissiveMap&&(v.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,v.emissiveMapTransform)),g.specularMap&&(v.specularMap.value=g.specularMap,t(g.specularMap,v.specularMapTransform)),g.alphaTest>0&&(v.alphaTest.value=g.alphaTest);let C=e.get(g),L=C.envMap,b=C.envMapRotation;L&&(v.envMap.value=L,v.envMapRotation.value.setFromMatrix4(Wv.makeRotationFromEuler(b)).transpose(),L.isCubeTexture&&L.isRenderTargetTexture===!1&&v.envMapRotation.value.premultiply(qf),v.reflectivity.value=g.reflectivity,v.ior.value=g.ior,v.refractionRatio.value=g.refractionRatio),g.lightMap&&(v.lightMap.value=g.lightMap,v.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,v.lightMapTransform)),g.aoMap&&(v.aoMap.value=g.aoMap,v.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,v.aoMapTransform))}function a(v,g){v.diffuse.value.copy(g.color),v.opacity.value=g.opacity,g.map&&(v.map.value=g.map,t(g.map,v.mapTransform))}function o(v,g){v.dashSize.value=g.dashSize,v.totalSize.value=g.dashSize+g.gapSize,v.scale.value=g.scale}function l(v,g,C,L){v.diffuse.value.copy(g.color),v.opacity.value=g.opacity,v.size.value=g.size*C,v.scale.value=L*.5,g.map&&(v.map.value=g.map,t(g.map,v.uvTransform)),g.alphaMap&&(v.alphaMap.value=g.alphaMap,t(g.alphaMap,v.alphaMapTransform)),g.alphaTest>0&&(v.alphaTest.value=g.alphaTest)}function c(v,g){v.diffuse.value.copy(g.color),v.opacity.value=g.opacity,v.rotation.value=g.rotation,g.map&&(v.map.value=g.map,t(g.map,v.mapTransform)),g.alphaMap&&(v.alphaMap.value=g.alphaMap,t(g.alphaMap,v.alphaMapTransform)),g.alphaTest>0&&(v.alphaTest.value=g.alphaTest)}function d(v,g){v.specular.value.copy(g.specular),v.shininess.value=Math.max(g.shininess,1e-4)}function f(v,g){g.gradientMap&&(v.gradientMap.value=g.gradientMap)}function u(v,g){v.metalness.value=g.metalness,g.metalnessMap&&(v.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,v.metalnessMapTransform)),v.roughness.value=g.roughness,g.roughnessMap&&(v.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,v.roughnessMapTransform)),g.envMap&&(v.envMapIntensity.value=g.envMapIntensity)}function m(v,g,C){v.ior.value=g.ior,g.sheen>0&&(v.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),v.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(v.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,v.sheenColorMapTransform)),g.sheenRoughnessMap&&(v.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,v.sheenRoughnessMapTransform))),g.clearcoat>0&&(v.clearcoat.value=g.clearcoat,v.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(v.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,v.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(v.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,v.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(v.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,v.clearcoatNormalMapTransform),v.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===An&&v.clearcoatNormalScale.value.negate())),g.dispersion>0&&(v.dispersion.value=g.dispersion),g.retroreflectivity>0&&(v.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(v.iridescence.value=g.iridescence,v.iridescenceIOR.value=g.iridescenceIOR,v.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],v.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(v.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,v.iridescenceMapTransform)),g.iridescenceThicknessMap&&(v.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,v.iridescenceThicknessMapTransform))),g.transmission>0&&(v.transmission.value=g.transmission,v.transmissionSamplerMap.value=C.texture,v.transmissionSamplerSize.value.set(C.width,C.height),g.transmissionMap&&(v.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,v.transmissionMapTransform)),v.thickness.value=g.thickness,g.thicknessMap&&(v.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,v.thicknessMapTransform)),v.attenuationDistance.value=g.attenuationDistance,v.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(v.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(v.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,v.anisotropyMapTransform))),v.specularIntensity.value=g.specularIntensity,v.specularColor.value.copy(g.specularColor),g.specularColorMap&&(v.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,v.specularColorMapTransform)),g.specularIntensityMap&&(v.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,v.specularIntensityMapTransform))}function y(v,g){g.matcap&&(v.matcap.value=g.matcap)}function T(v,g){let C=e.get(g).light;v.referencePosition.value.setFromMatrixPosition(C.matrixWorld),v.nearDistance.value=C.shadow.camera.near,v.farDistance.value=C.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function qv(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,I){let P=I.program;n.uniformBlockBinding(b,P)}function c(b,I){let P=s[b.id];P===void 0&&(v(b),P=d(b),s[b.id]=P,b.addEventListener("dispose",C));let U=I.program;n.updateUBOMapping(b,U);let w=e.render.frame;r[b.id]!==w&&(u(b),r[b.id]=w)}function d(b){let I=f();b.__bindingPointIndex=I;let P=i.createBuffer(),U=b.__size,w=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,P),i.bufferData(i.UNIFORM_BUFFER,U,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,I,P),P}function f(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return ht("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){let I=s[b.id],P=b.uniforms,U=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,I);for(let w=0,E=P.length;w<E;w++){let N=P[w];if(Array.isArray(N))for(let k=0,Y=N.length;k<Y;k++)m(N[k],w,k,U);else m(N,w,0,U)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(b,I,P,U){if(T(b,I,P,U)===!0){let w=b.__offset,E=b.value;if(Array.isArray(E)){let N=0;for(let k=0;k<E.length;k++){let Y=E[k],K=g(Y);y(Y,b.__data,N),typeof Y!="number"&&typeof Y!="boolean"&&!Y.isMatrix3&&!ArrayBuffer.isView(Y)&&(N+=K.storage/Float32Array.BYTES_PER_ELEMENT)}}else y(E,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,b.__data)}}function y(b,I,P){typeof b=="number"||typeof b=="boolean"?I[0]=b:b.isMatrix3?(I[0]=b.elements[0],I[1]=b.elements[1],I[2]=b.elements[2],I[3]=0,I[4]=b.elements[3],I[5]=b.elements[4],I[6]=b.elements[5],I[7]=0,I[8]=b.elements[6],I[9]=b.elements[7],I[10]=b.elements[8],I[11]=0):ArrayBuffer.isView(b)?I.set(new b.constructor(b.buffer,b.byteOffset,I.length)):b.toArray(I,P)}function T(b,I,P,U){let w=b.value,E=I+"_"+P;if(U[E]===void 0)return typeof w=="number"||typeof w=="boolean"?U[E]=w:ArrayBuffer.isView(w)?U[E]=w.slice():U[E]=w.clone(),!0;{let N=U[E];if(typeof w=="number"||typeof w=="boolean"){if(N!==w)return U[E]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(N.equals(w)===!1)return N.copy(w),!0}}return!1}function v(b){let I=b.uniforms,P=0,U=16;for(let E=0,N=I.length;E<N;E++){let k=Array.isArray(I[E])?I[E]:[I[E]];for(let Y=0,K=k.length;Y<K;Y++){let V=k[Y],$=Array.isArray(V.value)?V.value:[V.value];for(let se=0,ie=$.length;se<ie;se++){let be=$[se],re=g(be),ve=P%U,ge=ve%re.boundary,fe=ve+ge;P+=ge,fe!==0&&U-fe<re.storage&&(P+=U-fe),V.__data=new Float32Array(re.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=P,P+=re.storage}}}let w=P%U;return w>0&&(P+=U-w),b.__size=P,b.__cache={},this}function g(b){let I={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(I.boundary=4,I.storage=4):b.isVector2?(I.boundary=8,I.storage=8):b.isVector3||b.isColor?(I.boundary=16,I.storage=12):b.isVector4?(I.boundary=16,I.storage=16):b.isMatrix3?(I.boundary=48,I.storage=48):b.isMatrix4?(I.boundary=64,I.storage=64):b.isTexture?ct("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(I.boundary=16,I.storage=b.byteLength):ct("WebGLRenderer: Unsupported uniform value type.",b),I}function C(b){let I=b.target;I.removeEventListener("dispose",C);let P=a.indexOf(I.__bindingPointIndex);a.splice(P,1),i.deleteBuffer(s[I.id]),delete s[I.id],delete r[I.id]}function L(){for(let b in s)i.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:l,update:c,dispose:L}}var Yv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),zi=null;function Zv(){return zi===null&&(zi=new cl(Yv,16,16,Es,Ci),zi.name="DFG_LUT",zi.minFilter=Cn,zi.magFilter=Cn,zi.wrapS=Ni,zi.wrapT=Ni,zi.generateMipmaps=!1,zi.needsUpdate=!0),zi}var Ac=class{constructor(e={}){let{canvas:t=af(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:m=$n}=e;this.isWebGLRenderer=!0;let y;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");y=n.getContextAttributes().alpha}else y=a;let T=m,v=new Set([Gl,Vl,zl]),g=new Set([$n,Ai,zr,Vr,Bl,kl]),C=new Uint32Array(4),L=new Int32Array(4),b=new F,I=null,P=null,U=[],w=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,k=!1,Y=null,K=null,V=null,$=null;this._outputColorSpace=vn;let se=0,ie=0,be=null,re=-1,ve=null,ge=new tn,fe=new tn,Ve=null,At=new lt(0),St=0,Pt=t.width,ue=t.height,_e=1,Ue=null,it=null,We=new tn(0,0,Pt,ue),at=new tn(0,0,Pt,ue),st=!1,de=new Rr,we=!1,Te=!1,pe=new Xt,Pe=new F,rt=new tn,Xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ot=!1;function mt(){return be===null?_e:1}let z=n;function Nt(A,G){return t.getContext(A,G)}let vt,D,S,Z,Q,le,Re,Ie,ae,ye,Ee,Qe,Fe,Le,et,tt,dt,W,De,me,Ne,Ge,Se;try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",Gt,!1),t.addEventListener("webglcontextrestored",Ut,!1),t.addEventListener("webglcontextcreationerror",zn,!1),z===null){let G="webgl2";if(z=Nt(G,A),z===null)throw Nt(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}nt()}catch(A){throw t.removeEventListener("webglcontextlost",Gt,!1),t.removeEventListener("webglcontextrestored",Ut,!1),t.removeEventListener("webglcontextcreationerror",zn,!1),ht("WebGLRenderer: "+A.message),A}function nt(){vt=new tx(z),vt.init(),Ne=new Vv(z,vt),D=new X_(z,vt,e,Ne),S=new kv(z,vt),D.reversedDepthBuffer&&u&&S.buffers.depth.setReversed(!0),K=z.createFramebuffer(),V=z.createFramebuffer(),$=z.createFramebuffer(),Z=new sx(z),Q=new Tv,le=new zv(z,vt,S,Q,D,Ne,Z),Re=new ex(N),Ie=new a0(z),Ge=new H_(z,Ie),ae=new nx(z,Ie,Z,Ge),ye=new ax(z,ae,Ie,Ge,Z),W=new rx(z,D,le),et=new q_(Q),Ee=new wv(N,Re,vt,D,Ge,et),Qe=new Xv(N,Q),Fe=new Ev,Le=new Dv(vt),dt=new G_(N,Re,S,ye,y,l),tt=new Bv(N,ye,D),Se=new qv(z,Z,D,S),De=new W_(z,vt,Z),me=new ix(z,vt,Z),Z.programs=Ee.programs,N.capabilities=D,N.extensions=vt,N.properties=Q,N.renderLists=Fe,N.shadowMap=tt,N.state=S,N.info=Z}T!==$n&&(E=new lx(T,t.width,t.height,o,s,r));let je=new gu(N,z);this.xr=je,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let A=vt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=vt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(A){A!==void 0&&(_e=A,this.setSize(Pt,ue,!1))},this.getSize=function(A){return A.set(Pt,ue)},this.setSize=function(A,G,ne=!0){if(je.isPresenting){ct("WebGLRenderer: Can't change size while VR device is presenting.");return}Pt=A,ue=G,t.width=Math.floor(A*_e),t.height=Math.floor(G*_e),ne===!0&&(t.style.width=A+"px",t.style.height=G+"px"),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,A,G)},this.getDrawingBufferSize=function(A){return A.set(Pt*_e,ue*_e).floor()},this.setDrawingBufferSize=function(A,G,ne){Pt=A,ue=G,_e=ne,t.width=Math.floor(A*ne),t.height=Math.floor(G*ne),this.setViewport(0,0,A,G)},this.setEffects=function(A){if(T===$n){ht("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let G=0;G<A.length;G++)if(A[G].isOutputPass===!0){ct("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ge)},this.getViewport=function(A){return A.copy(We)},this.setViewport=function(A,G,ne,J){A.isVector4?We.set(A.x,A.y,A.z,A.w):We.set(A,G,ne,J),S.viewport(ge.copy(We).multiplyScalar(_e).round())},this.getScissor=function(A){return A.copy(at)},this.setScissor=function(A,G,ne,J){A.isVector4?at.set(A.x,A.y,A.z,A.w):at.set(A,G,ne,J),S.scissor(fe.copy(at).multiplyScalar(_e).round())},this.getScissorTest=function(){return st},this.setScissorTest=function(A){S.setScissorTest(st=A)},this.setOpaqueSort=function(A){Ue=A},this.setTransparentSort=function(A){it=A},this.getClearColor=function(A){return A.copy(dt.getClearColor())},this.setClearColor=function(){dt.setClearColor(...arguments)},this.getClearAlpha=function(){return dt.getClearAlpha()},this.setClearAlpha=function(){dt.setClearAlpha(...arguments)},this.clear=function(A=!0,G=!0,ne=!0){let J=0;if(A){let j=!1;if(be!==null){let ke=be.texture.format;j=v.has(ke)}if(j){let ke=be.texture.type,Ye=g.has(ke),Be=dt.getClearColor(),$e=dt.getClearAlpha(),Je=Be.r,xt=Be.g,yt=Be.b;Ye?(C[0]=Je,C[1]=xt,C[2]=yt,C[3]=$e,z.clearBufferuiv(z.COLOR,0,C)):(L[0]=Je,L[1]=xt,L[2]=yt,L[3]=$e,z.clearBufferiv(z.COLOR,0,L))}else J|=z.COLOR_BUFFER_BIT}G&&(J|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ne&&(J|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),J!==0&&z.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),Y=A},this.dispose=function(){t.removeEventListener("webglcontextlost",Gt,!1),t.removeEventListener("webglcontextrestored",Ut,!1),t.removeEventListener("webglcontextcreationerror",zn,!1),dt.dispose(),Fe.dispose(),Le.dispose(),Q.dispose(),Re.dispose(),ye.dispose(),Ge.dispose(),Se.dispose(),Ee.dispose(),je.dispose(),je.removeEventListener("sessionstart",Rs),je.removeEventListener("sessionend",qr),Gi.stop()};function Gt(A){A.preventDefault(),_a("WebGLRenderer: Context Lost."),k=!0}function Ut(){_a("WebGLRenderer: Context Restored."),k=!1;let A=Z.autoReset,G=tt.enabled,ne=tt.autoUpdate,J=tt.needsUpdate,j=tt.type;nt(),Z.autoReset=A,tt.enabled=G,tt.autoUpdate=ne,tt.needsUpdate=J,tt.type=j}function zn(A){ht("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Kn(A){let G=A.target;G.removeEventListener("dispose",Kn),Rc(G)}function Rc(A){Pc(A),Q.remove(A)}function Pc(A){let G=Q.get(A).programs;G!==void 0&&(G.forEach(function(ne){Ee.releaseProgram(ne)}),A.isShaderMaterial&&Ee.releaseShaderCache(A))}this.renderBufferDirect=function(A,G,ne,J,j,ke){G===null&&(G=Xe);let Ye=j.isMesh&&j.matrixWorld.determinantAffine()<0,Be=Ic(A,G,ne,J,j);S.setMaterial(J,Ye);let $e=ne.index,Je=1;if(J.wireframe===!0){if($e=ae.getWireframeAttribute(ne),$e===void 0)return;Je=2}let xt=ne.drawRange,yt=ne.attributes.position,Ze=xt.start*Je,xe=(xt.start+xt.count)*Je;ke!==null&&(Ze=Math.max(Ze,ke.start*Je),xe=Math.min(xe,(ke.start+ke.count)*Je)),$e!==null?(Ze=Math.max(Ze,0),xe=Math.min(xe,$e.count)):yt!=null&&(Ze=Math.max(Ze,0),xe=Math.min(xe,yt.count));let $t=xe-Ze;if($t<0||$t===1/0)return;Ge.setup(j,J,Be,ne,$e);let kt,zt=De;if($e!==null&&(kt=Ie.get($e),zt=me,zt.setIndex(kt)),j.isMesh)J.wireframe===!0?(S.setLineWidth(J.wireframeLinewidth*mt()),zt.setMode(z.LINES)):zt.setMode(z.TRIANGLES);else if(j.isLine){let _n=J.linewidth;_n===void 0&&(_n=1),S.setLineWidth(_n*mt()),j.isLineSegments?zt.setMode(z.LINES):j.isLineLoop?zt.setMode(z.LINE_LOOP):zt.setMode(z.LINE_STRIP)}else j.isPoints?zt.setMode(z.POINTS):j.isSprite&&zt.setMode(z.TRIANGLES);if(j.isBatchedMesh)if(vt.get("WEBGL_multi_draw"))zt.renderMultiDraw(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount);else{let _n=j._multiDrawStarts,Oe=j._multiDrawCounts,dn=j._multiDrawCount,It=$e?Ie.get($e).bytesPerElement:1,bn=Q.get(J).currentProgram.getUniforms();for(let jn=0;jn<dn;jn++)bn.setValue(z,"_gl_DrawID",jn),zt.render(_n[jn]/It,Oe[jn])}else if(j.isInstancedMesh)zt.renderInstances(Ze,$t,j.count);else if(ne.isInstancedBufferGeometry){let _n=ne._maxInstanceCount!==void 0?ne._maxInstanceCount:1/0,Oe=Math.min(ne.instanceCount,_n);zt.renderInstances(Ze,$t,Oe)}else zt.render(Ze,$t)};function ts(A,G,ne,J){Y!==null&&A.isNodeMaterial&&Y.setObject(J,A),we===!0&&et.setState(A,ne,!1),A.transparent===!0&&A.side===Zn&&A.forceSinglePass===!1?(A.side=An,A.needsUpdate=!0,Zs(A,G,J),A.side=Ss,A.needsUpdate=!0,Zs(A,G,J),A.side=Zn):Zs(A,G,J)}this.compile=function(A,G,ne=null){ne===null&&(ne=A),Y!==null&&Y.renderStart(A,G,ne),P=Le.get(ne),P.init(G),w.push(P),ne.traverseVisible(function(j){j.isLight&&j.layers.test(G.layers)&&(P.pushLight(j),j.castShadow&&P.pushShadow(j))}),A!==ne&&A.traverseVisible(function(j){j.isLight&&j.layers.test(G.layers)&&(P.pushLight(j),j.castShadow&&P.pushShadow(j))}),P.setupLights(),Y!==null&&Y.updateLights(P.state.lightsArray),Te=this.localClippingEnabled,we=et.init(this.clippingPlanes,Te),we===!0&&et.setGlobalState(this.clippingPlanes,G),Y!==null&&tt.render(P.state.shadowsArray,ne,G);let J=new Set;return A.traverse(function(j){if(!(j.isMesh||j.isPoints||j.isLine||j.isSprite))return;let ke=j.material;if(ke)if(Array.isArray(ke))for(let Ye=0;Ye<ke.length;Ye++){let Be=ke[Ye];ts(Be,ne,G,j),J.add(Be)}else ts(ke,ne,G,j),J.add(ke)}),P=w.pop(),Y!==null&&Y.renderEnd(),J},this.compileAsync=function(A,G,ne=null){let J=this.compile(A,G,ne);return new Promise(j=>{function ke(){if(J.forEach(function(Ye){let $e=Q.get(Ye).currentProgram;($e===void 0||$e.isReady())&&J.delete(Ye)}),J.size===0){j(A);return}setTimeout(ke,10)}vt.get("KHR_parallel_shader_compile")!==null?ke():setTimeout(ke,10)})};let Cs=null;function qs(A){Cs&&Cs(A)}function Rs(){Gi.stop()}function qr(){Gi.start()}let Gi=new zf;Gi.setAnimationLoop(qs),typeof self<"u"&&Gi.setContext(self),this.setAnimationLoop=function(A){Cs=A,je.setAnimationLoop(A),A===null?Gi.stop():Gi.start()},je.addEventListener("sessionstart",Rs),je.addEventListener("sessionend",qr),this.render=function(A,G){if(G!==void 0&&G.isCamera!==!0){ht("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(k===!0)return;Y!==null&&Y.renderStart(A,G);let ne=je.enabled===!0&&je.isPresenting===!0,J=E!==null&&(be===null||ne)&&E.begin(N,be);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),je.enabled===!0&&je.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(je.cameraAutoUpdate===!0&&je.updateCamera(G),G=je.getCamera()),A.isScene===!0&&A.onBeforeRender(N,A,G,be),P=Le.get(A,w.length),P.init(G),P.state.textureUnits=le.getTextureUnits(),w.push(P),pe.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),de.setFromProjectionMatrix(pe,Mi,G.reversedDepth),Te=this.localClippingEnabled,we=et.init(this.clippingPlanes,Te),I=Fe.get(A,U.length),I.init(),U.push(I),je.enabled===!0&&je.isPresenting===!0){let Ye=N.xr.getDepthSensingMesh();Ye!==null&&He(Ye,G,-1/0,N.sortObjects)}He(A,G,0,N.sortObjects),I.finish(),Y!==null&&Y.updateLights(P.state.lightsArray),N.sortObjects===!0&&I.sort(Ue,it),ot=je.enabled===!1||je.isPresenting===!1||je.hasDepthSensing()===!1,ot&&dt.addToRenderList(I,A),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),we===!0&&et.beginShadows();let j=P.state.shadowsArray;if(tt.render(j,A,G),we===!0&&et.endShadows(),(J&&E.hasRenderPass())===!1){let Ye=I.opaque,Be=I.transmissive;if(P.setupLights(),G.isArrayCamera){let $e=G.cameras;if(Be.length>0)for(let Je=0,xt=$e.length;Je<xt;Je++){let yt=$e[Je];Zr(Ye,Be,A,yt)}ot&&dt.render(A);for(let Je=0,xt=$e.length;Je<xt;Je++){let yt=$e[Je];Yr(I,A,yt,yt.viewport)}}else Be.length>0&&Zr(Ye,Be,A,G),ot&&dt.render(A),Yr(I,A,G)}be!==null&&ie===0&&(le.updateMultisampleRenderTarget(be),le.updateRenderTargetMipmap(be)),J&&E.end(N),A.isScene===!0&&A.onAfterRender(N,A,G),Ge.resetDefaultState(),re=-1,ve=null,w.pop(),w.length>0?(P=w[w.length-1],le.setTextureUnits(P.state.textureUnits),we===!0&&et.setGlobalState(N.clippingPlanes,P.state.camera)):P=null,U.pop(),U.length>0?I=U[U.length-1]:I=null,Y!==null&&Y.renderEnd()};function He(A,G,ne,J){if(A.visible===!1)return;if(A.layers.test(G.layers)){if(A.isGroup)ne=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(G);else if(A.isLightProbeGrid)P.pushLightProbeGrid(A);else if(A.isLight)P.pushLight(A),A.castShadow&&P.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||A.intersectsFrustum(de)){J&&rt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(pe);let Ye=ye.update(A),Be=A.material;Be.visible&&I.push(A,Ye,Be,ne,rt.z,null,G)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||A.intersectsFrustum(de))){let Ye=ye.update(A),Be=A.material;if(J&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),rt.copy(A.boundingSphere.center)):(Ye.boundingSphere===null&&Ye.computeBoundingSphere(),rt.copy(Ye.boundingSphere.center)),rt.applyMatrix4(A.matrixWorld).applyMatrix4(pe)),Array.isArray(Be)){let $e=Ye.groups;for(let Je=0,xt=$e.length;Je<xt;Je++){let yt=$e[Je],Ze=Be[yt.materialIndex];Ze&&Ze.visible&&I.push(A,Ye,Ze,ne,rt.z,yt,G)}}else Be.visible&&I.push(A,Ye,Be,ne,rt.z,null,G)}}let ke=A.children;for(let Ye=0,Be=ke.length;Ye<Be;Ye++)He(ke[Ye],G,ne,J)}function Yr(A,G,ne,J){let{opaque:j,transmissive:ke,transparent:Ye}=A;P.setupLightsView(ne),we===!0&&et.setGlobalState(N.clippingPlanes,ne),J&&S.viewport(ge.copy(J)),j.length>0&&Ys(j,G,ne),ke.length>0&&Ys(ke,G,ne),Ye.length>0&&Ys(Ye,G,ne),S.buffers.depth.setTest(!0),S.buffers.depth.setMask(!0),S.buffers.color.setMask(!0),S.setPolygonOffset(!1)}function Zr(A,G,ne,J){if((ne.isScene===!0?ne.overrideMaterial:null)!==null)return;if(P.state.transmissionRenderTarget[J.id]===void 0){let Ze=vt.has("EXT_color_buffer_half_float")||vt.has("EXT_color_buffer_float");P.state.transmissionRenderTarget[J.id]=new qn(1,1,{generateMipmaps:!0,type:Ze?Ci:$n,minFilter:Ts,samples:Math.max(4,D.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Lt.workingColorSpace})}let ke=P.state.transmissionRenderTarget[J.id],Ye=J.viewport||ge;ke.setSize(Ye.z*N.transmissionResolutionScale,Ye.w*N.transmissionResolutionScale);let Be=N.getRenderTarget(),$e=N.getActiveCubeFace(),Je=N.getActiveMipmapLevel();N.setRenderTarget(ke),N.getClearColor(At),St=N.getClearAlpha(),St<1&&N.setClearColor(16777215,.5),N.clear(),ot&&dt.render(ne);let xt=N.toneMapping;N.toneMapping=Ti;let yt=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),P.setupLightsView(J),we===!0&&et.setGlobalState(N.clippingPlanes,J),Ys(A,ne,J),le.updateMultisampleRenderTarget(ke),le.updateRenderTargetMipmap(ke),vt.has("WEBGL_multisampled_render_to_texture")===!1){let Ze=!1;for(let xe=0,$t=G.length;xe<$t;xe++){let kt=G[xe],{object:zt,geometry:_n,material:Oe,group:dn}=kt;if(Oe.side===Zn&&zt.layers.test(J.layers)){let It=Oe.side;Oe.side=An,Oe.needsUpdate=!0,ao(zt,ne,J,_n,Oe,dn),Oe.side=It,Oe.needsUpdate=!0,Ze=!0}}Ze===!0&&(le.updateMultisampleRenderTarget(ke),le.updateRenderTargetMipmap(ke))}N.setRenderTarget(Be,$e,Je),N.setClearColor(At,St),yt!==void 0&&(J.viewport=yt),N.toneMapping=xt}function Ys(A,G,ne){let J=G.isScene===!0?G.overrideMaterial:null;for(let j=0,ke=A.length;j<ke;j++){let Ye=A[j],{object:Be,geometry:$e,group:Je}=Ye,xt=Ye.material;xt.allowOverride===!0&&J!==null&&(xt=J),Be.layers.test(ne.layers)&&ao(Be,G,ne,$e,xt,Je)}}function ao(A,G,ne,J,j,ke){Y!==null&&j.isNodeMaterial&&Y.setObject(A,j),A.onBeforeRender(N,G,ne,J,j,ke),A.modelViewMatrix.multiplyMatrices(ne.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),j.onBeforeRender(N,G,ne,J,A,ke),j.transparent===!0&&j.side===Zn&&j.forceSinglePass===!1?(j.side=An,j.needsUpdate=!0,N.renderBufferDirect(ne,G,J,j,A,ke),j.side=Ss,j.needsUpdate=!0,N.renderBufferDirect(ne,G,J,j,A,ke),j.side=Zn):N.renderBufferDirect(ne,G,J,j,A,ke),A.onAfterRender(N,G,ne,J,j,ke)}function Zs(A,G,ne){G.isScene!==!0&&(G=Xe);let J=Q.get(A),j=P.state.lights,ke=P.state.shadowsArray,Ye=j.state.version,Be=Ee.getParameters(A,j.state,ke,G,ne,P.state.lightProbeGridArray),$e=Ee.getProgramCacheKey(Be),Je=J.programs;J.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?G.environment:null,J.fog=G.fog;let xt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;J.envMap=Re.get(A.envMap||J.environment,xt),J.envMapRotation=J.environment!==null&&A.envMap===null?G.environmentRotation:A.envMapRotation,Je===void 0&&(A.addEventListener("dispose",Kn),Je=new Map,J.programs=Je);let yt=Je.get($e);if(yt!==void 0){if(J.currentProgram===yt&&J.lightsStateVersion===Ye)return $r(A,Be),yt}else Be.uniforms=Ee.getUniforms(A),Y!==null&&A.isNodeMaterial&&Y.build(A,ne,Be),A.onBeforeCompile(Be,N),yt=Ee.acquireProgram(Be,$e),Je.set($e,yt),J.uniforms=Be.uniforms;let Ze=J.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ze.clippingPlanes=et.uniform),$r(A,Be),J.needsLights=oo(A),J.lightsStateVersion=Ye,J.needsLights&&(Ze.ambientLightColor.value=j.state.ambient,Ze.lightProbe.value=j.state.probe,Ze.sunLights.value=j.state.sun,Ze.sunLightShadows.value=j.state.sunShadow,Ze.directionalLights.value=j.state.directional,Ze.directionalLightShadows.value=j.state.directionalShadow,Ze.spotLights.value=j.state.spot,Ze.spotLightShadows.value=j.state.spotShadow,Ze.rectAreaLights.value=j.state.rectArea,Ze.ltc_1.value=j.state.rectAreaLTC1,Ze.ltc_2.value=j.state.rectAreaLTC2,Ze.pointLights.value=j.state.point,Ze.pointLightShadows.value=j.state.pointShadow,Ze.hemisphereLights.value=j.state.hemi,Ze.sunShadowMatrix.value=j.state.sunShadowMatrix,Ze.sunShadowCascade.value=j.state.sunShadowCascade,Ze.directionalShadowMatrix.value=j.state.directionalShadowMatrix,Ze.spotLightMatrix.value=j.state.spotLightMatrix,Ze.spotLightMap.value=j.state.spotLightMap,Ze.pointShadowMatrix.value=j.state.pointShadowMatrix),J.lightProbeGrid=P.state.lightProbeGridArray.length>0,J.currentProgram=yt,J.uniformsList=null,yt}function Me(A){if(A.uniformsList===null){let G=A.currentProgram.getUniforms();A.uniformsList=Wr.seqWithValue(G.seq,A.uniforms)}return A.uniformsList}function $r(A,G){let ne=Q.get(A);ne.outputColorSpace=G.outputColorSpace,ne.batching=G.batching,ne.batchingColor=G.batchingColor,ne.instancing=G.instancing,ne.instancingColor=G.instancingColor,ne.instancingMorph=G.instancingMorph,ne.skinning=G.skinning,ne.morphTargets=G.morphTargets,ne.morphNormals=G.morphNormals,ne.morphColors=G.morphColors,ne.morphTargetsCount=G.morphTargetsCount,ne.numClippingPlanes=G.numClippingPlanes,ne.numIntersection=G.numClipIntersection,ne.vertexAlphas=G.vertexAlphas,ne.vertexTangents=G.vertexTangents,ne.toneMapping=G.toneMapping}function Jr(A,G){if(A.length===0)return null;if(A.length===1)return A[0].texture!==null?A[0]:null;b.setFromMatrixPosition(G.matrixWorld);for(let ne=0,J=A.length;ne<J;ne++){let j=A[ne];if(j.texture!==null&&j.boundingBox.containsPoint(b))return j}return null}function Ic(A,G,ne,J,j){G.isScene!==!0&&(G=Xe),le.resetTextureUnits();let ke=G.fog,Ye=J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial?G.environment:null,Be=be===null?N.outputColorSpace:be.isXRRenderTarget===!0?be.texture.colorSpace:Lt.workingColorSpace,$e=J.isMeshStandardMaterial||J.isMeshLambertMaterial&&!J.envMap||J.isMeshPhongMaterial&&!J.envMap,Je=Re.get(J.envMap||Ye,$e),xt=J.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,yt=!!ne.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Ze=!!ne.morphAttributes.position,xe=!!ne.morphAttributes.normal,$t=!!ne.morphAttributes.color,kt=Ti;J.toneMapped&&(be===null||be.isXRRenderTarget===!0)&&(kt=N.toneMapping);let zt=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,_n=zt!==void 0?zt.length:0,Oe=Q.get(J),dn=P.state.lights;if(we===!0&&(Te===!0||A!==ve)){let oe=A===ve&&J.id===re;et.setState(J,A,oe)}let It=!1;J.version===Oe.__version?(Oe.needsLights&&Oe.lightsStateVersion!==dn.state.version||Oe.outputColorSpace!==Be||j.isBatchedMesh&&Oe.batching===!1||!j.isBatchedMesh&&Oe.batching===!0||j.isBatchedMesh&&Oe.batchingColor===!0&&j._colorsTexture===null||j.isBatchedMesh&&Oe.batchingColor===!1&&j._colorsTexture!==null||j.isInstancedMesh&&Oe.instancing===!1||!j.isInstancedMesh&&Oe.instancing===!0||j.isSkinnedMesh&&Oe.skinning===!1||!j.isSkinnedMesh&&Oe.skinning===!0||j.isInstancedMesh&&Oe.instancingColor===!0&&j.instanceColor===null||j.isInstancedMesh&&Oe.instancingColor===!1&&j.instanceColor!==null||j.isInstancedMesh&&Oe.instancingMorph===!0&&j.morphTexture===null||j.isInstancedMesh&&Oe.instancingMorph===!1&&j.morphTexture!==null||Oe.envMap!==Je||J.fog===!0&&Oe.fog!==ke||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==et.numPlanes||Oe.numIntersection!==et.numIntersection)||Oe.vertexAlphas!==xt||Oe.vertexTangents!==yt||Oe.morphTargets!==Ze||Oe.morphNormals!==xe||Oe.morphColors!==$t||Oe.toneMapping!==kt||Oe.morphTargetsCount!==_n||!!Oe.lightProbeGrid!=P.state.lightProbeGridArray.length>0)&&(It=!0):(It=!0,Oe.__version=J.version);let bn=Oe.currentProgram;It===!0&&(bn=Zs(J,G,j),Y&&J.isNodeMaterial&&Y.onUpdateProgram(J,bn,Oe));let jn=!1,Qn=!1,Pi=!1,Ot=bn.getUniforms(),Yt=Oe.uniforms;if(S.useProgram(bn.program)&&(jn=!0,Qn=!0,Pi=!0),J.id!==re&&(re=J.id,Qn=!0),Oe.needsLights){let oe=Jr(P.state.lightProbeGridArray,j);Oe.lightProbeGrid!==oe&&(Oe.lightProbeGrid=oe,Qn=!0)}if(jn||ve!==A){S.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Ot.setValue(z,"projectionMatrix",A.projectionMatrix),Ot.setValue(z,"viewMatrix",A.matrixWorldInverse);let fn=Ot.map.cameraPosition;fn!==void 0&&fn.setValue(z,Pe.setFromMatrixPosition(A.matrixWorld)),D.logarithmicDepthBuffer&&Ot.setValue(z,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&Ot.setValue(z,"isOrthographic",A.isOrthographicCamera===!0),ve!==A&&(ve=A,Qn=!0,Pi=!0)}if(Oe.needsLights&&(dn.state.sunShadowMap.length>0&&Ot.setValue(z,"sunShadowMap",dn.state.sunShadowMap,le),dn.state.directionalShadowMap.length>0&&Ot.setValue(z,"directionalShadowMap",dn.state.directionalShadowMap,le),dn.state.spotShadowMap.length>0&&Ot.setValue(z,"spotShadowMap",dn.state.spotShadowMap,le),dn.state.pointShadowMap.length>0&&Ot.setValue(z,"pointShadowMap",dn.state.pointShadowMap,le)),j.isSkinnedMesh){Ot.setOptional(z,j,"bindMatrix"),Ot.setOptional(z,j,"bindMatrixInverse");let oe=j.skeleton;oe&&(oe.boneTexture===null&&oe.computeBoneTexture(),Ot.setValue(z,"boneTexture",oe.boneTexture,le))}j.isBatchedMesh&&(Ot.setOptional(z,j,"batchingTexture"),Ot.setValue(z,"batchingTexture",j._matricesTexture,le),Ot.setOptional(z,j,"batchingIdTexture"),Ot.setValue(z,"batchingIdTexture",j._indirectTexture,le),Ot.setOptional(z,j,"batchingColorTexture"),j._colorsTexture!==null&&Ot.setValue(z,"batchingColorTexture",j._colorsTexture,le));let hi=ne.morphAttributes;if((hi.position!==void 0||hi.normal!==void 0||hi.color!==void 0)&&W.update(j,ne,bn),(Qn||Oe.receiveShadow!==j.receiveShadow)&&(Oe.receiveShadow=j.receiveShadow,Ot.setValue(z,"receiveShadow",j.receiveShadow)),(J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial)&&J.envMap===null&&G.environment!==null&&(Yt.envMapIntensity.value=G.environmentIntensity),Yt.dfgLUT!==void 0&&(Yt.dfgLUT.value=Zv()),Qn){if(Ot.setValue(z,"toneMappingExposure",N.toneMappingExposure),Oe.needsLights&&ci(Yt,Pi),ke&&J.fog===!0&&Qe.refreshFogUniforms(Yt,ke),Qe.refreshMaterialUniforms(Yt,J,_e,ue,P.state.transmissionRenderTarget[A.id]),Oe.needsLights&&Oe.lightProbeGrid){let oe=Oe.lightProbeGrid;Yt.probesSH.value=oe.texture,Yt.probesMin.value.copy(oe.boundingBox.min),Yt.probesMax.value.copy(oe.boundingBox.max),Yt.probesResolution.value.copy(oe.resolution)}Wr.upload(z,Me(Oe),Yt,le)}if(J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Wr.upload(z,Me(Oe),Yt,le),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&Ot.setValue(z,"center",j.center),Ot.setValue(z,"modelViewMatrix",j.modelViewMatrix),Ot.setValue(z,"normalMatrix",j.normalMatrix),Ot.setValue(z,"modelMatrix",j.matrixWorld),J.uniformsGroups!==void 0){let oe=J.uniformsGroups;for(let fn=0,Ii=oe.length;fn<Ii;fn++){let $s=oe[fn];Se.update($s,bn),Se.bind($s,bn)}}return bn}function ci(A,G){A.ambientLightColor.needsUpdate=G,A.lightProbe.needsUpdate=G,A.sunLights.needsUpdate=G,A.sunLightShadows.needsUpdate=G,A.directionalLights.needsUpdate=G,A.directionalLightShadows.needsUpdate=G,A.pointLights.needsUpdate=G,A.pointLightShadows.needsUpdate=G,A.spotLights.needsUpdate=G,A.spotLightShadows.needsUpdate=G,A.rectAreaLights.needsUpdate=G,A.hemisphereLights.needsUpdate=G}function oo(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return se},this.getActiveMipmapLevel=function(){return ie},this.getRenderTarget=function(){return be},this.setRenderTargetTextures=function(A,G,ne){let J=Q.get(A);J.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),Q.get(A.texture).__webglTexture=G,Q.get(A.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:ne,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,G){let ne=Q.get(A);ne.__webglFramebuffer=G,ne.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(A,G=0,ne=0){be=A,se=G,ie=ne;let J=null,j=!1,ke=!1;if(A){let Be=Q.get(A);if(Be.__useDefaultFramebuffer!==void 0){S.bindFramebuffer(z.FRAMEBUFFER,Be.__webglFramebuffer),ge.copy(A.viewport),fe.copy(A.scissor),Ve=A.scissorTest,S.viewport(ge),S.scissor(fe),S.setScissorTest(Ve),re=-1;return}else if(Be.__webglFramebuffer===void 0)le.setupRenderTarget(A);else if(Be.__hasExternalTextures)le.rebindTextures(A,Q.get(A.texture).__webglTexture,Q.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let xt=A.depthTexture;if(Be.__boundDepthTexture!==xt){if(xt!==null&&Q.has(xt)&&(A.width!==xt.image.width||A.height!==xt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");le.setupDepthRenderbuffer(A)}}let $e=A.texture;($e.isData3DTexture||$e.isDataArrayTexture||$e.isCompressedArrayTexture)&&(ke=!0);let Je=Q.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Je[G])?J=Je[G][ne]:J=Je[G],j=!0):A.samples>0&&le.useMultisampledRTT(A)===!1?J=Q.get(A).__webglMultisampledFramebuffer:Array.isArray(Je)?J=Je[ne]:J=Je,ge.copy(A.viewport),fe.copy(A.scissor),Ve=A.scissorTest}else ge.copy(We).multiplyScalar(_e).floor(),fe.copy(at).multiplyScalar(_e).floor(),Ve=st;if(ne!==0&&(J=K),S.bindFramebuffer(z.FRAMEBUFFER,J)&&S.drawBuffers(A,J),S.viewport(ge),S.scissor(fe),S.setScissorTest(Ve),j){let Be=Q.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+G,Be.__webglTexture,ne)}else if(ke){let Be=G;for(let $e=0;$e<A.textures.length;$e++){let Je=Q.get(A.textures[$e]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+$e,Je.__webglTexture,ne,Be)}}else if(A!==null&&ne!==0){let Be=Q.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Be.__webglTexture,ne)}re=-1};function lo(A){let G=Q.get(A);return(G.__readFormat!==A.format||G.__readType!==A.type)&&(G.__readFormat=A.format,G.__readType=A.type,G.__formatReadable=D.textureFormatReadable(A.format),G.__typeReadable=D.textureTypeReadable(A.type)),G}this.readRenderTargetPixels=function(A,G,ne,J,j,ke,Ye,Be=0){if(!(A&&A.isWebGLRenderTarget)){ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let $e=Q.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ye!==void 0&&($e=$e[Ye]),$e){S.bindFramebuffer(z.FRAMEBUFFER,$e);try{let Je=A.textures[Be],xt=Je.format,yt=Je.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Be);let Ze=lo(Je);if(Ze.__formatReadable===!1){ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ze.__typeReadable===!1){ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=A.width-J&&ne>=0&&ne<=A.height-j&&z.readPixels(G,ne,J,j,Ne.convert(xt),Ne.convert(yt),ke)}finally{let Je=be!==null?Q.get(be).__webglFramebuffer:null;S.bindFramebuffer(z.FRAMEBUFFER,Je)}}},this.readRenderTargetPixelsAsync=async function(A,G,ne,J,j,ke,Ye,Be=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let $e=Q.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ye!==void 0&&($e=$e[Ye]),$e)if(G>=0&&G<=A.width-J&&ne>=0&&ne<=A.height-j){S.bindFramebuffer(z.FRAMEBUFFER,$e);let Je=A.textures[Be],xt=Je.format,yt=Je.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Be);let Ze=lo(Je);if(Ze.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ze.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let xe=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,xe),z.bufferData(z.PIXEL_PACK_BUFFER,ke.byteLength,z.STREAM_READ),z.readPixels(G,ne,J,j,Ne.convert(xt),Ne.convert(yt),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);let $t=be!==null?Q.get(be).__webglFramebuffer:null;S.bindFramebuffer(z.FRAMEBUFFER,$t);let kt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await lf(z,kt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,xe),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ke),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(xe),z.deleteSync(kt),ke}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,G=null,ne=0){let J=Math.pow(2,-ne),j=Math.floor(A.image.width*J),ke=Math.floor(A.image.height*J),Ye=G!==null?G.x:0,Be=G!==null?G.y:0;le.setTexture2D(A,0),z.copyTexSubImage2D(z.TEXTURE_2D,ne,0,0,Ye,Be,j,ke),S.unbindTexture()},this.copyTextureToTexture=function(A,G,ne=null,J=null,j=0,ke=0){let Ye,Be,$e,Je,xt,yt,Ze,xe,$t,kt=A.isCompressedTexture?A.mipmaps[ke]:A.image;if(ne!==null)Ye=ne.max.x-ne.min.x,Be=ne.max.y-ne.min.y,$e=ne.isBox3?ne.max.z-ne.min.z:1,Je=ne.min.x,xt=ne.min.y,yt=ne.isBox3?ne.min.z:0;else{let Yt=Math.pow(2,-j);Ye=Math.floor(kt.width*Yt),Be=Math.floor(kt.height*Yt),A.isDataArrayTexture?$e=kt.depth:A.isData3DTexture?$e=Math.floor(kt.depth*Yt):$e=1,Je=0,xt=0,yt=0}J!==null?(Ze=J.x,xe=J.y,$t=J.z):(Ze=0,xe=0,$t=0);let zt=Ne.convert(G.format),_n=Ne.convert(G.type),Oe;G.isData3DTexture?(le.setTexture3D(G,0),Oe=z.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(le.setTexture2DArray(G,0),Oe=z.TEXTURE_2D_ARRAY):(le.setTexture2D(G,0),Oe=z.TEXTURE_2D),S.activeTexture(z.TEXTURE0),S.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,G.flipY),S.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),S.pixelStorei(z.UNPACK_ALIGNMENT,G.unpackAlignment);let dn=S.getParameter(z.UNPACK_ROW_LENGTH),It=S.getParameter(z.UNPACK_IMAGE_HEIGHT),bn=S.getParameter(z.UNPACK_SKIP_PIXELS),jn=S.getParameter(z.UNPACK_SKIP_ROWS),Qn=S.getParameter(z.UNPACK_SKIP_IMAGES);S.pixelStorei(z.UNPACK_ROW_LENGTH,kt.width),S.pixelStorei(z.UNPACK_IMAGE_HEIGHT,kt.height),S.pixelStorei(z.UNPACK_SKIP_PIXELS,Je),S.pixelStorei(z.UNPACK_SKIP_ROWS,xt),S.pixelStorei(z.UNPACK_SKIP_IMAGES,yt);let Pi=A.isDataArrayTexture||A.isData3DTexture,Ot=G.isDataArrayTexture||G.isData3DTexture;if(A.isDepthTexture){let Yt=Q.get(A),hi=Q.get(G),oe=Q.get(Yt.__renderTarget),fn=Q.get(hi.__renderTarget);S.bindFramebuffer(z.READ_FRAMEBUFFER,oe.__webglFramebuffer),S.bindFramebuffer(z.DRAW_FRAMEBUFFER,fn.__webglFramebuffer);for(let Ii=0;Ii<$e;Ii++)Pi&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Q.get(A).__webglTexture,j,yt+Ii),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Q.get(G).__webglTexture,ke,$t+Ii)),z.blitFramebuffer(Je,xt,Ye,Be,Ze,xe,Ye,Be,z.DEPTH_BUFFER_BIT,z.NEAREST);S.bindFramebuffer(z.READ_FRAMEBUFFER,null),S.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(j!==0||A.isRenderTargetTexture||Q.has(A)){let Yt=Q.get(A),hi=Q.get(G);S.bindFramebuffer(z.READ_FRAMEBUFFER,V),S.bindFramebuffer(z.DRAW_FRAMEBUFFER,$);for(let oe=0;oe<$e;oe++)Pi?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Yt.__webglTexture,j,yt+oe):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Yt.__webglTexture,j),Ot?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,hi.__webglTexture,ke,$t+oe):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,hi.__webglTexture,ke),j!==0?z.blitFramebuffer(Je,xt,Ye,Be,Ze,xe,Ye,Be,z.COLOR_BUFFER_BIT,z.NEAREST):Ot?z.copyTexSubImage3D(Oe,ke,Ze,xe,$t+oe,Je,xt,Ye,Be):z.copyTexSubImage2D(Oe,ke,Ze,xe,Je,xt,Ye,Be);S.bindFramebuffer(z.READ_FRAMEBUFFER,null),S.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Ot?A.isDataTexture||A.isData3DTexture?z.texSubImage3D(Oe,ke,Ze,xe,$t,Ye,Be,$e,zt,_n,kt.data):G.isCompressedArrayTexture?z.compressedTexSubImage3D(Oe,ke,Ze,xe,$t,Ye,Be,$e,zt,kt.data):z.texSubImage3D(Oe,ke,Ze,xe,$t,Ye,Be,$e,zt,_n,kt):A.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ke,Ze,xe,Ye,Be,zt,_n,kt.data):A.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ke,Ze,xe,kt.width,kt.height,zt,kt.data):z.texSubImage2D(z.TEXTURE_2D,ke,Ze,xe,Ye,Be,zt,_n,kt);S.pixelStorei(z.UNPACK_ROW_LENGTH,dn),S.pixelStorei(z.UNPACK_IMAGE_HEIGHT,It),S.pixelStorei(z.UNPACK_SKIP_PIXELS,bn),S.pixelStorei(z.UNPACK_SKIP_ROWS,jn),S.pixelStorei(z.UNPACK_SKIP_IMAGES,Qn),ke===0&&G.generateMipmaps&&z.generateMipmap(Oe),S.unbindTexture()},this.initRenderTarget=function(A){Q.get(A).__webglFramebuffer===void 0&&le.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?le.setTextureCube(A,0):A.isData3DTexture?le.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?le.setTexture2DArray(A,0):le.setTexture2D(A,0),S.unbindTexture()},this.resetState=function(){se=0,ie=0,be=null,S.reset(),Ge.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Mi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Lt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Lt._getUnpackColorSpace()}};var Yf={idle:0,listening:1,thinking:2,speaking:3,working:4};var Zf=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,$f=`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uEnergy;
uniform float uPulse;
uniform float uState;
uniform float uAspect;
uniform float uOpacity;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.55;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv - 0.5;
  uv.x *= uAspect;
  float t = uTime;
  float listen  = step(0.5, uState) * (1.0 - step(1.5, uState));
  float think   = step(1.5, uState) * (1.0 - step(2.5, uState));
  float speak   = step(2.5, uState) * (1.0 - step(3.5, uState));
  float work    = step(3.5, uState);
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float mic = uEnergy * (0.45 + listen * 0.75 + speak * 0.95);

  // Where the noise is sampled: a slow drift, a swirl while it thinks, a
  // sideways stream while it works. Everything else stays where it was.
  vec2 q = uv * 12.0 + vec2(cos(t * 0.11), sin(t * 0.13)) * 0.8;
  q += think * vec2(cos(t * 0.55 + ang), sin(t * 0.55 + ang)) * 1.6;
  q.y += work * t * 1.4;

  float warp = fbm(q * 0.3 + t * 0.06);
  float w = fbm(q + warp * 1.1);
  float fine = fbm(q * 2.1 - t * 0.18 + warp);
  // Filaments, not a wash: a narrow band of the noise, lit up.
  float veins = smoothstep(0.50, 0.70, w);
  float thread = smoothstep(0.55, 0.78, fine) * veins;
  float glow = pow(max(0.0, 1.0 - r * 0.98), 1.5);
  float breathe = 0.9 + 0.1 * sin(t * (1.1 + listen * 0.7));
  float pulse = 1.0 + uPulse * 0.9;

  vec3 col = mix(uA, uB, smoothstep(0.30, 0.85, w));
  col = mix(col, uC, smoothstep(0.72, 0.98, w) * (0.55 + 0.35 * sin(ang * 2.0 + t * 0.4)));
  // A scan crossing the field is what "thinking" looks like from the outside.
  float scan = 1.0 - smoothstep(0.0, 0.05, abs(fract(uv.y * 0.9 - t * 0.16) - 0.5));
  col += uC * (thread * 1.0 + scan * think * 0.4 + veins * 0.2);
  col *= breathe * pulse * (0.85 + 0.55 * mic);
  // Fine grain: keeps the gradients from banding on a cheap panel.
  col += (hash(vUv * 917.0) - 0.5) * 0.02;

  // A soft shoulder instead of a hard clip: the peaks glow without turning
  // into flat white, so the filaments stay readable.
  col = col / (1.0 + col);
  float alpha = glow * (0.16 + veins * 0.55 + thread * 0.5 + mic * 0.35) * uOpacity;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
}`;var _u=["#67e8f9","#a78bfa","#e879f9","#67e8f9"];var Jf=new WeakMap;function Kf(i,e){let t=Math.max(0,e.width||0),n=Math.max(0,e.height||0);if(!t||!n)return;if(i.clearRect(0,0,t,n),i.globalAlpha=1,e.muted){i.globalAlpha=.34,i.fillStyle="rgba(220,228,245,0.75)",i.beginPath(),i.roundRect(0,n/2-1,t,2,1),i.fill(),i.globalAlpha=1;return}let s=!!e.live,r=e.gain||1,a=s&&e.sample?e.sample:()=>0,o=b=>Math.min(1,Math.max(0,a(b)*r)),l=e.colors&&e.colors.length>=2?e.colors:_u,c=o(0),d=e.time||0,f=Jf.get(i);f||Jf.set(i,f={at:d,flow:0,travel:0});let u=Math.min(.1,Math.max(0,d-f.at));f.at=d,!e.reduced&&c>.02&&(f.flow+=u*Math.min(1,c*3),f.travel+=u*(.02+c*.6));let m=e.reduced?0:f.flow,y=n/2,T=5,v=Math.max(3,n*.105),g=(b,I)=>{let P=t>0?I/t:0,U=Math.sin(P*Math.PI),w=o(P*.84),E=Math.sin(P*Math.PI*2.15+m*(.35+b*.12)+b*1.31),N=Math.pow(w,.78)*(.68+.32*Math.sin(P*Math.PI*3.4+b*2.05+m*.8)),k=n*(.035+.34*N)*U;return y+(b-(T-1)/2)*v+E*k*.66},C=i.createLinearGradient(0,0,t,0);l.forEach((b,I)=>C.addColorStop(I/Math.max(1,l.length-1),b)),i.beginPath();for(let b=0;b<=t;b+=4){let I=g(0,b)-n*.025;b===0?i.moveTo(b,I):i.lineTo(b,I)}for(let b=t;b>=0;b-=4)i.lineTo(b,g(T-1,b)+n*.025);i.closePath(),i.fillStyle=C,i.globalAlpha=.1+c*.2,i.fill();for(let b=0;b<T;b++){i.beginPath();for(let P=0;P<=t;P+=3){let U=g(b,P);P===0?i.moveTo(P,U):i.lineTo(P,U)}let I=Math.abs(b-(T-1)/2)<.6;i.strokeStyle=b===0||b===T-1?C:l[b%l.length],i.globalAlpha=(I?.85:.4)*(.5+c*.5),i.lineWidth=I?1.7:1.1,i.lineCap="round",i.lineJoin="round",i.stroke()}let L=Math.max(5,Math.min(14,Math.round(t/46)));for(let b=0;b<T;b++){let I=b%2?-1:1;for(let P=0;P<L;P++){let U=((P+b*.37+.5)/L%1+1)%1,w=f.travel,E=e.reduced?U:((U+I*w)%1+1)%1,N=E*t,k=g(b,N),Y=Math.pow(Math.sin(E*Math.PI),.6),K=o(E*.84),V=(.22+K*.78)*(.35+.65*Y),$=1.05+K*1.85,se=l[b%l.length];if(!e.reduced){let ie=Math.max(4,Math.min(18,$*5.5));i.beginPath();for(let be=0;be<=4;be++){let re=N-I*ie*(be/4);if(re<0||re>t)continue;let ve=g(b,re);be===0?i.moveTo(re,ve):i.lineTo(re,ve)}i.strokeStyle=se,i.globalAlpha=V*.4,i.lineWidth=Math.max(1,$*.8),i.lineCap="round",i.stroke()}i.globalAlpha=V*.22,i.fillStyle=se,i.beginPath(),i.arc(N,k,$*2.9,0,Math.PI*2),i.fill(),i.globalAlpha=Math.min(1,V*1.1),i.fillStyle="rgba(255,255,255,0.94)",i.beginPath(),i.arc(N,k,$*.85,0,Math.PI*2),i.fill()}}i.globalAlpha=1}var qt='"Sora", "Manrope", system-ui, sans-serif',hn='"Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',Ht="#F4F6FA",ln="#A7B0C0",Rn="#5EEAD4",so="#FBBF24",$v={listening:"Listening",thinking:"Thinking"},xu=1;async function Jv(){if(typeof FontFace>"u"||!document.fonts)return;let i=[new FontFace("Sora","url(../fonts/sora.woff2)",{weight:"300 800"}),new FontFace("Manrope","url(../fonts/manrope.woff2)",{weight:"400 700"})],e=Promise.all(i.map(async t=>{await t.load(),document.fonts.add(t)}));await Promise.race([e,new Promise(t=>setTimeout(t,2500))]).catch(()=>{})}var ep=`
float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}`,Kv=`
uniform float uTime; uniform float uEnergy;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${ep}
void main() {
  vec3 p = position;
  float d = noise3(p * 22.0 + vec3(0.0, uTime * 0.9, uTime * 0.6));
  p += normal * (d - 0.5) * (0.004 + uEnergy * 0.016);
  vP = p * 11.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`,jv=`
uniform float uTime; uniform float uEnergy; uniform float uThink;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uGlow;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${ep}
void main() {
  vec3 n = normalize(vN); vec3 v = normalize(vV);
  float facing = max(dot(n, v), 0.0);
  float fres = pow(1.0 - facing, 2.4);
  float t = uTime * (0.22 + uThink * 0.9 + uEnergy * 0.4);
  vec3 q = vP * 0.9 + vec3(0.0, t, -t * 0.6);
  float w = noise3(q * 1.6 + vec3(t));
  float f1 = noise3(q + w * 1.8);
  float f2 = noise3(q * 1.4 - vec3(t * 0.7, -t * 0.4, 0.0) + w);
  vec3 col = mix(uA, uB, smoothstep(0.3, 0.7, f1));
  col = mix(col, uC, smoothstep(0.45, 0.85, f2) * 0.8);
  float core = pow(facing, 3.5);
  col *= 0.55 + 0.6 * core;
  col += uGlow * core * (0.16 + uEnergy * 0.8);
  col += fres * vec3(0.78, 0.92, 1.0) * (0.85 + uEnergy * 0.8);
  vec3 l = normalize(vec3(-0.4, 0.7, 0.6));
  col += pow(max(dot(reflect(-l, n), v), 0.0), 40.0) * 0.55;
  gl_FragColor = vec4(col, 0.9 + fres * 0.1);
}`;function nn(i,e,t=2400){let n=document.createElement("canvas");n.width=Math.max(8,Math.round(i*t)),n.height=Math.max(8,Math.round(e*t));let s=n.getContext("2d"),r=new ps(n);r.colorSpace=vn,r.anisotropy=xu;let a=new on({map:r,transparent:!0,depthWrite:!1}),o=new _t(new Bi(i,e),a);return{canvas:n,ctx:s,tex:r,mesh:o,w:n.width,h:n.height,update(){r.needsUpdate=!0}}}function Jn(i,e,t,n,s,r){r=Math.min(r,n/2,s/2),i.beginPath(),i.moveTo(e+r,t),i.arcTo(e+n,t,e+n,t+s,r),i.arcTo(e+n,t+s,e,t+s,r),i.arcTo(e,t+s,e,t,r),i.arcTo(e,t,e+n,t,r),i.closePath()}function Fn(i,e,t,n,s={}){i.clearRect(0,0,e,t);let r=3,a=r;Jn(i,a,a,e-a*2,t-a*2,n);let o=i.createLinearGradient(0,0,0,t);if(o.addColorStop(0,s.fill0||"rgba(24, 27, 36, 0.94)"),o.addColorStop(1,s.fill1||"rgba(13, 15, 21, 0.95)"),i.fillStyle=o,i.fill(),i.lineWidth=s.hot?r*1.6:r,i.strokeStyle=s.hot?"rgba(94, 234, 212, 0.9)":"rgba(255, 255, 255, 0.13)",i.stroke(),!s.hot){let l=i.createLinearGradient(a+n,0,e-a-n,0);l.addColorStop(0,"rgba(255,255,255,0)"),l.addColorStop(.5,"rgba(255,255,255,0.34)"),l.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=l,i.fillRect(a+n,a-r/2,e-2*(a+n),r)}}function Tt(i,e,t,n,s,r,a=500,o="left",l=hn,c="0px"){i.font=`${a} ${s}px ${l}`,i.fillStyle=r,i.textAlign=o,i.textBaseline="alphabetic","letterSpacing"in i&&(i.letterSpacing=c),i.fillText(e,t,n),"letterSpacing"in i&&(i.letterSpacing="0px")}function En(i,e,t){if(e=String(e||""),i.measureText(e).width<=t)return e;for(;e&&i.measureText(e+"\u2026").width>t;)e=e.slice(0,-1);return e+"\u2026"}function jf(){let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,0.9)"),t.addColorStop(.35,"rgba(255,255,255,0.32)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128);let n=new ps(i);return n.colorSpace=vn,n}var Qv={mic(i){i.beginPath(),Jn(i,39,16,22,42,11),i.stroke(),i.beginPath(),i.arc(50,48,22,.12*Math.PI,.88*Math.PI),i.stroke(),i.beginPath(),i.moveTo(50,70),i.lineTo(50,84),i.stroke()},done(i){i.beginPath(),i.moveTo(27,52),i.lineTo(43,68),i.lineTo(74,35),i.stroke()},quiet(i){i.beginPath(),Jn(i,32,32,36,36,7),i.stroke()},end(i){i.beginPath(),i.moveTo(20,60),i.quadraticCurveTo(50,32,80,60),i.lineTo(72,69),i.lineTo(61,61),i.lineTo(61,53),i.quadraticCurveTo(50,48,39,53),i.lineTo(39,61),i.lineTo(28,69),i.closePath(),i.stroke()},eye(i){i.beginPath(),i.moveTo(14,50),i.quadraticCurveTo(50,16,86,50),i.quadraticCurveTo(50,84,14,50),i.stroke(),i.beginPath(),i.arc(50,50,11,0,Math.PI*2),i.stroke()},pc(i){i.beginPath(),Jn(i,16,22,68,44,6),i.stroke(),i.beginPath(),i.moveTo(36,82),i.lineTo(64,82),i.moveTo(50,66),i.lineTo(50,82),i.stroke()},pin(i){i.beginPath(),i.moveTo(50,86),i.lineTo(50,62),i.stroke(),i.beginPath(),i.moveTo(31,62),i.lineTo(69,62),i.lineTo(62,46),i.lineTo(62,20),i.lineTo(38,20),i.lineTo(38,46),i.closePath(),i.stroke()},leave(i){i.beginPath(),i.moveTo(32,32),i.lineTo(68,68),i.moveTo(68,32),i.lineTo(32,68),i.stroke()},think(i){for(let e=0;e<3;e++)i.beginPath(),i.arc(30+e*20,50,4.5,0,Math.PI*2),i.stroke()},photos(i){i.beginPath(),Jn(i,16,24,68,52,8),i.stroke(),i.beginPath(),i.moveTo(23,69),i.lineTo(42,49),i.lineTo(56,62),i.lineTo(65,54),i.lineTo(78,69),i.stroke(),i.beginPath(),i.arc(64,38,5,0,Math.PI*2),i.stroke()},style(i){let e=(t,n,s)=>{i.beginPath(),i.moveTo(t,n-s),i.quadraticCurveTo(t,n,t+s,n),i.quadraticCurveTo(t,n,t,n+s),i.quadraticCurveTo(t,n,t-s,n),i.quadraticCurveTo(t,n,t,n-s),i.stroke()};e(44,56,26),e(74,28,12)},folder(i){i.beginPath(),i.moveTo(14,30),i.lineTo(40,30),i.lineTo(48,38),i.lineTo(86,38),i.lineTo(86,78),i.lineTo(14,78),i.closePath(),i.stroke()},doc(i){i.beginPath(),i.moveTo(28,14),i.lineTo(60,14),i.lineTo(76,30),i.lineTo(76,86),i.lineTo(28,86),i.closePath(),i.stroke(),i.beginPath(),i.moveTo(38,50),i.lineTo(66,50),i.moveTo(38,62),i.lineTo(66,62),i.moveTo(38,74),i.lineTo(56,74),i.stroke()},close(i){i.beginPath(),i.moveTo(34,34),i.lineTo(66,66),i.moveTo(66,34),i.lineTo(34,66),i.stroke()},back(i){i.beginPath(),i.moveTo(58,30),i.lineTo(38,50),i.lineTo(58,70),i.stroke()},next(i){i.beginPath(),i.moveTo(42,30),i.lineTo(62,50),i.lineTo(42,70),i.stroke()},up(i){i.beginPath(),i.moveTo(30,56),i.lineTo(50,36),i.lineTo(70,56),i.moveTo(50,36),i.lineTo(50,74),i.stroke()},search(i){i.beginPath(),i.arc(44,44,20,0,Math.PI*2),i.stroke(),i.beginPath(),i.moveTo(59,59),i.lineTo(76,76),i.stroke()},pause(i){i.beginPath(),i.moveTo(40,32),i.lineTo(40,68),i.moveTo(60,32),i.lineTo(60,68),i.stroke()},holo(i){i.beginPath(),i.moveTo(50,22),i.lineTo(76,36),i.lineTo(76,64),i.lineTo(50,78),i.lineTo(24,64),i.lineTo(24,36),i.closePath(),i.stroke(),i.beginPath(),i.moveTo(24,36),i.lineTo(50,50),i.lineTo(76,36),i.moveTo(50,50),i.lineTo(50,78),i.stroke()}};function Qf(i,e){let{ctx:t,w:n,h:s}=i;t.clearRect(0,0,n,s),t.beginPath(),t.arc(n/2,s/2,n/2-4,0,Math.PI*2),t.fillStyle="rgba(20, 23, 31, 0.95)",t.fill(),t.lineWidth=3,t.strokeStyle="rgba(255,255,255,0.18)",t.stroke(),Ri(t,e,n/2,s/2,n*.62,Ht,7),i.update()}function Ri(i,e,t,n,s,r=Ht,a=6){i.save();let o=s/100;i.translate(t-50*o,n-50*o),i.scale(o,o),i.strokeStyle=r,i.fillStyle=r,i.lineWidth=a,i.lineCap="round",i.lineJoin="round",Qv[e]?.(i),i.restore()}async function sb({mode:i,session:e,api:t,tint:n}){let s=i==="flat",r=i==="immersive-ar",a=t.util;await Jv();let o=new Ac({antialias:!0,alpha:!0,powerPreference:"high-performance"});o.setClearColor(0,0),o.outputColorSpace=vn,o.setPixelRatio(s?Math.min(2,window.devicePixelRatio||1):1),xu=Math.max(1,o.capabilities.getMaxAnisotropy?.()||1),o.setSize(window.innerWidth,window.innerHeight);let l=o.domElement;Object.assign(l.style,{position:"fixed",inset:"0",width:"100vw",height:"100vh",zIndex:"2147483000",touchAction:"none",display:s?"block":"none"}),document.body.appendChild(l);let c=new va,d=new Ln(70,window.innerWidth/window.innerHeight,.01,100);d.position.set(0,1.6,0),c.add(d);let f=[],u=h=>(f.push(h),h),m=[],y=0,T=(()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}})(),v=h=>1-Math.pow(1-Math.min(1,Math.max(0,h)),4),g=!1,C={a:new lt,b:new lt,c:new lt},L=null,b=0,I=8246268,P=!1;try{b=Math.max(0,ro.findIndex(h=>h.name===localStorage.getItem("izuki.vr.theme")))}catch{}function U(h){let x=ro[h];if(C.a.setRGB(...x.orb[0]),C.b.setRGB(...x.orb[1]),C.c.setRGB(...x.orb[2]),h===0&&n){let M=parseInt(n.slice(1),16),_=new lt((M>>16&255)/255,(M>>8&255)/255,(M&255)/255);C.a.lerp(_,.6),C.b.lerp(_,.35),C.c.lerp(_,.45)}I=x.halo,L&&(L.uniforms.uA.value.copy(C.a),L.uniforms.uB.value.copy(C.b),L.uniforms.uC.value.copy(C.c)),Le?.set(x);let p=!!x.light&&!!Le;if(p!==P){P=p;for(let M of Ue)M.draw()}}function w(){b=(b+1)%ro.length,U(b);try{localStorage.setItem("izuki.vr.theme",ro[b].name)}catch{}return"This is "+ro[b].name+(r?".":", with its own sky.")+" Say \u201Cchange your look\u201D again for the next one."}let E=new jt;E.visible=!1,c.add(E);let N=u(new gn({uniforms:{uTime:{value:0},uEnergy:{value:0},uThink:{value:0},uA:{value:C.a},uB:{value:C.b},uC:{value:C.c},uGlow:{value:new lt(.82,.95,1)}},vertexShader:Kv,fragmentShader:jv,transparent:!0})),k=new _t(u(new Nn(.085,64,48)),N);k.renderOrder=2;let Y=u(new pi({map:u(jf()),color:6220500,transparent:!0,blending:Qt,depthWrite:!1,opacity:.3})),K=new bi(Y);K.scale.setScalar(.42),K.renderOrder=1;let V=u(new on({color:6220500,transparent:!0,opacity:0,blending:Qt,depthWrite:!1})),$=new _t(u(new wi(.118,.003,8,120,Math.PI*1.4)),V),se=u(new on({color:6220500,transparent:!0,opacity:0,blending:Qt,depthWrite:!1})),ie=new _t(u(new wi(.112,.0022,8,128)),se);ie.visible=!1,ie.renderOrder=2;let be=u(new on({color:6220500,transparent:!0,opacity:0,blending:Qt,depthWrite:!1})),re=new _t(u(new wi(.1,.0016,8,160)),be);re.visible=!1,E.add(K,k,$,ie,re),L=u(new gn({uniforms:{uTime:{value:0},uEnergy:{value:0},uPulse:{value:0},uState:{value:0},uAspect:{value:1.6},uOpacity:{value:.55},uA:{value:C.a.clone()},uB:{value:C.b.clone()},uC:{value:C.c.clone()}},vertexShader:Zf,fragmentShader:$f,transparent:!0,depthWrite:!1,blending:Qt}));let ve=new _t(u(new Bi(.86,.54)),L);ve.position.set(0,.01,-.14),ve.renderOrder=0,E.add(ve);let ge=nn(.56,.19);ge.mesh.position.set(0,-.2,.01),E.add(ge.mesh),u(ge.tex),u(ge.mesh.material),u(ge.mesh.geometry),m.push(ge.mesh.material);let fe={state:"",you:"",reply:"",stage:"",mic:0,energy:0,think:0,hovered:!1,hint:s?"Click the orb to talk. Drag to look around.":"Point at the orb and pull the trigger (or pinch) to talk."};function Ve(){let{ctx:h,w:x,h:p}=ge;Fn(h,x,p,52);let M=56,_=30,R=$v[fe.state]||fe.stage||"";R?(h.beginPath(),h.arc(M+9,_+34,9,0,Math.PI*2),h.fillStyle=Rn,h.fill(),h.font=`600 30px ${qt}`,Tt(h,En(h,R,x-M*2-40),M+34,_+45,30,Rn,600,"left",qt,"0.02em"),_+=62):_+=14,fe.you&&(h.font=`500 34px ${hn}`,Tt(h,En(h,fe.you,x-M*2),M,_+=40,34,ln,500),_+=10);let B=fe.reply||(fe.you?"":fe.hint),O=(H,te)=>(h.font=`500 ${te}px ${hn}`,h.measureText(H).width),X=fe.notice?a.fitLines(fe.notice,x-M*2,2,30,26,O):null,q=X?X.lines.length*X.size*1.3+22:0;if(B){let H=p-_-36-q,te=Math.max(1,Math.floor(H/(32*1.32))),ce=a.fitLines(B,x-M*2,Math.min(te,5),50,32,O),Ae=ce.size*1.32;_+=6;for(let he of ce.lines)Tt(h,he,M,_+=Ae,ce.size,fe.reply?Ht:ln,500)}if(Pt(fe.notice||fe.reply),X){let H=p-32-(X.lines.length-1)*X.size*1.3;for(let te of X.lines)Tt(h,te,M,H,X.size,fe.noticeWarn?so:ln,500),H+=X.size*1.3}ge.update()}let At=null,St=!1,Pt=h=>{St&&At&&h&&At.textContent!==h&&(At.textContent=h)},ue=0;function _e(h,x=12e3,p=!1){fe.notice=String(h||""),fe.noticeWarn=!!p,clearTimeout(ue),ue=setTimeout(()=>{fe.notice="",Ve()},x),Ve()}let Ue=[];function it(h,x,p){let M=nn(.088,.112,2400);u(M.tex),u(M.mesh.material),u(M.mesh.geometry),m.push(M.mesh.material);let _={c:M,icon:h,label:x,hot:!1,on:!1,shown:!0};return _.draw=()=>{let{ctx:R,w:B,h:O}=M;R.clearRect(0,0,B,O);let X=B*.38,q=B/2,H=X+10;R.beginPath(),R.arc(q,H,X,0,Math.PI*2);let te=R.createLinearGradient(0,H-X,0,H+X);te.addColorStop(0,_.hot?"rgba(44, 50, 64, 0.97)":"rgba(26, 29, 38, 0.95)"),te.addColorStop(1,_.hot?"rgba(26, 30, 40, 0.97)":"rgba(14, 16, 22, 0.95)"),R.fillStyle=te,R.fill(),R.lineWidth=_.hot||_.on?5:3,R.strokeStyle=_.on?Rn:_.hot?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.16)",R.stroke(),Ri(R,_.icon,q,H,X*1.05,_.on?Rn:Ht,6.5);let ce=P?{on:"#0F766E",hot:"#11151C",rest:"#2A303B"}:{on:Rn,hot:Ht,rest:ln};Tt(R,_.label,q,O-12,30,_.on?ce.on:_.hot?ce.hot:ce.rest,600,"center",qt,"0.01em"),M.update()},_.set=(R,B)=>{R===_.icon&&B===_.label||(_.icon=R,_.label=B,_.draw())},_.setOn=R=>{!!R!==_.on&&(_.on=!!R,_.draw())},_.draw(),st(M.mesh,{tap:p,hover:R=>{_.hot=R,_.draw(),M.mesh.position.z=R?.026:.02}}),E.add(M.mesh),Ue.push(_),_}function We(){let h=Ue.filter(p=>p.shown),x=h.length>6?.088:.1;h.forEach((p,M)=>{p.c.mesh.visible=!0,p.c.mesh.position.set((M-(h.length-1)/2)*x,-.375,.02)});for(let p of Ue)p.shown||(p.c.mesh.visible=!1)}let at=[];function st(h,x){return h.userData.ui=x,at.push(h),h}function de(h){let x=at.indexOf(h);x>=0&&at.splice(x,1)}let we=h=>{for(let x=h;x;x=x.parent)if(!x.visible)return!1;return!0},Te=new Xa;Te.far=10;let pe=new F,Pe=new F,rt=new fi,Xe=0,ot=[],mt=u(new zs(.006,20)),z=u(new Ft().setAttribute("position",new ut([0,0,0,0,0,-1],3)));function Nt(h,x){let p={kind:h,ctrl:x,source:null,hit:null,hover:null,press:null,origin:new F,dir:new F,buttons:[],scrollAt:0};return p.dot=new _t(mt,u(new on({color:16777215,transparent:!0,opacity:.9,depthTest:!1}))),p.dot.renderOrder=999,p.dot.visible=!1,c.add(p.dot),x&&(p.line=new Oi(z,u(new ri({color:10482666,transparent:!0,opacity:.5}))),p.line.visible=!1,x.add(p.line)),ot.push(p),p}let vt=(h,x=.25,p=16)=>{try{h.source?.gamepad?.hapticActuators?.[0]?.pulse?.(x,p)}catch{}};function D(h,x=!1){if(!h.hit)return;let p=h.hit.object.userData.ui,M=p.drag?p.drag():null;if(h.press={u:p,obj:h.hit.object,hit:h.hit,drag:M,grabOnly:x,dist:h.hit.distance,start:h.hit.point.clone(),offset:M?M.position.clone().sub(h.hit.point):null,moved:!1,t0:performance.now()},!M&&p.turn&&(h.press.turn=Cu(p.turn())),vt(h,.35,20),!x)try{p.down?.(h)}catch(_){console.warn("vr down",_)}}let S=new F,Z=new F,Q=new F;function le(h,x){let p=h.source?.hand?o.xr.getHand(h.index):null,M=p?.joints?.["index-finger-tip"],_=p?.joints?.["thumb-tip"];return M&&_?(M.getWorldPosition(x),_.getWorldPosition(Z),x.add(Z).multiplyScalar(.5)):h.ctrl.getWorldPosition(x)}function Re(h){if(s||!h.source)return!1;le(h,S);let x=null,p=1/0;for(let _ of at){let R=_.userData.ui;if(!(R.drag||R.grab||R.turn)||!we(_))continue;let B=_.geometry;B.boundingBox||B.computeBoundingBox(),_.updateWorldMatrix(!0,!1),Q.copy(S),_.worldToLocal(Q);let O=B.boundingBox,X=_.getWorldScale(Z),q=(_===k?.07:.03)/Math.max(.001,X.x),H=Math.max(O.min.x-Q.x,0,Q.x-O.max.x),te=Math.max(O.min.y-Q.y,0,Q.y-O.max.y),ce=Math.max(O.min.z-Q.z,0,Q.z-O.max.z);if(H>q||te>q||ce>q+.05/Math.max(.001,X.x))continue;let Ae=Math.hypot(H,te,ce);Ae<p&&(p=Ae,x={m:_,u:R})}if(!x)return!1;if(!(x.u.drag||x.u.grab)&&x.u.turn)return h.press={u:x.u,obj:x.m,hit:null,drag:null,turn:Cu(x.u.turn()),direct:!0,grabOnly:!1,start:S.clone(),moved:!1,t0:performance.now()},vt(h,.5,28),!0;let M=(x.u.drag||x.u.grab)();return M?(h.press={u:x.u,obj:x.m,hit:null,drag:M,direct:!0,grabOnly:!1,offset:M.position.clone().sub(S),start:S.clone(),moved:!1,t0:performance.now()},vt(h,.5,28),!0):!1}function Ie(h,x=!0){let p=h.press;if(h.press=null,!!p){if(!p.grabOnly)try{p.u.up?.(performance.now()-p.t0,x&&!p.moved)}catch(M){console.warn("vr up",M)}if(p.moved&&p.turn){ee.view.spin=Math.max(-4,Math.min(4,p.turn.vel));return}if(p.moved){p.u.dropped?.();return}if(p.direct){if(!x)return;let M=null,_=p.obj.geometry?.parameters;if(_?.width&&_?.height){le(h,S);let R=p.obj.worldToLocal(S.clone());M={uv:{x:Math.max(0,Math.min(1,R.x/_.width+.5)),y:Math.max(0,Math.min(1,R.y/_.height+.5))},point:S.clone()}}try{p.u.tap?.(M,h)}catch(R){console.warn("vr tap",R)}return}if(!(p.grabOnly||!x)&&!(!h.hit||h.hit.object!==p.obj))try{p.u.tap?.(h.hit,h)}catch(M){console.warn("vr tap",M)}}}function ae(h){h.lookAt(pe.x,h.position.y,pe.z)}let ye=[],Ee=(h,x,p,M)=>{h.addEventListener(x,p,M),ye.push(()=>h.removeEventListener(x,p,M))},Qe=null;if(!s){for(let h=0;h<2;h++){let x=o.xr.getController(h);c.add(x);let p=Nt("xr",x);p.index=h,Ee(x,"connected",M=>{p.source=M.data,p.line.visible=!0}),Ee(x,"disconnected",()=>{p.source=null,p.line.visible=!1,p.dot.visible=!1,p.press=null}),Ee(x,"selectstart",()=>{p.selected=!1,!Re(p)&&(me(p),D(p))}),Ee(x,"select",()=>{p.selected=!0}),Ee(x,"selectend",()=>{me(p),Ie(p,p.selected),p.selected=!1}),Ee(x,"squeezestart",()=>{Re(p)||(me(p),D(p,!0))}),Ee(x,"squeezeend",()=>Ie(p,!1))}for(let h=0;h<2;h++)c.add(o.xr.getHand(h));if(!r){let h=u(new Nn(.006,8,6)),x=u(new on({color:13496317,transparent:!0,opacity:.85}));Qe={jointGeo:h,jointMat:x}}}let Fe=0;if(!s)try{o.xr.enabled=!0;let h=e.enabledFeatures,x=!h||h.includes("local-floor")?"local-floor":"local";x==="local"&&(Fe=-1.6),o.xr.setReferenceSpaceType(x);try{o.xr.setFramebufferScaleFactor(1.25)}catch{}await o.xr.setSession(e);try{o.xr.setFoveation(.2)}catch{}let p=[...e.inputSources||[]].filter(M=>!ot.some(_=>_.source===M));if(p.length){let M=new Event("inputsourceschange");Object.assign(M,{session:e,added:p,removed:[]}),e.dispatchEvent(M)}}catch(h){for(let x of ye)try{x()}catch{}l.remove(),o.dispose();try{await e.end()}catch{}throw h}let Le=r?null:ey(c,Fe);U(b);let et=new Ce,tt=s?Nt("mouse",null):null,dt=null,W=-.2,De=0;if(s){tt.source={};let h=x=>{et.set(x.clientX/window.innerWidth*2-1,-(x.clientY/window.innerHeight)*2+1)};Ee(l,"pointermove",x=>{h(x),dt&&(De-=(x.clientX-dt.x)*.004,W-=(x.clientY-dt.y)*.004,W=Math.max(-1.2,Math.min(1.2,W)),dt={x:x.clientX,y:x.clientY})}),Ee(l,"pointerdown",x=>{h(x),me(tt),tt.hit?D(tt):dt={x:x.clientX,y:x.clientY},l.setPointerCapture?.(x.pointerId)}),Ee(l,"pointerup",x=>{h(x),dt=null,me(tt),Ie(tt)}),Ee(l,"pointercancel",()=>{dt=null,tt.press=null}),Ee(l,"wheel",x=>{let p=tt.hit?.object.userData.ui;p?.scroll&&(x.preventDefault(),p.scroll(Math.sign(x.deltaY)*Math.min(5,Math.ceil(Math.abs(x.deltaY)/60))))},{passive:!1}),Ee(window,"keydown",x=>{x.key==="Escape"?na():x.key===" "&&x.target===document.body&&(x.preventDefault(),t.tapOrb())}),Ee(window,"resize",()=>{d.aspect=window.innerWidth/window.innerHeight,d.updateProjectionMatrix(),o.setSize(window.innerWidth,window.innerHeight)})}function me(h){if(h.kind==="mouse")Te.setFromCamera(et,d),h.origin.copy(Te.ray.origin),h.dir.copy(Te.ray.direction);else{if(!h.source)return!1;h.ctrl.getWorldPosition(h.origin),h.ctrl.getWorldQuaternion(rt),h.dir.set(0,0,-1).applyQuaternion(rt)}Te.set(h.origin,h.dir);let x=Te.intersectObjects(at,!1);return h.hit=x.find(p=>we(p.object))||null,!0}function Ne(h){h.holdAt=performance.now(),h.holdListening=fe.state==="listening",h.holdListening||t.tapOrb()}function Ge(h,x){let p=h.holdListening;h.holdListening=!1,(p||x>600)&&t.tapOrb()}st(k,{tap:()=>t.tapOrb(),drag:()=>E,dropped:()=>{E.userData.placed=!0},hover:h=>{fe.hovered=h}}),st(ge.mesh,{drag:()=>E,dropped:()=>{E.userData.placed=!0}});let Se=it("mic","Talk",null);Object.assign(Se.c.mesh.userData.ui,{tap:null,down:()=>Ne(Se),up:(h,x)=>{x&&Ge(Se,h)}});let nt=it("pause","Pause",()=>t.hangUp()),je=it("eye","Look",()=>{ao(),t.look()}),Gt=()=>{Me.open?ne():G().then(h=>{h&&t.speak(h)})},Ut=()=>{let h=t.lastReply();h?Du(h):t.speak("There's nothing to pin yet. Ask me something first.")},zn=()=>{if(xe.open)return Qn();if(!t.pc.current())return _e("Your photos are on your PC: pair this headset with it once (leave the room, Remote, Pair).",12e3,!0);jn("Pictures").then(h=>{h&&_e(h,12e3,!0)})},Kn=()=>_e(w(),5e3),Rc=it("photos","Photos",zn),Pc=it("pc","My PC",Gt);it("pin","Pin",Ut),it("style","Style",Kn),it("leave","Leave",()=>na()),nt.shown=!1,je.shown=!1,We();let ts=[];function Cs(h,x,p){let M=nn(.205,.054,2400);u(M.tex),u(M.mesh.material),u(M.mesh.geometry),g||m.push(M.mesh.material);let _={c:M,hot:!1};return _.draw=()=>{let{ctx:R,w:B,h:O}=M;Fn(R,B,O,(O-6)/2,{hot:_.hot}),Ri(R,h,58,O/2,50,Rn,7),R.font=`500 37px ${hn}`,Tt(R,En(R,x,B-124),98,O/2+13,37,Ht,500),M.update()},_.draw(),st(M.mesh,{tap:()=>{qr(),t.ask(p)},hover:R=>{_.hot=R,_.draw()}}),E.add(M.mesh),ts.push(_),_}let qs=!1,Rs=!1;try{qs=localStorage.getItem("izuki.vr.tried")!=="1"}catch{}function qr(){qs=!1;for(let h of ts)h.c.mesh.visible=!1;try{localStorage.setItem("izuki.vr.tried","1")}catch{}}function Gi(){ts.forEach((h,x)=>{h.c.mesh.position.set((x-(ts.length-1)/2)*.218,.17,.01)}),tr()}t.hasCamera().then(h=>{je.shown=!!h,We(),Cs(h?"eye":"mic",h?"\u201CWhat's this?\u201D":"\u201CWhat can you do?\u201D",h?"What's this?":"What can you do?"),Cs("photos","\u201CShow my photos\u201D","Show my photos"),Cs("style","\u201CChange your look\u201D","Change your look"),Gi()});let He={group:new jt,photo:null,text:nn(.5,.15),img:null,url:"",want:"",closed:"",seq:0,marks:[],say:"",t0:0,anim:!1,close:nn(.05,.05)};He.group.visible=!1,c.add(He.group),st(He.text.mesh,{drag:()=>He.group}),u(He.text.tex),u(He.close.tex),He.group.add(He.text.mesh,He.close.mesh),Qf(He.close,"close"),st(He.close.mesh,{tap:()=>{He.seq++,He.closed=He.want,He.group.visible=!1}});function Yr(){let{ctx:h,w:x,h:p}=He.text;Fn(h,x,p,44);let M=(B,O)=>(h.font=`500 ${O}px ${hn}`,h.measureText(B).width),_=a.fitLines(He.say,x-96,4,38,26,M),R=22;for(let B of _.lines)Tt(h,B,48,R+=_.size*1.32,_.size,Ht,500);He.text.update(),Pt(He.say)}function Zr(h){let x=He.photo;if(!x||!He.img)return;let{ctx:p,w:M,h:_}=x;p.clearRect(0,0,M,_),p.save(),Jn(p,0,0,M,_,28),p.clip(),p.drawImage(He.img,0,0,M,_),p.restore();let R=He.marks.length,B=M*(He.steps?.03:.065),O=X=>({x:X.x/1e3*M,y:X.y/1e3*_});He.marks.forEach((X,q)=>{let H=Math.max(0,Math.min(1,h*R-q));if(H<=0)return;let{x:te,y:ce}=O(X);if(He.steps&&q>0&&Ys(p,O(He.marks[q-1]),{x:te,y:ce},B,Math.min(1,H*2)),p.save(),p.shadowColor="rgba(0,0,0,0.55)",p.shadowBlur=10,p.shadowOffsetY=3,p.strokeStyle=Rn,p.lineWidth=6,p.lineCap="round",p.beginPath(),p.arc(te,ce,B,-Math.PI/2,-Math.PI/2+Math.PI*2*H),p.stroke(),p.restore(),He.steps&&R>1&&H>.3){let Ae=Math.min(M-26,Math.max(26,te-B*.75)),he=Math.min(_-26,Math.max(26,ce-B*.75));p.save(),p.shadowColor="rgba(0,0,0,0.5)",p.shadowBlur=8,p.fillStyle=Rn,p.beginPath(),p.arc(Ae,he,22,0,Math.PI*2),p.fill(),p.restore(),p.font=`700 26px ${hn}`;let Ke=String(q+1);Tt(p,Ke,Ae-p.measureText(Ke).width/2,he+9,26,"#0b1016",700)}if(H>.85&&X.label){p.font=`600 28px ${hn}`;let Ae=p.measureText(X.label).width,he=Math.min(M-Ae-40,Math.max(10,te-Ae/2-16)),Ke=ce+B+12>_-50?ce-B-56:ce+B+12;He.steps&&(he=te+B+16+Ae+32<=M-10?te+B+16:Math.max(10,te-B-16-Ae-32),Ke=Math.min(_-54,Math.max(10,ce-22))),Jn(p,he,Ke,Ae+32,44,22),p.fillStyle="rgba(14,16,22,0.88)",p.fill(),Tt(p,X.label,he+16,Ke+31,28,Ht,600)}}),x.update()}function Ys(h,x,p,M,_){let R=p.x-x.x,B=p.y-x.y,O=Math.hypot(R,B);if(O<=2*M+12)return;let X=R/O,q=B/O,H=x.x+X*(M+6),te=x.y+q*(M+6),ce=(O-2*M-12)*_,Ae=H+X*ce,he=te+q*ce;if(h.save(),h.shadowColor="rgba(0,0,0,0.5)",h.shadowBlur=8,h.strokeStyle=Rn,h.lineWidth=5,h.lineCap="round",h.setLineDash([16,12]),h.beginPath(),h.moveTo(H,te),h.lineTo(Ae,he),h.stroke(),h.setLineDash([]),_>=1){let Et=-q,bt=X;h.fillStyle=Rn,h.beginPath(),h.moveTo(Ae+X*4,he+q*4),h.lineTo(Ae-X*18+Et*18*.6,he-q*18+bt*18*.6),h.lineTo(Ae-X*18-Et*18*.6,he-q*18-bt*18*.6),h.closePath(),h.fill()}h.restore()}function ao(){He.group.visible&&(He.say="Looking\u2026",Yr())}async function Zs({url:h,w:x,h:p,marks:M,say:_,picked:R,steps:B}){if(R)He.closed="";else if(h===He.closed)return;let O=++He.seq;if(He.want=h,h!==He.url){let X=new Image;X.src=h;try{await X.decode()}catch{return}if(O!==He.seq)return;He.img=X,He.url=h;let q=p/Math.max(1,x),H=Math.min(.42,.5*q),te=H/q;He.photo&&(de(He.photo.mesh),He.group.remove(He.photo.mesh),He.photo.tex.dispose(),He.photo.mesh.geometry.dispose(),He.photo.mesh.material.dispose()),He.photo=nn(te,H,2048),He.group.add(He.photo.mesh),st(He.photo.mesh,{drag:()=>He.group}),He.photo.mesh.position.set(0,.1,0),He.text.mesh.position.set(0,.1-H/2-.09,0),He.close.mesh.position.set(te/2-.01,.1+H/2-.01,.005)}if(He.marks=Array.isArray(M)?M:[],He.steps=!!B,He.say=String(_||""),He.t0=performance.now(),He.anim=He.marks.length>0,!He.group.visible){let X=Xe-.6,q=.85;He.group.position.set(pe.x-Math.sin(X)*q,pe.y-.08,pe.z-Math.cos(X)*q),ae(He.group)}He.group.visible=!0,Zr(He.anim?0:1),Yr()}let Me={group:new jt,open:!1,live:!1,gen:0,target:null,err:"",clicks:Promise.resolve(),doing:"",busy:!1,screen:null,bar:nn(1.6,.09),handle:nn(.32,.035),aspect:9/16};Me.group.visible=!1,c.add(Me.group),u(Me.bar.tex),u(Me.handle.tex);function $r(h,x){Me.screen&&(de(Me.screen.mesh),Me.group.remove(Me.screen.mesh),Me.screen.tex.dispose(),Me.screen.mesh.geometry.dispose(),Me.screen.mesh.material.dispose());let p=x/h,M=Math.min(1.6,1.1/p),_=nn(M,M*p,h/M);_.mesh.material.transparent=!1,_.mesh.material.depthWrite=!0,Me.screen=_,Me.aspect=p,Me.group.add(_.mesh);let R=M*p/2;return Me.bar.mesh.position.set(0,-R-.06,0),Me.handle.mesh.position.set(0,R+.04,0),st(_.mesh,{tap:B=>{if(!B?.uv||!Me.live)return;let{nx:O,ny:X}=a.pcPoint(B.uv.x,B.uv.y),q=Me.gen;Ye(B.point);let H=()=>Me.open&&q===Me.gen&&Me.live;Me.clicks=Me.clicks.then(async()=>{if(!H())return;let te=await t.pc.send({op:"point",nx:O,ny:X},Me.target);if(te?.ok===!1){q===Me.gen&&(Me.err=te.error||"",ci());return}if(!H())return;let ce=await t.pc.send({op:"click",button:"left"},Me.target);H()&&(Me.err=ce?.ok===!0?"":ce?.error||"The click wasn't confirmed. Check the PC before trying again.",ci())}).catch(te=>{H()&&(Me.err=String(te?.message||"The click wasn't confirmed. Check the PC before trying again."),ci())})},scroll:B=>{Me.live&&t.pc.send({op:"scroll",dy:B},Me.target)}}),_}$r(1280,720),Me.group.add(Me.bar.mesh,Me.handle.mesh);{let{ctx:h,w:x,h:p}=Me.handle;h.clearRect(0,0,x,p),Jn(h,4,4,x-8,p-8,(p-8)/2),h.fillStyle="rgba(255,255,255,0.34)",h.fill(),Me.handle.update()}st(Me.handle.mesh,{drag:()=>Me.group});function Jr(h){Me.live=!1;let x=Me.screen,{ctx:p,w:M,h:_}=x;Fn(p,M,_,24),p.font=`500 ${Math.round(_*.05)}px ${hn}`;let R=a.wrapLines(h,M*.7,B=>p.measureText(B).width);R.forEach((B,O)=>Tt(p,B,M/2,_/2+(O-(R.length-1)/2)*_*.075,Math.round(_*.05),ln,500,"center")),x.update()}function Ic(h){(Math.abs(h.height/h.width-Me.aspect)>.01||Me.screen.w!==h.width)&&$r(h.width,h.height);let x=Me.screen;x.ctx.drawImage(h,0,0,x.w,x.h),x.update(),Me.live=!0}function ci(){let{ctx:h,w:x,h:p}=Me.bar;Fn(h,x,p,48),h.beginPath(),h.arc(72,p/2,13,0,Math.PI*2),h.fillStyle=Me.err?so:Rn,h.fill();let M=Me.err||(Me.doing?"Izuki: "+Me.doing:(Me.target?.name||t.pc.name())+" \xB7 point and click, thumbstick to scroll");h.font=`500 60px ${hn}`,Tt(h,En(h,M,x-800),116,p/2+21,60,Me.err?so:Ht,500);let _=(R,B,O)=>{Jn(h,R,30,280,p-60,(p-60)/2),h.fillStyle=O?"rgba(220, 38, 38, 0.82)":"rgba(255, 255, 255, 0.07)",h.fill(),O||(h.lineWidth=3,h.strokeStyle="rgba(255,255,255,0.16)",h.stroke()),Tt(h,B,R+140,p/2+19,52,Ht,600,"center",qt,"0.02em")};Me.busy&&_(x-620,"Stop",!0),_(x-310,"Close",!1),Me.bar.update()}st(Me.bar.mesh,{tap:h=>{let x=(h?.uv?.x??0)*Me.bar.w;if(x>Me.bar.w-320)ne();else if(Me.busy&&x>Me.bar.w-630){let p=Me.gen;t.pc.send({op:"stop"},Me.target).then(M=>{!Me.open||p!==Me.gen||(M?.ok===!1?Me.err=M.error||"Your PC didn't confirm it stopped.":(Me.busy=!1,Me.err=""),ci())})}},drag:()=>Me.group});let oo=h=>new Promise(x=>setTimeout(x,h));async function lo(h){for(;Me.open&&h===Me.gen;){let x=performance.now(),p=await t.pc.shot(1280,Me.target);if(!Me.open||h!==Me.gen)break;if(p.blob){let M=()=>Me.open&&h===Me.gen,_=null;try{_=await createImageBitmap(p.blob),M()&&(Ic(_),Me.err&&(Me.err="",ci()))}catch{M()&&(Me.err="A picture from your PC didn't come through.",Jr(Me.err),ci())}finally{_?.close?.()}}else Me.err=p.error||"Your PC didn't answer.",Jr(Me.err),ci();await oo(p.blob?Math.max(120,320-(performance.now()-x)):3e3)}}async function A(h){for(;Me.open&&h===Me.gen;){let x=await t.pc.status(Me.target);if(!Me.open||h!==Me.gen)break;x.error||(Me.doing=x.doing,Me.busy=x.busy,ci()),await oo(3e3)}}async function G(){if(!t.pc.current())return"This headset isn't paired with your PC yet. Leave VR, open Remote in Izuki and pair your PC once.";let h=1.55;Me.group.position.set(pe.x-Math.sin(Xe)*h,pe.y-.02,pe.z-Math.cos(Xe)*h),ae(Me.group),Me.group.visible=!0,Me.open=!0,Me.err="",Me.target=t.pc.current(),J("pc");let x=++Me.gen;return Jr("Connecting to "+(Me.target?.name||t.pc.name())+"\u2026"),ci(),lo(x),A(x),""}function ne(){Me.open=!1,Me.gen++,Me.group.visible=!1,E.userData.placed==="pc"&&(xe?.open?E.userData.placed="files":oe?.open?E.userData.placed="web":ee?.open?E.userData.placed="holo":er())}function J(h){if(E.userData.placed!==!0){if(!E.userData.placed){let x=Xe+.7;ti={x:pe.x-Math.sin(x)*.7,y:pe.y-.17,z:pe.z-Math.cos(x)*.7}}E.userData.placed=h}}let j=[],ke=u(new xs(.012,.018,32));function Ye(h){let x=new _t(ke,new on({color:6220500,transparent:!0,opacity:.9,depthTest:!1}));x.position.copy(h),x.lookAt(pe),x.renderOrder=998,c.add(x),j.push({m:x,t0:performance.now()})}let Be=1,$e=.74,Je=4,xt=3,yt=Je*xt,Ze=.12,xe={group:new jt,card:nn(Be,$e),handle:nn(.3,.035),open:!1,gen:0,path:"",up:"",items:[],page:0,title:"",err:"",loading:!1,thumbs:new Map,pending:new Set,btns:[]};xe.group.visible=!1,c.add(xe.group),xe.group.add(xe.card.mesh,xe.handle.mesh),xe.handle.mesh.position.set(0,$e/2+.035,0),u(xe.card.tex),u(xe.handle.tex);{let{ctx:h,w:x,h:p}=xe.handle;Jn(h,4,4,x-8,p-8,(p-8)/2),h.fillStyle="rgba(255,255,255,0.34)",h.fill(),xe.handle.update()}st(xe.handle.mesh,{drag:()=>xe.group});let $t=()=>xe.items.slice(xe.page*yt,xe.page*yt+yt),kt=()=>Math.max(1,Math.ceil(xe.items.length/yt)),zt=h=>xe.path+"|"+h.name;function _n(h){let{w:x,h:p}=xe.card,M=p*Ze,_=x*.018,R=(x-_*(Je+1))/Je,B=(p-M-_*(xt+1))/xt;return{x:_+h%Je*(R+_),y:M+_+Math.floor(h/Je)*(B+_),w:R,h:B}}function Oe(){let{ctx:h,w:x,h:p}=xe.card;Fn(h,x,p,56);let M=p*Ze;xe.btns=[];let _=M*.62,R=M*.56,B=x-44,O=(q,H)=>{let te=B-_/2;h.beginPath(),h.arc(te,R,_/2,0,Math.PI*2),h.fillStyle="rgba(255,255,255,0.06)",h.fill(),h.lineWidth=3,h.strokeStyle="rgba(255,255,255,0.16)",h.stroke(),Ri(h,q,te,R,_*.62,Ht,7),xe.btns.push({x0:B-_,x1:B,act:H}),B-=_+20};O("close",()=>Qn()),xe.page+1<kt()&&O("next",()=>{xe.page++,Oe(),dn(xe.gen)}),xe.page>0&&O("back",()=>{xe.page--,Oe(),dn(xe.gen)}),xe.path&&O("up",()=>{bn(xe.up,"")}),h.font=`600 50px ${qt}`;let X=En(h,xe.title||"Your folders",B-220);if(Tt(h,X,56,R+18,50,Ht,600,"left",qt,"-0.01em"),kt()>1){h.font=`600 50px ${qt}`;let q=h.measureText(X).width;Tt(h,`${xe.page+1} / ${kt()}`,56+q+28,R+16,34,ln,500)}if(xe.loading||xe.err||!xe.items.length){let q=xe.loading?"Opening\u2026":xe.err||"This folder is empty.";h.font=`500 46px ${hn}`;let H=a.wrapLines(q,x*.7,te=>h.measureText(te).width);H.forEach((te,ce)=>Tt(h,te,x/2,p*.55+(ce-(H.length-1)/2)*64,46,xe.err?so:ln,500,"center")),xe.card.update();return}$t().forEach((q,H)=>{let te=_n(H);h.save(),Jn(h,te.x,te.y,te.w,te.h,26),h.fillStyle="rgba(255,255,255,0.045)",h.fill(),h.clip();let ce=xe.thumbs.get(zt(q));if(ce){let he=Math.max(te.w/ce.width,te.h/ce.height);h.drawImage(ce,te.x+(te.w-ce.width*he)/2,te.y+(te.h-ce.height*he)/2,ce.width*he,ce.height*he)}else Ri(h,q.dir?"folder":t.isPicture(q.name)?"photos":"doc",te.x+te.w/2,te.y+te.h*.42,Math.min(te.w,te.h)*.4,q.dir?Ht:ln,4);let Ae=h.createLinearGradient(0,te.y+te.h-92,0,te.y+te.h);Ae.addColorStop(0,"rgba(10,12,18,0)"),Ae.addColorStop(1,"rgba(10,12,18,0.86)"),h.fillStyle=Ae,h.fillRect(te.x,te.y+te.h-92,te.w,92),h.font=`500 30px ${hn}`,Tt(h,En(h,q.name,te.w-36),te.x+18,te.y+te.h-20,30,Ht,500),h.restore()}),xe.card.update()}async function dn(h){for(let x of $t()){if(h!==xe.gen||!xe.open)return;let p=zt(x);if(x.dir||!t.isPicture(x.name)||xe.thumbs.has(p)||xe.pending.has(p))continue;xe.pending.add(p);let M=null;try{M=await t.thumb(xe.path,x)}finally{h===xe.gen&&xe.pending.delete(p)}if(h!==xe.gen||!xe.open){M?.close?.();return}if(xe.thumbs.has(p)){M?.close?.();continue}xe.thumbs.set(p,M||null),M&&Oe()}}function It(){for(let h of xe.thumbs.values())h?.close?.();xe.thumbs.clear(),xe.pending.clear()}async function bn(h,x){let p=++xe.gen;It(),Object.assign(xe,{loading:!0,err:"",items:[],page:0,title:x||xe.title}),Oe();let M;if(h)M=await t.pc.list(h);else{let _=await t.pc.roots();M=_.error?_:{path:"",up:"",items:_.roots.map(R=>({name:R.name,dir:!0,at:R.path}))}}return p!==xe.gen||!xe.open?"":(xe.loading=!1,M.error?(xe.err=M.error,Oe(),M.error):(Object.assign(xe,{path:M.path,up:M.up,items:M.items}),x||(xe.title=M.path?String(M.path).split(/[\\/]/).filter(Boolean).slice(-2).join(" \u203A "):"Your folders"),Oe(),dn(p),""))}st(xe.card.mesh,{tap:h=>{if(!h?.uv)return;let{w:x,h:p}=xe.card,M=h.uv.x*x,_=(1-h.uv.y)*p;if(_<p*Ze){xe.btns.find(O=>M>=O.x0&&M<=O.x1)?.act();return}if(xe.loading)return;let R=$t().findIndex((O,X)=>{let q=_n(X);return M>=q.x&&M<=q.x+q.w&&_>=q.y&&_<=q.y+q.h}),B=$t()[R];B&&(B.dir?bn(B.at||t.joinPath(xe.path,B.name),B.name):t.openPhoto(xe.path,B).then(O=>{O&&_e(O,12e3,!0)}))},scroll:h=>{let x=Math.max(0,Math.min(kt()-1,xe.page+Math.sign(h)));x!==xe.page&&(xe.page=x,Oe(),dn(xe.gen))}});async function jn(h){if(!xe.open){let _=Xe-(Me.open?.85:.05),R=1.15;xe.group.position.set(pe.x-Math.sin(_)*R,pe.y-.04,pe.z-Math.cos(_)*R),ae(xe.group),J("files")}if(xe.open=!0,xe.group.visible=!0,!h)return bn("","Your folders");let x=++xe.gen;Object.assign(xe,{loading:!0,err:""}),Oe();let p=await t.pc.roots();if(!xe.open||x!==xe.gen)return"";if(p.error)return xe.loading=!1,xe.err=p.error,Oe(),p.error;let M=p.roots.find(_=>String(_.name).toLowerCase()===h.toLowerCase());return M?bn(M.path,M.name):(await bn("","Your folders"),"I couldn't find a "+h+" folder on your PC, so here are all your folders.")}function Qn(){xe.open=!1,xe.gen++,xe.group.visible=!1,It(),E.userData.placed==="files"&&(Me.open?E.userData.placed="pc":oe.open?E.userData.placed="web":ee.open?E.userData.placed="holo":er())}let Pi=1,Ot=.1,Yt=.62,hi=5,oe={group:new jt,head:nn(Pi,Ot),body:nn(Pi,Yt),handle:nn(.3,.035),open:!1,gen:0,q:"",typed:"",mode:"",results:[],page:null,title:"",paras:[],first:0,line:0,next:null,history:[],more:!1,err:"",btns:[],rows:[]},fn=null;oe.group.visible=!1,c.add(oe.group),oe.group.add(oe.head.mesh,oe.body.mesh,oe.handle.mesh),oe.head.mesh.position.set(0,Yt/2+.008+Ot/2,0),oe.handle.mesh.position.set(0,Yt/2+.016+Ot+.02,0),u(oe.head.tex),u(oe.body.tex),u(oe.handle.tex);{let{ctx:h,w:x,h:p}=oe.handle;Jn(h,4,4,x-8,p-8,(p-8)/2),h.fillStyle="rgba(255,255,255,0.34)",h.fill(),oe.handle.update()}st(oe.handle.mesh,{drag:()=>oe.group});let Ii=()=>oe.mode==="reading"||oe.mode==="page-loading"||oe.mode==="page-error";function $s(){let{ctx:h,w:x,h:p}=oe.head;Fn(h,x,p,48);let M=p/2,_=p*.6;oe.btns=[];let R=x-36,B=(Ae,he)=>{let Ke=R-_/2;h.beginPath(),h.arc(Ke,M,_/2,0,Math.PI*2),h.fillStyle="rgba(255,255,255,0.06)",h.fill(),h.lineWidth=3,h.strokeStyle="rgba(255,255,255,0.16)",h.stroke(),Ri(h,Ae,Ke,M,_*.62,Ht,7),oe.btns.push({x0:R-_,x1:R,act:he}),R-=_+18};B("close",()=>ho()),Ii()&&B("back",yu);let O=30,X=R-12-O,q=p*.66;Jn(h,O,M-q/2,X,q,q/2),h.fillStyle="rgba(255,255,255,0.06)",h.fill(),h.lineWidth=3,h.strokeStyle=oe.mode==="typing"||oe.mode==="searching"?"rgba(94,234,212,0.75)":"rgba(255,255,255,0.16)",h.stroke(),Ri(h,"search",O+q*.58,M,q*.6,ln,7);let H=Ii()?oe.page?.site||"":oe.typed;h.font=`500 40px ${hn}`;let te=En(h,H||"Search Google",X-q*1.4-24),ce=O+q*1.1;Tt(h,te,ce,M+14,40,H?Ht:ln,500),oe.mode==="typing"&&(h.font=`500 40px ${hn}`,h.fillStyle=Rn,h.fillRect(ce+(H?h.measureText(te).width:0)+6,M-22,4,44)),oe.head.update()}function vu(){let{ctx:h,w:x,h:p}=oe.body;Fn(h,x,p,48),oe.rows=[];let M=56,_=(B,O=ln)=>{h.font=`500 44px ${hn}`;let X=a.wrapLines(B,x*.76,q=>h.measureText(q).width);X.forEach((q,H)=>Tt(h,q,x/2,p*.5+(H-(X.length-1)/2)*62,44,O,500,"center"))},R=oe.mode;if(R==="")_("Say \u201Csearch the web for\u2026\u201D and anything you want to know. I'll look it up right here.");else if(R==="typing")_("");else if(R==="searching")_("Searching Google\u2026");else if(R==="error"||R==="page-error")_(oe.err,so);else if(R==="page-loading")_("Reading "+(oe.page?.site||"the page")+"\u2026");else if(R==="results"){oe.results.length||_("Google didn't return any pages for that. Try other words.");let B=(p-40)/hi;oe.results.slice(0,hi).forEach((O,X)=>{let q=20+X*B;X&&(h.fillStyle="rgba(255,255,255,0.08)",h.fillRect(M,q,x-M*2,2)),h.font=`600 40px ${qt}`,Tt(h,En(h,O.site,x-M*2),M,q+66,40,Rn,600,"left",qt),h.font=`500 34px ${hn}`;let H=a.wrapLines(O.snippet||"Tap to read this page.",x-M*2,te=>h.measureText(te).width).slice(0,2);H.length===2&&(O.snippet||"").length>0&&a.wrapLines(O.snippet,x-M*2,ce=>h.measureText(ce).width).length>2&&(H[1]=En(h,H[1]+" \u2026",x-M*2)),H.forEach((te,ce)=>Tt(h,te,M,q+122+ce*46,34,ln,500)),oe.rows.push({y0:q,y1:q+B,r:O})})}else if(R==="reading"){h.font=`600 46px ${qt}`;let B=a.wrapLines(oe.title,x-M*2,H=>h.measureText(H).width).slice(0,2),O=30;for(let H of B)Tt(h,H,M,O+=60,46,Ht,600,"left",qt);O+=30,h.font=`500 36px ${hn}`;let X=p-70;oe.more=!1,oe.next=null;e:for(let H=oe.first;H<oe.paras.length;H++){let te=a.wrapLines(oe.paras[H],x-M*2,ce=>h.measureText(ce).width);if(O+te.length*50>X&&H>oe.first){oe.next={first:H,line:0};break}for(let ce=H===oe.first?oe.line:0;ce<te.length;ce++){if(O+50>X){oe.next={first:H,line:ce};break e}Tt(h,te[ce],M,O+=50,36,Ht,500)}O+=20}oe.more=!!oe.next;let q=`${oe.first+1} / ${oe.paras.length}`+(oe.more?"  \xB7  thumbstick or tap for more":"");Tt(h,q,x-M,p-28,26,ln,500,"right")}oe.body.update(),Lc()}function ns(){$s(),vu()}function yu(){oe.gen++,oe.mode="results",ns()}function Ps(h,x){let p=document.createElement("button");return p.type="button",p.textContent=h,Object.assign(p.style,{font:`600 14px ${hn}`,color:Ht,background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.12)",borderRadius:"999px",padding:"8px 14px",cursor:"pointer",whiteSpace:"normal"}),p.onclick=x,p}function Lc(){if(!fn)return;let h=document.activeElement,x=fn.contains(h)?h.dataset.webAction:null;if(fn.replaceChildren(),fn.hidden=!oe.open,!oe.open)return;let p=(_,R,B,O=!1)=>{let X=Ps(R,B);return X.dataset.webAction=_,X.disabled=O,fn.append(X),X};Ii()&&p("back","Back to results",yu),oe.mode==="results"&&oe.results.slice(0,hi).forEach((_,R)=>p("result-"+R,_.site||"Read result "+(R+1),()=>{Mu(_)})),oe.mode==="reading"&&(p("previous","Previous page",()=>co(-1),!oe.history.length),p("next","Next page",()=>co(1),!oe.more));let M=p("close","Close web",ho);x&&([...fn.children].find(_=>_.dataset.webAction===x&&!_.disabled)||M).focus()}st(oe.head.mesh,{tap:h=>{if(!h?.uv)return;let x=h.uv.x*oe.head.w;oe.btns.find(p=>x>=p.x0&&x<=p.x1)?.act()},grab:()=>oe.group}),st(oe.body.mesh,{tap:h=>{if(!h?.uv)return;let x=(1-h.uv.y)*oe.body.h;if(oe.mode==="results"){let p=oe.rows.find(M=>x>=M.y0&&x<M.y1);p&&Mu(p.r)}else oe.mode==="reading"&&co(1)},scroll:h=>co(h),grab:()=>oe.group});function co(h){if(oe.mode!=="reading"||!h)return;let x=h>0?oe.next:oe.history.pop();x&&(h>0&&oe.history.push({first:oe.first,line:oe.line}),Object.assign(oe,x),vu())}let Kr=new F;function tp(){E.userData.placed!==!0&&(oe.group.updateWorldMatrix(!0,!1),Kr.set(-Pi/2-.36,Yt/2-.02,.06),oe.group.localToWorld(Kr),ti={x:Kr.x,y:Kr.y,z:Kr.z},E.userData.placed="web")}function np(){if(!oe.open){let h=Xe-(Me.open||xe.open?.85:.08),x=1.2;oe.group.position.set(pe.x-Math.sin(h)*x,pe.y-.02,pe.z-Math.cos(h)*x),ae(oe.group)}oe.open=!0,oe.group.visible=!0}function ip(h,x){return T?(oe.typed=h,$s(),Promise.resolve()):new Promise(p=>{let M=0,_=()=>{if(x!==oe.gen||!oe.open)return p();if(M=Math.min(h.length,M+(h.length>36?2:1)),oe.typed=h.slice(0,M),$s(),M>=h.length)return setTimeout(p,220);setTimeout(_,45+Math.random()*35)};_()})}async function sp(h){h=String(h||"").trim(),np();let x=++oe.gen;if(Object.assign(oe,{q:h,typed:"",results:[],page:null,err:"",mode:h?"typing":""}),ns(),!h)return"What should I search for? Say search the web for, and what you want to know.";if(tp(),await ip(h,x),x!==oe.gen||!oe.open)return"";oe.mode="searching",ns();let p;try{p=await t.search(h)}catch(M){p={error:String(M?.message||M)}}return x!==oe.gen||!oe.open?"":!p||p.error?(Object.assign(oe,{mode:"error",err:p?.error||"The search didn't work."}),ns(),oe.err):(Object.assign(oe,{mode:"results",results:Array.isArray(p.results)?p.results:[]}),ns(),p.answer||(oe.results.length?"Here's what Google found. Point at one and I'll read it to you.":"Google didn't find anything for that."))}async function Mu(h){let x=++oe.gen;Object.assign(oe,{mode:"page-loading",page:h,paras:[],first:0,line:0,next:null,history:[],title:"",err:""}),ns();let p;try{p=await t.read(h,oe.q)}catch(M){p={error:String(M?.message||M)}}if(!(x!==oe.gen||!oe.open)){if(!p||p.error){Object.assign(oe,{mode:"page-error",err:p?.error||"I couldn't read that page."}),ns();return}Object.assign(oe,{mode:"reading",title:p.title||h.site,paras:Array.isArray(p.paras)&&p.paras.length?p.paras:["That page gave me nothing to read."]}),ns(),t.speak?.(oe.paras[0])}}function ho(){oe.open=!1,oe.gen++,oe.group.visible=!1,Lc(),E.userData.placed==="web"&&(Me.open?(E.userData.placed=!1,J("pc")):ee.open?(E.userData.placed=!1,J("holo")):er())}let un={teal:6220500,sky:8246268,violet:12891645,rose:16622767,amber:16569165,lime:12513892,white:15331063},rp=h=>"#"+(un[h]??un.teal).toString(16).padStart(6,"0"),ee={group:new jt,stage:new jt,open:!1,spec:null,nodes:[],links:[],bar:nn(.86,.1),t0:0,focus:null,step:-1,building:null,btns:[],view:null},Su=()=>({spin:0,spinT:0,size:1,sizeT:1,turnT:null,ex:0,exT:0});ee.view=Su(),ee.group.visible=!1,ee.group.add(ee.stage,ee.bar.mesh),ee.bar.mesh.position.set(0,-.42,.02),c.add(ee.group),u(ee.bar.tex);let Js=u(jf()),bu=u(new Nn(1,32,24)),ap=u(new ai(1,1,1)),op=(()=>{let M=new Nr;return M.moveTo(-1.05+.16,-.42),M.lineTo(1.05-.16,-.42),M.quadraticCurveTo(1.05,-.42,1.05,-.42+.16),M.lineTo(1.05,.42-.16),M.quadraticCurveTo(1.05,.42,1.05-.16,.42),M.lineTo(-1.05+.16,.42),M.quadraticCurveTo(-1.05,.42,-1.05,.42-.16),M.lineTo(-1.05,-.42+.16),M.quadraticCurveTo(-1.05,-.42,-1.05+.16,-.42),M})(),lp={sphere:bu,box:u(new ai(2,2,2)),cylinder:u(new Yn(1,1,2,24)),cone:u(new ji(1,2,24)),ring:u(new wi(.82,.16,10,64)),capsule:u(new Ta(.55,.9,4,16)),wing:u((()=>{let h=new Fa(op,{depth:.2,bevelEnabled:!0,bevelThickness:.06,bevelSize:.06,bevelSegments:2,curveSegments:8});return h.center(),h})()),wheel:u(new wi(.82,.16,10,64)),plate:u(new Yn(1,1,.16,32))},cp=u(new ai(1.64,.1,.1)),hp=(()=>{let h=new _s(1,1),x=u(new Fr(h));return h.dispose(),x})(),wu={value:0};function Ks(h){return new gn({uniforms:{color:{value:new lt(h)},opacity:{value:.82},time:wu},vertexShader:`varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
  vY = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * mv; }`,fragmentShader:`uniform vec3 color; uniform float opacity; uniform float time; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
  float lines = 0.8 + 0.2 * step(0.5, fract(vY * 150.0 - time * 0.9));
  gl_FragColor = vec4(color * (0.5 + rim * 1.5) * lines, opacity * (0.45 + rim * 0.55));
  #include <colorspace_fragment>
}`,transparent:!0,depthWrite:!1})}let Dt={group:new jt,rings:[],beam:null,dots:null,scan:null,scanT0:-1,speed:[]};{let h=M=>new on({color:un.teal,transparent:!0,opacity:M,blending:Qt,depthWrite:!1,side:Zn});for(let[M,_,R,B,O]of[[.985,1,.32,96,.25],[.7,.71,.24,96,-.4],[.4,.44,.14,6,.6]]){let X=new _t(u(new xs(M,_,B)),u(h(R)));X.rotation.x=-Math.PI/2,Dt.group.add(X),Dt.rings.push(X),Dt.speed.push(O)}Dt.beam=new _t(u(new Yn(.85,1,1,48,1,!0)),u(new gn({uniforms:{color:{value:new lt(un.teal)},strength:{value:.14}},vertexShader:"varying float vY; void main(){ vY = position.y + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 color; uniform float strength; varying float vY;
void main(){ float a = strength * pow(1.0 - vY, 2.2); gl_FragColor = vec4(color * a, a);
  #include <colorspace_fragment>
}`,transparent:!0,blending:Qt,depthWrite:!1,side:Zn}))),Dt.beam.position.y=.5,Dt.group.add(Dt.beam);let x=70,p=new Float32Array(x*3);Dt.rise=[];for(let M=0;M<x;M++){let _=Math.random()*Math.PI*2,R=Math.sqrt(Math.random())*.88;p.set([Math.cos(_)*R,Math.random(),Math.sin(_)*R],M*3),Dt.rise.push(.05+Math.random()*.1)}Dt.dots=new ks(u(new Ft().setAttribute("position",new ut(p,3))),u(new fs({color:un.teal,size:.006,transparent:!0,opacity:.75,blending:Qt,depthWrite:!1}))),Dt.group.add(Dt.dots),Dt.scan=new _t(u(new xs(.95,1,96)),u(h(0))),Dt.scan.rotation.x=-Math.PI/2,Dt.group.add(Dt.scan),Dt.group.visible=!1,ee.group.add(Dt.group)}function jr(h,x){let p=Math.max(.24,Math.min(.7,h));Dt.group.scale.set(p,.68,p),Dt.group.position.set(0,-.34,0),Dt.group.visible=!0,Dt.scanT0=x&&!T?performance.now():-1,Dt.scan.material.opacity=0}function up(h,x){if(!Dt.group.visible||T)return;Dt.rings.forEach((M,_)=>{M.rotation.z+=h*Dt.speed[_]});let p=Dt.dots.geometry.attributes.position;for(let M=0;M<p.count;M++){let _=p.getY(M)+h*Dt.rise[M];_>1&&(_-=1),p.setY(M,_)}if(p.needsUpdate=!0,Dt.scanT0>=0){let M=(x-Dt.scanT0)/1100;M>=1?(Dt.scanT0=-1,Dt.scan.material.opacity=0):(Dt.scan.position.y=M,Dt.scan.material.opacity=.9*Math.sin(Math.PI*M))}}function Qr(){Vn.gen++;for(let h of ee.nodes){for(let x of[h.mat,h.glow.material,h.label.mesh.material])x.dispose();h.label.tex.dispose(),h.label.mesh.geometry.dispose(),h.ring?.geometry.dispose(),h.ring?.material.dispose(),h.shell?.material.dispose(),de(h.body),de(h.label.mesh)}for(let h of ee.links)h.line.geometry.dispose(),h.line.material.dispose(),h.pulse?.material.dispose();ee.building&&(ee.building.geometry.dispose(),ee.building.material.dispose()),gp(),yp(),wp(),ee.stage.clear(),ee.nodes=[],ee.links=[],ee.building=null,ee.view=Su(),ee.stage.rotation.set(0,0,0),ee.stage.scale.setScalar(1),ee.stage.position.set(0,0,0)}function uo(){let h=Xe-(Me.open?.9:0),x=1.35;ee.group.position.set(pe.x-Math.sin(h)*x,pe.y+.02,pe.z-Math.cos(h)*x),ae(ee.group)}function js(h){let{ctx:x,w:p,h:M}=ee.bar;Fn(x,p,M,48);let _=M/2,R=M*.6;ee.btns=[];let B=p-36,O=(te,ce)=>{let Ae=B-R/2;x.beginPath(),x.arc(Ae,_,R/2,0,Math.PI*2),x.fillStyle="rgba(255,255,255,0.06)",x.fill(),x.lineWidth=3,x.strokeStyle="rgba(255,255,255,0.16)",x.stroke(),Ri(x,te,Ae,_,R*.62,Ht,7),ee.btns.push({x0:B-R,x1:B,act:ce}),B-=R+18};O("close",()=>Dc());let X=ee.spec,q=X?.steps?.length||0;X&&q&&(ee.step<q-1&&O("next",()=>t.holoStep?.(1)),ee.step>0&&O("back",()=>t.holoStep?.(-1))),Ri(x,"holo",30+R/2,_,R*.7,Rn,6);let H=30+R+16;if(x.font=`600 38px ${qt}`,x.font=`600 44px ${qt}`,Tt(x,En(x,h||X?.title||"",B-H-190),H,_+15,44,Ht,600,"left",qt),X&&q){let te=ee.step<0?`${q} steps \xB7 say next`:`Step ${ee.step+1} of ${q}`;Tt(x,te,B-8,_+12,32,ln,500,"right")}ee.bar.update()}st(ee.bar.mesh,{tap:h=>{if(!h?.uv)return;let x=h.uv.x*ee.bar.w;ee.btns.find(p=>x>=p.x0&&x<=p.x1)?.act()},drag:()=>ee.group});function dp(h){Qr(),ee.spec=null,ee.step=-1,ee.focus=null,ee.open||uo(),ee.open=!0,ee.group.visible=!0,Rs=!0,tr();let x=new _t(new wi(.16,.0025,8,96),new on({color:un.teal,transparent:!0,opacity:.7,depthWrite:!1}));ee.stage.add(x),ee.building=x,jr(.3,!1),js("Building "+(h?"\u201C"+String(h).slice(0,48)+"\u201D":"a hologram")+"\u2026"),J("holo")}function Tu(h){let x=h.items.filter(p=>(p.orbit??-1)<0).length;return h.kind==="model"&&x>=5&&x===h.items.length?Math.ceil(h.items.length/2):0}function fp(h,x,p,M){let _=un[h.color]??un.teal,R=new jt,B=p==="chart"?new on({color:_,transparent:!0,opacity:.82,depthWrite:!0}):Ks(_),O,X;if(p==="chart")O=new _t(ap,B),X=.04;else{X=p==="model"?.022+h.size*.016:p==="map"&&x===0?.055:.03;let ft=h.shape||"sphere";if(O=new _t(lp[ft]||bu,B),O.scale.setScalar(X),ft==="plate"&&(O.rotation.x=Math.PI/2-.55,O.rotation.z=-.22),ft==="wheel")for(let Jt of[0,Math.PI/2,Math.PI/4,-Math.PI/4]){let qe=new _t(cp,B);qe.rotation.z=Jt,O.add(qe)}}let q=new bi(new pi({map:Js,color:_,transparent:!0,opacity:.5,blending:Qt,depthWrite:!1}));q.scale.setScalar(X*(p==="chart"?3:5.5));let H=p==="steps"||p==="map"&&x===0,te=p==="model",ce=Tu(M)>0,Ae=nn(te?ce?.19:.15:H?.26:.24,te?ce?.06:.05:H?.13:.085);{let{ctx:ft,w:Jt,h:qe}=Ae;if(Fn(ft,Jt,qe,30,{fill0:"rgba(16,19,27,0.82)",fill1:"rgba(10,12,18,0.86)"}),te){let pt=ce?44:36;Tt(ft,En(ft,h.label,Jt-52),26,qe/2+pt*.36,pt,Ht,600,"left",qt)}else{let pt=16,Zt=p==="timeline"&&h.when?h.when:p==="steps"?String(x+1):p==="chart"&&Number.isFinite(h.value)?String(h.value)+(M.unit?" "+M.unit:""):"";if(Zt&&(Tt(ft,Zt,26,pt+=34,30,rp(h.color),700,"left",qt),pt+=4),ft.font=`600 36px ${qt}`,Tt(ft,En(ft,h.label,Jt-52),26,pt+=40,36,Ht,600,"left",qt),h.note){ft.font=`500 26px ${hn}`;let Ct=a.wrapLines(h.note,Jt-52,en=>ft.measureText(en).width).slice(0,H?3:1);for(let en of Ct)Tt(ft,en,26,pt+=34,26,ln,500)}}Ae.update()}Ae.mesh.material.opacity=1,R.add(O,q,Ae.mesh);let he=!!h.shape&&h.shape!=="sphere",Ke=null;p!=="chart"&&!he&&(Ke=new Bs(hp,new ri({color:_,transparent:!0,opacity:.3,blending:Qt,depthWrite:!1})),Ke.scale.setScalar(X*1.45),Ke.rotation.set(x*.7,x*1.3,0),R.add(Ke));let Et={it:h,i:x,g:R,body:O,mat:B,glow:q,label:Ae,shell:Ke,r:X,kind:p,base:new F,angle:0,speed:0,orbitR:0,parent:null,shown:0,emph:1},bt=()=>t.ask?.(`Tell me more about ${h.label}`+(M.title?`, in ${M.title}`:"")+".");return st(O,{tap:bt,hover:ft=>{Et.hot=ft},turn:()=>ee.stage}),st(Ae.mesh,{tap:bt,hover:ft=>{Et.hot=ft}}),Et}function pp(h,x){let p=x.length,M=(B,O)=>p>1?(B/(p-1)-.5)*O:0,_=h.kind==="model"?Tu(h):0;if(h.kind==="model"){let B=x.filter(X=>X.it.orbit<0);if(_){let X=Math.max(...B.map(ce=>ce.r)),q=Math.min(.32,.88/Math.max(1,_-1)),H=X*2+.12,te=Math.ceil(B.length/_);B.forEach((ce,Ae)=>{let he=Math.floor(Ae/_),Ke=Ae%_,Et=Math.min(_,B.length-he*_);ce.base.set((Ke-(Et-1)/2)*q,.05+((te-1)/2-he)*H,0)})}else B.forEach((X,q)=>{X.base.set(B.length>1?(q/(B.length-1)-.5)*Math.min(.95,.32*B.length):0,.02,0)});let O=new Map;for(let X of x)if(X.it.orbit>=0){let q=x[X.it.orbit],H=O.get(q)||0;O.set(q,H+1),X.parent=q,X.orbitR=q.r+X.r+.07+H*.075,X.angle=H*2.1+.6,X.speed=.45/(1+H*.55);let te=[];for(let ce=0;ce<=64;ce++){let Ae=ce/64*Math.PI*2;te.push(Math.cos(Ae)*X.orbitR,Math.sin(Ae)*X.orbitR*.22,Math.sin(Ae)*X.orbitR*.85)}X.ring=new Oi(new Ft().setAttribute("position",new ut(te,3)),new ri({color:un[q.it.color]??un.teal,transparent:!0,opacity:.28,depthWrite:!1})),ee.stage.add(X.ring)}for(let X of x)X.label.mesh.position.set(0,-(X.r+.06+(_?.006:0)),.01)}else if(h.kind==="map"){x[0].base.set(0,.02,0),x[0].label.mesh.position.set(0,-.14,.01);let B=x.slice(1);B.forEach((O,X)=>{let q=-Math.PI/2+(X+.5)/B.length*Math.PI*2;O.base.set(Math.cos(q)*.46,Math.sin(q)*.27+.02,.03+X%2*.05),O.label.mesh.position.set(0,-.075,.01)})}else if(h.kind==="steps")x.forEach((B,O)=>{let X=M(O,Math.min(1.1,.28*p));B.base.set(X,.13,.16*(1-(X/.6)**2)),B.label.mesh.position.set(0,-.12,.01)});else if(h.kind==="timeline"){x.forEach((X,q)=>{X.base.set(M(q,Math.min(1.15,.27*p)),0,0),X.label.mesh.position.set(0,q%2?-.1:.1,.01)});let B=[-.62,0,0,.62,0,0],O=new Oi(new Ft().setAttribute("position",new ut(B,3)),new ri({color:un.white,transparent:!0,opacity:.35,depthWrite:!1}));ee.stage.add(O),ee.links.push({line:O,a:null,b:null})}else if(h.kind==="chart"){let B=Math.max(...x.map(H=>Math.abs(H.it.value)||0),1e-9),O=x.some(H=>H.it.value<0),X=O?-.02:-.26,q=O?.24:.46;x.forEach((H,te)=>{let ce=Number.isFinite(H.it.value)?H.it.value:0,Ae=Math.max(.01,q*Math.abs(ce)/B),he=ce<0;H.body.scale.set(.075,Ae,.075),H.base.set(M(te,Math.min(1.05,.22*p)),X+(he?-Ae/2:Ae/2),0),H.glow.position.set(0,he?-Ae/2:Ae/2,0),H.label.mesh.position.set(0,he?Ae/2+.06:-Ae/2-.06,.05)})}let R=[];for(let B of x)for(let O of B.it.link)x[O]&&O!==B.i&&R.push([B,x[O]]);if(h.kind==="map"&&!R.length)for(let B of x.slice(1))R.push([x[0],B]);if(h.kind==="steps")for(let B=1;B<p;B++)R.push([x[B-1],x[B]]);for(let[B,O]of R){let X=new Oi(new Ft().setAttribute("position",new ut([0,0,0,0,0,0],3)),new ri({color:un.teal,transparent:!0,opacity:0,depthWrite:!1}));ee.stage.add(X);let q=new bi(new pi({map:Js,color:un[O.it.color]??un.teal,transparent:!0,opacity:0,blending:Qt,depthWrite:!1}));q.scale.setScalar(.05),ee.stage.add(q),ee.links.push({line:X,a:B,b:O,pulse:q,off:ee.links.length*.37})}}function mp(h){if(Qr(),ea(),ee.spec=h,ee.step=-1,ee.focus=null,ee.t0=performance.now(),ee.open||uo(),ee.open=!0,ee.group.visible=!0,Rs=!0,tr(),h.kind==="sketch"){jr(_p(h)+.06,!0),js(),J("holo");return}ee.nodes=h.items.map((p,M)=>fp(p,M,h.kind,h));for(let p of ee.nodes)ee.stage.add(p.g);pp(h,ee.nodes);for(let p of ee.nodes)p.g.position.copy(p.base),p.g.scale.setScalar(T?1:.001);let x=Math.max(.2,...ee.nodes.map(p=>Math.abs(p.base.x)+p.r+(p.parent?p.orbitR+Math.abs(p.parent.base.x):0)));ee.reach=x,jr(x+.06,!0),js(),J("holo")}let cn=.32,On={parts:[],made:[],turnables:[]};function gp(){for(let h of On.parts)h.label&&de(h.label.mesh);for(let h of On.made)try{h.dispose()}catch{}for(let h of On.turnables)de(h);On.parts=[],On.made=[],On.turnables=[]}function _p(h){let x=R=>(On.made.push(R),R),p=R=>new F(R[0]*cn,R[1]*cn+.04,R[2]*cn),M=(R,B)=>{B==="x"?R.rotation.z=-Math.PI/2:B==="z"&&(R.rotation.x=Math.PI/2)},_=.2;return h.shapes.forEach((R,B)=>{let O=un[R.color]??un.teal,X=new jt,q=x(new on({color:O,transparent:!0,opacity:.95,blending:Qt,depthWrite:!1})),H=null,te=null,ce=null,Ae=(qe,pt=!1)=>{let Zt=x(new Ba(qe,96,.0045,6,pt));te=new _t(Zt,q),X.add(te),H=qe},he=p(R.center),Ke=(qe,pt,Zt,Ct=48)=>{let en=[];for(let Bt=0;Bt<Ct;Bt++){let gi=Bt/Ct*Math.PI*2,Wn=Math.cos(gi)*pt,Xn=Math.sin(gi)*pt;en.push(Zt==="y"?new F(qe.x+Wn,qe.y,qe.z+Xn):Zt==="x"?new F(qe.x,qe.y+Wn,qe.z+Xn):new F(qe.x+Wn,qe.y+Xn,qe.z))}return new gs(en,!0)};if(R.type==="line"||R.type==="arrow"){let qe=new Dr;for(let pt=1;pt<R.points.length;pt++)qe.add(new Lr(p(R.points[pt-1]),p(R.points[pt])));if(Ae(qe),R.type==="arrow"){let pt=p(R.points[R.points.length-1]),Zt=p(R.points[R.points.length-2]),Ct=new _t(x(new ji(.016,.04,10)),q);Ct.position.copy(pt),Ct.quaternion.setFromUnitVectors(new F(0,1,0),pt.clone().sub(Zt).normalize()),X.add(Ct)}}else if(R.type==="curve")Ae(new gs(R.points.map(p)));else if(R.type==="circle")Ae(Ke(he,R.radius*cn,R.axis),!0);else if(R.type==="spiral"||R.type==="wave"){let qe=[];for(let Zt=0;Zt<=120;Zt++){let Ct=Zt/120;if(R.type==="spiral"){let en=Ct*R.turns*Math.PI*2,Bt=(Ct-.5)*R.height*cn,gi=Math.cos(en)*R.radius*cn,Wn=Math.sin(en)*R.radius*cn;qe.push(R.axis==="x"?new F(he.x+Bt,he.y+gi,he.z+Wn):R.axis==="z"?new F(he.x+gi,he.y+Wn,he.z+Bt):new F(he.x+gi,he.y+Bt,he.z+Wn))}else{let en=(Ct-.5)*2*R.radius*cn*2,Bt=Math.sin(Ct*Math.PI*2*R.turns)*R.height*cn*.25;qe.push(new F(he.x+en,he.y+Bt,he.z))}}Ae(new gs(qe))}else{let qe;R.type==="sphere"?qe=new Nn(R.radius*cn,20,14):R.type==="cone"?qe=new ji(R.radius*cn,R.height*cn,20,1,!0):R.type==="cylinder"?qe=new Yn(R.radius*cn,R.radius*cn,R.height*cn,20,1,!0):qe=new ai(R.size[0]*cn,R.size[1]*cn,R.size[2]*cn),x(qe);let pt=new _t(qe,x(Ks(O)));pt.material.uniforms.opacity.value=.35;let Zt=new Bs(x(new Fr(qe)),x(new ri({color:O,transparent:!0,opacity:.55,blending:Qt,depthWrite:!1}))),Ct=new jt;Ct.add(pt,Zt),ce={body:pt.material,wire:Zt.material},M(Ct,R.axis),Ct.position.copy(he),X.add(Ct),R.flow&&(H=Ke(he,(R.type==="box"?Math.max(R.size[0],R.size[2])/2:R.radius)*cn*1.08,R.axis==="y"?"y":R.axis==="x"?"x":"z"))}let Et=[];if(R.flow&&H)for(let qe=0;qe<6;qe++){let pt=new bi(x(new pi({map:Js,color:O,transparent:!0,opacity:0,blending:Qt,depthWrite:!1})));pt.scale.setScalar(.04),X.add(pt),Et.push({sp:pt,off:qe/6})}let bt=null;if(R.label){bt=nn(.16,.045),x(bt.tex),x(bt.mesh.geometry),x(bt.mesh.material);let{ctx:qe,w:pt,h:Zt}=bt;Fn(qe,pt,Zt,26,{fill0:"rgba(16,19,27,0.82)",fill1:"rgba(10,12,18,0.86)"}),qe.font=`600 34px ${qt}`,Tt(qe,En(qe,R.label,pt-40),20,Zt/2+12,34,Ht,600,"left",qt),bt.update();let Ct=H&&(R.type==="line"||R.type==="curve"||R.type==="arrow"||R.type==="spiral"||R.type==="wave")?H.getPointAt(.55,new F):he.clone().add(new F((R.type==="box"?R.size[0]/2:R.radius)*cn*.7,0,0)),en=B%2?-1:1;bt.mesh.position.set(Ct.x+en*.1,Ct.y,Ct.z+.03),X.add(bt.mesh),st(bt.mesh,{tap:()=>t.ask?.(`Tell me more about the ${R.label}`+(h.title?`, in ${h.title}`:"")+".")})}X.visible=T,ee.stage.add(X);let ft=te?te.geometry.index.count:0;te&&!T&&te.geometry.setDrawRange(0,0),On.parts.push({s:R,i:B,g:X,tube:te,count:ft,path:H,flows:Et,label:bt,lineMat:q,solid:ce,emph:1});for(let qe of[te,ce&&X.children.find(pt=>pt.isGroup)?.children[0]])qe&&(st(qe,{turn:()=>ee.stage}),On.turnables.push(qe));let Jt=R.points.length?R.points:[R.center];for(let qe of Jt)_=Math.max(_,Math.abs(qe[0]*cn)+(R.type==="line"||R.type==="curve"||R.type==="arrow"?0:R.radius*cn))}),_}let Au=new F;function xp(h,x){let p=x-ee.t0,M=On.parts.length;On.parts.forEach(_=>{let R=T?1:Math.max(0,Math.min(1,(p-250-_.i*(1600/Math.max(1,M)))/700));R>0&&(_.g.visible=!0),_.tube&&_.count&&_.tube.geometry.setDrawRange(0,Math.floor(_.count*R/3)*3),_.tube||_.g.scale.setScalar(Math.max(.001,1-(1-R)**3));let B=ee.focus?ee.focus.has(_.i)?1.15:.25:1;_.emph+=(B-_.emph)*Math.min(1,h*6);let O=_.s.pulse&&!T?.75+.25*Math.sin(x/380+_.i):1;if(_.lineMat.opacity=.95*Math.min(1,_.emph)*O,_.solid&&(_.solid.body.uniforms.opacity.value=.35*Math.min(1,_.emph)*O,_.solid.wire.opacity=.55*Math.min(1,_.emph)*O),_.label&&(_.label.mesh.material.opacity=Math.max(.3,Math.min(1,_.emph))),_.s.spin&&!T&&(_.g.rotation.y+=h*.35),_.path&&_.flows.length)for(let X of _.flows){let q=T?X.off:(x/2400+X.off)%1;_.path.getPointAt(q,Au),X.sp.position.copy(Au),X.sp.material.opacity=R>=1?.9*Math.min(1,_.emph)*(T?.6:Math.sin(Math.PI*q)*.6+.4):0}})}let Vn={card:null,gen:0};function ea(){Vn.gen++,Vn.card&&(de(Vn.card.mesh),ee.group.remove(Vn.card.mesh),Vn.card.tex.dispose(),Vn.card.mesh.geometry.dispose(),Vn.card.mesh.material.dispose(),Vn.card=null)}async function vp({url:h,title:x,note:p}){if(!ee.open)return;let M=++Vn.gen,_=new Image;_.crossOrigin="anonymous",_.src=h;try{await _.decode()}catch{return}if(!ee.open||M!==Vn.gen)return;ea();let R=nn(.34,.3,1024),{ctx:B,w:O,h:X}=R;Fn(B,O,X,36);let q=O-40,H=X-150,te=_.width/_.height,ce=q/H,Ae=te>ce?_.height*ce:_.width,he=te>ce?_.height:_.width/ce;B.save(),Jn(B,20,20,q,H,22),B.clip(),B.drawImage(_,(_.width-Ae)/2,(_.height-he)/2,Ae,he,20,20,q,H),B.restore(),B.font=`600 40px ${qt}`,Tt(B,En(B,x,O-60),30,X-82,40,Ht,600,"left",qt),B.font=`500 26px ${hn}`,Tt(B,En(B,(p?p+" \xB7 ":"")+"Photo: Wikipedia",O-60),30,X-36,26,ln,500),R.update(),R.mesh.position.set(Math.max(.62,(ee.reach||.4)+.26),.06,.04),R.mesh.rotation.y=-.35,ee.group.add(R.mesh),Vn.card=R,st(R.mesh,{tap:()=>t.ask?.(`Tell me more about ${x}.`),drag:()=>ee.group})}let pn={mesh:null,mark:null,made:[],credit:null};function yp(){for(let h of pn.made)try{h.dispose()}catch{}pn.credit&&de(pn.credit.mesh),pn.turnable&&de(pn.turnable),Object.assign(pn,{mesh:null,mark:null,made:[],credit:null,turnable:null})}function Mp({title:h,map:x,rings:p,glow:M}){Qr(),ea(),ee.spec={title:h,kind:"globe",steps:[],items:[]},ee.step=-1,ee.focus=null,ee.t0=performance.now(),ee.open||uo(),ee.open=!0,ee.group.visible=!0;let _=H=>(pn.made.push(H),H),R=_(new za().setCrossOrigin("anonymous").load(x));R.colorSpace=vn,R.anisotropy=4;let B=.2,O=new _t(_(new Nn(B,64,40)),_(new on({map:R})));O.position.set(0,.12,0),O.rotation.x=.41,ee.stage.add(O);let X=new bi(_(new pi({map:Js,color:M?16757575:10475775,transparent:!0,opacity:M?.9:.35,blending:Qt,depthWrite:!1})));if(X.scale.setScalar(B*(M?4.2:2.7)),X.position.copy(O.position),ee.stage.add(X),p){let H=new _t(_(new xs(B*1.25,B*2.1,96)),_(new on({color:14272416,transparent:!0,opacity:.55,side:Zn,depthWrite:!1})));H.rotation.x=-Math.PI/2+.45,H.position.copy(O.position),ee.stage.add(H)}let q=nn(.26,.04);_(q.tex),_(q.mesh.geometry),_(q.mesh.material);{let{ctx:H,w:te,h:ce}=q;Fn(H,te,ce,22,{fill0:"rgba(16,19,27,0.7)",fill1:"rgba(10,12,18,0.75)"}),Tt(H,"Map: Solar System Scope \xB7 CC BY 4.0",20,ce/2+9,26,ln,500),q.update()}q.mesh.position.set(0,-.15,.05),ee.stage.add(q.mesh),pn.mesh=O,pn.credit=q,st(O,{turn:()=>ee.stage,tap:()=>t.ask?.("Tell me something amazing about "+h+".")}),pn.turnable=O,ee.reach=B*(p?2.1:1.3),jr(ee.reach+.06,!0),js(),J("holo")}function Sp(h,x){if(!pn.mesh)return;let p=.2*1.01,M=(Number(x)+180)/360*Math.PI*2,_=(90-Number(h))/180*Math.PI;if(!pn.mark){let R=new bi(new pi({map:Js,color:16734810,transparent:!0,opacity:1,blending:Qt,depthWrite:!1}));pn.made.push(R.material),R.scale.setScalar(.08),pn.mesh.add(R),pn.mark=R}pn.mark.position.set(-p*Math.cos(M)*Math.sin(_),p*Math.cos(_),p*Math.sin(M)*Math.sin(_))}function bp(h,x){pn.mesh&&(T||(pn.mesh.rotation.y+=h*.12),pn.mark&&!T&&pn.mark.scale.setScalar(.07+.03*Math.abs(Math.sin(x/300))))}let Gn=-.22,is=.36,Hn=.34,sn={spec:null,made:[],st:null,card:null,readAt:0,parts:null};function wp(){for(let h of sn.made)try{h.dispose()}catch{}sn.card&&de(sn.card.mesh),Object.assign(sn,{spec:null,made:[],st:null,card:null,readAt:0,parts:null})}let xn=h=>(sn.made.push(h),h);function ss(h,x){let p=new jt,M=new _t(xn(new Nn(x,20,14)),xn(Ks(h)));M.material.uniforms.opacity.value=.95;let _=new bi(xn(new pi({map:Js,color:h,transparent:!0,opacity:.8,blending:Qt,depthWrite:!1})));return _.scale.setScalar(x*5),p.add(M,_),p}function ui(h,x,p=.9){let M=xn(new Ft().setAttribute("position",new ut(new Float32Array(h*3),3))),_=M.attributes.position.array;M.setDrawRange(0,0);let R=new Oi(M,xn(new ri({color:x,transparent:!0,opacity:p,blending:Qt,depthWrite:!1})));return R.frustumCulled=!1,{line:R,pos:_,geo:M,n:h,used:0,set(B,O,X,q=0){_[B*3]=O,_[B*3+1]=X,_[B*3+2]=q},draw(B){this.used=B,M.setDrawRange(0,B),M.attributes.position.needsUpdate=!0},push(B,O,X=0){this.used>=h&&(_.copyWithin(0,3),this.used=h-1),this.set(this.used,B,O,X),this.draw(this.used+1)},clear(){this.draw(0)}}}function fo(h){let x=ui(2,un.white,.35);if(x.set(0,-Hn,Gn),x.set(1,Hn,Gn),x.draw(2),ee.stage.add(x.line),!h)return;let p=nn(.16,.036);xn(p.tex),xn(p.mesh.geometry),xn(p.mesh.material),Tt(p.ctx,h,p.w-8,p.h/2+10,30,ln,500,"right"),p.update(),p.mesh.position.set(Hn-.08,Gn-.025,.01),ee.stage.add(p.mesh)}let rn=(h,x)=>Number.isFinite(h)?(Math.abs(h)>=100?Math.round(h):Math.abs(h)>=10?h.toFixed(1):h.toFixed(2))+(x?" "+x:""):"\u2014";function Eu(h){let x=sn.card;if(!x)return;let{ctx:p,w:M,h:_}=x;Fn(p,M,_,30,{fill0:"rgba(16,19,27,0.86)",fill1:"rgba(10,12,18,0.9)"}),Tt(p,En(p,h[0],M-60),30,58,40,Rn,600,"left",qt),p.font=`500 34px ${hn}`,Tt(p,En(p,h[1]||"",M-60),30,112,34,Ht,500),x.update()}function Tp(h,x){Qr(),ea(),ee.spec={title:h.title,kind:"sim",steps:[],items:[]},ee.step=-1,ee.focus=null,ee.t0=performance.now(),ee.open||uo(),ee.open=!0,ee.group.visible=!0,sn.spec=h;let p=nn(.6,.06);xn(p.tex),xn(p.mesh.geometry),xn(p.mesh.material),p.mesh.position.set(0,Gn-.085,.04),ee.stage.add(p.mesh),sn.card=p,st(p.mesh,{tap:()=>t.ask?.("Explain why the "+h.type+" moves like that, simply.")});let M=h.g,_=un.teal,R=un.amber,B=un.sky,O=un.white,X={};if(h.type==="pendulum"){let q=new F(0,is,0),H=is-Gn-.08,te=new _t(xn(new Yn(.0032,.0032,1,8)),xn(new on({color:O,transparent:!0,opacity:.85,blending:Qt,depthWrite:!1}))),ce=ui(90,_,.55),Ae=ui(49,O,.18),he=h.angle*Math.PI/180;for(let bt=0;bt<=48;bt++){let ft=-he+2*he*bt/48;Ae.set(bt,Math.sin(ft)*H,is-Math.cos(ft)*H)}Ae.draw(49);let Ke=ss(_,.026),Et=ss(O,.008);Et.position.copy(q),ee.stage.add(te,ce.line,Ae.line,Ke,Et),Object.assign(X,{pivot:q,Ld:H,bar:te,trail:ce,bob:Ke}),sn.st={th:he,w:0,t:0,lastCross:-1,period:NaN,dir:0},fo("")}else if(h.type==="projectile"){let q=h.angle*Math.PI/180,H=h.speed,te=M>0?H*H*Math.sin(2*q)/M:H*3,ce=M>0?H*H*Math.sin(q)**2/(2*M):H*3*Math.sin(q),Ae=0,he=0;if(x?.type==="projectile"&&x.g>0){let Ct=x.angle*Math.PI/180;Ae=x.speed**2*Math.sin(2*Ct)/x.g,he=x.speed**2*Math.sin(Ct)**2/(2*x.g)}let Ke=Math.min((2*Hn-.04)/Math.max(te,Ae,.5),(is-Gn-.04)/Math.max(ce,he,.25)),Et=-Hn+.02,bt=(Ct,en,Bt)=>{let gi=Ct.g>0?2*Ct.speed*Math.sin(Ct.angle*Math.PI/180)/Ct.g:3;for(let Wn=0;Wn<Bt;Wn++){let Xn=gi*Wn/(Bt-1),nr=Ct.angle*Math.PI/180;en.set(Wn,Et+Ct.speed*Math.cos(nr)*Xn*Ke,Gn+(Ct.speed*Math.sin(nr)*Xn-Ct.g*Xn*Xn/2)*Ke)}en.draw(Bt)},ft=ui(64,O,.16);if(bt(h,ft,64),ee.stage.add(ft.line),Ae){let Ct=ui(64,B,.28);bt(x,Ct,64),ee.stage.add(Ct.line)}let Jt=ss(R,.016),qe=ui(200,R,.85),pt=ui(2,_,.9),Zt=ss(_,.009);Zt.visible=!1,ee.stage.add(Jt,qe.line,pt.line,Zt),Object.assign(X,{scale:Ke,x0:Et,th:q,v:H,ball:Jt,trail:qe,arrow:pt,mark:Zt,R:te}),sn.st={t:0,rest:0},fo(rn(2*Hn/Ke,"m"))}else if(h.type==="drop"){let q=(is-Gn-.04)/h.length,H=Gn+h.length*q,te=ss(R,.02);te.position.set(h.feather?-.09:0,H,0),ee.stage.add(te);let ce=null;if(h.feather){ce=new jt;let he=new _t(xn(new Nn(1,16,10)),xn(Ks(O)));he.scale.set(.011,.034,.004),ce.add(he),ce.position.set(.09,H,0),ee.stage.add(ce)}let Ae=ui(2,O,.25);Ae.set(0,-Hn+.03,Gn),Ae.set(1,-Hn+.03,H),Ae.draw(2),ee.stage.add(Ae.line),Object.assign(X,{scale:q,top:H,hammer:te,feather:ce}),sn.st={t:0,y:h.length,v:0,fy:h.length,fv:0,landed:-1,fLanded:-1,rest:0},fo(rn(h.length,"m")+" drop")}else if(h.type==="orbit"){let q=new _t(xn(new Nn(.05,32,20)),xn(Ks(B)));q.position.set(0,.07,0);let H=.13,te=6,ce=2*Math.PI*H/te,Ae=ce*ce*H,he=ss(O,.014),Ke=ui(420,_,.6);ee.stage.add(q,he,Ke.line),Object.assign(X,{planet:q,moon:he,trail:Ke,GM:Ae,r0:H}),sn.st={x:H,y:0,vx:0,vy:ce*h.rate,t:0,rest:0}}else if(h.type==="spring"){let q=is,H=.06,te=ui(160,_,.85),ce=ui(2,O,.6);ce.set(0,-.06,q),ce.set(1,.06,q),ce.draw(2);let Ae=new _t(xn(new ai(.06,.05,.06)),xn(Ks(R)));ee.stage.add(te.line,ce.line,Ae);let he=20,Ke=Math.sqrt(he/h.mass);Object.assign(X,{top:q,rest:H,coil:te,box:Ae,omega:Ke}),sn.st={t:0},fo("")}else if(h.type==="wave"){let H=ui(96,_,.9),te=[];for(let Ae=0;Ae<16;Ae++){let he=ss(Ae===7?R:O,Ae===7?.011:.006);te.push(he),ee.stage.add(he)}let ce=ss(_,.012);ee.stage.add(H.line,ce),Object.assign(X,{n:96,line:H,beads:te,crest:ce,perM:2*Hn/2}),sn.st={t:0}}sn.parts=X,ee.reach=Hn,jr(Hn+.06,!0),js(),J("holo"),Eu([h.title,"\u2026"])}function Ap(h,x){let p=sn.spec,M=sn.parts,_=sn.st;if(!p||!M||!_)return;h=Math.min(h,.05);let R=p.g,B=null;if(p.type==="pendulum"){let O=p.length;for(let H=0;H<4;H++){let te=h/4,ce=_.th;_.w+=-(R/O)*Math.sin(_.th)*te,_.th+=_.w*te,_.t+=te,ce<0&&_.th>=0&&(_.lastCross>=0&&(_.period=_.t-_.lastCross),_.lastCross=_.t)}let X=Math.sin(_.th)*M.Ld,q=is-Math.cos(_.th)*M.Ld;M.bob.position.set(X,q,0),M.bar.position.set(X/2,(is+q)/2,0),M.bar.scale.set(1,M.Ld,1),M.bar.rotation.z=_.th,M.trail.push(X,q),M.trail.used>40&&(M.trail.pos.copyWithin(0,3),M.trail.draw(40)),B=()=>[R>0?"T = 2\u03C0\u221A(L/g) \u2248 "+rn(2*Math.PI*Math.sqrt(O/R),"s"):"No gravity: no swing","angle "+Math.round(_.th*180/Math.PI)+"\xB0   speed "+rn(Math.abs(_.w)*O,"m/s")+"   measured swing "+(Number.isFinite(_.period)?rn(_.period,"s"):"\u2026")]}else if(p.type==="projectile"){if(_.rest>0)_.rest-=h,_.rest<=0&&(_.t=0,M.trail.clear(),M.mark.visible=!1);else{_.t+=h;let O=M.v*Math.cos(M.th)*_.t,X=M.v*Math.sin(M.th)*_.t-R*_.t*_.t/2,q=R>0?2*M.v*Math.sin(M.th)/R:3;_.t>=q&&(_.t=q,O=M.v*Math.cos(M.th)*q,X=R>0?0:X,_.rest=1.6,M.mark.visible=R>0,M.mark.position.set(M.x0+O*M.scale,Gn,0)),M.ball.position.set(M.x0+O*M.scale,Gn+Math.max(0,X)*M.scale,0),M.trail.push(M.ball.position.x,M.ball.position.y);let H=M.v*Math.cos(M.th),te=M.v*Math.sin(M.th)-R*_.t,ce=.06/Math.max(1,M.v);M.arrow.set(0,M.ball.position.x,M.ball.position.y),M.arrow.set(1,M.ball.position.x+H*ce,M.ball.position.y+te*ce),M.arrow.draw(2),_.x=O,_.y=Math.max(0,X),_.sp=Math.hypot(H,te)}B=()=>["range = v\xB2\xB7sin 2\u03B8 / g = "+rn(M.R,"m"),"time "+rn(_.t,"s")+"   height "+rn(_.y??0,"m")+"   distance "+rn(_.x??0,"m")+"   speed "+rn(_.sp??p.speed,"m/s")]}else if(p.type==="drop")_.rest>0?(_.rest-=h,_.rest<=0&&Object.assign(_,{t:0,y:p.length,v:0,fy:p.length,fv:0,landed:-1,fLanded:-1})):R>0&&(_.t+=h,_.landed<0&&(_.v+=R*h,_.y-=_.v*h,_.y<=0&&(_.y=0,_.landed=_.t)),M.feather&&_.fLanded<0&&(_.fv+=(p.air?R*(1-_.fv*_.fv/(.5*.5)):R)*h,_.fy-=_.fv*h,_.fy<=0&&(_.fy=0,_.fLanded=_.t)),_.landed>=0&&(!M.feather||_.fLanded>=0||_.t-_.landed>6)&&(_.rest=2)),M.hammer.position.y=Gn+_.y*M.scale+.02,M.feather&&(M.feather.position.y=Gn+_.fy*M.scale+.02,M.feather.position.x=.09+(p.air&&_.fLanded<0?Math.sin(_.t*3)*.02:0),M.feather.rotation.z=p.air&&_.fLanded<0?Math.sin(_.t*3)*.5:0),B=()=>[R>0?"t = \u221A(2h/g) = "+rn(Math.sqrt(2*p.length/R),"s"):"No gravity: nothing falls","time "+rn(_.landed>=0?_.landed:_.t,"s")+"   fallen "+rn(p.length-_.y,"m")+"   speed "+rn(_.landed>=0?Math.sqrt(2*R*p.length):_.v,"m/s")+(M.feather?"   feather "+(_.fLanded>=0?"landed at "+rn(_.fLanded,"s"):rn(p.length-_.fy,"m")+" down"):"")];else if(p.type==="orbit"){if(_.rest>0)_.rest-=h,_.rest<=0&&(Object.assign(_,{x:M.r0,y:0,vx:0,vy:Math.sqrt(M.GM/M.r0)*p.rate,t:0}),M.trail.clear(),M.moon.visible=!0);else{for(let X=0;X<8;X++){let q=h/8,H=Math.hypot(_.x,_.y),te=-M.GM/(H*H*H);_.vx+=.5*te*_.x*q,_.vy+=.5*te*_.y*q,_.x+=_.vx*q,_.y+=_.vy*q;let ce=Math.hypot(_.x,_.y),Ae=-M.GM/(ce*ce*ce);_.vx+=.5*Ae*_.x*q,_.vy+=.5*Ae*_.y*q}_.t+=h;let O=Math.hypot(_.x,_.y);(O<.055||O>.9)&&(_.rest=1.2,M.moon.visible=!1),M.moon.position.set(_.x,.07+_.y,0),M.trail.push(_.x,.07+_.y)}B=()=>{let O=Math.hypot(_.x,_.y),X=Math.hypot(_.vx,_.vy),q=Math.sqrt(2*M.GM/Math.max(O,.001));return["gravity pulls in \xB7 speed carries it round","speed "+rn(p.rate,"\xD7")+" a circle's   "+(X>=q?"escaping":p.rate>1.02||p.rate<.98?"an ellipse":"a circle")+"   distance "+rn(O/M.r0,"\xD7")]}}else if(p.type==="spring"){_.t+=h;let O=.07,X=M.top-.2,q=X+O*Math.cos(M.omega*_.t);M.box.position.set(0,q-.025,0);let H=M.coil.n,te=12;for(let ce=0;ce<H;ce++){let Ae=ce/(H-1),he=Ae*te*Math.PI*2,Ke=M.top+(q-M.top)*Ae,Et=Ae<.04||Ae>.96?0:1;M.coil.set(ce,Math.cos(he)*.025*Et,Ke,Math.sin(he)*.025*Et)}M.coil.draw(H),B=()=>["T = 2\u03C0\u221A(m/k) = "+rn(2*Math.PI/M.omega,"s"),"mass "+rn(p.mass,"kg")+"   spring 20 N/m   speed "+rn(Math.abs(O*M.omega*Math.sin(M.omega*_.t))*1,"m/s")+"   gravity doesn't change the pace"]}else if(p.type==="wave"){_.t+=h;let O=p.rate,X=1/O,q=2*Math.PI/X,H=2*Math.PI*O,te=.06,ce=.07;for(let he=0;he<M.n;he++){let Ke=he/(M.n-1)*2;M.line.set(he,-Hn+Ke*M.perM,ce+te*Math.sin(q*Ke-H*_.t))}M.line.draw(M.n),M.beads.forEach((he,Ke)=>{let Et=Ke/15*2;he.position.set(-Hn+Et*M.perM,ce+te*Math.sin(q*Et-H*_.t),0)});let Ae=((H*_.t/q+X/4)%2+2)%2;M.crest.position.set(-Hn+Ae*M.perM,ce+te+.02,0),B=()=>["speed = frequency \xD7 wavelength = 1 m/s","frequency "+rn(O,"Hz")+"   wavelength "+rn(X,"m")+"   the gold bead only moves up and down"]}B&&x-sn.readAt>160&&(sn.readAt=x,Eu(B()))}function Cu(h){return{obj:h,yaw0:h.rotation.y,vel:0,lastYaw:h.rotation.y,lastT:performance.now()}}let Ru=new F;function Ep(h,x,p){let M=h.turn;Ru.set(1,0,0).applyQuaternion(ee.group.quaternion);let _=M.yaw0+x.clone().sub(h.start).dot(Ru)*7,R=Math.max(1,p-M.lastT)/1e3;M.vel=M.vel*.6+(_-M.lastYaw)/R*.4,M.lastYaw=_,M.lastT=p,M.obj.rotation.y=_,ee.view.spin=0,ee.view.turnT=null}function Cp(h){let x=ee.view,p=ee.stage;if(x.size+=(x.sizeT-x.size)*Math.min(1,h*5),p.scale.setScalar(x.size),p.position.y=(x.size-1)*.12,x.spin+=(x.spinT-x.spin)*Math.min(1,h*1.2),Math.abs(x.spin)>.001&&(p.rotation.y+=h*x.spin),x.turnT!=null){let M=x.turnT-p.rotation.y;p.rotation.y+=M*Math.min(1,h*3.5),Math.abs(M)<.003&&(p.rotation.y=x.turnT,x.turnT=null)}x.ex+=(x.exT-x.ex)*Math.min(1,h*(T?20:3)),Vn.card&&(Vn.card.mesh.position.x=Math.max(.62,((ee.reach||.4)+x.ex*.2)*x.size+.26))}function Rp(){let h=(M,_)=>{let R=M.clone();return R.length()<.02&&R.set(Math.cos(_*2.4),.35,Math.sin(_*2.4)),R.normalize().add(new F(0,.3*Math.sin(_*2.4+1),.55*Math.cos(_*2.4))),R.y=Math.max(-.2,R.y),R.normalize()};if(ee.spec?.kind==="sketch"){if(On.parts.length<2)return!1;let M=new F,_=On.parts.map(R=>new F(...R.s.points.length?R.s.points.reduce((B,O)=>[B[0]+O[0]/R.s.points.length,B[1]+O[1]/R.s.points.length,B[2]+O[2]/R.s.points.length],[0,0,0]):R.s.center));return _.forEach(R=>M.add(R)),M.multiplyScalar(1/_.length),On.parts.forEach((R,B)=>{R.exDir=h(_[B].sub(M),B)}),!0}let x=ee.nodes.filter(M=>!M.parent);if(x.length<2||!["model","map"].includes(ee.spec?.kind))return!1;let p=new F;return x.forEach(M=>p.add(M.base)),p.multiplyScalar(1/x.length),x.forEach(M=>{M.exDir=h(M.base.clone().sub(p),M.i)}),!0}function Pp(h){if(!ee.open||!ee.spec)return"";let x=ee.view;return h==="spin"?(x.spinT=.7,x.turnT=null,"spin"):h==="still"?(x.spinT=0,x.spin=0,"still"):h==="around"?(x.spinT=0,x.spin=0,x.turnT=ee.stage.rotation.y+Math.PI,"around"):h==="bigger"?(x.sizeT=Math.min(2.4,x.sizeT*1.4),x.sizeT>=2.4?"biggest":"bigger"):h==="smaller"?(x.sizeT=Math.max(.45,x.sizeT/1.4),x.sizeT<=.45?"smallest":"smaller"):h==="apart"?Rp()?(x.exT=1,"apart"):"no-parts":h==="together"?(x.exT=0,"together"):""}function Ip(h,x){ee.step=x??ee.step,ee.focus=Array.isArray(h)&&h.length?new Set(h):null,js()}function Dc(){Qr(),ea(),Dt.group.visible=!1,ee.open=!1,ee.spec=null,ee.group.visible=!1,Rs=!1,tr(),t.holoClosed?.(),E.userData.placed==="holo"&&(Me.open?(E.userData.placed=!1,J("pc")):er())}let Bn={group:null,sky:null,parts:null,dots:null,kind:"none",made:[],t0:0,spec:null};function Nc(){if(!Bn.group)return!1;c.remove(Bn.group);for(let h of Bn.made)try{h.dispose()}catch{}return Object.assign(Bn,{group:null,sky:null,parts:null,dots:null,made:[],spec:null}),!0}function Lp(h){Nc();let x=he=>(Bn.made.push(he),he),p=he=>new lt(he),M=new jt;M.position.set(pe.x,Fe,pe.z),M.rotation.y=Xe;let _=new _t(x(new Nn(36,48,24)),x(new gn({side:An,transparent:!0,depthWrite:!0,uniforms:{top:{value:p(h.sky.top)},mid:{value:p(h.sky.horizon)},low:{value:p(h.sky.bottom)},fade:{value:T?1:0}},vertexShader:"varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform float fade; varying vec3 vW;
void main(){ float h = vW.y; vec3 c = h < 0.0 ? mix(mid, low, clamp(-h * 3.0, 0.0, 1.0)) : mix(mid, top, clamp(pow(h, 0.7) * 1.3, 0.0, 1.0));
  gl_FragColor = vec4(c, fade);
  #include <colorspace_fragment>
}`})));_.renderOrder=-9,M.add(_);let R=new Ga(p(h.sky.top),p(h.ground.color),1.1),B=new Wa(p(h.light),1.4);B.position.set(6,10,4),M.add(R,B);let O=h.ground.kind;if(O!=="none"){let he;if(O==="dunes"||O==="rock"||O==="snow"){he=new Bi(68,68,64,64);let bt=he.attributes.position;for(let ft=0;ft<bt.count;ft++){let Jt=bt.getX(ft),qe=bt.getY(ft),pt=Math.hypot(Jt,qe),Zt=O==="dunes"?.55:O==="rock"?.35:.2;bt.setZ(ft,pt<3?0:Zt*Math.min(1,(pt-3)/6)*(Math.sin(Jt*.45)*Math.cos(qe*.38)+.5*Math.sin((Jt+qe)*.9)))}he.computeVertexNormals()}else he=new zs(34,72);x(he);let Ke=x(O==="water"?new Qi({color:p(h.ground.color),transparent:!0,opacity:.92,emissive:p(h.ground.color),emissiveIntensity:.25}):O==="clouds"?new Qi({color:p(h.ground.color),transparent:!0,opacity:.85}):new Qi({color:p(h.ground.color),flatShading:O!=="grass"&&O!=="grid"})),Et=new _t(he,Ke);if(Et.rotation.x=-Math.PI/2,Et.position.y=O==="clouds"?-.4:.002,Et.renderOrder=-8,M.add(Et),O==="grid"){let bt=[];for(let ft=-30;ft<=30;ft+=1.5)bt.push(ft,.01,-30,ft,.01,30,-30,.01,ft,30,.01,ft);M.add(new Bs(x(new Ft().setAttribute("position",new ut(bt,3))),x(new ri({color:p(h.light),transparent:!0,opacity:.55}))))}}let X=new jt,q={},H=(he,Ke)=>q[he]||(q[he]=x(Ke())),te={near:[4,9],mid:[9,17],far:[18,30]};for(let he of h.shapes){let Ke=x(new Qi({color:p(he.color),flatShading:!0})),Et=x(new on({color:p(he.color)})),bt=x(new Qi({color:p(he.color).multiplyScalar(.35),flatShading:!0})),ft=he.kind==="mountain"?te.far:he.kind==="planet"||he.kind==="moon"?[22,30]:te[he.spread];for(let Jt=0;Jt<he.count;Jt++){let qe=Jt/he.count*Math.PI*2+Math.random()*.9,pt=ft[0]+Math.random()*(ft[1]-ft[0]);Math.abs(Math.atan2(Math.sin(qe),Math.cos(qe)))<.65&&pt<12&&he.kind!=="lantern"&&(pt+=7);let Ct=he.size*(.75+Math.random()*.5),en=new jt,Bt=(Xn,nr,Oc=0,$p=1,Jp=1,Kp=1)=>{let go=new _t(Xn,nr);return go.position.y=Oc,go.scale.set($p,Jp,Kp),en.add(go),go};if(he.kind==="tree")Bt(H("trunk",()=>new Yn(.06,.09,.7,6)),bt,.35),Bt(H("blob",()=>new _s(.45,0)),Ke,.95);else if(he.kind==="pine")Bt(H("trunk",()=>new Yn(.06,.09,.7,6)),bt,.3),Bt(H("cone",()=>new ji(.42,1.3,7)),Ke,1.05);else if(he.kind==="palm")Bt(H("stem",()=>new Yn(.04,.07,1.9,6)),bt,.95),Bt(H("blob",()=>new _s(.45,0)),Ke,1.95,1.4,.35,1.4);else if(he.kind==="rock")Bt(H("rock",()=>new Aa(.4,0)),Ke,.15,1,.6,1);else if(he.kind==="crystal")Bt(H("crystal",()=>new Oa(.3,0)),Et,.7,.8,2.3,.8);else if(he.kind==="pillar")Bt(H("pillar",()=>new Yn(.25,.3,3,10)),Ke,1.5);else if(he.kind==="tower")Bt(H("tower",()=>new ai(1,6,1)),Ke,3);else if(he.kind==="mountain")Bt(H("mountain",()=>new ji(6,8,7)),Ke,4);else if(he.kind==="arch")Bt(H("arch",()=>new wi(1.2,.15,8,24,Math.PI)),Ke,0);else if(he.kind==="lantern")Bt(H("lantern",()=>new Nn(.12,12,8)),Et,1.3);else if(he.kind==="cloud"){let Xn=H("puff",()=>new _s(.7,1));Bt(Xn,Ke,0,1.4,.8,1);let nr=Bt(Xn,Ke,.15,1,.7,1);nr.position.x=.9;let Oc=Bt(Xn,Ke,.1,1.1,.75,1);Oc.position.x=-.9}else(he.kind==="planet"||he.kind==="moon")&&Bt(H(he.kind,()=>new Nn(he.kind==="planet"?3:1.5,32,20)),he.kind==="moon"?Et:Ke,0);en.scale.setScalar(Ct);let gi=he.kind==="planet"||he.kind==="moon"?10+Math.random()*10:he.kind==="cloud"?6+Math.random()*5:0,Wn=he.float&&gi===0?.8+Math.random()*2.5:0;en.position.set(Math.sin(qe)*pt,gi+Wn,-Math.cos(qe)*pt),en.rotation.y=Math.random()*Math.PI*2,en.userData={bob:he.float||he.kind==="cloud"||he.kind==="lantern"?Math.random()*6:-1,y:en.position.y},X.add(en)}}T||X.scale.setScalar(.001),M.add(X);let ce=h.particles.kind,Ae=null;if(ce!=="none"){let he=Math.round(ce==="stars"?500+700*h.particles.amount:150+900*h.particles.amount),Ke=new Float32Array(he*3),Et=new Float32Array(he);for(let ft=0;ft<he;ft++){if(ce==="stars"){let Jt=Math.random()*Math.PI*2,qe=Math.random()*.9+.08,pt=33;Ke.set([Math.cos(Jt)*Math.sqrt(1-qe*qe)*pt,qe*pt,Math.sin(Jt)*Math.sqrt(1-qe*qe)*pt],ft*3)}else{let Jt=Math.random()*Math.PI*2,qe=1.2+Math.sqrt(Math.random())*13;Ke.set([Math.cos(Jt)*qe,Math.random()*9,Math.sin(Jt)*qe],ft*3)}Et[ft]=Math.random()*100}let bt={stars:.09,snow:.05,rain:.03,fireflies:.07,embers:.05,bubbles:.08,petals:.06,dust:.03}[ce];Ae=new ks(x(new Ft().setAttribute("position",new ut(Ke,3))),x(new fs({color:p(h.particles.color),size:bt,transparent:!0,opacity:ce==="dust"?.5:.9,depthWrite:!1,blending:ce==="fireflies"||ce==="embers"||ce==="stars"?Qt:bs}))),Ae.userData.seed=Et,M.add(Ae)}c.add(M),Object.assign(Bn,{group:M,sky:_,parts:X,dots:Ae,kind:ce,t0:performance.now(),spec:h}),_e(h.title,5e3)}function Dp(h,x){if(!Bn.group)return;let p=(x-Bn.t0)/1e3;if(!T){Bn.sky.material.uniforms.fade.value=Math.min(1,p/1.2);let q=Math.max(0,Math.min(1,(p-.5)/1.4));Bn.parts.scale.setScalar(Math.max(.001,1-(1-q)**3));for(let H of Bn.parts.children)H.userData.bob>=0&&(H.position.y=H.userData.y+Math.sin(x/1600+H.userData.bob)*.15)}let M=Bn.dots;if(!M||T||Bn.kind==="stars")return;let _=M.geometry.attributes.position,R=M.userData.seed,B=Bn.kind,O=x/1e3,X={snow:-.5,rain:-7,fireflies:0,embers:.7,bubbles:.45,petals:-.35,dust:.03}[B]??0;for(let q=0;q<_.count;q++){let H=_.getY(q)+X*h*(.7+R[q]%1*.6);if(H<0?H+=9:H>9&&(H-=9),_.setY(q,H),B!=="rain"){let te=R[q];_.setX(q,_.getX(q)+Math.sin(O*.6+te)*h*(B==="fireflies"?.35:.12)),_.setZ(q,_.getZ(q)+Math.cos(O*.5+te*1.3)*h*(B==="fireflies"?.35:.12))}}_.needsUpdate=!0,B==="fireflies"&&(M.material.opacity=.6+.35*Math.sin(O*2.1))}let Mt={card:nn(.2,.09),until:0,total:0,words:"",shown:"",doneAt:0,paused:0};Mt.card.mesh.visible=!1,Mt.card.mesh.position.set(.36,.1,.01),E.add(Mt.card.mesh),u(Mt.card.tex);function ta(h){let{ctx:x,w:p,h:M}=Mt.card,_=h<=0&&!Mt.paused;Fn(x,p,M,40,_?{hot:!0}:{});let R=Math.max(0,Math.ceil(h/1e3)),B=Math.floor(R/3600),O=Math.floor(R%3600/60),X=R%60,q=_?"Time's up":(B?B+":"+String(O).padStart(2,"0"):String(O))+":"+String(X).padStart(2,"0");Tt(x,"Timer \xB7 "+Mt.words+(Mt.paused?" \xB7 paused":""),34,56,26,ln,600,"left",qt,"0.02em"),Tt(x,q,34,M-40,_?56:72,_?Rn:Ht,600,"left",qt);let H=Mt.total?Math.max(0,Math.min(1,h/Mt.total)):0;x.fillStyle="rgba(255,255,255,0.1)",x.fillRect(34,M-22,p-68,4),x.fillStyle=Rn,x.fillRect(34,M-22,(p-68)*H,4),Ri(x,"close",p-52,52,40,ln,7),Mt.card.update()}function Np(h,x){Object.assign(Mt,{until:performance.now()+h,total:h,words:x||"",shown:"",doneAt:0,paused:0}),Mt.card.mesh.visible=!0,ta(h)}function Up(){let h=Mt.until-performance.now();return!Mt.until||Mt.doneAt||h<=0?!1:(Mt.paused=h,Mt.until=0,ta(Mt.paused),!0)}function Fp(){return Mt.paused?(Mt.until=performance.now()+Mt.paused,Mt.paused=0,Mt.shown="",ta(Mt.until-performance.now()),!0):!1}function Uc(){let h=Mt.until>0||Mt.paused>0;return Mt.until=0,Mt.doneAt=0,Mt.paused=0,Mt.card.mesh.visible=!1,h}st(Mt.card.mesh,{tap:()=>Uc(),drag:()=>E,dropped:()=>{E.userData.placed=!0}});function Op(h){if(!Mt.until)return;let x=Mt.until-h;if(x>0){let p=String(Math.ceil(x/1e3));p!==Mt.shown&&(Mt.shown=p,ta(x));return}Mt.doneAt?h-Mt.doneAt>15e3&&Uc():(Mt.doneAt=h,ta(0),_e("Time's up: your "+Mt.words+" timer.",12e3),t.speak?.("Time's up! Your "+Mt.words+" timer is done."))}let po=[["Breathe in\u2026",4e3],["Hold\u2026",4e3],["Breathe out\u2026",6e3]],ei={on:!1,t0:0,rounds:0,phase:-1,grow:0};function Bp(h=4){Object.assign(ei,{on:!0,t0:performance.now(),rounds:h,phase:-1})}function Pu(h){ei.on&&(ei.on=!1,fe.reply=h||"",Ve())}function kp(h){if(!ei.on){ei.grow+=(0-ei.grow)*.08;return}let x=14e3,p=h-ei.t0,M=Math.floor(p/x);if(M>=ei.rounds){Pu("Nicely done. How do you feel?"),t.speak?.("Nicely done. How do you feel?");return}let _=p%x,R=0;for(;_>po[R][1];)_-=po[R][1],R++;let B=_/po[R][1],O=q=>.5-Math.cos(Math.PI*q)/2;ei.grow=R===0?O(B):R===1?1:1-O(B);let X=M*3+R;X!==ei.phase&&(ei.phase=X,fe.reply=po[R][0]+"  "+(M+1)+" of "+ei.rounds,fe.stage="",Ve())}let Iu=new F;function zp(h,x){if(!ee.open)return;if(up(h,x),wu.value=x/1e3,ee.building){ee.building.rotation.y+=h*1.4,ee.building.rotation.x=.5;return}if(Cp(h),ee.spec?.kind==="sketch"){xp(h,x);let _=ee.view.ex;for(let R of On.parts)R.exDir&&R.g.position.copy(R.exDir).multiplyScalar(_*.17);return}if(ee.spec?.kind==="globe"){bp(h,x);return}if(ee.spec?.kind==="sim"){Ap(h,x);return}let p=x-ee.t0;for(let _ of ee.nodes){let R=T?1:Math.max(0,Math.min(1,(p-_.i*110)/520));_.shown=T?1:1-(1-R)**3,_.parent?(T||(_.angle+=h*_.speed),Iu.set(Math.cos(_.angle)*_.orbitR,Math.sin(_.angle)*_.orbitR*.22,Math.sin(_.angle)*_.orbitR*.85),_.g.position.copy(_.parent.g.position).add(Iu),_.ring.position.copy(_.parent.g.position)):(_.g.position.set(_.base.x,_.base.y+(T?0:Math.sin(x/1400+_.i)*.004),_.base.z),_.exDir&&ee.view.ex>.001&&_.g.position.addScaledVector(_.exDir,ee.view.ex*.2));let B=ee.focus?ee.focus.has(_.i)?1.18:.32:_.hot?1.1:1;_.emph+=(B-_.emph)*Math.min(1,h*6);let O=Math.min(1,_.emph);_.g.scale.setScalar(Math.max(.001,_.shown*(_.emph>1?_.emph:1))),_.mat.uniforms?_.mat.uniforms.opacity.value=.82*O:_.mat.opacity=.82*O,_.shell&&(_.shell.material.opacity=.3*O*(_.hot?1.6:1),T||(_.shell.rotation.y+=h*.5,_.shell.rotation.x+=h*.17)),_.glow.material.opacity=.5*O*(_.hot?1.4:1),_.label.mesh.material.opacity=Math.max(.25,O)}let M=T?1:Math.max(0,Math.min(1,(p-ee.nodes.length*110)/500));for(let _ of ee.links){if(!_.a)continue;let R=_.line.geometry.attributes.position;R.setXYZ(0,_.a.g.position.x,_.a.g.position.y,_.a.g.position.z),R.setXYZ(1,_.b.g.position.x,_.b.g.position.y,_.b.g.position.z),R.needsUpdate=!0;let B=ee.focus?ee.focus.has(_.a.i)&&ee.focus.has(_.b.i)?.7:.12:.45;if(_.line.material.opacity=B*M,_.pulse){let O=T?.5:(x/1200+_.off)%1;_.pulse.position.lerpVectors(_.a.g.position,_.b.g.position,O);let X=ee.focus?B>.5?1:.1:.55;_.pulse.material.opacity=(T?.4:Math.sin(Math.PI*O))*X*M,_.pulse.scale.setScalar(ee.focus&&B>.5?.075:.05)}}}function Vp(){if(!Me.open||!Me.live)return null;let h=Me.screen,x=Math.min(1,1600/Math.max(h.w,h.h)),p=document.createElement("canvas");p.width=Math.max(1,Math.round(h.w*x)),p.height=Math.max(1,Math.round(h.h*x)),p.getContext("2d").drawImage(h.canvas,0,0,p.width,p.height);let M=p.toDataURL("image/jpeg",.85);return{b64:M.slice(M.indexOf(",")+1),url:M,w:p.width,h:p.height}}let Qs=[];function Lu(h){de(h.c.mesh),de(h.x.mesh),c.remove(h.group);for(let p of[h.c,h.x])p.tex.dispose(),p.mesh.geometry.dispose(),p.mesh.material.dispose();let x=Qs.indexOf(h);x>=0&&Qs.splice(x,1)}function Du(h,x,p=!1,M=""){if(!p){let H=t.notes.add(h,M);x=H[H.length-1]?.at??Date.now();let te=new Set(H.map(ce=>ce.at));for(let ce of[...Qs])te.has(ce.at)||Lu(ce)}let _=new jt,R=nn(.3,.19),B=nn(.04,.04);{let{ctx:H,w:te,h:ce}=R;Fn(H,te,ce,44),Ri(H,"pin",62,66,34,ln,7),H.font=`600 28px ${qt}`,Tt(H,M?En(H,"Pinned \xB7 "+M,te-140):"Pinned",88,76,28,ln,600,"left",qt,"0.02em");let Ae=(Et,bt)=>(H.font=`500 ${bt}px ${hn}`,H.measureText(Et).width),he=a.fitLines(h,te-96,6,34,22,Ae),Ke=92;for(let Et of he.lines)Tt(H,Et,48,Ke+=he.size*1.32,he.size,Ht,500);R.update(),Qf(B,"close")}B.mesh.position.set(.135,.08,.004),_.add(R.mesh,B.mesh),c.add(_);let O=new Set(Qs.map(H=>H.slot)),X=0;for(;O.has(X);)X++;let q={group:_,c:R,x:B,at:x,text:h,slot:X};Qs.push(q),st(R.mesh,{tap:()=>t.resume?t.resume({text:h,ask:M}):t.speak(h),drag:()=>_}),st(B.mesh,{tap:()=>{Lu(q),t.notes.remove(x)}}),mo?Nu(q):_.visible=!1}function Nu(h){let x=h.slot,p=Xe-1.1-x%4*.42,M=.95,_=Math.floor(x/4);h.group.position.set(pe.x-Math.sin(p)*M,pe.y-.05+_*.24-x%2*.05,pe.z-Math.cos(p)*M),ae(h.group),h.group.visible=!0}let mo=!1;function Gp(){let h=s?d:o.xr.getCamera();pe.setFromMatrixPosition(h.matrixWorld),rt.setFromRotationMatrix(h.matrixWorld),Pe.set(0,0,-1).applyQuaternion(rt),Math.hypot(Pe.x,Pe.z)>.15&&(Xe=Math.atan2(-Pe.x,-Pe.z))}function Hp(){E.position.set(pe.x-Math.sin(Xe)*.75,pe.y-.1,pe.z-Math.cos(Xe)*.75),ae(E),E.visible=!0,mo=!0,y=performance.now(),Qs.forEach(Nu)}function Wp(h){if(!y||g)return;let x=T?1:v((h-y)/1100),p=T?1:v((h-y-350)/600);k.scale.multiplyScalar(.3+.7*x),Y.opacity+=(1-x)*.45;let M=T?1:Math.min(1,(h-y)/1500);re.visible=M<1,M<1&&(be.opacity=.8*(1-M)*(1-M),re.scale.setScalar(.9+v(M)*1.6));for(let _ of m)_.opacity=p;x>=1&&p>=1&&M>=1&&(g=!0)}let ti=null;function Xp(h){if(ot.some(x=>x.press?.drag===E)){ti=null;return}if(!E.userData.placed){let x=a.followTarget({x:pe.x,y:pe.y,z:pe.z,yaw:Xe},E.position);x&&(ti=x)}if(ti){let x=1-Math.exp(-h*2.6);E.position.x+=(ti.x-E.position.x)*x,E.position.y+=(ti.y-E.position.y)*x,E.position.z+=(ti.z-E.position.z)*x,Math.hypot(ti.x-E.position.x,ti.y-E.position.y,ti.z-E.position.z)<.02&&(ti=null)}ae(E)}function er(){E.userData.placed=!1,ti={x:pe.x-Math.sin(Xe)*.75,y:pe.y-.1,z:pe.z-Math.cos(Xe)*.75}}let Fc={listening:6220500,thinking:10980346,speaking:16020150};function qp(h,x){let p=.06+Math.sin(x*1.4)*.02;fe.state==="listening"?p=Math.max(.12,fe.mic):fe.state==="thinking"?p=.28:fe.state==="speaking"&&(p=.34+.36*Math.abs(Math.sin(x*7.3)*Math.sin(x*3.1+1))),fe.energy+=(p-fe.energy)*Math.min(1,h*8),fe.think+=((fe.state==="thinking"?1:0)-fe.think)*Math.min(1,h*3),N.uniforms.uTime.value=x,N.uniforms.uEnergy.value=fe.energy,N.uniforms.uThink.value=fe.think,L.uniforms.uTime.value=T?.6:x,L.uniforms.uEnergy.value=fe.energy,L.uniforms.uState.value=Yf[fe.state]??0,L.uniforms.uPulse.value=fe.state==="thinking"?.22+fe.energy*.3:0;let M=(1+Math.sin(x*1.7)*.012+fe.energy*.1)*(fe.hovered?1.06:1)*(1+ei.grow*.45);k.scale.setScalar(M),Y.opacity=.1+fe.energy*.36,Y.color.setHex(Fc[fe.state]||I),K.scale.setScalar(.4+fe.energy*.12);let _=fe.state==="thinking";V.opacity+=((_?.6:0)-V.opacity)*Math.min(1,h*6),V.color.setHex(Fc[fe.state]||6220500),$.rotation.z-=h*(_?4:0);let R=fe.state==="listening";(R||se.opacity>.004)&&(ie.visible=!0,R&&se.color.setHex(Fc.listening),se.opacity+=((R?.58+fe.mic*.22:0)-se.opacity)*Math.min(1,h*7),ie.scale.setScalar(1+(T?0:Math.sin(x*2.2)*.008+fe.mic*.16)),!R&&se.opacity<=.004&&(se.opacity=0,ie.visible=!1)),Zp(h,x)}let Yp=(()=>{let h=document.createElement("canvas");h.width=512,h.height=96;let x=u(new ps(h)),p=u(new on({map:x,transparent:!0,opacity:0,depthWrite:!1,blending:Qt})),M=new _t(u(new Bi(.5,.094)),p);M.position.set(0,0,-.012),M.visible=!1,E.add(M);let _=new Float32Array(64),R=h.getContext("2d"),B=R?.createLinearGradient(0,0,512,0);return[[0,0],[.14,1],[.86,1],[1,0]].forEach(([O,X])=>B?.addColorStop(O,`rgba(0,0,0,${X})`)),{ctx:R,fade:B,tex:x,mat:p,mesh:M,history:_,at:0,frame:0}})();function Zp(h,x){let p=Yp,M=fe.state==="listening";if(p.mat.opacity+=((M?.95:0)-p.mat.opacity)*Math.min(1,h*8),!M&&p.mat.opacity<.01){p.mat.opacity=0,p.mesh.visible=!1,p.history.fill(0);return}if(p.mesh.visible=!0,p.history[p.at]=M?fe.mic:0,p.at=(p.at+1)%p.history.length,!p.ctx||p.frame++&1)return;let _=p.history.length;Kf(p.ctx,{width:512,height:96,live:!0,gain:1.2,sample:R=>p.history[(p.at-1-Math.round(R*(_-1))+_*2)%_],colors:_u,reduced:T,time:x}),p.ctx.globalCompositeOperation="destination-in",p.ctx.globalAlpha=1,p.ctx.fillStyle=p.fade,p.ctx.fillRect(0,0,512,96),p.ctx.globalCompositeOperation="source-over",p.tex.needsUpdate=!0}function tr(){let h=fe.state;h==="listening"?Se.set("done","Done"):h==="speaking"?Se.set("quiet","Quiet"):h==="thinking"?Se.set("think","Working"):Se.set("mic","Talk");let x=!!t.calling?.();x!==nt.shown&&(nt.shown=x,We()),Rc.setOn(xe.open),Pc.setOn(Me.open);let p=qs&&!Rs&&(h===""||h==="listening")&&!!t.ready?.();for(let M of ts)M.c.mesh.visible=p}let Uu=performance.now(),Fu=0,Ou=0,Bu=!1,ku=0,zu=new Map;o.setAnimationLoop(()=>{let h=performance.now(),x=Math.min(.05,(h-Uu)/1e3);Uu=h,Fu+=x,Ou++,s&&(d.rotation.set(W,De,0,"YXZ"),d.updateMatrixWorld()),Gp(),!mo&&Ou>3&&Hp(),mo&&Xp(x),qp(x,Fu),Wp(h),zp(x,h),Dp(x,h),Op(h),kp(h);for(let p of ot){if(!me(p))continue;let M=p.hit,_=M?.object.userData.ui||null;_!==p.hover&&(p.hover?.hover?.(!1),_?.hover?.(!0),_&&vt(p,.12,10),p.hover=_),p.dot.visible=!!M,M&&(p.dot.position.copy(M.point).addScaledVector(p.dir,-.003),p.dot.lookAt(p.origin)),p.line&&(p.line.scale.z=M?M.distance:1.2);let R=p.press;if(R?.turn){let O=R.direct?le(p,S):p.origin.clone().addScaledVector(p.dir,R.dist);!R.moved&&O.distanceTo(R.start)>(R.direct?.012:.03)&&(R.moved=!0),R.moved&&Ep(R,O,h)}else if(R?.direct)le(p,S),!R.moved&&S.distanceTo(R.start)>.012&&(R.moved=!0),R.moved&&(R.drag.position.copy(S).add(R.offset),ae(R.drag));else if(R?.drag){let O=p.origin.clone().addScaledVector(p.dir,R.dist);!R.moved&&O.distanceTo(R.start)>.03&&(R.moved=!0),R.moved&&(R.drag.position.copy(O).add(R.offset),ae(R.drag))}let B=p.source?.gamepad;if(B){let O=B.axes[3]??0;Math.abs(O)>.45&&_?.scroll&&h-p.scrollAt>140&&(_.scroll(Math.sign(O)*(Math.abs(O)>.85?3:1)),p.scrollAt=h);let X=zu.get(p)||[],q=!!B.buttons[4]?.pressed,H=!!B.buttons[5]?.pressed;q&&!X[0]&&Ne(p),!q&&X[0]&&Ge(p,h-(p.holdAt||h)),H&&!X[1]&&er(),zu.set(p,[q,H])}}if(Qe)for(let p=0;p<2;p++){let M=o.xr.getHand(p);for(let _ of Object.values(M.joints||{}))if(!_.userData.dot){let R=new _t(Qe.jointGeo,Qe.jointMat);_.add(R),_.userData.dot=R}}if(He.anim){let p=(h-He.t0)/(650*Math.max(1,He.marks.length));Zr(Math.min(1,p)),p>=1&&(He.anim=!1)}for(let p=j.length-1;p>=0;p--){let M=j[p],_=(h-M.t0)/350;M.m.scale.setScalar(1+_*1.6),M.m.material.opacity=Math.max(0,.9*(1-_)),_>=1&&(c.remove(M.m),M.m.material.dispose(),j.splice(p,1))}h-ku>200&&(ku=h,tr()),o.render(c,d)});let rs=null;if(s){St=!0,rs=document.createElement("div"),rs.setAttribute("role","status"),Object.assign(rs.style,{position:"fixed",top:"max(12px, env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",zIndex:"2147483001",display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"8px 10px",alignItems:"center",padding:"8px 8px 8px 16px",borderRadius:"24px",background:"rgba(18,20,27,.9)",color:Ht,font:`500 14px ${hn}`,border:"1px solid rgba(255,255,255,.14)",width:"max-content",maxWidth:"calc(100vw - 32px)",boxSizing:"border-box"});let h=document.createElement("span");h.textContent="3D preview \xB7 click the orb to talk, drag to look",Object.assign(h.style,{color:ln,textAlign:"center",flex:"1 1 auto"}),rs.append(h,Ps("Talk",()=>t.tapOrb()),Ps("Photos",zn),Ps("My PC",Gt),Ps("Pin",Ut),Ps("Style",Kn),Ps("Leave",()=>na())),fn=document.createElement("div"),fn.setAttribute("role","group"),fn.setAttribute("aria-label","Web browser"),Object.assign(fn.style,{flexBasis:"100%",maxHeight:"40vh",overflowY:"auto"}),rs.append(fn),Lc(),At=document.createElement("span"),At.setAttribute("aria-live","polite"),Object.assign(At.style,{position:"absolute",width:"1px",height:"1px",overflow:"hidden",clip:"rect(0 0 0 0)",whiteSpace:"nowrap"}),rs.append(At),document.body.appendChild(rs)}else Ee(e,"end",()=>na(!1));function na(h=!0){if(!Bu){if(Bu=!0,ne(),Qn(),ho(),Dc(),Nc(),clearTimeout(ue),o.setAnimationLoop(null),!s&&h)try{Promise.resolve(e.end()).catch(()=>{})}catch{}for(let x of ye)try{x()}catch{}rs?.remove(),l.remove(),c.traverse(x=>{x.geometry?.dispose?.();let p=x.material;if(p)for(let M of Array.isArray(p)?p:[p])M.map?.dispose?.(),M.dispose?.()});for(let x of f)try{x.dispose?.()}catch{}o.dispose(),t.exited()}}return Ve(),ci(),{orb(h){let x=h||"";x!==fe.state&&(fe.state=x,x==="listening"&&(fe.hint="",fe.stage=""),x===""&&(fe.stage=""),Ve(),tr())},heard(h){let x=String(h||"");x!==fe.you&&(fe.you=x,x&&x!=="\u2026"&&(fe.reply=""),fe.hint="",Ve())},said(h){let x=String(h||"");!x||x===fe.reply||(fe.reply=x,fe.stage="",Ve())},line(h,x,p){let M=String(x||"");M&&(h==="me"?(fe.you=M,fe.reply="",fe.hint="",qs&&qr()):h==="izuki"&&(p?.thinking?fe.stage=M:(fe.reply=M,fe.stage="")),Ve())},level(h){fe.mic=Math.max(0,Math.min(1,Number(h)||0))},showLook:Zs,lookShown:()=>He.group.visible,pin:Du,comeHere:er,pcOpen:G,pcTarget:()=>Me.open?Me.target:null,pcClose:ne,pcShown:()=>Me.open,pcFrame:Vp,filesOpen:jn,filesClose:Qn,webSearch:sp,webClose:ho,webShown:()=>oe.open,holoBuilding:dp,holoShow:mp,holoFocus:Ip,holoClose:Dc,holoShown:()=>ee.open,holoPhoto:vp,globeShow:Mp,globeMark:Sp,simShow:Tp,holoView:Pp,holoViewNow:()=>({...ee.view,yaw:ee.stage.rotation.y}),simShown:()=>ee.open&&ee.spec?.kind==="sim",simProbe:()=>sn.st?{...sn.st,type:sn.spec?.type}:null,dreamShow:Lp,dreamClose:Nc,dreamShown:()=>!!Bn.group,timerStart:Np,timerStop:Uc,timerPause:Up,timerResume:Fp,breathe:Bp,breatheStop:()=>Pu(""),nextTheme:w,notice:_e,stop:na}}function ey(i,e){let t={uLow:{value:new lt},uMid:{value:new lt},uTop:{value:new lt},uBand:{value:new lt},uBandAmt:{value:0}},n=new _t(new Nn(40,48,24),new gn({side:An,depthWrite:!1,uniforms:t,vertexShader:"varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec3 vW;
      uniform vec3 uLow; uniform vec3 uMid; uniform vec3 uTop; uniform vec3 uBand; uniform float uBandAmt;
      void main(){
        float h = vW.y;
        vec3 c = h < 0.0 ? mix(uMid, uLow, clamp(-h * 2.5, 0.0, 1.0)) : mix(uMid, uTop, clamp(h * 1.6, 0.0, 1.0));
        // The horizon glow: brightest at eye level, fading up and down.
        c += uBand * exp(-abs(h) * 7.0) * uBandAmt;
        gl_FragColor = vec4(c, 1.0);
      }`}));n.renderOrder=-10,i.add(n);let s=320,r=new Float32Array(s*3);for(let y=0;y<s;y++){let T=Math.random()*Math.PI*2,v=Math.random()*.85+.12,g=30;r[y*3]=Math.cos(T)*Math.sqrt(1-v*v)*g,r[y*3+1]=v*g,r[y*3+2]=Math.sin(T)*Math.sqrt(1-v*v)*g}let a=new ks(new Ft().setAttribute("position",new ut(r,3)),new fs({color:14674165,size:.05,transparent:!0,opacity:.5,depthWrite:!1}));i.add(a);let o=document.createElement("canvas");o.width=o.height=2048;let l=o.getContext("2d"),c=1024,d=1024/3.2,f=l.createRadialGradient(c,c,0,c,c,1024);f.addColorStop(0,"rgba(255,255,255,0.10)"),f.addColorStop(.5,"rgba(255,255,255,0.03)"),f.addColorStop(1,"rgba(255,255,255,0)"),l.fillStyle=f,l.fillRect(0,0,2048,2048);for(let y=.4;y<=3.2+1e-6;y+=.4){let T=y/3.2;l.beginPath(),l.arc(c,c,y*d,0,Math.PI*2),l.lineWidth=2.2-T,l.strokeStyle=`rgba(255,255,255,${(.34*(1-T)+.04).toFixed(3)})`,l.stroke()}let u=new ps(o);u.colorSpace=vn,u.anisotropy=xu;let m=new _t(new zs(3.2,128),new on({map:u,transparent:!0,depthWrite:!1}));return m.rotation.x=-Math.PI/2,m.position.y=e,i.add(m),{set(y){t.uLow.value.setRGB(...y.low),t.uMid.value.setRGB(...y.mid),t.uTop.value.setRGB(...y.top),t.uBand.value.setRGB(...y.band),t.uBandAmt.value=y.bandAmt,a.material.opacity=y.stars,a.visible=y.stars>.02,m.material.color.setRGB(...y.floor)}}}var ro=[{name:"Nova",orb:[[.18,.83,.75],[.55,.36,.96],[.96,.45,.71]],halo:8246268,low:[.008,.01,.014],mid:[.03,.036,.05],top:[.012,.014,.022],band:[.08,.2,.2],bandAmt:.55,stars:.5,floor:[.6,1,.95]},{name:"Midnight",orb:[[.25,.5,1],[.4,.75,1],[.75,.85,1]],halo:9684477,low:[.006,.01,.02],mid:[.02,.04,.08],top:[.008,.014,.03],band:[.1,.16,.32],bandAmt:.6,stars:.6,floor:[.7,.82,1]},{name:"Aurora",orb:[[.25,.92,.6],[.2,.75,.9],[.55,.45,.95]],halo:7268279,low:[.006,.012,.012],mid:[.02,.045,.045],top:[.01,.018,.022],band:[.08,.3,.18],bandAmt:.7,stars:.5,floor:[.6,1,.8]},{name:"Dawn",orb:[[1,.7,.52],[.92,.55,.62],[1,.86,.66]],halo:16701354,low:[.012,.009,.01],mid:[.06,.04,.045],top:[.02,.016,.026],band:[.32,.16,.1],bandAmt:.55,stars:.2,floor:[1,.85,.75]},{name:"Pearl",light:!0,orb:[[.86,.88,.96],[.7,.76,.92],[.94,.88,.92]],halo:14870768,low:[.42,.44,.48],mid:[.66,.68,.73],top:[.8,.81,.85],band:[.06,.06,.07],bandAmt:.4,stars:0,floor:[.2,.22,.28]}];export{sb as start};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
/* three.js
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
