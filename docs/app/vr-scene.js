// Izuki in VR, the 3D room: built from vr-scene.src.js by tools/build-vr.cjs. Includes three.js (MIT, notice at the end).
var $u=0,nh=1,Ju=2;var ba=1,Ku=2,Er=3,vs=0,Sn=1,Xn=2,Fi=0,ys=1,dn=2,ih=3,sh=4,ju=5;var Os=100,Qu=101,ed=102,td=103,nd=104,id=200,sd=201,rd=202,ad=203,rh=204,ah=205,od=206,ld=207,cd=208,hd=209,ud=210,dd=211,fd=212,pd=213,md=214,To=0,Ao=1,Eo=2,fr=3,Co=4,Ro=5,Po=6,Io=7,fl=0,gd=1,_d=2,yi=0,oh=1,lh=2,ch=3,hh=4,uh=5,dh=6,fh=7;var ph=300,Ms=301,Bs=302,pl=303,ml=304,wa=306,Lo=1e3,Ii=1001,Do=1002,Mn=1003,xd=1004;var Ta=1005;var wn=1006,gl=1007;var Ss=1008;var qn=1009,mh=1010,gh=1011,Cr=1012,_l=1013,Mi=1014,Si=1015,bi=1016,xl=1017,vl=1018,Rr=1020,_h=35902,xh=35899,vh=1021,yh=1022,ui=1023,Li=1026,bs=1027,Mh=1028,yl=1029,ws=1030,Ml=1031;var Sl=1033,Aa=33776,Ea=33777,Ca=33778,Ra=33779,bl=35840,wl=35841,Tl=35842,Al=35843,El=36196,Cl=37492,Rl=37496,Pl=37488,Il=37489,Pa=37490,Ll=37491,Dl=37808,Nl=37809,Ul=37810,Fl=37811,Ol=37812,Bl=37813,zl=37814,kl=37815,Vl=37816,Gl=37817,Hl=37818,Wl=37819,Xl=37820,ql=37821,Yl=36492,Zl=36494,$l=36495,Jl=36283,Kl=36284,Ia=36285,jl=36286;var Qr=2300,No=2301,So=2302,qc=2303,Yc=2400,Zc=2401,$c=2402;var vd=3200;var Ql=0,yd=1,Ki="",mn="srgb",ea="srgb-linear",ta="linear",Dt="srgb";var bo=7680;var Md=519,Sd=512,bd=513,wd=514,ec=515,Td=516,Ad=517,tc=518,Ed=519,Sh=35044;var bh="300 es",_i=2e3,pr=2001;function np(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function ip(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function mr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Cd(){let i=mr("canvas");return i.style.display="block",i}var fu={},gr=null;function na(...i){let e="THREE."+i.shift();gr?gr("log",e,...i):console.log(e,...i)}function Rd(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ke(...i){i=Rd(i);let e="THREE."+i.shift();if(gr)gr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Qe(...i){i=Rd(i);let e="THREE."+i.shift();if(gr)gr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Is(...i){let e=i.join(" ");e in fu||(fu[e]=!0,Ke(...i))}function Pd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Id={[To]:Ao,[Eo]:Po,[Co]:Io,[fr]:Ro,[Ao]:To,[Po]:Eo,[Io]:Co,[Ro]:fr},Di=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var xc=Math.PI/180,Uo=180/Math.PI;function os(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Cn[i&255]+Cn[i>>8&255]+Cn[i>>16&255]+Cn[i>>24&255]+"-"+Cn[e&255]+Cn[e>>8&255]+"-"+Cn[e>>16&15|64]+Cn[e>>24&255]+"-"+Cn[t&63|128]+Cn[t>>8&255]+"-"+Cn[t>>16&255]+Cn[t>>24&255]+Cn[n&255]+Cn[n>>8&255]+Cn[n>>16&255]+Cn[n>>24&255]).toLowerCase()}function xt(i,e,t){return Math.max(e,Math.min(t,i))}function sp(i,e){return(i%e+e)%e}function vc(i,e,t){return(1-t)*i+t*e}function Pi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Bt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Rh=class Rh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Rh.prototype.isVector2=!0;var ke=Rh,li=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],h=n[s+1],d=n[s+2],x=n[s+3],u=r[a+0],m=r[a+1],y=r[a+2],T=r[a+3];if(x!==T||c!==u||h!==m||d!==y){let v=c*u+h*m+d*y+x*T;v<0&&(u=-u,m=-m,y=-y,T=-T,v=-v);let _=1-o;if(v<.9995){let C=Math.acos(v),U=Math.sin(C);_=Math.sin(_*C)/U,o=Math.sin(o*C)/U,c=c*_+u*o,h=h*_+m*o,d=d*_+y*o,x=x*_+T*o}else{c=c*_+u*o,h=h*_+m*o,d=d*_+y*o,x=x*_+T*o;let C=1/Math.sqrt(c*c+h*h+d*d+x*x);c*=C,h*=C,d*=C,x*=C}}e[t]=c,e[t+1]=h,e[t+2]=d,e[t+3]=x}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],h=n[s+2],d=n[s+3],x=r[a],u=r[a+1],m=r[a+2],y=r[a+3];return e[t]=o*y+d*x+c*m-h*u,e[t+1]=c*y+d*u+h*x-o*m,e[t+2]=h*y+d*m+o*u-c*x,e[t+3]=d*y-o*x-c*u-h*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,h=o(n/2),d=o(s/2),x=o(r/2),u=c(n/2),m=c(s/2),y=c(r/2);switch(a){case"XYZ":this._x=u*d*x+h*m*y,this._y=h*m*x-u*d*y,this._z=h*d*y+u*m*x,this._w=h*d*x-u*m*y;break;case"YXZ":this._x=u*d*x+h*m*y,this._y=h*m*x-u*d*y,this._z=h*d*y-u*m*x,this._w=h*d*x+u*m*y;break;case"ZXY":this._x=u*d*x-h*m*y,this._y=h*m*x+u*d*y,this._z=h*d*y+u*m*x,this._w=h*d*x-u*m*y;break;case"ZYX":this._x=u*d*x-h*m*y,this._y=h*m*x+u*d*y,this._z=h*d*y-u*m*x,this._w=h*d*x+u*m*y;break;case"YZX":this._x=u*d*x+h*m*y,this._y=h*m*x+u*d*y,this._z=h*d*y-u*m*x,this._w=h*d*x-u*m*y;break;case"XZY":this._x=u*d*x-h*m*y,this._y=h*m*x-u*d*y,this._z=h*d*y+u*m*x,this._w=h*d*x+u*m*y;break;default:Ke("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],h=t[2],d=t[6],x=t[10],u=n+o+x;if(u>0){let m=.5/Math.sqrt(u+1);this._w=.25/m,this._x=(d-c)*m,this._y=(r-h)*m,this._z=(a-s)*m}else if(n>o&&n>x){let m=2*Math.sqrt(1+n-o-x);this._w=(d-c)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+h)/m}else if(o>x){let m=2*Math.sqrt(1+o-n-x);this._w=(r-h)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(c+d)/m}else{let m=2*Math.sqrt(1+x-n-o);this._w=(a-s)/m,this._x=(r+h)/m,this._y=(c+d)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,h=t._z,d=t._w;return this._x=n*d+a*o+s*h-r*c,this._y=s*d+a*c+r*o-n*h,this._z=r*d+a*h+n*c-s*o,this._w=a*d-n*o-s*c-r*h,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let h=Math.acos(o),d=Math.sin(h);c=Math.sin(c*h)/d,t=Math.sin(t*h)/d,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Ph=class Ph{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,h=2*(a*s-o*n),d=2*(o*t-r*s),x=2*(r*n-a*t);return this.x=t+c*h+a*x-o*d,this.y=n+c*d+o*h-r*x,this.z=s+c*x+r*d-a*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this.z=xt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this.z=xt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return yc.copy(this).projectOnVector(e),this.sub(yc)}reflect(e){return this.sub(yc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ph.prototype.isVector3=!0;var F=Ph,yc=new F,pu=new li,Ih=class Ih{constructor(e,t,n,s,r,a,o,c,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,h)}set(e,t,n,s,r,a,o,c,h){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=c,d[6]=n,d[7]=a,d[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],h=n[1],d=n[4],x=n[7],u=n[2],m=n[5],y=n[8],T=s[0],v=s[3],_=s[6],C=s[1],U=s[4],E=s[7],P=s[2],R=s[5],D=s[8];return r[0]=a*T+o*C+c*P,r[3]=a*v+o*U+c*R,r[6]=a*_+o*E+c*D,r[1]=h*T+d*C+x*P,r[4]=h*v+d*U+x*R,r[7]=h*_+d*E+x*D,r[2]=u*T+m*C+y*P,r[5]=u*v+m*U+y*R,r[8]=u*_+m*E+y*D,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],d=e[8];return t*a*d-t*o*h-n*r*d+n*o*c+s*r*h-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],d=e[8],x=d*a-o*h,u=o*c-d*r,m=h*r-a*c,y=t*x+n*u+s*m;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let T=1/y;return e[0]=x*T,e[1]=(s*h-d*n)*T,e[2]=(o*n-s*a)*T,e[3]=u*T,e[4]=(d*t-s*c)*T,e[5]=(s*r-o*t)*T,e[6]=m*T,e[7]=(n*c-h*t)*T,e[8]=(a*t-n*r)*T,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),h=Math.sin(r);return this.set(n*c,n*h,-n*(c*a+h*o)+a+e,-s*h,s*c,-s*(-h*a+c*o)+o+t,0,0,1),this}scale(e,t){return Is("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Mc.makeScale(e,t)),this}rotate(e){return Is("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Mc.makeRotation(-e)),this}translate(e,t){return Is("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Mc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Ih.prototype.isMatrix3=!0;var st=Ih,Mc=new st,mu=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gu=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function rp(){let i={enabled:!0,workingColorSpace:ea,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Dt&&(s.r=Yi(s.r),s.g=Yi(s.g),s.b=Yi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Dt&&(s.r=dr(s.r),s.g=dr(s.g),s.b=dr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ki?ta:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Is("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Is("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ea]:{primaries:e,whitePoint:n,transfer:ta,toXYZ:mu,fromXYZ:gu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:mn},outputColorSpaceConfig:{drawingBufferColorSpace:mn}},[mn]:{primaries:e,whitePoint:n,transfer:Dt,toXYZ:mu,fromXYZ:gu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:mn}}}),i}var Mt=rp();function Yi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function dr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zs,Fo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Zs===void 0&&(Zs=mr("canvas")),Zs.width=e.width,Zs.height=e.height;let s=Zs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Zs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=mr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Yi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Yi(t[n]/255)*255):t[n]=Yi(t[n]);return{data:t,width:e.width,height:e.height}}else return Ke("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ap=0,_r=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ap++}),this.uuid=os(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Sc(s[a].image)):r.push(Sc(s[a]))}else r=Sc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Sc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Fo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ke("Texture: Unable to serialize Texture."),{})}var op=0,bc=new F,In=class i extends Di{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Ii,s=Ii,r=wn,a=Ss,o=ui,c=qn,h=i.DEFAULT_ANISOTROPY,d=Ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:op++}),this.uuid=os(),this.name="",this.source=new _r(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ke(0,0),this.repeat=new ke(1,1),this.center=new ke(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(bc).x}get height(){return this.source.getSize(bc).y}get depth(){return this.source.getSize(bc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ke(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ke(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ph)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Lo:e.x=e.x-Math.floor(e.x);break;case Ii:e.x=e.x<0?0:1;break;case Do:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Lo:e.y=e.y-Math.floor(e.y);break;case Ii:e.y=e.y<0?0:1;break;case Do:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};In.DEFAULT_IMAGE=null;In.DEFAULT_MAPPING=ph;In.DEFAULT_ANISOTROPY=1;var Lh=class Lh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,h=c[0],d=c[4],x=c[8],u=c[1],m=c[5],y=c[9],T=c[2],v=c[6],_=c[10];if(Math.abs(d-u)<.01&&Math.abs(x-T)<.01&&Math.abs(y-v)<.01){if(Math.abs(d+u)<.1&&Math.abs(x+T)<.1&&Math.abs(y+v)<.1&&Math.abs(h+m+_-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let U=(h+1)/2,E=(m+1)/2,P=(_+1)/2,R=(d+u)/4,D=(x+T)/4,b=(y+v)/4;return U>E&&U>P?U<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(U),s=R/n,r=D/n):E>P?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=R/s,r=b/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=D/r,s=b/r),this.set(n,s,r,t),this}let C=Math.sqrt((v-y)*(v-y)+(x-T)*(x-T)+(u-d)*(u-d));return Math.abs(C)<.001&&(C=1),this.x=(v-y)/C,this.y=(x-T)/C,this.z=(u-d)/C,this.w=Math.acos((h+m+_-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this.z=xt(this.z,e.z,t.z),this.w=xt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this.z=xt(this.z,e,t),this.w=xt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Lh.prototype.isVector4=!0;var $t=Lh,Oo=class extends Di{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:wn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new $t(0,0,e,t),this.scissorTest=!1,this.viewport=new $t(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:n.depth},r=new In(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:wn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new _r(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Wn=class extends Oo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ia=class extends In{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Mn,this.minFilter=Mn,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Bo=class extends In{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Mn,this.minFilter=Mn,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var dl=class dl{constructor(e,t,n,s,r,a,o,c,h,d,x,u,m,y,T,v){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,h,d,x,u,m,y,T,v)}set(e,t,n,s,r,a,o,c,h,d,x,u,m,y,T,v){let _=this.elements;return _[0]=e,_[4]=t,_[8]=n,_[12]=s,_[1]=r,_[5]=a,_[9]=o,_[13]=c,_[2]=h,_[6]=d,_[10]=x,_[14]=u,_[3]=m,_[7]=y,_[11]=T,_[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dl().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/$s.setFromMatrixColumn(e,0).length(),r=1/$s.setFromMatrixColumn(e,1).length(),a=1/$s.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),h=Math.sin(s),d=Math.cos(r),x=Math.sin(r);if(e.order==="XYZ"){let u=a*d,m=a*x,y=o*d,T=o*x;t[0]=c*d,t[4]=-c*x,t[8]=h,t[1]=m+y*h,t[5]=u-T*h,t[9]=-o*c,t[2]=T-u*h,t[6]=y+m*h,t[10]=a*c}else if(e.order==="YXZ"){let u=c*d,m=c*x,y=h*d,T=h*x;t[0]=u+T*o,t[4]=y*o-m,t[8]=a*h,t[1]=a*x,t[5]=a*d,t[9]=-o,t[2]=m*o-y,t[6]=T+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*d,m=c*x,y=h*d,T=h*x;t[0]=u-T*o,t[4]=-a*x,t[8]=y+m*o,t[1]=m+y*o,t[5]=a*d,t[9]=T-u*o,t[2]=-a*h,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*d,m=a*x,y=o*d,T=o*x;t[0]=c*d,t[4]=y*h-m,t[8]=u*h+T,t[1]=c*x,t[5]=T*h+u,t[9]=m*h-y,t[2]=-h,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,m=a*h,y=o*c,T=o*h;t[0]=c*d,t[4]=T-u*x,t[8]=y*x+m,t[1]=x,t[5]=a*d,t[9]=-o*d,t[2]=-h*d,t[6]=m*x+y,t[10]=u-T*x}else if(e.order==="XZY"){let u=a*c,m=a*h,y=o*c,T=o*h;t[0]=c*d,t[4]=-x,t[8]=h*d,t[1]=u*x+T,t[5]=a*d,t[9]=m*x-y,t[2]=y*x-m,t[6]=o*d,t[10]=T*x+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(lp,e,cp)}lookAt(e,t,n){let s=this.elements;return Qn.subVectors(e,t),Qn.lengthSq()===0&&(Qn.z=1),Qn.normalize(),ns.crossVectors(n,Qn),ns.lengthSq()===0&&(Math.abs(n.z)===1?Qn.x+=1e-4:Qn.z+=1e-4,Qn.normalize(),ns.crossVectors(n,Qn)),ns.normalize(),$a.crossVectors(Qn,ns),s[0]=ns.x,s[4]=$a.x,s[8]=Qn.x,s[1]=ns.y,s[5]=$a.y,s[9]=Qn.y,s[2]=ns.z,s[6]=$a.z,s[10]=Qn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],h=n[12],d=n[1],x=n[5],u=n[9],m=n[13],y=n[2],T=n[6],v=n[10],_=n[14],C=n[3],U=n[7],E=n[11],P=n[15],R=s[0],D=s[4],b=s[8],I=s[12],B=s[1],O=s[5],q=s[9],Q=s[13],G=s[2],te=s[6],he=s[10],oe=s[14],ve=s[3],ae=s[7],me=s[11],_e=s[15];return r[0]=a*R+o*B+c*G+h*ve,r[4]=a*D+o*O+c*te+h*ae,r[8]=a*b+o*q+c*he+h*me,r[12]=a*I+o*Q+c*oe+h*_e,r[1]=d*R+x*B+u*G+m*ve,r[5]=d*D+x*O+u*te+m*ae,r[9]=d*b+x*q+u*he+m*me,r[13]=d*I+x*Q+u*oe+m*_e,r[2]=y*R+T*B+v*G+_*ve,r[6]=y*D+T*O+v*te+_*ae,r[10]=y*b+T*q+v*he+_*me,r[14]=y*I+T*Q+v*oe+_*_e,r[3]=C*R+U*B+E*G+P*ve,r[7]=C*D+U*O+E*te+P*ae,r[11]=C*b+U*q+E*he+P*me,r[15]=C*I+U*Q+E*oe+P*_e,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],h=e[13],d=e[2],x=e[6],u=e[10],m=e[14],y=e[3],T=e[7],v=e[11],_=e[15],C=c*m-h*u,U=o*m-h*x,E=o*u-c*x,P=a*m-h*d,R=a*u-c*d,D=a*x-o*d;return t*(T*C-v*U+_*E)-n*(y*C-v*P+_*R)+s*(y*U-T*P+_*D)-r*(y*E-T*R+v*D)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],h=e[6],d=e[10];return t*(a*d-o*h)-n*(r*d-o*c)+s*(r*h-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],d=e[8],x=e[9],u=e[10],m=e[11],y=e[12],T=e[13],v=e[14],_=e[15],C=t*o-n*a,U=t*c-s*a,E=t*h-r*a,P=n*c-s*o,R=n*h-r*o,D=s*h-r*c,b=d*T-x*y,I=d*v-u*y,B=d*_-m*y,O=x*v-u*T,q=x*_-m*T,Q=u*_-m*v,G=C*Q-U*q+E*O+P*B-R*I+D*b;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let te=1/G;return e[0]=(o*Q-c*q+h*O)*te,e[1]=(s*q-n*Q-r*O)*te,e[2]=(T*D-v*R+_*P)*te,e[3]=(u*R-x*D-m*P)*te,e[4]=(c*B-a*Q-h*I)*te,e[5]=(t*Q-s*B+r*I)*te,e[6]=(v*E-y*D-_*U)*te,e[7]=(d*D-u*E+m*U)*te,e[8]=(a*q-o*B+h*b)*te,e[9]=(n*B-t*q-r*b)*te,e[10]=(y*R-T*E+_*C)*te,e[11]=(x*E-d*R-m*C)*te,e[12]=(o*I-a*O-c*b)*te,e[13]=(t*O-n*I+s*b)*te,e[14]=(T*U-y*P-v*C)*te,e[15]=(d*P-x*U+u*C)*te,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,h=r*a,d=r*o;return this.set(h*a+n,h*o-s*c,h*c+s*o,0,h*o+s*c,d*o+n,d*c-s*a,0,h*c-s*o,d*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,h=r+r,d=a+a,x=o+o,u=r*h,m=r*d,y=r*x,T=a*d,v=a*x,_=o*x,C=c*h,U=c*d,E=c*x,P=n.x,R=n.y,D=n.z;return s[0]=(1-(T+_))*P,s[1]=(m+E)*P,s[2]=(y-U)*P,s[3]=0,s[4]=(m-E)*R,s[5]=(1-(u+_))*R,s[6]=(v+C)*R,s[7]=0,s[8]=(y+U)*D,s[9]=(v-C)*D,s[10]=(1-(u+T))*D,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=$s.set(s[0],s[1],s[2]).length(),o=$s.set(s[4],s[5],s[6]).length(),c=$s.set(s[8],s[9],s[10]).length();r<0&&(a=-a),fi.copy(this);let h=1/a,d=1/o,x=1/c;return fi.elements[0]*=h,fi.elements[1]*=h,fi.elements[2]*=h,fi.elements[4]*=d,fi.elements[5]*=d,fi.elements[6]*=d,fi.elements[8]*=x,fi.elements[9]*=x,fi.elements[10]*=x,t.setFromRotationMatrix(fi),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=_i,c=!1){let h=this.elements,d=2*r/(t-e),x=2*r/(n-s),u=(t+e)/(t-e),m=(n+s)/(n-s),y,T;if(c)y=r/(a-r),T=a*r/(a-r);else if(o===_i)y=-(a+r)/(a-r),T=-2*a*r/(a-r);else if(o===pr)y=-a/(a-r),T=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=d,h[4]=0,h[8]=u,h[12]=0,h[1]=0,h[5]=x,h[9]=m,h[13]=0,h[2]=0,h[6]=0,h[10]=y,h[14]=T,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=_i,c=!1){let h=this.elements,d=2/(t-e),x=2/(n-s),u=-(t+e)/(t-e),m=-(n+s)/(n-s),y,T;if(c)y=1/(a-r),T=a/(a-r);else if(o===_i)y=-2/(a-r),T=-(a+r)/(a-r);else if(o===pr)y=-1/(a-r),T=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=d,h[4]=0,h[8]=0,h[12]=u,h[1]=0,h[5]=x,h[9]=0,h[13]=m,h[2]=0,h[6]=0,h[10]=y,h[14]=T,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};dl.prototype.isMatrix4=!0;var zt=dl,$s=new F,fi=new zt,lp=new F(0,0,0),cp=new F(1,1,1),ns=new F,$a=new F,Qn=new F,_u=new zt,xu=new li,Zi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],h=s[5],d=s[9],x=s[2],u=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(xt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,h),this._z=0);break;case"YXZ":this._x=Math.asin(-xt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-x,r),this._z=0);break;case"ZXY":this._x=Math.asin(xt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-x,m),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-xt(x,-1,1)),Math.abs(x)<.9999999?(this._x=Math.atan2(u,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(xt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,h),this._y=Math.atan2(-x,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-xt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,h),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,m),this._y=0);break;default:Ke("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _u.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_u,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xu.setFromEuler(this),this.setFromQuaternion(xu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Zi.DEFAULT_ORDER="XYZ";var xr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},hp=0,vu=new F,Js=new li,Vi=new zt,Ja=new F,Hr=new F,up=new F,dp=new li,yu=new F(1,0,0),Mu=new F(0,1,0),Su=new F(0,0,1),bu={type:"added"},fp={type:"removed"},Ks={type:"childadded",child:null},wc={type:"childremoved",child:null},gn=class i extends Di{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=os(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new Zi,n=new li,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new zt},normalMatrix:{value:new st}}),this.matrix=new zt,this.matrixWorld=new zt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Js.setFromAxisAngle(e,t),this.quaternion.multiply(Js),this}rotateOnWorldAxis(e,t){return Js.setFromAxisAngle(e,t),this.quaternion.premultiply(Js),this}rotateX(e){return this.rotateOnAxis(yu,e)}rotateY(e){return this.rotateOnAxis(Mu,e)}rotateZ(e){return this.rotateOnAxis(Su,e)}translateOnAxis(e,t){return vu.copy(e).applyQuaternion(this.quaternion),this.position.add(vu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yu,e)}translateY(e){return this.translateOnAxis(Mu,e)}translateZ(e){return this.translateOnAxis(Su,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ja.copy(e):Ja.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Hr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vi.lookAt(Hr,Ja,this.up):Vi.lookAt(Ja,Hr,this.up),this.quaternion.setFromRotationMatrix(Vi),s&&(Vi.extractRotation(s.matrixWorld),Js.setFromRotationMatrix(Vi),this.quaternion.premultiply(Js.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(bu),Ks.child=e,this.dispatchEvent(Ks),Ks.child=null):Qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(fp),wc.child=e,this.dispatchEvent(wc),wc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(bu),Ks.child=e,this.dispatchEvent(Ks),Ks.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hr,e,up),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hr,dp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let h=0,d=c.length;h<d;h++){let x=c[h];r(e.shapes,x)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),h=a(e.textures),d=a(e.images),x=a(e.shapes),u=a(e.skeletons),m=a(e.animations),y=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),d.length>0&&(n.images=d),x.length>0&&(n.shapes=x),u.length>0&&(n.skeletons=u),m.length>0&&(n.animations=m),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let c=[];for(let h in o){let d=o[h];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};gn.DEFAULT_UP=new F(0,1,0);gn.DEFAULT_MATRIX_AUTO_UPDATE=!0;gn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Zt=class extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},pp={type:"move"},vr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Zt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Zt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Zt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(h&&e.hand){a=!0;for(let T of e.hand.values()){let v=t.getJointPose(T,n),_=this._getHandJoint(h,T);v!==null&&(_.matrix.fromArray(v.transform.matrix),_.matrix.decompose(_.position,_.rotation,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=v.radius),_.visible=v!==null}let d=h.joints["index-finger-tip"],x=h.joints["thumb-tip"],u=d.position.distanceTo(x.position),m=.02,y=.005;h.inputState.pinching&&u>m+y?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&u<=m-y&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(pp)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Zt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ld={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},is={h:0,s:0,l:0},Ka={h:0,s:0,l:0};function Tc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var je=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=mn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Mt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Mt.workingColorSpace){if(e=sp(e,1),t=xt(t,0,1),n=xt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Tc(a,r,e+1/3),this.g=Tc(a,r,e),this.b=Tc(a,r,e-1/3)}return Mt.colorSpaceToWorking(this,s),this}setStyle(e,t=mn){function n(r){r!==void 0&&parseFloat(r)<1&&Ke("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ke("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ke("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=mn){let n=Ld[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ke("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yi(e.r),this.g=Yi(e.g),this.b=Yi(e.b),this}copyLinearToSRGB(e){return this.r=dr(e.r),this.g=dr(e.g),this.b=dr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=mn){return Mt.workingToColorSpace(Rn.copy(this),e),Math.round(xt(Rn.r*255,0,255))*65536+Math.round(xt(Rn.g*255,0,255))*256+Math.round(xt(Rn.b*255,0,255))}getHexString(e=mn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(Rn.copy(this),t);let n=Rn.r,s=Rn.g,r=Rn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,h,d=(o+a)/2;if(o===a)c=0,h=0;else{let x=a-o;switch(h=d<=.5?x/(a+o):x/(2-a-o),a){case n:c=(s-r)/x+(s<r?6:0);break;case s:c=(r-n)/x+2;break;case r:c=(n-s)/x+4;break}c/=6}return e.h=c,e.s=h,e.l=d,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(Rn.copy(this),t),e.r=Rn.r,e.g=Rn.g,e.b=Rn.b,e}getStyle(e=mn){Mt.workingToColorSpace(Rn.copy(this),e);let t=Rn.r,n=Rn.g,s=Rn.b;return e!==mn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(is),this.setHSL(is.h+e,is.s+t,is.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(is),e.getHSL(Ka);let n=vc(is.h,Ka.h,t),s=vc(is.s,Ka.s,t),r=vc(is.l,Ka.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Rn=new je;je.NAMES=Ld;var sa=class extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zi,this.environmentIntensity=1,this.environmentRotation=new Zi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},pi=new F,Gi=new F,Ac=new F,Hi=new F,js=new F,Qs=new F,wu=new F,Ec=new F,Cc=new F,Rc=new F,Pc=new $t,Ic=new $t,Lc=new $t,qi=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),pi.subVectors(e,t),s.cross(pi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){pi.subVectors(s,t),Gi.subVectors(n,t),Ac.subVectors(e,t);let a=pi.dot(pi),o=pi.dot(Gi),c=pi.dot(Ac),h=Gi.dot(Gi),d=Gi.dot(Ac),x=a*h-o*o;if(x===0)return r.set(0,0,0),null;let u=1/x,m=(h*c-o*d)*u,y=(a*d-o*c)*u;return r.set(1-m-y,y,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Hi)===null?!1:Hi.x>=0&&Hi.y>=0&&Hi.x+Hi.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Hi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Hi.x),c.addScaledVector(a,Hi.y),c.addScaledVector(o,Hi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Pc.setScalar(0),Ic.setScalar(0),Lc.setScalar(0),Pc.fromBufferAttribute(e,t),Ic.fromBufferAttribute(e,n),Lc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Pc,r.x),a.addScaledVector(Ic,r.y),a.addScaledVector(Lc,r.z),a}static isFrontFacing(e,t,n,s){return pi.subVectors(n,t),Gi.subVectors(e,t),pi.cross(Gi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return pi.subVectors(this.c,this.b),Gi.subVectors(this.a,this.b),pi.cross(Gi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;js.subVectors(s,n),Qs.subVectors(r,n),Ec.subVectors(e,n);let c=js.dot(Ec),h=Qs.dot(Ec);if(c<=0&&h<=0)return t.copy(n);Cc.subVectors(e,s);let d=js.dot(Cc),x=Qs.dot(Cc);if(d>=0&&x<=d)return t.copy(s);let u=c*x-d*h;if(u<=0&&c>=0&&d<=0)return a=c/(c-d),t.copy(n).addScaledVector(js,a);Rc.subVectors(e,r);let m=js.dot(Rc),y=Qs.dot(Rc);if(y>=0&&m<=y)return t.copy(r);let T=m*h-c*y;if(T<=0&&h>=0&&y<=0)return o=h/(h-y),t.copy(n).addScaledVector(Qs,o);let v=d*y-m*x;if(v<=0&&x-d>=0&&m-y>=0)return wu.subVectors(r,s),o=(x-d)/(x-d+(m-y)),t.copy(s).addScaledVector(wu,o);let _=1/(v+T+u);return a=T*_,o=u*_,t.copy(n).addScaledVector(js,a).addScaledVector(Qs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ls=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(mi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(mi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=mi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,mi):mi.fromBufferAttribute(r,a),mi.applyMatrix4(e.matrixWorld),this.expandByPoint(mi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ja.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ja.copy(n.boundingBox)),ja.applyMatrix4(e.matrixWorld),this.union(ja)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,mi),mi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Wr),Qa.subVectors(this.max,Wr),er.subVectors(e.a,Wr),tr.subVectors(e.b,Wr),nr.subVectors(e.c,Wr),ss.subVectors(tr,er),rs.subVectors(nr,tr),Es.subVectors(er,nr);let t=[0,-ss.z,ss.y,0,-rs.z,rs.y,0,-Es.z,Es.y,ss.z,0,-ss.x,rs.z,0,-rs.x,Es.z,0,-Es.x,-ss.y,ss.x,0,-rs.y,rs.x,0,-Es.y,Es.x,0];return!Dc(t,er,tr,nr,Qa)||(t=[1,0,0,0,1,0,0,0,1],!Dc(t,er,tr,nr,Qa))?!1:(eo.crossVectors(ss,rs),t=[eo.x,eo.y,eo.z],Dc(t,er,tr,nr,Qa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,mi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(mi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Wi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Wi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Wi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Wi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Wi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Wi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Wi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Wi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Wi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Wi=[new F,new F,new F,new F,new F,new F,new F,new F],mi=new F,ja=new ls,er=new F,tr=new F,nr=new F,ss=new F,rs=new F,Es=new F,Wr=new F,Qa=new F,eo=new F,Cs=new F;function Dc(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Cs.fromArray(i,r);let o=s.x*Math.abs(Cs.x)+s.y*Math.abs(Cs.y)+s.z*Math.abs(Cs.z),c=e.dot(Cs),h=t.dot(Cs),d=n.dot(Cs);if(Math.max(-Math.max(c,h,d),Math.min(c,h,d))>o)return!1}return!0}var hn=new F,to=new ke,mp=0,ti=class extends Di{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Sh,this.updateRanges=[],this.gpuType=Si,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)to.fromBufferAttribute(this,t),to.applyMatrix3(e),this.setXY(t,to.x,to.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix3(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Pi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Bt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Pi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Pi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Pi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Pi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),s=Bt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),s=Bt(s,this.array),r=Bt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}};var ra=class extends ti{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var aa=class extends ti{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var nt=class extends ti{constructor(e,t,n){super(new Float32Array(e),t,n)}},gp=new ls,Xr=new F,Nc=new F,cs=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):gp.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Xr.subVectors(e,this.center);let t=Xr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Xr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Nc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Xr.copy(e.center).add(Nc)),this.expandByPoint(Xr.copy(e.center).sub(Nc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},_p=0,oi=new zt,Uc=new gn,ir=new F,ei=new ls,qr=new ls,yn=new F,Lt=class i extends Di{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_p++}),this.uuid=os(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(np(e)?aa:ra)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new st().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return oi.makeRotationFromQuaternion(e),this.applyMatrix4(oi),this}rotateX(e){return oi.makeRotationX(e),this.applyMatrix4(oi),this}rotateY(e){return oi.makeRotationY(e),this.applyMatrix4(oi),this}rotateZ(e){return oi.makeRotationZ(e),this.applyMatrix4(oi),this}translate(e,t,n){return oi.makeTranslation(e,t,n),this.applyMatrix4(oi),this}scale(e,t,n){return oi.makeScale(e,t,n),this.applyMatrix4(oi),this}lookAt(e){return Uc.lookAt(e),Uc.updateMatrix(),this.applyMatrix4(Uc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ir).negate(),this.translate(ir.x,ir.y,ir.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new nt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ke("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ls);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];ei.setFromBufferAttribute(r),this.morphTargetsRelative?(yn.addVectors(this.boundingBox.min,ei.min),this.boundingBox.expandByPoint(yn),yn.addVectors(this.boundingBox.max,ei.max),this.boundingBox.expandByPoint(yn)):(this.boundingBox.expandByPoint(ei.min),this.boundingBox.expandByPoint(ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(ei.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];qr.setFromBufferAttribute(o),this.morphTargetsRelative?(yn.addVectors(ei.min,qr.min),ei.expandByPoint(yn),yn.addVectors(ei.max,qr.max),ei.expandByPoint(yn)):(ei.expandByPoint(qr.min),ei.expandByPoint(qr.max))}ei.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)yn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(yn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let h=0,d=o.count;h<d;h++)yn.fromBufferAttribute(o,h),c&&(ir.fromBufferAttribute(e,h),yn.add(ir)),s=Math.max(s,n.distanceToSquared(yn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ti(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[];for(let b=0;b<n.count;b++)o[b]=new F,c[b]=new F;let h=new F,d=new F,x=new F,u=new ke,m=new ke,y=new ke,T=new F,v=new F;function _(b,I,B){h.fromBufferAttribute(n,b),d.fromBufferAttribute(n,I),x.fromBufferAttribute(n,B),u.fromBufferAttribute(r,b),m.fromBufferAttribute(r,I),y.fromBufferAttribute(r,B),d.sub(h),x.sub(h),m.sub(u),y.sub(u);let O=1/(m.x*y.y-y.x*m.y);isFinite(O)&&(T.copy(d).multiplyScalar(y.y).addScaledVector(x,-m.y).multiplyScalar(O),v.copy(x).multiplyScalar(m.x).addScaledVector(d,-y.x).multiplyScalar(O),o[b].add(T),o[I].add(T),o[B].add(T),c[b].add(v),c[I].add(v),c[B].add(v))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let b=0,I=C.length;b<I;++b){let B=C[b],O=B.start,q=B.count;for(let Q=O,G=O+q;Q<G;Q+=3)_(e.getX(Q+0),e.getX(Q+1),e.getX(Q+2))}let U=new F,E=new F,P=new F,R=new F;function D(b){P.fromBufferAttribute(s,b),R.copy(P);let I=o[b];U.copy(I),U.sub(P.multiplyScalar(P.dot(I))).normalize(),E.crossVectors(R,I);let O=E.dot(c[b])<0?-1:1;a.setXYZW(b,U.x,U.y,U.z,O)}for(let b=0,I=C.length;b<I;++b){let B=C[b],O=B.start,q=B.count;for(let Q=O,G=O+q;Q<G;Q+=3)D(e.getX(Q+0)),D(e.getX(Q+1)),D(e.getX(Q+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ti(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,m=n.count;u<m;u++)n.setXYZ(u,0,0,0);let s=new F,r=new F,a=new F,o=new F,c=new F,h=new F,d=new F,x=new F;if(e)for(let u=0,m=e.count;u<m;u+=3){let y=e.getX(u+0),T=e.getX(u+1),v=e.getX(u+2);s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,T),a.fromBufferAttribute(t,v),d.subVectors(a,r),x.subVectors(s,r),d.cross(x),o.fromBufferAttribute(n,y),c.fromBufferAttribute(n,T),h.fromBufferAttribute(n,v),o.add(d),c.add(d),h.add(d),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(T,c.x,c.y,c.z),n.setXYZ(v,h.x,h.y,h.z)}else for(let u=0,m=t.count;u<m;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),x.subVectors(s,r),d.cross(x),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)yn.fromBufferAttribute(e,t),yn.normalize(),e.setXYZ(t,yn.x,yn.y,yn.z)}toNonIndexed(){function e(o,c){let h=o.array,d=o.itemSize,x=o.normalized,u=new h.constructor(c.length*d),m=0,y=0;for(let T=0,v=c.length;T<v;T++){o.isInterleavedBufferAttribute?m=c[T]*o.data.stride+o.offset:m=c[T]*d;for(let _=0;_<d;_++)u[y++]=h[m++]}return new ti(u,d,x)}if(this.index===null)return Ke("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],h=e(c,n);t.setAttribute(o,h)}let r=this.morphAttributes;for(let o in r){let c=[],h=r[o];for(let d=0,x=h.length;d<x;d++){let u=h[d],m=e(u,n);c.push(m)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let h=a[o];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(e[h]=c[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let h=n[c];e.data.attributes[c]=h.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],d=[];for(let x=0,u=h.length;x<u;x++){let m=h[x];d.push(m.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let h in s){let d=s[h];this.setAttribute(h,d.clone(t))}let r=e.morphAttributes;for(let h in r){let d=[],x=r[h];for(let u=0,m=x.length;u<m;u++)d.push(x[u].clone(t));this.morphAttributes[h]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let h=0,d=a.length;h<d;h++){let x=a[h];this.addGroup(x.start,x.count,x.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},zo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Sh,this.updateRanges=[],this.version=0,this.uuid=os()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=os()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=os()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},Fn=new F,oa=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.applyMatrix4(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.applyNormalMatrix(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.transformDirection(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Pi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Bt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Pi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Pi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Pi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Pi(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),s=Bt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),s=Bt(s,this.array),r=Bt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){na("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new ti(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){na("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Fc=new F,xp=new F,vp=new st,gi=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Fc.subVectors(n,t).cross(xp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Fc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||vp.getNormalMatrix(e),s=this.coplanarPoint(Fc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},yp=0,xi=class extends Di{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yp++}),this.uuid=os(),this.name="",this.type="Material",this.blending=ys,this.side=vs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rh,this.blendDst=ah,this.blendEquation=Os,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=fr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Md,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bo,this.stencilZFail=bo,this.stencilZPass=bo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ke(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ke(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new je().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new gi().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ke().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ke().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},vi=class extends xi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new je(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},sr,Yr=new F,rr=new F,ar=new F,or=new ke,Zr=new ke,Dd=new zt,no=new F,$r=new F,io=new F,Tu=new ke,Oc=new ke,Au=new ke,Ni=class extends gn{constructor(e=new vi){if(super(),this.isSprite=!0,this.type="Sprite",sr===void 0){sr=new Lt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new zo(t,5);sr.setIndex([0,1,2,0,2,3]),sr.setAttribute("position",new oa(n,3,0,!1)),sr.setAttribute("uv",new oa(n,2,3,!1))}this.geometry=sr,this.material=e,this.center=new ke(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Qe('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),rr.setFromMatrixScale(this.matrixWorld),Dd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ar.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&rr.multiplyScalar(-ar.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;so(no.set(-.5,-.5,0),ar,a,rr,s,r),so($r.set(.5,-.5,0),ar,a,rr,s,r),so(io.set(.5,.5,0),ar,a,rr,s,r),Tu.set(0,0),Oc.set(1,0),Au.set(1,1);let o=e.ray.intersectTriangle(no,$r,io,!1,Yr);if(o===null&&(so($r.set(-.5,.5,0),ar,a,rr,s,r),Oc.set(0,1),o=e.ray.intersectTriangle(no,io,$r,!1,Yr),o===null))return;let c=e.ray.origin.distanceTo(Yr);c<e.near||c>e.far||t.push({distance:c,point:Yr.clone(),uv:qi.getInterpolation(Yr,no,$r,io,Tu,Oc,Au,new ke),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function so(i,e,t,n,s,r){or.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Zr.x=r*or.x-s*or.y,Zr.y=s*or.x+r*or.y):Zr.copy(or),i.copy(e),i.x+=Zr.x,i.y+=Zr.y,i.applyMatrix4(Dd)}var Xi=new F,Bc=new F,ro=new F,ao=new F,Ls=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Xi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Xi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Xi.copy(this.origin).addScaledVector(this.direction,t),Xi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Bc.copy(e).add(t).multiplyScalar(.5),ro.copy(t).sub(e).normalize(),ao.copy(this.origin).sub(Bc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(ro),o=ao.dot(this.direction),c=-ao.dot(ro),h=ao.lengthSq(),d=Math.abs(1-a*a),x,u,m,y;if(d>0)if(x=a*c-o,u=a*o-c,y=r*d,x>=0)if(u>=-y)if(u<=y){let T=1/d;x*=T,u*=T,m=x*(x+a*u+2*o)+u*(a*x+u+2*c)+h}else u=r,x=Math.max(0,-(a*u+o)),m=-x*x+u*(u+2*c)+h;else u=-r,x=Math.max(0,-(a*u+o)),m=-x*x+u*(u+2*c)+h;else u<=-y?(x=Math.max(0,-(-a*r+o)),u=x>0?-r:Math.min(Math.max(-r,-c),r),m=-x*x+u*(u+2*c)+h):u<=y?(x=0,u=Math.min(Math.max(-r,-c),r),m=u*(u+2*c)+h):(x=Math.max(0,-(a*r+o)),u=x>0?r:Math.min(Math.max(-r,-c),r),m=-x*x+u*(u+2*c)+h);else u=a>0?-r:r,x=Math.max(0,-(a*u+o)),m=-x*x+u*(u+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,x),s&&s.copy(Bc).addScaledVector(ro,u),m}intersectSphere(e,t){if(e.radius<0)return null;Xi.subVectors(e.center,this.origin);let n=Xi.dot(this.direction),s=Xi.dot(Xi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,h=1/this.direction.x,d=1/this.direction.y,x=1/this.direction.z,u=this.origin;return h>=0?(n=(e.min.x-u.x)*h,s=(e.max.x-u.x)*h):(n=(e.max.x-u.x)*h,s=(e.min.x-u.x)*h),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),x>=0?(o=(e.min.z-u.z)*x,c=(e.max.z-u.z)*x):(o=(e.max.z-u.z)*x,c=(e.min.z-u.z)*x),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Xi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,h=o.y,d=o.z,x=e.x-a.x,u=e.y-a.y,m=e.z-a.z,y=t.x-a.x,T=t.y-a.y,v=t.z-a.z,_=n.x-a.x,C=n.y-a.y,U=n.z-a.z,E=Math.abs(c),P=Math.abs(h),R=Math.abs(d),D,b,I,B,O,q,Q,G,te,he,oe,ve;if(E>=P&&E>=R?(I=c,q=x,te=y,ve=_,c>=0?(D=h,b=d,B=u,O=m,Q=T,G=v,he=C,oe=U):(D=d,b=h,B=m,O=u,Q=v,G=T,he=U,oe=C)):P>=R?(I=h,q=u,te=T,ve=C,h>=0?(D=d,b=c,B=m,O=x,Q=v,G=y,he=U,oe=_):(D=c,b=d,B=x,O=m,Q=y,G=v,he=_,oe=U)):(I=d,q=m,te=v,ve=U,d>=0?(D=c,b=h,B=x,O=u,Q=y,G=T,he=_,oe=C):(D=h,b=c,B=u,O=x,Q=T,G=y,he=C,oe=_)),I===0)return null;let ae=D/I,me=b/I,_e=1/I,Te=B-ae*q,Oe=O-me*q,Nt=Q-ae*te,ct=G-me*te,Be=he-ae*ve,ce=oe-me*ve,pe=Be*ct-ce*Nt,Ae=Te*ce-Oe*Be,et=Nt*Oe-ct*Te;if(s){if(pe<0||Ae<0||et<0)return null}else if((pe<0||Ae<0||et<0)&&(pe>0||Ae>0||et>0))return null;let ze=pe+Ae+et;if(ze===0)return null;let ut=_e*(pe*q+Ae*te+et*ve);return(ze>0?ut<0:ut>0)?null:this.at(ut/ze,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},un=class extends xi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.combine=fl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Eu=new zt,Rs=new Ls,oo=new cs,Cu=new F,lo=new F,co=new F,ho=new F,zc=new F,uo=new F,Ru=new F,fo=new F,ft=class extends gn{constructor(e=new Lt,t=new un){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){uo.set(0,0,0);for(let c=0,h=r.length;c<h;c++){let d=o[c],x=r[c];d!==0&&(zc.fromBufferAttribute(x,e),a?uo.addScaledVector(zc,d):uo.addScaledVector(zc.sub(t),d))}t.add(uo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),oo.copy(n.boundingSphere),oo.applyMatrix4(r),Rs.copy(e.ray).recast(e.near),!(oo.containsPoint(Rs.origin)===!1&&(Rs.intersectSphere(oo,Cu)===null||Rs.origin.distanceToSquared(Cu)>(e.far-e.near)**2))&&(Eu.copy(r).invert(),Rs.copy(e.ray).applyMatrix4(Eu),!(n.boundingBox!==null&&Rs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Rs)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,h=r.attributes.uv,d=r.attributes.uv1,x=r.attributes.normal,u=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,T=u.length;y<T;y++){let v=u[y],_=a[v.materialIndex],C=Math.max(v.start,m.start),U=Math.min(o.count,Math.min(v.start+v.count,m.start+m.count));for(let E=C,P=U;E<P;E+=3){let R=o.getX(E),D=o.getX(E+1),b=o.getX(E+2);s=po(this,_,e,n,h,d,x,R,D,b),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let y=Math.max(0,m.start),T=Math.min(o.count,m.start+m.count);for(let v=y,_=T;v<_;v+=3){let C=o.getX(v),U=o.getX(v+1),E=o.getX(v+2);s=po(this,a,e,n,h,d,x,C,U,E),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let y=0,T=u.length;y<T;y++){let v=u[y],_=a[v.materialIndex],C=Math.max(v.start,m.start),U=Math.min(c.count,Math.min(v.start+v.count,m.start+m.count));for(let E=C,P=U;E<P;E+=3){let R=E,D=E+1,b=E+2;s=po(this,_,e,n,h,d,x,R,D,b),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let y=Math.max(0,m.start),T=Math.min(c.count,m.start+m.count);for(let v=y,_=T;v<_;v+=3){let C=v,U=v+1,E=v+2;s=po(this,a,e,n,h,d,x,C,U,E),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}}};function Mp(i,e,t,n,s,r,a,o){let c;if(e.side===Sn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===vs,o),c===null)return null;fo.copy(o),fo.applyMatrix4(i.matrixWorld);let h=t.ray.origin.distanceTo(fo);return h<t.near||h>t.far?null:{distance:h,point:fo.clone(),object:i}}function po(i,e,t,n,s,r,a,o,c,h){i.getVertexPosition(o,lo),i.getVertexPosition(c,co),i.getVertexPosition(h,ho);let d=Mp(i,e,t,n,lo,co,ho,Ru);if(d){let x=new F;qi.getBarycoord(Ru,lo,co,ho,x),s&&(d.uv=qi.getInterpolatedAttribute(s,o,c,h,x,new ke)),r&&(d.uv1=qi.getInterpolatedAttribute(r,o,c,h,x,new ke)),a&&(d.normal=qi.getInterpolatedAttribute(a,o,c,h,x,new F),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let u={a:o,b:c,c:h,normal:new F,materialIndex:0};qi.getNormal(lo,co,ho,u.normal),d.face=u,d.barycoord=x}return d}var ko=class extends In{constructor(e=null,t=1,n=1,s,r,a,o,c,h=Mn,d=Mn,x,u){super(null,a,o,c,h,d,s,r,x,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ps=new cs,Sp=new ke(.5,.5),mo=new F,yr=class{constructor(e=new gi,t=new gi,n=new gi,s=new gi,r=new gi,a=new gi){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=_i,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],h=r[3],d=r[4],x=r[5],u=r[6],m=r[7],y=r[8],T=r[9],v=r[10],_=r[11],C=r[12],U=r[13],E=r[14],P=r[15];if(s[0].setComponents(h-a,m-d,_-y,P-C).normalize(),s[1].setComponents(h+a,m+d,_+y,P+C).normalize(),s[2].setComponents(h+o,m+x,_+T,P+U).normalize(),s[3].setComponents(h-o,m-x,_-T,P-U).normalize(),n)s[4].setComponents(c,u,v,E).normalize(),s[5].setComponents(h-c,m-u,_-v,P-E).normalize();else if(s[4].setComponents(h-c,m-u,_-v,P-E).normalize(),t===_i)s[5].setComponents(h+c,m+u,_+v,P+E).normalize();else if(t===pr)s[5].setComponents(c,u,v,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ps.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ps.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ps)}intersectsSprite(e){Ps.center.set(0,0,0);let t=Sp.distanceTo(e.center);return Ps.radius=.7071067811865476+t,Ps.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ps)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(mo.x=s.normal.x>0?e.max.x:e.min.x,mo.y=s.normal.y>0?e.max.y:e.min.y,mo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(mo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ni=class extends xi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new je(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Vo=new F,Go=new F,Pu=new zt,Jr=new Ls,go=new cs,kc=new F,Iu=new F,Ui=class extends gn{constructor(e=new Lt,t=new ni){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Vo.fromBufferAttribute(t,s-1),Go.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Vo.distanceTo(Go);e.setAttribute("lineDistance",new nt(n,1))}else Ke("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),go.copy(n.boundingSphere),go.applyMatrix4(s),go.radius+=r,e.ray.intersectsSphere(go)===!1)return;Pu.copy(s).invert(),Jr.copy(e.ray).applyMatrix4(Pu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){let m=Math.max(0,a.start),y=Math.min(d.count,a.start+a.count);for(let T=m,v=y-1;T<v;T+=h){let _=d.getX(T),C=d.getX(T+1),U=_o(this,e,Jr,c,_,C,T);U&&t.push(U)}if(this.isLineLoop){let T=d.getX(y-1),v=d.getX(m),_=_o(this,e,Jr,c,T,v,y-1);_&&t.push(_)}}else{let m=Math.max(0,a.start),y=Math.min(u.count,a.start+a.count);for(let T=m,v=y-1;T<v;T+=h){let _=_o(this,e,Jr,c,T,T+1,T);_&&t.push(_)}if(this.isLineLoop){let T=_o(this,e,Jr,c,y-1,m,y-1);T&&t.push(T)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function _o(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Vo.fromBufferAttribute(o,s),Go.fromBufferAttribute(o,r),t.distanceSqToSegment(Vo,Go,kc,Iu)>n)return;kc.applyMatrix4(i.matrixWorld);let h=e.ray.origin.distanceTo(kc);if(!(h<e.near||h>e.far))return{distance:h,point:Iu.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Lu=new F,Du=new F,Ds=class extends Ui{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Lu.fromBufferAttribute(t,s),Du.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Lu.distanceTo(Du);e.setAttribute("lineDistance",new nt(n,1))}else Ke("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var hs=class extends xi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new je(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Nu=new zt,Jc=new Ls,xo=new cs,vo=new F,Ns=class extends gn{constructor(e=new Lt,t=new hs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xo.copy(n.boundingSphere),xo.applyMatrix4(s),xo.radius+=r,e.ray.intersectsSphere(xo)===!1)return;Nu.copy(s).invert(),Jc.copy(e.ray).applyMatrix4(Nu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=n.index,x=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let y=u,T=m;y<T;y++){let v=h.getX(y);vo.fromBufferAttribute(x,v),Uu(vo,v,c,s,e,t,this)}}else{let u=Math.max(0,a.start),m=Math.min(x.count,a.start+a.count);for(let y=u,T=m;y<T;y++)vo.fromBufferAttribute(x,y),Uu(vo,y,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Uu(i,e,t,n,s,r,a){let o=Jc.distanceSqToPoint(i);if(o<t){let c=new F;Jc.closestPointToPoint(i,c),c.applyMatrix4(n);let h=s.ray.origin.distanceTo(c);if(h<s.near||h>s.far)return;r.push({distance:h,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var la=class extends In{constructor(e=[],t=Ms,n,s,r,a,o,c,h,d){super(e,t,n,s,r,a,o,c,h,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Us=class extends In{constructor(e,t,n,s,r,a,o,c,h){super(e,t,n,s,r,a,o,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}};var us=class extends In{constructor(e,t,n=Mi,s,r,a,o=Mn,c=Mn,h,d=Li,x=1){if(d!==Li&&d!==bs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:x};super(u,s,r,a,o,c,d,n,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _r(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ho=class extends us{constructor(e,t=Mi,n=Ms,s,r,a=Mn,o=Mn,c,h=Li){let d={width:e,height:e,depth:1},x=[d,d,d,d,d,d];super(e,e,t,n,s,r,a,o,c,h),this.image=x,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ca=class extends In{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ci=class i extends Lt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],h=[],d=[],x=[],u=0,m=0;y("z","y","x",-1,-1,n,t,e,a,r,0),y("z","y","x",1,-1,n,t,-e,a,r,1),y("x","z","y",1,1,e,n,t,s,a,2),y("x","z","y",1,-1,e,n,-t,s,a,3),y("x","y","z",1,-1,e,t,n,s,r,4),y("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new nt(h,3)),this.setAttribute("normal",new nt(d,3)),this.setAttribute("uv",new nt(x,2));function y(T,v,_,C,U,E,P,R,D,b,I){let B=E/D,O=P/b,q=E/2,Q=P/2,G=R/2,te=D+1,he=b+1,oe=0,ve=0,ae=new F;for(let me=0;me<he;me++){let _e=me*O-Q;for(let Te=0;Te<te;Te++){let Oe=Te*B-q;ae[T]=Oe*C,ae[v]=_e*U,ae[_]=G,h.push(ae.x,ae.y,ae.z),ae[T]=0,ae[v]=0,ae[_]=R>0?1:-1,d.push(ae.x,ae.y,ae.z),x.push(Te/D),x.push(1-me/b),oe+=1}}for(let me=0;me<b;me++)for(let _e=0;_e<D;_e++){let Te=u+_e+te*me,Oe=u+_e+te*(me+1),Nt=u+(_e+1)+te*(me+1),ct=u+(_e+1)+te*me;c.push(Te,Oe,ct),c.push(Oe,Nt,ct),ve+=6}o.addGroup(m,ve,I),m+=ve,u+=oe}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Fs=class i extends Lt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],h=new F,d=new ke;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let x=0,u=3;x<=t;x++,u+=3){let m=n+x/t*s;h.x=e*Math.cos(m),h.y=e*Math.sin(m),a.push(h.x,h.y,h.z),o.push(0,0,1),d.x=(a[u]/e+1)/2,d.y=(a[u+1]/e+1)/2,c.push(d.x,d.y)}for(let x=1;x<=t;x++)r.push(x,x+1,0);this.setIndex(r),this.setAttribute("position",new nt(a,3)),this.setAttribute("normal",new nt(o,3)),this.setAttribute("uv",new nt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},hi=class i extends Lt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let h=this;s=Math.floor(s),r=Math.floor(r);let d=[],x=[],u=[],m=[],y=0,T=[],v=n/2,_=0;C(),a===!1&&(e>0&&U(!0),t>0&&U(!1)),this.setIndex(d),this.setAttribute("position",new nt(x,3)),this.setAttribute("normal",new nt(u,3)),this.setAttribute("uv",new nt(m,2));function C(){let E=new F,P=new F,R=0,D=(t-e)/n;for(let b=0;b<=r;b++){let I=[],B=b/r,O=B*(t-e)+e;for(let q=0;q<=s;q++){let Q=q/s,G=Q*c+o,te=Math.sin(G),he=Math.cos(G);P.x=O*te,P.y=-B*n+v,P.z=O*he,x.push(P.x,P.y,P.z),E.set(te,D,he).normalize(),u.push(E.x,E.y,E.z),m.push(Q,1-B),I.push(y++)}T.push(I)}for(let b=0;b<s;b++)for(let I=0;I<r;I++){let B=T[I][b],O=T[I+1][b],q=T[I+1][b+1],Q=T[I][b+1];(e>0||I!==0)&&(d.push(B,O,Q),R+=3),(t>0||I!==r-1)&&(d.push(O,q,Q),R+=3)}h.addGroup(_,R,0),_+=R}function U(E){let P=y,R=new ke,D=new F,b=0,I=E===!0?e:t,B=E===!0?1:-1;for(let q=1;q<=s;q++)x.push(0,v*B,0),u.push(0,B,0),m.push(.5,.5),y++;let O=y;for(let q=0;q<=s;q++){let G=q/s*c+o,te=Math.cos(G),he=Math.sin(G);D.x=I*he,D.y=v*B,D.z=I*te,x.push(D.x,D.y,D.z),u.push(0,B,0),R.x=te*.5+.5,R.y=he*.5*B+.5,m.push(R.x,R.y),y++}for(let q=0;q<s;q++){let Q=P+q,G=O+q;E===!0?d.push(G,G+1,Q):d.push(G+1,G,Q),b+=3}h.addGroup(_,b,E===!0?1:2),_+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ds=class i extends hi{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Mr=class i extends Lt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),h(n),d(),this.setAttribute("position",new nt(r,3)),this.setAttribute("normal",new nt(r.slice(),3)),this.setAttribute("uv",new nt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(C){let U=new F,E=new F,P=new F;for(let R=0;R<t.length;R+=3)m(t[R+0],U),m(t[R+1],E),m(t[R+2],P),c(U,E,P,C)}function c(C,U,E,P){let R=P+1,D=[];for(let b=0;b<=R;b++){D[b]=[];let I=C.clone().lerp(E,b/R),B=U.clone().lerp(E,b/R),O=R-b;for(let q=0;q<=O;q++)q===0&&b===R?D[b][q]=I:D[b][q]=I.clone().lerp(B,q/O)}for(let b=0;b<R;b++)for(let I=0;I<2*(R-b)-1;I++){let B=Math.floor(I/2);I%2===0?(u(D[b][B+1]),u(D[b+1][B]),u(D[b][B])):(u(D[b][B+1]),u(D[b+1][B+1]),u(D[b+1][B]))}}function h(C){let U=new F;for(let E=0;E<r.length;E+=3)U.x=r[E+0],U.y=r[E+1],U.z=r[E+2],U.normalize().multiplyScalar(C),r[E+0]=U.x,r[E+1]=U.y,r[E+2]=U.z}function d(){let C=new F;for(let U=0;U<r.length;U+=3){C.x=r[U+0],C.y=r[U+1],C.z=r[U+2];let E=v(C)/2/Math.PI+.5,P=_(C)/Math.PI+.5;a.push(E,1-P)}y(),x()}function x(){for(let C=0;C<a.length;C+=6){let U=a[C+0],E=a[C+2],P=a[C+4],R=Math.max(U,E,P),D=Math.min(U,E,P);R>.9&&D<.1&&(U<.2&&(a[C+0]+=1),E<.2&&(a[C+2]+=1),P<.2&&(a[C+4]+=1))}}function u(C){r.push(C.x,C.y,C.z)}function m(C,U){let E=C*3;U.x=e[E+0],U.y=e[E+1],U.z=e[E+2]}function y(){let C=new F,U=new F,E=new F,P=new F,R=new ke,D=new ke,b=new ke;for(let I=0,B=0;I<r.length;I+=9,B+=6){C.set(r[I+0],r[I+1],r[I+2]),U.set(r[I+3],r[I+4],r[I+5]),E.set(r[I+6],r[I+7],r[I+8]),R.set(a[B+0],a[B+1]),D.set(a[B+2],a[B+3]),b.set(a[B+4],a[B+5]),P.copy(C).add(U).add(E).divideScalar(3);let O=v(P);T(R,B+0,C,O),T(D,B+2,U,O),T(b,B+4,E,O)}}function T(C,U,E,P){P<0&&C.x===1&&(a[U]=C.x-1),E.x===0&&E.z===0&&(a[U]=P/2/Math.PI+.5)}function v(C){return Math.atan2(C.z,-C.x)}function _(C){return Math.atan2(-C.y,Math.sqrt(C.x*C.x+C.z*C.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}},ha=class i extends Mr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var ii=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ke("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,h;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),h=n[s]-a,h<0)o=s+1;else if(h>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let d=n[s],u=n[s+1]-d,m=(a-d)/u;return(s+m)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new ke:new F);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],a=[],o=new F,c=new zt;for(let m=0;m<=e;m++){let y=m/e;s[m]=this.getTangentAt(y,new F)}r[0]=new F,a[0]=new F;let h=Number.MAX_VALUE,d=Math.abs(s[0].x),x=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=h&&(h=d,n.set(1,0,0)),x<=h&&(h=x,n.set(0,1,0)),u<=h&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let m=1;m<=e;m++){if(r[m]=r[m-1].clone(),a[m]=a[m-1].clone(),o.crossVectors(s[m-1],s[m]),o.length()>Number.EPSILON){o.normalize();let y=Math.acos(xt(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(c.makeRotationAxis(o,y))}a[m].crossVectors(s[m],r[m])}if(t===!0){let m=Math.acos(xt(r[0].dot(r[e]),-1,1));m/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(m=-m);for(let y=1;y<=e;y++)r[y].applyMatrix4(c.makeRotationAxis(s[y],m*y)),a[y].crossVectors(s[y],r[y])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},ua=class extends ii{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new ke){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(o),h=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),x=Math.sin(this.aRotation),u=c-this.aX,m=h-this.aY;c=u*d-m*x+this.aX,h=u*x+m*d+this.aY}return n.set(c,h)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Wo=class extends ua{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function wh(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,h){s(a,o,h*(o-r),h*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,h,d,x){let u=(a-r)/h-(o-r)/(h+d)+(o-a)/d,m=(o-a)/d-(c-a)/(d+x)+(c-o)/x;u*=d,m*=d,s(a,o,u,m)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Fu=new F,Ou=new F,Vc=new wh,Gc=new wh,Hc=new wh,fs=class extends ii{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let h,d;this.closed||o>0?h=s[(o-1)%r]:(Ou.subVectors(s[0],s[1]).add(s[0]),h=Ou);let x=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(Fu.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Fu),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,y=Math.pow(h.distanceToSquared(x),m),T=Math.pow(x.distanceToSquared(u),m),v=Math.pow(u.distanceToSquared(d),m);T<1e-4&&(T=1),y<1e-4&&(y=T),v<1e-4&&(v=T),Vc.initNonuniformCatmullRom(h.x,x.x,u.x,d.x,y,T,v),Gc.initNonuniformCatmullRom(h.y,x.y,u.y,d.y,y,T,v),Hc.initNonuniformCatmullRom(h.z,x.z,u.z,d.z,y,T,v)}else this.curveType==="catmullrom"&&(Vc.initCatmullRom(h.x,x.x,u.x,d.x,this.tension),Gc.initCatmullRom(h.y,x.y,u.y,d.y,this.tension),Hc.initCatmullRom(h.z,x.z,u.z,d.z,this.tension));return n.set(Vc.calc(c),Gc.calc(c),Hc.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Bu(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,c=i*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*i+t}function bp(i,e){let t=1-i;return t*t*e}function wp(i,e){return 2*(1-i)*i*e}function Tp(i,e){return i*i*e}function Kr(i,e,t,n){return bp(i,e)+wp(i,t)+Tp(i,n)}function Ap(i,e){let t=1-i;return t*t*t*e}function Ep(i,e){let t=1-i;return 3*t*t*i*e}function Cp(i,e){return 3*(1-i)*i*i*e}function Rp(i,e){return i*i*i*e}function jr(i,e,t,n,s){return Ap(i,e)+Ep(i,t)+Cp(i,n)+Rp(i,s)}var Xo=class extends ii{constructor(e=new ke,t=new ke,n=new ke,s=new ke){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ke){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(e,s.x,r.x,a.x,o.x),jr(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qo=class extends ii{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(e,s.x,r.x,a.x,o.x),jr(e,s.y,r.y,a.y,o.y),jr(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Yo=class extends ii{constructor(e=new ke,t=new ke){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ke){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ke){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sr=class extends ii{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zo=class extends ii{constructor(e=new ke,t=new ke,n=new ke){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ke){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Kr(e,s.x,r.x,a.x),Kr(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},da=class extends ii{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Kr(e,s.x,r.x,a.x),Kr(e,s.y,r.y,a.y),Kr(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},$o=class extends ii{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ke){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],h=s[a],d=s[a>s.length-2?s.length-1:a+1],x=s[a>s.length-3?s.length-1:a+2];return n.set(Bu(o,c.x,h.x,d.x,x.x),Bu(o,c.y,h.y,d.y,x.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ke().fromArray(s))}return this}},Kc=Object.freeze({__proto__:null,ArcCurve:Wo,CatmullRomCurve3:fs,CubicBezierCurve:Xo,CubicBezierCurve3:qo,EllipseCurve:ua,LineCurve:Yo,LineCurve3:Sr,QuadraticBezierCurve:Zo,QuadraticBezierCurve3:da,SplineCurve:$o}),fa=class extends ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Kc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),h=c===0?0:1-a/c;return o.getPointAt(h,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let h=0;h<c.length;h++){let d=c[h];n&&n.equals(d)||(t.push(d),n=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Kc[s.type]().fromJSON(s))}return this}};var ps=class i extends Mr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var pa=class i extends Mr{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},$i=class i extends Lt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),h=o+1,d=c+1,x=e/o,u=t/c,m=[],y=[],T=[],v=[];for(let _=0;_<d;_++){let C=_*u-a;for(let U=0;U<h;U++){let E=U*x-r;y.push(E,-C,0),T.push(0,0,1),v.push(U/o),v.push(1-_/c)}}for(let _=0;_<c;_++)for(let C=0;C<o;C++){let U=C+h*_,E=C+h*(_+1),P=C+1+h*(_+1),R=C+1+h*_;m.push(U,E,R),m.push(E,P,R)}this.setIndex(m),this.setAttribute("position",new nt(y,3)),this.setAttribute("normal",new nt(T,3)),this.setAttribute("uv",new nt(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},ms=class i extends Lt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],h=[],d=[],x=e,u=(t-e)/s,m=new F,y=new ke;for(let T=0;T<=s;T++){for(let v=0;v<=n;v++){let _=r+v/n*a;m.x=x*Math.cos(_),m.y=x*Math.sin(_),c.push(m.x,m.y,m.z),h.push(0,0,1),y.x=(m.x/t+1)/2,y.y=(m.y/t+1)/2,d.push(y.x,y.y)}x+=u}for(let T=0;T<s;T++){let v=T*(n+1);for(let _=0;_<n;_++){let C=_+v,U=C,E=C+n+1,P=C+n+2,R=C+1;o.push(U,E,R),o.push(E,P,R)}}this.setIndex(o),this.setAttribute("position",new nt(c,3)),this.setAttribute("normal",new nt(h,3)),this.setAttribute("uv",new nt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var On=class i extends Lt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),h=0,d=[],x=new F,u=new F,m=[],y=[],T=[],v=[];for(let _=0;_<=n;_++){let C=[],U=_/n,E=a+U*o,P=e*Math.cos(E),R=Math.sqrt(e*e-P*P),D=0;_===0&&a===0?D=.5/t:_===n&&c===Math.PI&&(D=-.5/t);for(let b=0;b<=t;b++){let I=b/t,B=s+I*r;x.x=-R*Math.cos(B),x.y=P,x.z=R*Math.sin(B),y.push(x.x,x.y,x.z),u.copy(x).normalize(),T.push(u.x,u.y,u.z),v.push(I+D,1-U),C.push(h++)}d.push(C)}for(let _=0;_<n;_++)for(let C=0;C<t;C++){let U=d[_][C+1],E=d[_][C],P=d[_+1][C],R=d[_+1][C+1];(_!==0||a>0)&&m.push(U,E,R),(_!==n-1||c<Math.PI)&&m.push(E,P,R)}this.setIndex(m),this.setAttribute("position",new nt(y,3)),this.setAttribute("normal",new nt(T,3)),this.setAttribute("uv",new nt(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var br=class i extends Lt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],h=[],d=[],x=[],u=new F,m=new F,y=new F;for(let T=0;T<=n;T++){let v=a+T/n*o;for(let _=0;_<=s;_++){let C=_/s*r;m.x=(e+t*Math.cos(v))*Math.cos(C),m.y=(e+t*Math.cos(v))*Math.sin(C),m.z=t*Math.sin(v),h.push(m.x,m.y,m.z),u.x=e*Math.cos(C),u.y=e*Math.sin(C),y.subVectors(m,u).normalize(),d.push(y.x,y.y,y.z),x.push(_/s),x.push(T/n)}}for(let T=1;T<=n;T++)for(let v=1;v<=s;v++){let _=(s+1)*T+v-1,C=(s+1)*(T-1)+v-1,U=(s+1)*(T-1)+v,E=(s+1)*T+v;c.push(_,C,E),c.push(C,U,E)}this.setIndex(c),this.setAttribute("position",new nt(h,3)),this.setAttribute("normal",new nt(d,3)),this.setAttribute("uv",new nt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var ma=class i extends Lt{constructor(e=new da(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new F,c=new F,h=new ke,d=new F,x=[],u=[],m=[],y=[];T(),this.setIndex(y),this.setAttribute("position",new nt(x,3)),this.setAttribute("normal",new nt(u,3)),this.setAttribute("uv",new nt(m,2));function T(){for(let U=0;U<t;U++)v(U);v(r===!1?t:0),C(),_()}function v(U){d=e.getPointAt(U/t,d);let E=a.normals[U],P=a.binormals[U];for(let R=0;R<=s;R++){let D=R/s*Math.PI*2,b=Math.sin(D),I=-Math.cos(D);c.x=I*E.x+b*P.x,c.y=I*E.y+b*P.y,c.z=I*E.z+b*P.z,c.normalize(),u.push(c.x,c.y,c.z),o.x=d.x+n*c.x,o.y=d.y+n*c.y,o.z=d.z+n*c.z,x.push(o.x,o.y,o.z)}}function _(){for(let U=1;U<=t;U++)for(let E=1;E<=s;E++){let P=(s+1)*(U-1)+(E-1),R=(s+1)*U+(E-1),D=(s+1)*U+E,b=(s+1)*(U-1)+E;y.push(P,R,b),y.push(R,D,b)}}function C(){for(let U=0;U<=t;U++)for(let E=0;E<=s;E++)h.x=U/t,h.y=E/s,m.push(h.x,h.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Kc[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},wr=class extends Lt{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,s=new F,r=new F;if(e.index!==null){let a=e.attributes.position,o=e.index,c=e.groups;c.length===0&&(c=[{start:0,count:o.count,materialIndex:0}]);for(let h=0,d=c.length;h<d;++h){let x=c[h],u=x.start,m=x.count;for(let y=u,T=u+m;y<T;y+=3)for(let v=0;v<3;v++){let _=o.getX(y+v),C=o.getX(y+(v+1)%3);s.fromBufferAttribute(a,_),r.fromBufferAttribute(a,C),zu(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}}else{let a=e.attributes.position;for(let o=0,c=a.count/3;o<c;o++)for(let h=0;h<3;h++){let d=3*o+h,x=3*o+(h+1)%3;s.fromBufferAttribute(a,d),r.fromBufferAttribute(a,x),zu(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}this.setAttribute("position",new nt(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function zu(i,e,t){let n=`${i.x},${i.y},${i.z}-${e.x},${e.y},${e.z}`,s=`${e.x},${e.y},${e.z}-${i.x},${i.y},${i.z}`;return t.has(n)===!0||t.has(s)===!0?!1:(t.add(n),t.add(s),!0)}function zs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(ku(s))s.isRenderTargetTexture?(Ke("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ku(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Ln(i){let e={};for(let t=0;t<i.length;t++){let n=zs(i[t]);for(let s in n)e[s]=n[s]}return e}function ku(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Pp(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Th(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}var Nd={clone:zs,merge:Ln},Ip=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Lp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_n=class extends xi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ip,this.fragmentShader=Lp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zs(e.uniforms),this.uniformsGroups=Pp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new je().setHex(s.value);break;case"v2":this.uniforms[n].value=new ke().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new $t().fromArray(s.value);break;case"m3":this.uniforms[n].value=new st().fromArray(s.value);break;case"m4":this.uniforms[n].value=new zt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Jo=class extends _n{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Ji=class extends xi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ql,this.normalScale=new ke(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.combine=fl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ko=class extends xi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=vd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},jo=class extends xi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function lr(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Wc(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var gs=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Qo=class extends gs{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Yc,endingEnd:Yc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Zc:r=e,o=2*t-n;break;case $c:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Zc:a=e,c=2*n-t;break;case $c:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let h=(n-t)*.5,d=this.valueSize;this._weightPrev=h/(t-o),this._weightNext=h/(c-n),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,d=this._offsetPrev,x=this._offsetNext,u=this._weightPrev,m=this._weightNext,y=(n-t)/(s-t),T=y*y,v=T*y,_=-u*v+2*u*T-u*y,C=(1+u)*v+(-1.5-2*u)*T+(-.5+u)*y+1,U=(-1-m)*v+(1.5+m)*T+.5*y,E=m*v-m*T;for(let P=0;P!==o;++P)r[P]=_*a[d+P]+C*a[h+P]+U*a[c+P]+E*a[x+P];return r}},el=class extends gs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,d=(n-t)/(s-t),x=1-d;for(let u=0;u!==o;++u)r[u]=a[h+u]*x+a[c+u]*d;return r}},tl=class extends gs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},nl=class extends gs{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,d=this.inTangents,x=this.outTangents;if(!d||!x){let y=(n-t)/(s-t),T=1-y;for(let v=0;v!==o;++v)r[v]=a[h+v]*T+a[c+v]*y;return r}let u=o*2,m=e-1;for(let y=0;y!==o;++y){let T=a[h+y],v=a[c+y],_=m*u+y*2,C=x[_],U=x[_+1],E=e*u+y*2,P=d[E],R=d[E+1],D=Np(n,t,C,P,s);r[y]=Ud(D,T,U,R,v)}return r}};function Ud(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Dp(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Np(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Ud(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Dp(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var si=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=lr(t,this.TimeBufferType),this.values=lr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:lr(e.times,Array),values:lr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Wc(e.settings)&&(n.settings={inTangents:lr(e.settings.inTangents,Array),outTangents:lr(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new tl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new el(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Qo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new nl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Qr:t=this.InterpolantFactoryMethodDiscrete;break;case No:t=this.InterpolantFactoryMethodLinear;break;case So:t=this.InterpolantFactoryMethodSmooth;break;case qc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ke("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qr;case this.InterpolantFactoryMethodLinear:return No;case this.InterpolantFactoryMethodSmooth:return So;case this.InterpolantFactoryMethodBezier:return qc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Wc(this.settings)&&(Vu(this.settings.inTangents,e),Vu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Qe("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Qe("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Qe("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Qe("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&ip(s))for(let o=0,c=s.length;o!==c;++o){let h=s[o];if(isNaN(h)){Qe("KeyframeTrack: Value is not a valid number.",this,o,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===So,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,h=e[o],d=e[o+1];if(h!==d&&(o!==1||h!==e[0]))if(s)c=!0;else{let x=o*n,u=x-n,m=x+n;for(let y=0;y!==n;++y){let T=t[x+y];if(T!==t[u+y]||T!==t[m+y]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let x=o*n,u=a*n;for(let m=0;m!==n;++m)t[u+m]=t[x+m]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,h=0;h!==n;++h)t[c+h]=t[o+h];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Wc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Vu(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}si.prototype.ValueTypeName="";si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=No;var _s=class extends si{constructor(e,t,n){super(e,t,n)}};_s.prototype.ValueTypeName="bool";_s.prototype.ValueBufferType=Array;_s.prototype.DefaultInterpolation=Qr;_s.prototype.InterpolantFactoryMethodLinear=void 0;_s.prototype.InterpolantFactoryMethodSmooth=void 0;var il=class extends si{constructor(e,t,n,s){super(e,t,n,s)}};il.prototype.ValueTypeName="color";var sl=class extends si{constructor(e,t,n,s){super(e,t,n,s)}};sl.prototype.ValueTypeName="number";var rl=class extends gs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),h=e*o;for(let d=h+o;h!==d;h+=4)li.slerpFlat(r,0,a,h-o,a,h,c);return r}},ga=class extends si{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new rl(this.times,this.values,this.getValueSize(),e)}};ga.prototype.ValueTypeName="quaternion";ga.prototype.InterpolantFactoryMethodSmooth=void 0;var xs=class extends si{constructor(e,t,n){super(e,t,n)}};xs.prototype.ValueTypeName="string";xs.prototype.ValueBufferType=Array;xs.prototype.DefaultInterpolation=Qr;xs.prototype.InterpolantFactoryMethodLinear=void 0;xs.prototype.InterpolantFactoryMethodSmooth=void 0;var al=class extends si{constructor(e,t,n,s){super(e,t,n,s)}};al.prototype.ValueTypeName="vector";var wo={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Gu(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Gu(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Gu(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var ol=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),c?c(d):d},this.setURLModifier=function(d){return c=d,this},this.addHandler=function(d,x){return h.push(d,x),this},this.removeHandler=function(d){let x=h.indexOf(d);return x!==-1&&h.splice(x,2),this},this.getHandler=function(d){for(let x=0,u=h.length;x<u;x+=2){let m=h[x],y=h[x+1];if(m.global&&(m.lastIndex=0),m.test(d))return y}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Fd=new ol,Tr=class{constructor(e){this.manager=e!==void 0?e:Fd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Tr.DEFAULT_MATERIAL_NAME="__DEFAULT";var cr=new WeakMap,ll=class extends Tr{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=wo.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let x=cr.get(a);x===void 0&&(x=[],cr.set(a,x)),x.push({onLoad:t,onError:s})}return a}let o=mr("img");function c(){d(),t&&t(this);let x=cr.get(this)||[];for(let u=0;u<x.length;u++){let m=x[u];m.onLoad&&m.onLoad(this)}cr.delete(this),r.manager.itemEnd(e)}function h(x){d(),s&&s(x),wo.remove(`image:${e}`);let u=cr.get(this)||[];for(let m=0;m<u.length;m++){let y=u[m];y.onError&&y.onError(x)}cr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",c,!1),o.removeEventListener("error",h,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",h,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),wo.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var _a=class extends Tr{constructor(e){super(e)}load(e,t,n,s){let r=new In,a=new ll(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},xa=class extends gn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new je(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},va=class extends xa{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new je(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Xc=new zt,Hu=new F,Wu=new F,cl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ke(512,512),this.mapType=qn,this.map=null,this.mapPass=null,this.matrix=new zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yr,this._frameExtents=new ke(1,1),this._viewportCount=1,this._viewports=[new $t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Hu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Hu),Wu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Wu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Xc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Xc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,h=s?s.y/r.y:0;e.coordinateSystem===pr||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,.5,.5,0,0,0,1),t.multiply(Xc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},yo=new F,Mo=new li,Ri=new F,ya=class extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new zt,this.projectionMatrix=new zt,this.projectionMatrixInverse=new zt,this.coordinateSystem=_i,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(yo,Mo,Ri),Ri.x===1&&Ri.y===1&&Ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yo,Mo,Ri.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(yo,Mo,Ri),Ri.x===1&&Ri.y===1&&Ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yo,Mo,Ri.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},as=new F,Xu=new ke,qu=new ke,Pn=class extends ya{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Uo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Uo*2*Math.atan(Math.tan(xc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){as.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(as.x,as.y).multiplyScalar(-e/as.z),as.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(as.x,as.y).multiplyScalar(-e/as.z)}getViewSize(e,t){return this.getViewBounds(e,Xu,qu),t.subVectors(qu,Xu)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xc*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,h=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/h,s*=a.width/c,n*=a.height/h}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ar=class extends ya{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,a=r+h*this.view.width,o-=d*this.view.offsetY,c=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},jc=class extends cl{constructor(){super(new Ar(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ma=class extends xa{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(gn.DEFAULT_UP),this.updateMatrix(),this.target=new gn,this.shadow=new jc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var hr=-90,ur=1,hl=class extends gn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Pn(hr,ur,e,t);s.layers=this.layers,this.add(s);let r=new Pn(hr,ur,e,t);r.layers=this.layers,this.add(r);let a=new Pn(hr,ur,e,t);a.layers=this.layers,this.add(a);let o=new Pn(hr,ur,e,t);o.layers=this.layers,this.add(o);let c=new Pn(hr,ur,e,t);c.layers=this.layers,this.add(c);let h=new Pn(hr,ur,e,t);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let h of t)this.remove(h);if(e===_i)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let h of t)this.add(h),h.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,h,d]=this.children,x=e.getRenderTarget(),u=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),y=e.xr.enabled;e.xr.enabled=!1;let T=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let v=!1;e.isWebGLRenderer===!0?v=e.state.buffers.depth.getReversed():v=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),n.texture.generateMipmaps=T,e.setRenderTarget(n,5,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(x,u,m),e.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},ul=class extends Pn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Ah="\\[\\]\\.:\\/",Up=new RegExp("["+Ah+"]","g"),Eh="[^"+Ah+"]",Fp="[^"+Ah.replace("\\.","")+"]",Op=/((?:WC+[\/:])*)/.source.replace("WC",Eh),Bp=/(WCOD+)?/.source.replace("WCOD",Fp),zp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Eh),kp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Eh),Vp=new RegExp("^"+Op+Bp+zp+kp+"$"),Gp=["material","materials","bones","map"],Qc=class{constructor(e,t,n){let s=n||Yt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Yt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Up,"")}static parseTrackName(e){let t=Vp.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Gp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ke("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=t.objectIndex;switch(n){case"materials":if(!e.material){Qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Qe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Qe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===h){h=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Qe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Qe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(h!==void 0){if(e[h]===void 0){Qe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let a=e[s];if(a===void 0){let h=t.nodeName;Qe("PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Yt.Composite=Qc;Yt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Yt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Yt.prototype.GetterByBindingType=[Yt.prototype._getValue_direct,Yt.prototype._getValue_array,Yt.prototype._getValue_arrayElement,Yt.prototype._getValue_toArray];Yt.prototype.SetterByBindingTypeAndVersioning=[[Yt.prototype._setValue_direct,Yt.prototype._setValue_direct_setNeedsUpdate,Yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_array,Yt.prototype._setValue_array_setNeedsUpdate,Yt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_arrayElement,Yt.prototype._setValue_arrayElement_setNeedsUpdate,Yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_fromArray,Yt.prototype._setValue_fromArray_setNeedsUpdate,Yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Hx=new Float32Array(1);var Yu=new zt,Sa=class{constructor(e,t,n=0,s=1/0){this.ray=new Ls(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new xr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Qe("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Yu.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Yu),this}intersectObject(e,t=!0,n=[]){return eh(e,this,n,t),n.sort(Zu),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)eh(e[s],this,n,t);return n.sort(Zu),n}};function Zu(i,e){return i.distance-e.distance}function eh(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)eh(r[a],e,t,!0)}}var Dh=class Dh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Dh.prototype.isMatrix2=!0;var th=Dh;function Ch(i,e,t,n){let s=Hp(n);switch(t){case vh:return i*e;case Mh:return i*e/s.components*s.byteLength;case yl:return i*e/s.components*s.byteLength;case ws:return i*e*2/s.components*s.byteLength;case Ml:return i*e*2/s.components*s.byteLength;case yh:return i*e*3/s.components*s.byteLength;case ui:return i*e*4/s.components*s.byteLength;case Sl:return i*e*4/s.components*s.byteLength;case Aa:case Ea:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ca:case Ra:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case wl:case Al:return Math.max(i,16)*Math.max(e,8)/4;case bl:case Tl:return Math.max(i,8)*Math.max(e,8)/2;case El:case Cl:case Pl:case Il:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Rl:case Pa:case Ll:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Dl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Nl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ul:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Fl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ol:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Bl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case zl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case kl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Vl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Gl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Hl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Wl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Xl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ql:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Yl:case Zl:case $l:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Jl:case Kl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ia:case jl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Hp(i){switch(i){case qn:case mh:return{byteLength:1,components:1};case Cr:case gh:case bi:return{byteLength:2,components:1};case xl:case vl:return{byteLength:2,components:4};case Mi:case _l:case Si:return{byteLength:4,components:1};case _h:case xh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Ke("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function rf(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Xp(i){let e=new WeakMap;function t(o,c){let h=o.array,d=o.usage,x=h.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,h,d),o.onUploadCallback();let m;if(h instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=i.HALF_FLOAT;else if(h instanceof Uint16Array)o.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=i.SHORT;else if(h instanceof Uint32Array)m=i.UNSIGNED_INT;else if(h instanceof Int32Array)m=i.INT;else if(h instanceof Int8Array)m=i.BYTE;else if(h instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:x}}function n(o,c,h){let d=c.array,x=c.updateRanges;if(i.bindBuffer(h,o),x.length===0)i.bufferSubData(h,0,d);else{x.sort((m,y)=>m.start-y.start);let u=0;for(let m=1;m<x.length;m++){let y=x[u],T=x[m];T.start<=y.start+y.count+1?y.count=Math.max(y.count,T.start+T.count-y.start):(++u,x[u]=T)}x.length=u+1;for(let m=0,y=x.length;m<y;m++){let T=x[m];i.bufferSubData(h,T.start*d.BYTES_PER_ELEMENT,d,T.start,T.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let h=e.get(o);if(h===void 0)e.set(o,t(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,o,c),h.version=o.version}}return{get:s,remove:r,update:a}}var qp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yp=`#ifdef USE_ALPHAHASH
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
#endif`,Zp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$p=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jp=`#ifdef USE_AOMAP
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
#endif`,Qp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,em=`#ifdef USE_BATCHING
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
#endif`,tm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,nm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,im=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,sm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,rm=`#ifdef USE_IRIDESCENCE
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
#endif`,am=`#ifdef USE_BUMPMAP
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
#endif`,om=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,lm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,cm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,hm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,um=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,dm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,fm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,pm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,mm=`#define PI 3.141592653589793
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
} // validated`,gm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,_m=`vec3 transformedNormal = objectNormal;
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
#endif`,xm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ym=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Mm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sm="gl_FragColor = linearToOutputTexel( gl_FragColor );",bm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,wm=`#ifdef USE_ENVMAP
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
#endif`,Tm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Am=`#ifdef USE_ENVMAP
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
#endif`,Em=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cm=`#ifdef USE_ENVMAP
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
#endif`,Rm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Pm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Im=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Dm=`#ifdef USE_GRADIENTMAP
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
}`,Nm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Um=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Om=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Bm=`#ifdef USE_ENVMAP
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
#endif`,zm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,km=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Hm=`PhysicalMaterial material;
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
#endif`,Wm=`uniform sampler2D dfgLUT;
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
}`,Xm=`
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
#endif`,qm=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ym=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zm=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,$m=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Jm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Km=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,e0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,t0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,n0=`#if defined( USE_POINTS_UV )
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
#endif`,i0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,s0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,r0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,a0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,o0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,l0=`#ifdef USE_MORPHTARGETS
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
#endif`,c0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,h0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,u0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,d0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,f0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,p0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,m0=`#ifdef USE_NORMALMAP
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
#endif`,g0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,x0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,v0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,y0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,M0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,S0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,b0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,w0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,T0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,A0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,E0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,C0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,R0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,P0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,I0=`float getShadowMask() {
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
}`,L0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,D0=`#ifdef USE_SKINNING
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
#endif`,N0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,U0=`#ifdef USE_SKINNING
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
#endif`,F0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,O0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,B0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,z0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,k0=`#ifdef USE_TRANSMISSION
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
#endif`,V0=`#ifdef USE_TRANSMISSION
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
#endif`,G0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,H0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,W0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,X0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,q0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Y0=`uniform sampler2D t2D;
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
}`,Z0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,J0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,K0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,j0=`#include <common>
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
}`,Q0=`#if DEPTH_PACKING == 3200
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
}`,eg=`#define DISTANCE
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
}`,tg=`#define DISTANCE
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
}`,ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ig=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`uniform float scale;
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
}`,rg=`uniform vec3 diffuse;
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
}`,ag=`#include <common>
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
}`,og=`uniform vec3 diffuse;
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
}`,lg=`#define LAMBERT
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
}`,cg=`#define LAMBERT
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
}`,hg=`#define MATCAP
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
}`,ug=`#define MATCAP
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
}`,dg=`#define NORMAL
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
}`,fg=`#define NORMAL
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
}`,pg=`#define PHONG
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
}`,mg=`#define PHONG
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
}`,gg=`#define STANDARD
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
}`,_g=`#define STANDARD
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
}`,xg=`#define TOON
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
}`,vg=`#define TOON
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
}`,yg=`uniform float size;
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
}`,Mg=`uniform vec3 diffuse;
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
}`,Sg=`#include <common>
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
}`,bg=`uniform vec3 color;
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
}`,wg=`uniform float rotation;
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
}`,Tg=`uniform vec3 diffuse;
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
}`,pt={alphahash_fragment:qp,alphahash_pars_fragment:Yp,alphamap_fragment:Zp,alphamap_pars_fragment:$p,alphatest_fragment:Jp,alphatest_pars_fragment:Kp,aomap_fragment:jp,aomap_pars_fragment:Qp,batching_pars_vertex:em,batching_vertex:tm,begin_vertex:nm,beginnormal_vertex:im,bsdfs:sm,iridescence_fragment:rm,bumpmap_pars_fragment:am,clipping_planes_fragment:om,clipping_planes_pars_fragment:lm,clipping_planes_pars_vertex:cm,clipping_planes_vertex:hm,color_fragment:um,color_pars_fragment:dm,color_pars_vertex:fm,color_vertex:pm,common:mm,cube_uv_reflection_fragment:gm,defaultnormal_vertex:_m,displacementmap_pars_vertex:xm,displacementmap_vertex:vm,emissivemap_fragment:ym,emissivemap_pars_fragment:Mm,colorspace_fragment:Sm,colorspace_pars_fragment:bm,envmap_fragment:wm,envmap_common_pars_fragment:Tm,envmap_pars_fragment:Am,envmap_pars_vertex:Em,envmap_physical_pars_fragment:Bm,envmap_vertex:Cm,fog_vertex:Rm,fog_pars_vertex:Pm,fog_fragment:Im,fog_pars_fragment:Lm,gradientmap_pars_fragment:Dm,lightmap_pars_fragment:Nm,lights_lambert_fragment:Um,lights_lambert_pars_fragment:Fm,lights_pars_begin:Om,lights_toon_fragment:zm,lights_toon_pars_fragment:km,lights_phong_fragment:Vm,lights_phong_pars_fragment:Gm,lights_physical_fragment:Hm,lights_physical_pars_fragment:Wm,lights_fragment_begin:Xm,lights_fragment_maps:qm,lights_fragment_end:Ym,lightprobes_pars_fragment:Zm,logdepthbuf_fragment:$m,logdepthbuf_pars_fragment:Jm,logdepthbuf_pars_vertex:Km,logdepthbuf_vertex:jm,map_fragment:Qm,map_pars_fragment:e0,map_particle_fragment:t0,map_particle_pars_fragment:n0,metalnessmap_fragment:i0,metalnessmap_pars_fragment:s0,morphinstance_vertex:r0,morphcolor_vertex:a0,morphnormal_vertex:o0,morphtarget_pars_vertex:l0,morphtarget_vertex:c0,normal_fragment_begin:h0,normal_fragment_maps:u0,normal_pars_fragment:d0,normal_pars_vertex:f0,normal_vertex:p0,normalmap_pars_fragment:m0,clearcoat_normal_fragment_begin:g0,clearcoat_normal_fragment_maps:_0,clearcoat_pars_fragment:x0,iridescence_pars_fragment:v0,opaque_fragment:y0,packing:M0,premultiplied_alpha_fragment:S0,project_vertex:b0,dithering_fragment:w0,dithering_pars_fragment:T0,roughnessmap_fragment:A0,roughnessmap_pars_fragment:E0,shadowmap_pars_fragment:C0,shadowmap_pars_vertex:R0,shadowmap_vertex:P0,shadowmask_pars_fragment:I0,skinbase_vertex:L0,skinning_pars_vertex:D0,skinning_vertex:N0,skinnormal_vertex:U0,specularmap_fragment:F0,specularmap_pars_fragment:O0,tonemapping_fragment:B0,tonemapping_pars_fragment:z0,transmission_fragment:k0,transmission_pars_fragment:V0,uv_pars_fragment:G0,uv_pars_vertex:H0,uv_vertex:W0,worldpos_vertex:X0,background_vert:q0,background_frag:Y0,backgroundCube_vert:Z0,backgroundCube_frag:$0,cube_vert:J0,cube_frag:K0,depth_vert:j0,depth_frag:Q0,distance_vert:eg,distance_frag:tg,equirect_vert:ng,equirect_frag:ig,linedashed_vert:sg,linedashed_frag:rg,meshbasic_vert:ag,meshbasic_frag:og,meshlambert_vert:lg,meshlambert_frag:cg,meshmatcap_vert:hg,meshmatcap_frag:ug,meshnormal_vert:dg,meshnormal_frag:fg,meshphong_vert:pg,meshphong_frag:mg,meshphysical_vert:gg,meshphysical_frag:_g,meshtoon_vert:xg,meshtoon_frag:vg,points_vert:yg,points_frag:Mg,shadow_vert:Sg,shadow_frag:bg,sprite_vert:wg,sprite_frag:Tg},Ue={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new ke(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new F},probesMax:{value:new F},probesResolution:{value:new F}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new ke(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},Bi={basic:{uniforms:Ln([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.fog]),vertexShader:pt.meshbasic_vert,fragmentShader:pt.meshbasic_frag},lambert:{uniforms:Ln([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,Ue.lights,{emissive:{value:new je(0)},envMapIntensity:{value:1}}]),vertexShader:pt.meshlambert_vert,fragmentShader:pt.meshlambert_frag},phong:{uniforms:Ln([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,Ue.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pt.meshphong_vert,fragmentShader:pt.meshphong_frag},standard:{uniforms:Ln([Ue.common,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.roughnessmap,Ue.metalnessmap,Ue.fog,Ue.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag},toon:{uniforms:Ln([Ue.common,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.gradientmap,Ue.fog,Ue.lights,{emissive:{value:new je(0)}}]),vertexShader:pt.meshtoon_vert,fragmentShader:pt.meshtoon_frag},matcap:{uniforms:Ln([Ue.common,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,{matcap:{value:null}}]),vertexShader:pt.meshmatcap_vert,fragmentShader:pt.meshmatcap_frag},points:{uniforms:Ln([Ue.points,Ue.fog]),vertexShader:pt.points_vert,fragmentShader:pt.points_frag},dashed:{uniforms:Ln([Ue.common,Ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pt.linedashed_vert,fragmentShader:pt.linedashed_frag},depth:{uniforms:Ln([Ue.common,Ue.displacementmap]),vertexShader:pt.depth_vert,fragmentShader:pt.depth_frag},normal:{uniforms:Ln([Ue.common,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,{opacity:{value:1}}]),vertexShader:pt.meshnormal_vert,fragmentShader:pt.meshnormal_frag},sprite:{uniforms:Ln([Ue.sprite,Ue.fog]),vertexShader:pt.sprite_vert,fragmentShader:pt.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pt.background_vert,fragmentShader:pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:pt.backgroundCube_vert,fragmentShader:pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pt.cube_vert,fragmentShader:pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pt.equirect_vert,fragmentShader:pt.equirect_frag},distance:{uniforms:Ln([Ue.common,Ue.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pt.distance_vert,fragmentShader:pt.distance_frag},shadow:{uniforms:Ln([Ue.lights,Ue.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:pt.shadow_vert,fragmentShader:pt.shadow_frag}};Bi.physical={uniforms:Ln([Bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new ke(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new ke},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new ke},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag};var nc={r:0,b:0,g:0},Ag=new zt,af=new st;af.set(-1,0,0,0,1,0,0,0,1);function Eg(i,e,t,n,s,r){let a=new je(0),o=s===!0?0:1,c,h,d=null,x=0,u=null;function m(C){let U=C.isScene===!0?C.background:null;if(U&&U.isTexture){let E=C.backgroundBlurriness>0;U=e.get(U,E)}return U}function y(C){let U=!1,E=m(C);E===null?v(a,o):E&&E.isColor&&(v(E,1),U=!0);let P=i.xr.getEnvironmentBlendMode();P==="additive"?t.buffers.color.setClear(0,0,0,1,r):P==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||U)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function T(C,U){let E=m(U);E&&(E.isCubeTexture||E.mapping===wa)?(h===void 0&&(h=new ft(new ci(1,1,1),new _n({name:"BackgroundCubeMaterial",uniforms:zs(Bi.backgroundCube.uniforms),vertexShader:Bi.backgroundCube.vertexShader,fragmentShader:Bi.backgroundCube.fragmentShader,side:Sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,R,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(h)),h.material.uniforms.envMap.value=E,h.material.uniforms.backgroundBlurriness.value=U.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=U.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ag.makeRotationFromEuler(U.backgroundRotation)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(af),h.material.toneMapped=Mt.getTransfer(E.colorSpace)!==Dt,(d!==E||x!==E.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,d=E,x=E.version,u=i.toneMapping),h.layers.enableAll(),C.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new ft(new $i(2,2),new _n({name:"BackgroundMaterial",uniforms:zs(Bi.background.uniforms),vertexShader:Bi.background.vertexShader,fragmentShader:Bi.background.fragmentShader,side:vs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=U.backgroundIntensity,c.material.toneMapped=Mt.getTransfer(E.colorSpace)!==Dt,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(d!==E||x!==E.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=E,x=E.version,u=i.toneMapping),c.layers.enableAll(),C.unshift(c,c.geometry,c.material,0,0,null))}function v(C,U){C.getRGB(nc,Th(i)),t.buffers.color.setClear(nc.r,nc.g,nc.b,U,r)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(C,U=1){a.set(C),o=U,v(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(C){o=C,v(a,o)},render:y,addToRenderList:T,dispose:_}}function Cg(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(O,q,Q,G,te){let he=!1,oe=x(O,G,Q,q);r!==oe&&(r=oe,h(r.object)),he=m(O,G,Q,te),he&&y(O,G,Q,te),te!==null&&e.update(te,i.ELEMENT_ARRAY_BUFFER),(he||a)&&(a=!1,E(O,q,Q,G),te!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(te).buffer))}function c(){return i.createVertexArray()}function h(O){return i.bindVertexArray(O)}function d(O){return i.deleteVertexArray(O)}function x(O,q,Q,G){let te=G.wireframe===!0,he=n[q.id];he===void 0&&(he={},n[q.id]=he);let oe=O.isInstancedMesh===!0?O.id:0,ve=he[oe];ve===void 0&&(ve={},he[oe]=ve);let ae=ve[Q.id];ae===void 0&&(ae={},ve[Q.id]=ae);let me=ae[te];return me===void 0&&(me=u(c()),ae[te]=me),me}function u(O){let q=[],Q=[],G=[];for(let te=0;te<t;te++)q[te]=0,Q[te]=0,G[te]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:q,enabledAttributes:Q,attributeDivisors:G,object:O,attributes:{},index:null}}function m(O,q,Q,G){let te=r.attributes,he=q.attributes,oe=0,ve=Q.getAttributes();for(let ae in ve)if(ve[ae].location>=0){let _e=te[ae],Te=he[ae];if(Te===void 0&&(ae==="instanceMatrix"&&O.instanceMatrix&&(Te=O.instanceMatrix),ae==="instanceColor"&&O.instanceColor&&(Te=O.instanceColor)),_e===void 0||_e.attribute!==Te||Te&&_e.data!==Te.data)return!0;oe++}return r.attributesNum!==oe||r.index!==G}function y(O,q,Q,G){let te={},he=q.attributes,oe=0,ve=Q.getAttributes();for(let ae in ve)if(ve[ae].location>=0){let _e=he[ae];_e===void 0&&(ae==="instanceMatrix"&&O.instanceMatrix&&(_e=O.instanceMatrix),ae==="instanceColor"&&O.instanceColor&&(_e=O.instanceColor));let Te={};Te.attribute=_e,_e&&_e.data&&(Te.data=_e.data),te[ae]=Te,oe++}r.attributes=te,r.attributesNum=oe,r.index=G}function T(){let O=r.newAttributes;for(let q=0,Q=O.length;q<Q;q++)O[q]=0}function v(O){_(O,0)}function _(O,q){let Q=r.newAttributes,G=r.enabledAttributes,te=r.attributeDivisors;Q[O]=1,G[O]===0&&(i.enableVertexAttribArray(O),G[O]=1),te[O]!==q&&(i.vertexAttribDivisor(O,q),te[O]=q)}function C(){let O=r.newAttributes,q=r.enabledAttributes;for(let Q=0,G=q.length;Q<G;Q++)q[Q]!==O[Q]&&(i.disableVertexAttribArray(Q),q[Q]=0)}function U(O,q,Q,G,te,he,oe){oe===!0?i.vertexAttribIPointer(O,q,Q,te,he):i.vertexAttribPointer(O,q,Q,G,te,he)}function E(O,q,Q,G){T();let te=G.attributes,he=Q.getAttributes(),oe=q.defaultAttributeValues;for(let ve in he){let ae=he[ve];if(ae.location>=0){let me=te[ve];if(me===void 0&&(ve==="instanceMatrix"&&O.instanceMatrix&&(me=O.instanceMatrix),ve==="instanceColor"&&O.instanceColor&&(me=O.instanceColor)),me!==void 0){let _e=me.normalized,Te=me.itemSize,Oe=e.get(me);if(Oe===void 0)continue;let Nt=Oe.buffer,ct=Oe.type,Be=Oe.bytesPerElement,ce=ct===i.INT||ct===i.UNSIGNED_INT||me.gpuType===_l;if(me.isInterleavedBufferAttribute){let pe=me.data,Ae=pe.stride,et=me.offset;if(pe.isInstancedInterleavedBuffer){for(let ze=0;ze<ae.locationSize;ze++)_(ae.location+ze,pe.meshPerAttribute);O.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let ze=0;ze<ae.locationSize;ze++)v(ae.location+ze);i.bindBuffer(i.ARRAY_BUFFER,Nt);for(let ze=0;ze<ae.locationSize;ze++)U(ae.location+ze,Te/ae.locationSize,ct,_e,Ae*Be,(et+Te/ae.locationSize*ze)*Be,ce)}else{if(me.isInstancedBufferAttribute){for(let pe=0;pe<ae.locationSize;pe++)_(ae.location+pe,me.meshPerAttribute);O.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let pe=0;pe<ae.locationSize;pe++)v(ae.location+pe);i.bindBuffer(i.ARRAY_BUFFER,Nt);for(let pe=0;pe<ae.locationSize;pe++)U(ae.location+pe,Te/ae.locationSize,ct,_e,Te*Be,Te/ae.locationSize*pe*Be,ce)}}else if(oe!==void 0){let _e=oe[ve];if(_e!==void 0)switch(_e.length){case 2:i.vertexAttrib2fv(ae.location,_e);break;case 3:i.vertexAttrib3fv(ae.location,_e);break;case 4:i.vertexAttrib4fv(ae.location,_e);break;default:i.vertexAttrib1fv(ae.location,_e)}}}}C()}function P(){I();for(let O in n){let q=n[O];for(let Q in q){let G=q[Q];for(let te in G){let he=G[te];for(let oe in he)d(he[oe].object),delete he[oe];delete G[te]}}delete n[O]}}function R(O){if(n[O.id]===void 0)return;let q=n[O.id];for(let Q in q){let G=q[Q];for(let te in G){let he=G[te];for(let oe in he)d(he[oe].object),delete he[oe];delete G[te]}}delete n[O.id]}function D(O){for(let q in n){let Q=n[q];for(let G in Q){let te=Q[G];if(te[O.id]===void 0)continue;let he=te[O.id];for(let oe in he)d(he[oe].object),delete he[oe];delete te[O.id]}}}function b(O){for(let q in n){let Q=n[q],G=O.isInstancedMesh===!0?O.id:0,te=Q[G];if(te!==void 0){for(let he in te){let oe=te[he];for(let ve in oe)d(oe[ve].object),delete oe[ve];delete te[he]}delete Q[G],Object.keys(Q).length===0&&delete n[q]}}}function I(){B(),a=!0,r!==s&&(r=s,h(r.object))}function B(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:B,dispose:P,releaseStatesOfGeometry:R,releaseStatesOfObject:b,releaseStatesOfProgram:D,initAttributes:T,enableAttribute:v,disableUnusedAttributes:C}}function Rg(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),t.update(h,n,d))}function o(c,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let u=0;for(let m=0;m<d;m++)u+=h[m];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Pg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let D=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(D){return!(D!==ui&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(D){let b=D===bi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(D!==qn&&D!==Si&&!b&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(D){if(D==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=t.precision!==void 0?t.precision:"highp",d=c(h);d!==h&&(Ke("WebGLRenderer:",h,"not supported, using",d,"instead."),h=d);let x=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&u===!1&&Ke("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),T=i.getParameter(i.MAX_TEXTURE_SIZE),v=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),_=i.getParameter(i.MAX_VERTEX_ATTRIBS),C=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),U=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=i.getParameter(i.MAX_SAMPLES),R=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:x,reversedDepthBuffer:u,maxTextures:m,maxVertexTextures:y,maxTextureSize:T,maxCubemapSize:v,maxAttributes:_,maxVertexUniforms:C,maxVaryings:U,maxFragmentUniforms:E,maxSamples:P,samples:R}}function Ig(i){let e=this,t=null,n=0,s=!1,r=!1,a=new gi,o=new st,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(x,u){let m=x.length!==0||u||n!==0||s;return s=u,n=x.length,m},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(x,u){t=d(x,u,0)},this.setState=function(x,u,m){let y=x.clippingPlanes,T=x.clipIntersection,v=x.clipShadows,_=i.get(x);if(!s||y===null||y.length===0||r&&!v)r?d(null):h();else{let C=r?0:n,U=C*4,E=_.clippingState||null;c.value=E,E=d(y,u,U,m);for(let P=0;P!==U;++P)E[P]=t[P];_.clippingState=E,this.numIntersection=T?this.numPlanes:0,this.numPlanes+=C}};function h(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(x,u,m,y){let T=x!==null?x.length:0,v=null;if(T!==0){if(v=c.value,y!==!0||v===null){let _=m+T*4,C=u.matrixWorldInverse;o.getNormalMatrix(C),(v===null||v.length<_)&&(v=new Float32Array(_));for(let U=0,E=m;U!==T;++U,E+=4)a.copy(x[U]).applyMatrix4(C,o),a.normal.toArray(v,E),v[E+3]=a.constant}c.value=v,c.needsUpdate=!0}return e.numPlanes=T,e.numIntersection=0,v}}var Ir=4,Lg=6,Dg=20,Ng=256,La=new Ar,Od=new je,Nh=null,Uh=0,Fh=0,Oh=!1,Ug=new F,ks=new F,sc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Ug}=r;Nh=this._renderer.getRenderTarget(),Uh=this._renderer.getActiveCubeFace(),Fh=this._renderer.getActiveMipmapLevel(),Oh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=kd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=zd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Nh,Uh,Fh),this._renderer.xr.enabled=Oh,e.scissorTest=!1,Pr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ms||e.mapping===Bs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Nh=this._renderer.getRenderTarget(),Uh=this._renderer.getActiveCubeFace(),Fh=this._renderer.getActiveMipmapLevel(),Oh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:wn,minFilter:wn,generateMipmaps:!1,type:bi,format:ui,colorSpace:ea,depthBuffer:!1},s=Bd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Bd(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Fg(r)),this._blurMaterial=Bg(r,e,t),this._ggxMaterial=Og(r,e,t)}return s}_compileMaterial(e){let t=new ft(new Lt,e);this._renderer.compile(t,La)}_sceneToCubeUV(e,t,n,s,r){let c=new Pn(90,1,t,n),h=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],x=this._renderer,u=x.autoClear,m=x.toneMapping;x.getClearColor(Od),x.toneMapping=yi,x.autoClear=!1,x.state.buffers.depth.getReversed()&&(x.setRenderTarget(s),x.clearDepth(),x.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ft(new ci,new un({name:"PMREM.Background",side:Sn,depthWrite:!1,depthTest:!1})));let T=this._backgroundBox,v=T.material,_=!1,C=e.background;C?C.isColor&&(v.color.copy(C),e.background=null,_=!0):(v.color.copy(Od),_=!0);for(let U=0;U<6;U++){let E=U%3;E===0?(c.up.set(0,h[U],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+d[U],r.y,r.z)):E===1?(c.up.set(0,0,h[U]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+d[U],r.z)):(c.up.set(0,h[U],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+d[U]));let P=this._cubeSize;Pr(s,E*P,U>2?P:0,P,P),x.setRenderTarget(s),_&&x.render(T,c),x.render(e,c)}x.toneMapping=m,x.autoClear=u,e.background=C}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ms||e.mapping===Bs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=kd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=zd());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Pr(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,La)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let c=a.uniforms,h=n/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),x=Math.sqrt(h*h-d*d),u=h*1.25,m=x*u,{_lodMax:y}=this,T=this._sizeLods[n],v=3*T*(n>y-Ir?n-y+Ir:0),_=4*(this._cubeSize-T);c.envMap.value=e.texture,c.roughness.value=m,c.mipInt.value=y-t,Pr(r,v,_,3*T,2*T),s.setRenderTarget(r),s.render(o,La),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=y-n,Pr(e,v,_,3*T,2*T),s.setRenderTarget(e),s.render(o,La)}_blur(e,t,n,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(e,r,t,n,a),this._blurPass(r,e,n,n,a)}_blurPass(e,t,n,s,r){let a=this._renderer,o=this._blurMaterial,c=this._lodMeshes[s];c.material=o;let h=o.uniforms;h.envMap.value=e.texture,h.sigma.value=r,h.mipInt.value=this._lodMax-n;let d=this._sizeLods[s],x=3*d*(s>this._lodMax-Ir?s-this._lodMax+Ir:0),u=4*(this._cubeSize-d);Pr(t,x,u,3*d,2*d),a.setRenderTarget(t),a.render(c,La)}};function Fg(i){let e=[],t=[],n=i,s=i-Ir+1+Lg;for(let r=0;r<s;r++){let a=Math.pow(2,n);e.push(a);let o=1/(a-2),c=-o,h=1+o,d=[c,c,h,c,h,h,c,c,h,h,c,h],x=6,u=6,m=3,y=new Float32Array(m*u*x),T=new Float32Array(m*u*x);for(let _=0;_<x;_++){let C=_%3*2/3-1,U=_>2?0:-1,E=[C,U,0,C+2/3,U,0,C+2/3,U+1,0,C,U,0,C+2/3,U+1,0,C,U+1,0];y.set(E,m*u*_);for(let P=0;P<u;P++){let R=d[P*2]*2-1,D=d[P*2+1]*2-1;_===0?ks.set(1,D,R):_===1?ks.set(-R,1,-D):_===2?ks.set(-R,D,1):_===3?ks.set(-1,D,-R):_===4?ks.set(-R,-1,D):ks.set(R,D,-1),ks.toArray(T,(_*u+P)*m)}}let v=new Lt;v.setAttribute("position",new ti(y,m)),v.setAttribute("outputDirection",new ti(T,m)),t.push(new ft(v,null)),n>Ir&&n--}return{lodMeshes:t,sizeLods:e}}function Bd(i,e,t){let n=new Wn(i,e,t);return n.texture.mapping=wa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Pr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Og(i,e,t){return new _n({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Ng,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:oc(),fragmentShader:`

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
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function Bg(i,e,t){return new _n({name:"SphericalGaussianBlur",defines:{SAMPLES:Dg,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:oc(),fragmentShader:`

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
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function zd(){return new _n({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:oc(),fragmentShader:`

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
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function kd(){return new _n({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:oc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fi,depthTest:!1,depthWrite:!1})}function oc(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var rc=class extends Wn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new la(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ci(5,5,5),r=new _n({name:"CubemapFromEquirect",uniforms:zs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Sn,blending:Fi});r.uniforms.tEquirect.value=t;let a=new ft(s,r),o=t.minFilter;return t.minFilter===Ss&&(t.minFilter=wn),new hl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}};function zg(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,m=!1){return u==null?null:m?a(u):r(u)}function r(u){if(u&&u.isTexture){let m=u.mapping;if(m===pl||m===ml)if(e.has(u)){let y=e.get(u).texture;return o(y,u.mapping)}else{let y=u.image;if(y&&y.height>0){let T=new rc(y.height);return T.fromEquirectangularTexture(i,u),e.set(u,T),u.addEventListener("dispose",h),o(T.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let m=u.mapping,y=m===pl||m===ml,T=m===Ms||m===Bs;if(y||T){let v=t.get(u),_=v!==void 0?v.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==_)return n===null&&(n=new sc(i)),v=y?n.fromEquirectangular(u,v):n.fromCubemap(u,v),v.texture.pmremVersion=u.pmremVersion,t.set(u,v),v.texture;if(v!==void 0)return v.texture;{let C=u.image;return y&&C&&C.height>0||T&&C&&c(C)?(n===null&&(n=new sc(i)),v=y?n.fromEquirectangular(u):n.fromCubemap(u),v.texture.pmremVersion=u.pmremVersion,t.set(u,v),u.addEventListener("dispose",d),v.texture):null}}}return u}function o(u,m){return m===pl?u.mapping=Ms:m===ml&&(u.mapping=Bs),u}function c(u){let m=0,y=6;for(let T=0;T<y;T++)u[T]!==void 0&&m++;return m===y}function h(u){let m=u.target;m.removeEventListener("dispose",h);let y=e.get(m);y!==void 0&&(e.delete(m),y.dispose())}function d(u){let m=u.target;m.removeEventListener("dispose",d);let y=t.get(m);y!==void 0&&(t.delete(m),y.dispose())}function x(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:x}}function kg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Is("WebGLRenderer: "+n+" extension not supported."),s}}}function Vg(i,e,t,n){let s={},r=new WeakMap;function a(x){let u=x.target;u.index!==null&&e.remove(u.index);for(let y in u.attributes)e.remove(u.attributes[y]);u.removeEventListener("dispose",a),delete s[u.id];let m=r.get(u);m&&(e.remove(m),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(x,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function c(x){let u=x.attributes;for(let m in u)e.update(u[m],i.ARRAY_BUFFER)}function h(x){let u=[],m=x.index,y=x.attributes.position,T=0;if(y===void 0)return;if(m!==null){let C=m.array;T=m.version;for(let U=0,E=C.length;U<E;U+=3){let P=C[U+0],R=C[U+1],D=C[U+2];u.push(P,R,R,D,D,P)}}else{let C=y.array;T=y.version;for(let U=0,E=C.length/3-1;U<E;U+=3){let P=U+0,R=U+1,D=U+2;u.push(P,R,R,D,D,P)}}let v=new(y.count>=65535?aa:ra)(u,1);v.version=T;let _=r.get(x);_&&e.remove(_),r.set(x,v)}function d(x){let u=r.get(x);if(u){let m=x.index;m!==null&&u.version<m.version&&h(x)}else h(x);return r.get(x)}return{get:o,update:c,getWireframeAttribute:d}}function Gg(i,e,t){let n;function s(x){n=x}let r,a;function o(x){r=x.type,a=x.bytesPerElement}function c(x,u){i.drawElements(n,u,r,x*a),t.update(u,n,1)}function h(x,u,m){m!==0&&(i.drawElementsInstanced(n,u,r,x*a,m),t.update(u,n,m))}function d(x,u,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,x,0,m);let T=0;for(let v=0;v<m;v++)T+=u[v];t.update(T,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=h,this.renderMultiDraw=d}function Hg(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Qe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Wg(i,e,t){let n=new WeakMap,s=new $t;function r(a,o,c){let h=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,x=d!==void 0?d.length:0,u=n.get(o);if(u===void 0||u.count!==x){let I=function(){D.dispose(),n.delete(o),o.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();let m=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,T=o.morphAttributes.color!==void 0,v=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],C=o.morphAttributes.color||[],U=0;m===!0&&(U=1),y===!0&&(U=2),T===!0&&(U=3);let E=o.attributes.position.count*U,P=1;E>e.maxTextureSize&&(P=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);let R=new Float32Array(E*P*4*x),D=new ia(R,E,P,x);D.type=Si,D.needsUpdate=!0;let b=U*4;for(let B=0;B<x;B++){let O=v[B],q=_[B],Q=C[B],G=E*P*4*B;for(let te=0;te<O.count;te++){let he=te*b;m===!0&&(s.fromBufferAttribute(O,te),R[G+he+0]=s.x,R[G+he+1]=s.y,R[G+he+2]=s.z,R[G+he+3]=0),y===!0&&(s.fromBufferAttribute(q,te),R[G+he+4]=s.x,R[G+he+5]=s.y,R[G+he+6]=s.z,R[G+he+7]=0),T===!0&&(s.fromBufferAttribute(Q,te),R[G+he+8]=s.x,R[G+he+9]=s.y,R[G+he+10]=s.z,R[G+he+11]=Q.itemSize===4?s.w:1)}}u={count:x,texture:D,size:new ke(E,P)},n.set(o,u),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let m=0;for(let T=0;T<h.length;T++)m+=h[T];let y=o.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",y),c.getUniforms().setValue(i,"morphTargetInfluences",h)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Xg(i,e,t,n,s){let r=new WeakMap;function a(h){let d=s.render.frame,x=h.geometry,u=e.get(h,x);if(r.get(u)!==d&&(e.update(u),r.set(u,d)),h.isInstancedMesh&&(h.hasEventListener("dispose",c)===!1&&h.addEventListener("dispose",c),r.get(h)!==d&&(t.update(h.instanceMatrix,i.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,i.ARRAY_BUFFER),r.set(h,d))),h.isSkinnedMesh){let m=h.skeleton;r.get(m)!==d&&(m.update(),r.set(m,d))}return u}function o(){r=new WeakMap}function c(h){let d=h.target;d.removeEventListener("dispose",c),n.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}var qg={[oh]:"LINEAR_TONE_MAPPING",[lh]:"REINHARD_TONE_MAPPING",[ch]:"CINEON_TONE_MAPPING",[hh]:"ACES_FILMIC_TONE_MAPPING",[dh]:"AGX_TONE_MAPPING",[fh]:"NEUTRAL_TONE_MAPPING",[uh]:"CUSTOM_TONE_MAPPING"};function Yg(i,e,t,n,s,r){let a=new Wn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,h=new Lt;h.setAttribute("position",new nt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new nt([0,2,0,0,2,0],2));let d=new Jo({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),x=new ft(h,d),u=new Ar(-1,1,1,-1,0,1),m=null,y=null,T=!1,v,_=null,C=[],U=!1;this.setSize=function(E,P){a.setSize(E,P),o!==null&&o.setSize(E,P),c!==null&&c.setSize(E,P);for(let R=0;R<C.length;R++){let D=C[R];D.setSize&&D.setSize(E,P)}},this.setEffects=function(E){C=E,U=C.length>0&&C[0].isRenderPass===!0;let P=a.width,R=a.height;C.length>0&&o===null&&(o=new Wn(P,R,{type:bi,depthBuffer:!1,stencilBuffer:!1}),c=new Wn(P,R,{type:bi,depthBuffer:!1,stencilBuffer:!1}));for(let D=0;D<C.length;D++){let b=C[D];b.setSize&&b.setSize(P,R)}},this.begin=function(E,P){if(T||E.toneMapping===yi&&C.length===0)return!1;if(_=P,P!==null){let R=P.width,D=P.height;(a.width!==R||a.height!==D)&&this.setSize(R,D)}return U===!1&&E.setRenderTarget(a),v=E.toneMapping,E.toneMapping=yi,!0},this.hasRenderPass=function(){return U},this.end=function(E,P){E.toneMapping=v,T=!0;let R=a,D=o;for(let b=0;b<C.length;b++){let I=C[b];I.enabled!==!1&&(I.render(E,D,R,P),I.needsSwap!==!1&&(R=D,D=D===o?c:o))}if(m!==E.outputColorSpace||y!==E.toneMapping){m=E.outputColorSpace,y=E.toneMapping,d.defines={},Mt.getTransfer(m)===Dt&&(d.defines.SRGB_TRANSFER="");let b=qg[y];b&&(d.defines[b]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=R.texture,E.setRenderTarget(_),E.render(x,u),_=null,T=!1},this.isCompositing=function(){return T},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var of=new In,kh=new us(1,1),lf=new ia,cf=new Bo,hf=new la,Vd=[],Gd=[],Hd=new Float32Array(16),Wd=new Float32Array(9),Xd=new Float32Array(4);function Dr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Vd[s];if(r===void 0&&(r=new Float32Array(s),Vd[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function xn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function vn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function lc(i,e){let t=Gd[e];t===void 0&&(t=new Int32Array(e),Gd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Zg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function $g(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xn(t,e))return;i.uniform2fv(this.addr,e),vn(t,e)}}function Jg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(xn(t,e))return;i.uniform3fv(this.addr,e),vn(t,e)}}function Kg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xn(t,e))return;i.uniform4fv(this.addr,e),vn(t,e)}}function jg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),vn(t,e)}else{if(xn(t,n))return;Xd.set(n),i.uniformMatrix2fv(this.addr,!1,Xd),vn(t,n)}}function Qg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),vn(t,e)}else{if(xn(t,n))return;Wd.set(n),i.uniformMatrix3fv(this.addr,!1,Wd),vn(t,n)}}function e_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),vn(t,e)}else{if(xn(t,n))return;Hd.set(n),i.uniformMatrix4fv(this.addr,!1,Hd),vn(t,n)}}function t_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function n_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xn(t,e))return;i.uniform2iv(this.addr,e),vn(t,e)}}function i_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xn(t,e))return;i.uniform3iv(this.addr,e),vn(t,e)}}function s_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xn(t,e))return;i.uniform4iv(this.addr,e),vn(t,e)}}function r_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function a_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xn(t,e))return;i.uniform2uiv(this.addr,e),vn(t,e)}}function o_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xn(t,e))return;i.uniform3uiv(this.addr,e),vn(t,e)}}function l_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xn(t,e))return;i.uniform4uiv(this.addr,e),vn(t,e)}}function c_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(kh.compareFunction=t.isReversedDepthBuffer()?tc:ec,r=kh):r=of,t.setTexture2D(e||r,s)}function h_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||cf,s)}function u_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||hf,s)}function d_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||lf,s)}function f_(i){switch(i){case 5126:return Zg;case 35664:return $g;case 35665:return Jg;case 35666:return Kg;case 35674:return jg;case 35675:return Qg;case 35676:return e_;case 5124:case 35670:return t_;case 35667:case 35671:return n_;case 35668:case 35672:return i_;case 35669:case 35673:return s_;case 5125:return r_;case 36294:return a_;case 36295:return o_;case 36296:return l_;case 35678:case 36198:case 36298:case 36306:case 35682:return c_;case 35679:case 36299:case 36307:return h_;case 35680:case 36300:case 36308:case 36293:return u_;case 36289:case 36303:case 36311:case 36292:return d_}}function p_(i,e){i.uniform1fv(this.addr,e)}function m_(i,e){let t=Dr(e,this.size,2);i.uniform2fv(this.addr,t)}function g_(i,e){let t=Dr(e,this.size,3);i.uniform3fv(this.addr,t)}function __(i,e){let t=Dr(e,this.size,4);i.uniform4fv(this.addr,t)}function x_(i,e){let t=Dr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function v_(i,e){let t=Dr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function y_(i,e){let t=Dr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function M_(i,e){i.uniform1iv(this.addr,e)}function S_(i,e){i.uniform2iv(this.addr,e)}function b_(i,e){i.uniform3iv(this.addr,e)}function w_(i,e){i.uniform4iv(this.addr,e)}function T_(i,e){i.uniform1uiv(this.addr,e)}function A_(i,e){i.uniform2uiv(this.addr,e)}function E_(i,e){i.uniform3uiv(this.addr,e)}function C_(i,e){i.uniform4uiv(this.addr,e)}function R_(i,e,t){let n=this.cache,s=e.length,r=lc(t,s);xn(n,r)||(i.uniform1iv(this.addr,r),vn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=kh:a=of;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function P_(i,e,t){let n=this.cache,s=e.length,r=lc(t,s);xn(n,r)||(i.uniform1iv(this.addr,r),vn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||cf,r[a])}function I_(i,e,t){let n=this.cache,s=e.length,r=lc(t,s);xn(n,r)||(i.uniform1iv(this.addr,r),vn(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||hf,r[a])}function L_(i,e,t){let n=this.cache,s=e.length,r=lc(t,s);xn(n,r)||(i.uniform1iv(this.addr,r),vn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||lf,r[a])}function D_(i){switch(i){case 5126:return p_;case 35664:return m_;case 35665:return g_;case 35666:return __;case 35674:return x_;case 35675:return v_;case 35676:return y_;case 5124:case 35670:return M_;case 35667:case 35671:return S_;case 35668:case 35672:return b_;case 35669:case 35673:return w_;case 5125:return T_;case 36294:return A_;case 36295:return E_;case 36296:return C_;case 35678:case 36198:case 36298:case 36306:case 35682:return R_;case 35679:case 36299:case 36307:return P_;case 35680:case 36300:case 36308:case 36293:return I_;case 36289:case 36303:case 36311:case 36292:return L_}}var Vh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=f_(t.type)}},Gh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=D_(t.type)}},Hh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Bh=/(\w+)(\])?(\[|\.)?/g;function qd(i,e){i.seq.push(e),i.map[e.id]=e}function N_(i,e,t){let n=i.name,s=n.length;for(Bh.lastIndex=0;;){let r=Bh.exec(n),a=Bh.lastIndex,o=r[1],c=r[2]==="]",h=r[3];if(c&&(o=o|0),h===void 0||h==="["&&a+2===s){qd(t,h===void 0?new Vh(o,i,e):new Gh(o,i,e));break}else{let x=t.map[o];x===void 0&&(x=new Hh(o),qd(t,x)),t=x}}}var Lr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);N_(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Yd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var U_=37297,F_=0;function O_(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Zd=new st;function B_(i){Mt._getMatrix(Zd,Mt.workingColorSpace,i);let e=`mat3( ${Zd.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(i)){case ta:return[e,"LinearTransferOETF"];case Dt:return[e,"sRGBTransferOETF"];default:return Ke("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function $d(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+O_(i.getShaderSource(e),o)}else return r}function z_(i,e){let t=B_(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var k_={[oh]:"Linear",[lh]:"Reinhard",[ch]:"Cineon",[hh]:"ACESFilmic",[dh]:"AgX",[fh]:"Neutral",[uh]:"Custom"};function V_(i,e){let t=k_[e];return t===void 0?(Ke("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ic=new F;function G_(){Mt.getLuminanceCoefficients(ic);let i=ic.x.toFixed(4),e=ic.y.toFixed(4),t=ic.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function H_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Na).join(`
`)}function W_(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function X_(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Na(i){return i!==""}function Jd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Kd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var q_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wh(i){return i.replace(q_,Z_)}var Y_=new Map;function Z_(i,e){let t=pt[e];if(t===void 0){let n=Y_.get(e);if(n!==void 0)t=pt[n],Ke('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Wh(t)}var $_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jd(i){return i.replace($_,J_)}function J_(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qd(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var K_={[ba]:"SHADOWMAP_TYPE_PCF",[Er]:"SHADOWMAP_TYPE_VSM"};function j_(i){return K_[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Q_={[Ms]:"ENVMAP_TYPE_CUBE",[Bs]:"ENVMAP_TYPE_CUBE",[wa]:"ENVMAP_TYPE_CUBE_UV"};function ex(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":Q_[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var tx={[Bs]:"ENVMAP_MODE_REFRACTION"};function nx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":tx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ix={[fl]:"ENVMAP_BLENDING_MULTIPLY",[gd]:"ENVMAP_BLENDING_MIX",[_d]:"ENVMAP_BLENDING_ADD"};function sx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":ix[i.combine]||"ENVMAP_BLENDING_NONE"}function rx(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function ax(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=j_(t),h=ex(t),d=nx(t),x=sx(t),u=rx(t),m=H_(t),y=W_(r),T=s.createProgram(),v,_,C=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Na).join(`
`),v.length>0&&(v+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Na).join(`
`),_.length>0&&(_+=`
`)):(v=[Qd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Na).join(`
`),_=[Qd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMap?"#define "+x:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==yi?"#define TONE_MAPPING":"",t.toneMapping!==yi?pt.tonemapping_pars_fragment:"",t.toneMapping!==yi?V_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",pt.colorspace_pars_fragment,z_("linearToOutputTexel",t.outputColorSpace),G_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Na).join(`
`)),a=Wh(a),a=Jd(a,t),a=Kd(a,t),o=Wh(o),o=Jd(o,t),o=Kd(o,t),a=jd(a),o=jd(o),t.isRawShaderMaterial!==!0&&(C=`#version 300 es
`,v=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,_=["#define varying in",t.glslVersion===bh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===bh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let U=C+v+a,E=C+_+o,P=Yd(s,s.VERTEX_SHADER,U),R=Yd(s,s.FRAGMENT_SHADER,E);s.attachShader(T,P),s.attachShader(T,R),t.index0AttributeName!==void 0?s.bindAttribLocation(T,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(T,0,"position"),s.linkProgram(T);function D(O){if(i.debug.checkShaderErrors){let q=s.getProgramInfoLog(T)||"",Q=s.getShaderInfoLog(P)||"",G=s.getShaderInfoLog(R)||"",te=q.trim(),he=Q.trim(),oe=G.trim(),ve=!0,ae=!0;if(s.getProgramParameter(T,s.LINK_STATUS)===!1)if(ve=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,T,P,R);else{let me=$d(s,P,"vertex"),_e=$d(s,R,"fragment");Qe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(T,s.VALIDATE_STATUS)+`

Material Name: `+O.name+`
Material Type: `+O.type+`

Program Info Log: `+te+`
`+me+`
`+_e)}else te!==""?Ke("WebGLProgram: Program Info Log:",te):(he===""||oe==="")&&(ae=!1);ae&&(O.diagnostics={runnable:ve,programLog:te,vertexShader:{log:he,prefix:v},fragmentShader:{log:oe,prefix:_}})}s.deleteShader(P),s.deleteShader(R),b=new Lr(s,T),I=X_(s,T)}let b;this.getUniforms=function(){return b===void 0&&D(this),b};let I;this.getAttributes=function(){return I===void 0&&D(this),I};let B=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return B===!1&&(B=s.getProgramParameter(T,U_)),B},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(T),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=F_++,this.cacheKey=e,this.usedTimes=1,this.program=T,this.vertexShader=P,this.fragmentShader=R,this}var ox=0,Xh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new qh(e),t.set(e,n)),n}},qh=class{constructor(e){this.id=ox++,this.code=e,this.usedTimes=0}};function lx(i){return i===ws||i===Pa||i===Ia}function cx(i,e,t,n,s,r){let a=new xr,o=new Xh,c=new Set,h=[],d=new Map,x=n.logarithmicDepthBuffer,u=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(b){return c.add(b),b===0?"uv":`uv${b}`}function T(b,I,B,O,q,Q){let G=O.fog,te=q.geometry,he=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?O.environment:null,oe=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,ve=e.get(b.envMap||he,oe),ae=ve&&ve.mapping===wa?ve.image.height:null,me=m[b.type];b.precision!==null&&(u=n.getMaxPrecision(b.precision),u!==b.precision&&Ke("WebGLProgram.getParameters:",b.precision,"not supported, using",u,"instead."));let _e=te.morphAttributes.position||te.morphAttributes.normal||te.morphAttributes.color,Te=_e!==void 0?_e.length:0,Oe=0;te.morphAttributes.position!==void 0&&(Oe=1),te.morphAttributes.normal!==void 0&&(Oe=2),te.morphAttributes.color!==void 0&&(Oe=3);let Nt,ct,Be,ce;if(me){let ye=Bi[me];Nt=ye.vertexShader,ct=ye.fragmentShader}else{Nt=b.vertexShader,ct=b.fragmentShader;let ye=o.getVertexShaderStage(b),At=o.getFragmentShaderStage(b);o.update(b,ye,At),Be=ye.id,ce=At.id}let pe=i.getRenderTarget(),Ae=i.state.buffers.depth.getReversed(),et=q.isInstancedMesh===!0,ze=q.isBatchedMesh===!0,ut=!!b.map,nn=!!b.matcap,ot=!!ve,vt=!!b.aoMap,mt=!!b.lightMap,dt=!!b.bumpMap&&b.wireframe===!1,Tt=!!b.normalMap,Kt=!!b.displacementMap,bn=!!b.emissiveMap,Vt=!!b.metalnessMap,Pt=!!b.roughnessMap,H=b.anisotropy>0,Ct=b.clearcoat>0,bt=b.dispersion>0,N=b.retroreflectivity>0,M=b.iridescence>0,Z=b.sheen>0,j=b.transmission>0,re=H&&!!b.anisotropyMap,Me=Ct&&!!b.clearcoatMap,we=Ct&&!!b.clearcoatNormalMap,le=Ct&&!!b.clearcoatRoughnessMap,fe=M&&!!b.iridescenceMap,Ee=M&&!!b.iridescenceThicknessMap,He=Z&&!!b.sheenColorMap,Re=Z&&!!b.sheenRoughnessMap,Ce=!!b.specularMap,Ye=!!b.specularColorMap,Je=!!b.specularIntensityMap,it=j&&!!b.transmissionMap,V=j&&!!b.thicknessMap,Pe=!!b.gradientMap,de=!!b.alphaMap,be=b.alphaTest>0,Ne=!!b.alphaHash,xe=!!b.extensions,Ze=yi;b.toneMapped&&(pe===null||pe.isXRRenderTarget===!0)&&(Ze=i.toneMapping);let qe={shaderID:me,shaderType:b.type,shaderName:b.name,vertexShader:Nt,fragmentShader:ct,defines:b.defines,customVertexShaderID:Be,customFragmentShaderID:ce,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:u,batching:ze,batchingColor:ze&&q._colorsTexture!==null,instancing:et,instancingColor:et&&q.instanceColor!==null,instancingMorph:et&&q.morphTexture!==null,outputColorSpace:pe===null?i.outputColorSpace:pe.isXRRenderTarget===!0?pe.texture.colorSpace:Mt.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:ut,matcap:nn,envMap:ot,envMapMode:ot&&ve.mapping,envMapCubeUVHeight:ae,aoMap:vt,lightMap:mt,bumpMap:dt,normalMap:Tt,displacementMap:Kt,emissiveMap:bn,normalMapObjectSpace:Tt&&b.normalMapType===yd,normalMapTangentSpace:Tt&&b.normalMapType===Ql,packedNormalMap:Tt&&b.normalMapType===Ql&&lx(b.normalMap.format),metalnessMap:Vt,roughnessMap:Pt,anisotropy:H,anisotropyMap:re,clearcoat:Ct,clearcoatMap:Me,clearcoatNormalMap:we,clearcoatRoughnessMap:le,dispersion:bt,retroreflection:N,iridescence:M,iridescenceMap:fe,iridescenceThicknessMap:Ee,sheen:Z,sheenColorMap:He,sheenRoughnessMap:Re,specularMap:Ce,specularColorMap:Ye,specularIntensityMap:Je,transmission:j,transmissionMap:it,thicknessMap:V,gradientMap:Pe,opaque:b.transparent===!1&&b.blending===ys&&b.alphaToCoverage===!1,alphaMap:de,alphaTest:be,alphaHash:Ne,combine:b.combine,mapUv:ut&&y(b.map.channel),aoMapUv:vt&&y(b.aoMap.channel),lightMapUv:mt&&y(b.lightMap.channel),bumpMapUv:dt&&y(b.bumpMap.channel),normalMapUv:Tt&&y(b.normalMap.channel),displacementMapUv:Kt&&y(b.displacementMap.channel),emissiveMapUv:bn&&y(b.emissiveMap.channel),metalnessMapUv:Vt&&y(b.metalnessMap.channel),roughnessMapUv:Pt&&y(b.roughnessMap.channel),anisotropyMapUv:re&&y(b.anisotropyMap.channel),clearcoatMapUv:Me&&y(b.clearcoatMap.channel),clearcoatNormalMapUv:we&&y(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:le&&y(b.clearcoatRoughnessMap.channel),iridescenceMapUv:fe&&y(b.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&y(b.iridescenceThicknessMap.channel),sheenColorMapUv:He&&y(b.sheenColorMap.channel),sheenRoughnessMapUv:Re&&y(b.sheenRoughnessMap.channel),specularMapUv:Ce&&y(b.specularMap.channel),specularColorMapUv:Ye&&y(b.specularColorMap.channel),specularIntensityMapUv:Je&&y(b.specularIntensityMap.channel),transmissionMapUv:it&&y(b.transmissionMap.channel),thicknessMapUv:V&&y(b.thicknessMap.channel),alphaMapUv:de&&y(b.alphaMap.channel),vertexTangents:!!te.attributes.tangent&&(Tt||H),vertexNormals:!!te.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!te.attributes.color&&te.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!te.attributes.uv&&(ut||de),fog:!!G,useFog:b.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||te.attributes.normal===void 0&&Tt===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:x,reversedDepthBuffer:Ae,skinning:q.isSkinnedMesh===!0,hasPositionAttribute:te.attributes.position!==void 0,morphTargets:te.morphAttributes.position!==void 0,morphNormals:te.morphAttributes.normal!==void 0,morphColors:te.morphAttributes.color!==void 0,morphTargetsCount:Te,morphTextureStride:Oe,numSunLights:I.sun.length,numDirLights:I.directional.length,numPointLights:I.point.length,numSpotLights:I.spot.length,numSpotLightMaps:I.spotLightMap.length,numRectAreaLights:I.rectArea.length,numHemiLights:I.hemi.length,numSunLightShadows:I.sunShadowMap.length,numDirLightShadows:I.directionalShadowMap.length,numPointLightShadows:I.pointShadowMap.length,numSpotLightShadows:I.spotShadowMap.length,numSpotLightShadowsWithMaps:I.numSpotLightShadowsWithMaps,numLightProbes:I.numLightProbes,numLightProbeGrids:Q.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&B.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ze,decodeVideoTexture:ut&&b.map.isVideoTexture===!0&&Mt.getTransfer(b.map.colorSpace)===Dt,decodeVideoTextureEmissive:bn&&b.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(b.emissiveMap.colorSpace)===Dt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Xn,flipSided:b.side===Sn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:xe&&b.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(xe&&b.extensions.multiDraw===!0||ze)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return qe.vertexUv1s=c.has(1),qe.vertexUv2s=c.has(2),qe.vertexUv3s=c.has(3),c.clear(),qe}function v(b){let I=[];if(b.shaderID?I.push(b.shaderID):(I.push(b.customVertexShaderID),I.push(b.customFragmentShaderID)),b.defines!==void 0)for(let B in b.defines)I.push(B),I.push(b.defines[B]);return b.isRawShaderMaterial===!1&&(_(I,b),C(I,b),I.push(i.outputColorSpace)),I.push(b.customProgramCacheKey),I.join()}function _(b,I){b.push(I.precision),b.push(I.outputColorSpace),b.push(I.envMapMode),b.push(I.envMapCubeUVHeight),b.push(I.mapUv),b.push(I.alphaMapUv),b.push(I.lightMapUv),b.push(I.aoMapUv),b.push(I.bumpMapUv),b.push(I.normalMapUv),b.push(I.displacementMapUv),b.push(I.emissiveMapUv),b.push(I.metalnessMapUv),b.push(I.roughnessMapUv),b.push(I.anisotropyMapUv),b.push(I.clearcoatMapUv),b.push(I.clearcoatNormalMapUv),b.push(I.clearcoatRoughnessMapUv),b.push(I.iridescenceMapUv),b.push(I.iridescenceThicknessMapUv),b.push(I.sheenColorMapUv),b.push(I.sheenRoughnessMapUv),b.push(I.specularMapUv),b.push(I.specularColorMapUv),b.push(I.specularIntensityMapUv),b.push(I.transmissionMapUv),b.push(I.thicknessMapUv),b.push(I.combine),b.push(I.fogExp2),b.push(I.sizeAttenuation),b.push(I.morphTargetsCount),b.push(I.morphAttributeCount),b.push(I.numSunLights),b.push(I.numDirLights),b.push(I.numPointLights),b.push(I.numSpotLights),b.push(I.numSpotLightMaps),b.push(I.numHemiLights),b.push(I.numRectAreaLights),b.push(I.numSunLightShadows),b.push(I.numDirLightShadows),b.push(I.numPointLightShadows),b.push(I.numSpotLightShadows),b.push(I.numSpotLightShadowsWithMaps),b.push(I.numLightProbes),b.push(I.shadowMapType),b.push(I.toneMapping),b.push(I.numClippingPlanes),b.push(I.numClipIntersection),b.push(I.depthPacking)}function C(b,I){a.disableAll(),I.instancing&&a.enable(0),I.instancingColor&&a.enable(1),I.instancingMorph&&a.enable(2),I.matcap&&a.enable(3),I.envMap&&a.enable(4),I.normalMapObjectSpace&&a.enable(5),I.normalMapTangentSpace&&a.enable(6),I.clearcoat&&a.enable(7),I.iridescence&&a.enable(8),I.alphaTest&&a.enable(9),I.vertexColors&&a.enable(10),I.vertexAlphas&&a.enable(11),I.vertexUv1s&&a.enable(12),I.vertexUv2s&&a.enable(13),I.vertexUv3s&&a.enable(14),I.vertexTangents&&a.enable(15),I.anisotropy&&a.enable(16),I.alphaHash&&a.enable(17),I.batching&&a.enable(18),I.dispersion&&a.enable(19),I.retroreflection&&a.enable(24),I.batchingColor&&a.enable(20),I.gradientMap&&a.enable(21),I.packedNormalMap&&a.enable(22),I.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),I.fog&&a.enable(0),I.useFog&&a.enable(1),I.flatShading&&a.enable(2),I.logarithmicDepthBuffer&&a.enable(3),I.reversedDepthBuffer&&a.enable(4),I.skinning&&a.enable(5),I.morphTargets&&a.enable(6),I.morphNormals&&a.enable(7),I.morphColors&&a.enable(8),I.premultipliedAlpha&&a.enable(9),I.shadowMapEnabled&&a.enable(10),I.doubleSided&&a.enable(11),I.flipSided&&a.enable(12),I.useDepthPacking&&a.enable(13),I.dithering&&a.enable(14),I.transmission&&a.enable(15),I.sheen&&a.enable(16),I.opaque&&a.enable(17),I.pointsUvs&&a.enable(18),I.decodeVideoTexture&&a.enable(19),I.decodeVideoTextureEmissive&&a.enable(20),I.alphaToCoverage&&a.enable(21),I.numLightProbeGrids>0&&a.enable(22),I.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function U(b){let I=m[b.type],B;if(I){let O=Bi[I];B=Nd.clone(O.uniforms)}else B=b.uniforms;return B}function E(b,I){let B=d.get(I);return B!==void 0?++B.usedTimes:(B=new ax(i,I,b,s),h.push(B),d.set(I,B)),B}function P(b){if(--b.usedTimes===0){let I=h.indexOf(b);h[I]=h[h.length-1],h.pop(),d.delete(b.cacheKey),b.destroy()}}function R(b){o.remove(b)}function D(){o.dispose()}return{getParameters:T,getProgramCacheKey:v,getUniforms:U,acquireProgram:E,releaseProgram:P,releaseShaderCache:R,programs:h,dispose:D}}function hx(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function ux(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function ef(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function tf(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let m=0;return u.isInstancedMesh&&(m+=2),u.isSkinnedMesh&&(m+=1),m}function o(u,m,y,T,v,_){let C=i[e];return C===void 0?(C={id:u.id,object:u,geometry:m,material:y,materialVariant:a(u),groupOrder:T,renderOrder:u.renderOrder,z:v,group:_},i[e]=C):(C.id=u.id,C.object=u,C.geometry=m,C.material=y,C.materialVariant=a(u),C.groupOrder=T,C.renderOrder=u.renderOrder,C.z=v,C.group=_),e++,C}function c(u,m,y,T,v,_,C){C.reversedDepth===!0&&(v=-v);let U=o(u,m,y,T,v,_);y.transmission>0?n.push(U):y.transparent===!0?s.push(U):t.push(U)}function h(u,m,y,T,v,_){let C=o(u,m,y,T,v,_);y.transmission>0?n.unshift(C):y.transparent===!0?s.unshift(C):t.unshift(C)}function d(u,m){t.length>1&&t.sort(u||ux),n.length>1&&n.sort(m||ef),s.length>1&&s.sort(m||ef)}function x(){for(let u=e,m=i.length;u<m;u++){let y=i[u];if(y.id===null)break;y.id=null,y.object=null,y.geometry=null,y.material=null,y.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:h,finish:x,sort:d}}function dx(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new tf,i.set(n,[a])):s>=r.length?(a=new tf,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function fx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new je};break;case"SpotLight":t={position:new F,direction:new F,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new je,groundColor:new je};break;case"RectAreaLight":t={color:new je,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function px(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var mx=0;function gx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function _x(i){let e=new fx,t=px(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new F);let s=new F,r=new zt,a=new zt;function o(h){let d=0,x=0,u=0;for(let q=0;q<9;q++)n.probe[q].set(0,0,0);let m=0,y=0,T=0,v=0,_=0,C=0,U=0,E=0,P=0,R=0,D=0,b=0,I=0,B=0;h.sort(gx);for(let q=0,Q=h.length;q<Q;q++){let G=h[q],te=G.color,he=G.intensity,oe=G.distance,ve=null;if(G.shadow&&G.shadow.map&&(G.shadow.map.texture.format===ws?ve=G.shadow.map.texture:ve=G.shadow.map.depthTexture||G.shadow.map.texture),G.isAmbientLight)d+=te.r*he,x+=te.g*he,u+=te.b*he;else if(G.isLightProbe){for(let ae=0;ae<9;ae++)n.probe[ae].addScaledVector(G.sh.coefficients[ae],he);B++}else if(G.isSunLight){let ae=e.get(G);if(ae.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){let me=G.shadow,_e=t.get(G);_e.shadowIntensity=me.intensity,_e.shadowBias=me.bias,_e.shadowNormalBias=me.normalBias,_e.shadowRadius=me.radius,_e.shadowMapSize.copy(me.mapSize).multiply(me.getFrameExtents()),n.sunShadow[y]=_e,n.sunShadowMap[y]=ve;let Te=me.getViewportCount();for(let Oe=0;Oe<Te;Oe++)n.sunShadowMatrix[T+Oe]=me.getMatrix(Oe),n.sunShadowCascade[T+Oe]=me._cascadeData[Oe];T+=Te,y++}n.sun[m]=ae,m++}else if(G.isDirectionalLight){let ae=e.get(G);if(ae.color.copy(G.color).multiplyScalar(G.intensity),G.castShadow){let me=G.shadow,_e=t.get(G);_e.shadowIntensity=me.intensity,_e.shadowBias=me.bias,_e.shadowNormalBias=me.normalBias,_e.shadowRadius=me.radius,_e.shadowMapSize=me.mapSize,n.directionalShadow[v]=_e,n.directionalShadowMap[v]=ve,n.directionalShadowMatrix[v]=G.shadow.matrix,P++}n.directional[v]=ae,v++}else if(G.isSpotLight){let ae=e.get(G);ae.position.setFromMatrixPosition(G.matrixWorld),ae.color.copy(te).multiplyScalar(he),ae.distance=oe,ae.coneCos=Math.cos(G.angle),ae.penumbraCos=Math.cos(G.angle*(1-G.penumbra)),ae.decay=G.decay,n.spot[C]=ae;let me=G.shadow;if(G.map&&(n.spotLightMap[b]=G.map,b++,me.updateMatrices(G),G.castShadow&&I++),n.spotLightMatrix[C]=me.matrix,G.castShadow){let _e=t.get(G);_e.shadowIntensity=me.intensity,_e.shadowBias=me.bias,_e.shadowNormalBias=me.normalBias,_e.shadowRadius=me.radius,_e.shadowMapSize=me.mapSize,n.spotShadow[C]=_e,n.spotShadowMap[C]=ve,D++}C++}else if(G.isRectAreaLight){let ae=e.get(G);ae.color.copy(te).multiplyScalar(he),ae.halfWidth.set(G.width*.5,0,0),ae.halfHeight.set(0,G.height*.5,0),n.rectArea[U]=ae,U++}else if(G.isPointLight){let ae=e.get(G);if(ae.color.copy(G.color).multiplyScalar(G.intensity),ae.distance=G.distance,ae.decay=G.decay,G.castShadow){let me=G.shadow,_e=t.get(G);_e.shadowIntensity=me.intensity,_e.shadowBias=me.bias,_e.shadowNormalBias=me.normalBias,_e.shadowRadius=me.radius,_e.shadowMapSize=me.mapSize,_e.shadowCameraNear=me.camera.near,_e.shadowCameraFar=me.camera.far,n.pointShadow[_]=_e,n.pointShadowMap[_]=ve,n.pointShadowMatrix[_]=G.shadow.matrix,R++}n.point[_]=ae,_++}else if(G.isHemisphereLight){let ae=e.get(G);ae.skyColor.copy(G.color).multiplyScalar(he),ae.groundColor.copy(G.groundColor).multiplyScalar(he),n.hemi[E]=ae,E++}}U>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ue.LTC_FLOAT_1,n.rectAreaLTC2=Ue.LTC_FLOAT_2):(n.rectAreaLTC1=Ue.LTC_HALF_1,n.rectAreaLTC2=Ue.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=x,n.ambient[2]=u;let O=n.hash;(O.sunLength!==m||O.directionalLength!==v||O.pointLength!==_||O.spotLength!==C||O.rectAreaLength!==U||O.hemiLength!==E||O.numSunShadows!==y||O.numDirectionalShadows!==P||O.numPointShadows!==R||O.numSpotShadows!==D||O.numSpotMaps!==b||O.numLightProbes!==B)&&(n.sun.length=m,n.directional.length=v,n.spot.length=C,n.rectArea.length=U,n.point.length=_,n.hemi.length=E,n.sunShadow.length=y,n.sunShadowMap.length=y,n.sunShadowMatrix.length=T,n.sunShadowCascade.length=T,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.directionalShadowMatrix.length=P,n.pointShadow.length=R,n.pointShadowMap.length=R,n.pointShadowMatrix.length=R,n.spotShadow.length=D,n.spotShadowMap.length=D,n.spotLightMatrix.length=D+b-I,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=I,n.numLightProbes=B,O.sunLength=m,O.directionalLength=v,O.pointLength=_,O.spotLength=C,O.rectAreaLength=U,O.hemiLength=E,O.numSunShadows=y,O.numDirectionalShadows=P,O.numPointShadows=R,O.numSpotShadows=D,O.numSpotMaps=b,O.numLightProbes=B,n.version=mx++)}function c(h,d){let x=0,u=0,m=0,y=0,T=0,v=0,_=d.matrixWorldInverse;for(let C=0,U=h.length;C<U;C++){let E=h[C];if(E.isSunLight){let P=n.sun[x];P.direction.setFromMatrixPosition(E.matrixWorld),P.direction.transformDirection(_),x++}else if(E.isDirectionalLight){let P=n.directional[u];P.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(_),u++}else if(E.isSpotLight){let P=n.spot[y];P.position.setFromMatrixPosition(E.matrixWorld),P.position.applyMatrix4(_),P.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(_),y++}else if(E.isRectAreaLight){let P=n.rectArea[T];P.position.setFromMatrixPosition(E.matrixWorld),P.position.applyMatrix4(_),a.identity(),r.copy(E.matrixWorld),r.premultiply(_),a.extractRotation(r),P.halfWidth.set(E.width*.5,0,0),P.halfHeight.set(0,E.height*.5,0),P.halfWidth.applyMatrix4(a),P.halfHeight.applyMatrix4(a),T++}else if(E.isPointLight){let P=n.point[m];P.position.setFromMatrixPosition(E.matrixWorld),P.position.applyMatrix4(_),m++}else if(E.isHemisphereLight){let P=n.hemi[v];P.direction.setFromMatrixPosition(E.matrixWorld),P.direction.transformDirection(_),v++}}}return{setup:o,setupView:c,state:n}}function nf(i){let e=new _x(i),t=[],n=[],s=[];function r(u){x.camera=u,t.length=0,n.length=0,s.length=0}function a(u){t.push(u)}function o(u){n.push(u)}function c(u){s.push(u)}function h(){e.setup(t)}function d(u){e.setupView(t,u)}let x={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:x,setupLights:h,setupLightsView:d,pushLight:a,pushShadow:o,pushLightProbeGrid:c}}function xx(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new nf(i),e.set(s,[o])):r>=a.length?(o=new nf(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var vx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yx=`uniform sampler2D shadow_pass;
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
}`,Mx=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Sx=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],sf=new zt,Da=new F,zh=new F;function bx(i,e,t){let n=new yr,s=new ke,r=new ke,a=new $t,o=new Ko,c=new jo,h={},d=t.maxTextureSize,x={[vs]:Sn,[Sn]:vs,[Xn]:Xn},u=new _n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ke},radius:{value:4}},vertexShader:vx,fragmentShader:yx}),m=u.clone();m.defines.HORIZONTAL_PASS=1;let y=new Lt;y.setAttribute("position",new ti(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let T=new ft(y,u),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ba;let _=this.type;this.render=function(R,D,b){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||R.length===0)return;this.type===Ku&&(Ke("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ba);let I=i.getRenderTarget(),B=i.getActiveCubeFace(),O=i.getActiveMipmapLevel(),q=i.state;q.setBlending(Fi),q.buffers.depth.getReversed()===!0?q.buffers.color.setClear(0,0,0,0):q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let Q=_!==this.type;Q&&D.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(te=>te.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,te=R.length;G<te;G++){let he=R[G],oe=he.shadow;if(oe===void 0){Ke("WebGLShadowMap:",he,"has no shadow.");continue}if(oe.autoUpdate===!1&&oe.needsUpdate===!1)continue;s.copy(oe.mapSize);let ve=oe.getFrameExtents();s.multiply(ve),r.copy(oe.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/ve.x),s.x=r.x*ve.x,oe.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/ve.y),s.y=r.y*ve.y,oe.mapSize.y=r.y));let ae=i.state.buffers.depth.getReversed();if(oe.camera._reversedDepth=ae,oe.map===null||Q===!0){if(oe.map!==null&&(oe.map.depthTexture!==null&&(oe.map.depthTexture.dispose(),oe.map.depthTexture=null),oe.map.dispose()),this.type===Er){if(he.isPointLight){Ke("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}oe.map=new Wn(s.x,s.y,{format:ws,type:bi,minFilter:wn,magFilter:wn,generateMipmaps:!1}),oe.map.texture.name=he.name+".shadowMap",oe.map.depthTexture=new us(s.x,s.y,Si),oe.map.depthTexture.name=he.name+".shadowMapDepth",oe.map.depthTexture.format=Li,oe.map.depthTexture.compareFunction=null,oe.map.depthTexture.minFilter=Mn,oe.map.depthTexture.magFilter=Mn}else he.isPointLight?(oe.map=new rc(s.x),oe.map.depthTexture=new Ho(s.x,Mi)):(oe.map=new Wn(s.x,s.y),oe.map.depthTexture=new us(s.x,s.y,Mi)),oe.map.depthTexture.name=he.name+".shadowMap",oe.map.depthTexture.format=Li,this.type===ba?(oe.map.depthTexture.compareFunction=ae?tc:ec,oe.map.depthTexture.minFilter=wn,oe.map.depthTexture.magFilter=wn):(oe.map.depthTexture.compareFunction=null,oe.map.depthTexture.minFilter=Mn,oe.map.depthTexture.magFilter=Mn);oe.camera.updateProjectionMatrix()}oe.map.isWebGLCubeRenderTarget!==!0&&(oe.map.width!==s.x||oe.map.height!==s.y)&&oe.map.setSize(s.x,s.y);let me=oe.map.isWebGLCubeRenderTarget?6:oe.getViewportCount();he.isPointLight!==!0&&oe.updateMatrices(he,b);for(let _e=0;_e<me;_e++){let Te=oe.getCamera(_e);if(he.isPointLight){let Oe=oe.camera,Nt=oe.matrix,ct=he.distance||Oe.far;ct!==Oe.far&&(Oe.far=ct,Oe.updateProjectionMatrix()),Da.setFromMatrixPosition(he.matrixWorld),Oe.position.copy(Da),zh.copy(Oe.position),zh.add(Mx[_e]),Oe.up.copy(Sx[_e]),Oe.lookAt(zh),Oe.updateMatrixWorld(),Nt.makeTranslation(-Da.x,-Da.y,-Da.z),sf.multiplyMatrices(Oe.projectionMatrix,Oe.matrixWorldInverse),oe._frustum.setFromProjectionMatrix(sf,Oe.coordinateSystem,Oe.reversedDepth)}if(oe.map.isWebGLCubeRenderTarget)i.setRenderTarget(oe.map,_e),i.clear();else{_e===0&&(i.setRenderTarget(oe.map),i.clear());let Oe=oe.getViewport(_e);a.set(r.x*Oe.x,r.y*Oe.y,r.x*Oe.z,r.y*Oe.w),q.viewport(a)}n=oe.getFrustum(_e),E(D,b,Te,he,this.type)}oe.isPointLightShadow!==!0&&this.type===Er&&C(oe,b),oe.needsUpdate=!1}_=this.type,v.needsUpdate=!1,i.setRenderTarget(I,B,O)};function C(R,D){let b=e.update(T);u.defines.VSM_SAMPLES!==R.blurSamples&&(u.defines.VSM_SAMPLES=R.blurSamples,m.defines.VSM_SAMPLES=R.blurSamples,u.needsUpdate=!0,m.needsUpdate=!0),R.mapPass===null?R.mapPass=new Wn(s.x,s.y,{format:ws,type:bi}):(R.mapPass.width!==R.map.width||R.mapPass.height!==R.map.height)&&R.mapPass.setSize(R.map.width,R.map.height),u.uniforms.shadow_pass.value=R.map.depthTexture,u.uniforms.resolution.value.set(R.map.width,R.map.height),u.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(D,null,b,u,T,null),m.uniforms.shadow_pass.value=R.mapPass.texture,m.uniforms.resolution.value.set(R.map.width,R.map.height),m.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(D,null,b,m,T,null)}function U(R,D,b,I){let B=null,O=b.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(O!==void 0)B=O;else if(B=b.isPointLight===!0?c:o,i.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0||D.alphaToCoverage===!0){let q=B.uuid,Q=D.uuid,G=h[q];G===void 0&&(G={},h[q]=G);let te=G[Q];te===void 0&&(te=B.clone(),G[Q]=te,D.addEventListener("dispose",P)),B=te}if(B.visible=D.visible,B.wireframe=D.wireframe,I===Er?B.side=D.shadowSide!==null?D.shadowSide:D.side:B.side=D.shadowSide!==null?D.shadowSide:x[D.side],B.alphaMap=D.alphaMap,B.alphaTest=D.alphaToCoverage===!0?.5:D.alphaTest,B.map=D.map,B.clipShadows=D.clipShadows,B.clippingPlanes=D.clippingPlanes,B.clipIntersection=D.clipIntersection,B.displacementMap=D.displacementMap,B.displacementScale=D.displacementScale,B.displacementBias=D.displacementBias,B.wireframeLinewidth=D.wireframeLinewidth,B.linewidth=D.linewidth,b.isPointLight===!0&&B.isMeshDistanceMaterial===!0){let q=i.properties.get(B);q.light=b}return B}function E(R,D,b,I,B){if(R.visible===!1)return;if(R.layers.test(D.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&B===Er)&&(!R.frustumCulled||R.intersectsFrustum(n))){R.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,R.matrixWorld);let Q=e.update(R),G=R.material;if(Array.isArray(G)){let te=Q.groups;for(let he=0,oe=te.length;he<oe;he++){let ve=te[he],ae=G[ve.materialIndex];if(ae&&ae.visible){let me=U(R,ae,I,B);R.onBeforeShadow(i,R,D,b,Q,me,ve),i.renderBufferDirect(b,null,Q,me,R,ve),R.onAfterShadow(i,R,D,b,Q,me,ve)}}}else if(G.visible){let te=U(R,G,I,B);R.onBeforeShadow(i,R,D,b,Q,te,null),i.renderBufferDirect(b,null,Q,te,R,null),R.onAfterShadow(i,R,D,b,Q,te,null)}}let q=R.children;for(let Q=0,G=q.length;Q<G;Q++)E(q[Q],D,b,I,B)}function P(R){R.target.removeEventListener("dispose",P);for(let b in h){let I=h[b],B=R.target.uuid;B in I&&(I[B].dispose(),delete I[B])}}}function wx(i,e){function t(){let V=!1,Pe=new $t,de=null,be=new $t(0,0,0,0);return{setMask:function(Ne){de!==Ne&&!V&&(i.colorMask(Ne,Ne,Ne,Ne),de=Ne)},setLocked:function(Ne){V=Ne},setClear:function(Ne,xe,Ze,qe,ye){ye===!0&&(Ne*=qe,xe*=qe,Ze*=qe),Pe.set(Ne,xe,Ze,qe),be.equals(Pe)===!1&&(i.clearColor(Ne,xe,Ze,qe),be.copy(Pe))},reset:function(){V=!1,de=null,be.set(-1,0,0,0)}}}function n(){let V=!1,Pe=!1,de=null,be=null,Ne=null;return{setReversed:function(xe){if(Pe!==xe){let Ze=e.get("EXT_clip_control");xe?Ze.clipControlEXT(Ze.LOWER_LEFT_EXT,Ze.ZERO_TO_ONE_EXT):Ze.clipControlEXT(Ze.LOWER_LEFT_EXT,Ze.NEGATIVE_ONE_TO_ONE_EXT),Pe=xe;let qe=Ne;Ne=null,this.setClear(qe)}},getReversed:function(){return Pe},setTest:function(xe){xe?pe(i.DEPTH_TEST):Ae(i.DEPTH_TEST)},setMask:function(xe){de!==xe&&!V&&(i.depthMask(xe),de=xe)},setFunc:function(xe){if(Pe&&(xe=Id[xe]),be!==xe){switch(xe){case To:i.depthFunc(i.NEVER);break;case Ao:i.depthFunc(i.ALWAYS);break;case Eo:i.depthFunc(i.LESS);break;case fr:i.depthFunc(i.LEQUAL);break;case Co:i.depthFunc(i.EQUAL);break;case Ro:i.depthFunc(i.GEQUAL);break;case Po:i.depthFunc(i.GREATER);break;case Io:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}be=xe}},setLocked:function(xe){V=xe},setClear:function(xe){Ne!==xe&&(Ne=xe,Pe&&(xe=1-xe),i.clearDepth(xe))},reset:function(){V=!1,de=null,be=null,Ne=null,Pe=!1}}}function s(){let V=!1,Pe=null,de=null,be=null,Ne=null,xe=null,Ze=null,qe=null,ye=null;return{setTest:function(At){V||(At?pe(i.STENCIL_TEST):Ae(i.STENCIL_TEST))},setMask:function(At){Pe!==At&&!V&&(i.stencilMask(At),Pe=At)},setFunc:function(At,Bn,ri){(de!==At||be!==Bn||Ne!==ri)&&(i.stencilFunc(At,Bn,ri),de=At,be=Bn,Ne=ri)},setOp:function(At,Bn,ri){(xe!==At||Ze!==Bn||qe!==ri)&&(i.stencilOp(At,Bn,ri),xe=At,Ze=Bn,qe=ri)},setLocked:function(At){V=At},setClear:function(At){ye!==At&&(i.clearStencil(At),ye=At)},reset:function(){V=!1,Pe=null,de=null,be=null,Ne=null,xe=null,Ze=null,qe=null,ye=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,h=new WeakMap,d={},x={},u={},m=new WeakMap,y=[],T=null,v=!1,_=null,C=null,U=null,E=null,P=null,R=null,D=null,b=new je(0,0,0),I=0,B=!1,O=null,q=null,Q=null,G=null,te=null,he=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),oe=!1,ve=0,ae=i.getParameter(i.VERSION);ae.indexOf("WebGL")!==-1?(ve=parseFloat(/^WebGL (\d)/.exec(ae)[1]),oe=ve>=1):ae.indexOf("OpenGL ES")!==-1&&(ve=parseFloat(/^OpenGL ES (\d)/.exec(ae)[1]),oe=ve>=2);let me=null,_e={},Te=i.getParameter(i.SCISSOR_BOX),Oe=i.getParameter(i.VIEWPORT),Nt=new $t().fromArray(Te),ct=new $t().fromArray(Oe);function Be(V,Pe,de,be){let Ne=new Uint8Array(4),xe=i.createTexture();i.bindTexture(V,xe),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ze=0;Ze<de;Ze++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(Pe,0,i.RGBA,1,1,be,0,i.RGBA,i.UNSIGNED_BYTE,Ne):i.texImage2D(Pe+Ze,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ne);return xe}let ce={};ce[i.TEXTURE_2D]=Be(i.TEXTURE_2D,i.TEXTURE_2D,1),ce[i.TEXTURE_CUBE_MAP]=Be(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ce[i.TEXTURE_2D_ARRAY]=Be(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ce[i.TEXTURE_3D]=Be(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),pe(i.DEPTH_TEST),a.setFunc(fr),dt(!1),Tt(nh),pe(i.CULL_FACE),vt(Fi);function pe(V){d[V]!==!0&&(i.enable(V),d[V]=!0)}function Ae(V){d[V]!==!1&&(i.disable(V),d[V]=!1)}function et(V,Pe){return u[V]!==Pe?(i.bindFramebuffer(V,Pe),u[V]=Pe,V===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Pe),V===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Pe),!0):!1}function ze(V,Pe){let de=y,be=!1;if(V){de=m.get(Pe),de===void 0&&(de=[],m.set(Pe,de));let Ne=V.textures;if(de.length!==Ne.length||de[0]!==i.COLOR_ATTACHMENT0){for(let xe=0,Ze=Ne.length;xe<Ze;xe++)de[xe]=i.COLOR_ATTACHMENT0+xe;de.length=Ne.length,be=!0}}else de[0]!==i.BACK&&(de[0]=i.BACK,be=!0);be&&i.drawBuffers(de)}function ut(V){return T!==V?(i.useProgram(V),T=V,!0):!1}let nn={[Os]:i.FUNC_ADD,[Qu]:i.FUNC_SUBTRACT,[ed]:i.FUNC_REVERSE_SUBTRACT};nn[td]=i.MIN,nn[nd]=i.MAX;let ot={[id]:i.ZERO,[sd]:i.ONE,[rd]:i.SRC_COLOR,[rh]:i.SRC_ALPHA,[ud]:i.SRC_ALPHA_SATURATE,[cd]:i.DST_COLOR,[od]:i.DST_ALPHA,[ad]:i.ONE_MINUS_SRC_COLOR,[ah]:i.ONE_MINUS_SRC_ALPHA,[hd]:i.ONE_MINUS_DST_COLOR,[ld]:i.ONE_MINUS_DST_ALPHA,[dd]:i.CONSTANT_COLOR,[fd]:i.ONE_MINUS_CONSTANT_COLOR,[pd]:i.CONSTANT_ALPHA,[md]:i.ONE_MINUS_CONSTANT_ALPHA};function vt(V,Pe,de,be,Ne,xe,Ze,qe,ye,At){if(V===Fi){v===!0&&(Ae(i.BLEND),v=!1);return}if(v===!1&&(pe(i.BLEND),v=!0),V!==ju){if(V!==_||At!==B){if((C!==Os||P!==Os)&&(i.blendEquation(i.FUNC_ADD),C=Os,P=Os),At)switch(V){case ys:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case dn:i.blendFunc(i.ONE,i.ONE);break;case ih:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Qe("WebGLState: Invalid blending: ",V);break}else switch(V){case ys:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case dn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ih:Qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case sh:Qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qe("WebGLState: Invalid blending: ",V);break}U=null,E=null,R=null,D=null,b.set(0,0,0),I=0,_=V,B=At}return}Ne=Ne||Pe,xe=xe||de,Ze=Ze||be,(Pe!==C||Ne!==P)&&(i.blendEquationSeparate(nn[Pe],nn[Ne]),C=Pe,P=Ne),(de!==U||be!==E||xe!==R||Ze!==D)&&(i.blendFuncSeparate(ot[de],ot[be],ot[xe],ot[Ze]),U=de,E=be,R=xe,D=Ze),(qe.equals(b)===!1||ye!==I)&&(i.blendColor(qe.r,qe.g,qe.b,ye),b.copy(qe),I=ye),_=V,B=!1}function mt(V,Pe){V.side===Xn?Ae(i.CULL_FACE):pe(i.CULL_FACE);let de=V.side===Sn;Pe&&(de=!de),dt(de),V.blending===ys&&V.transparent===!1?vt(Fi):vt(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);let be=V.stencilWrite;o.setTest(be),be&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),bn(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?pe(i.SAMPLE_ALPHA_TO_COVERAGE):Ae(i.SAMPLE_ALPHA_TO_COVERAGE)}function dt(V){O!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),O=V)}function Tt(V){V!==$u?(pe(i.CULL_FACE),V!==q&&(V===nh?i.cullFace(i.BACK):V===Ju?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ae(i.CULL_FACE),q=V}function Kt(V){V!==Q&&(oe&&i.lineWidth(V),Q=V)}function bn(V,Pe,de){V?(pe(i.POLYGON_OFFSET_FILL),(G!==Pe||te!==de)&&(G=Pe,te=de,a.getReversed()&&(Pe=-Pe),i.polygonOffset(Pe,de))):Ae(i.POLYGON_OFFSET_FILL)}function Vt(V){V?pe(i.SCISSOR_TEST):Ae(i.SCISSOR_TEST)}function Pt(V){V===void 0&&(V=i.TEXTURE0+he-1),me!==V&&(i.activeTexture(V),me=V)}function H(V,Pe,de){de===void 0&&(me===null?de=i.TEXTURE0+he-1:de=me);let be=_e[de];be===void 0&&(be={type:void 0,texture:void 0},_e[de]=be),(be.type!==V||be.texture!==Pe)&&(me!==de&&(i.activeTexture(de),me=de),i.bindTexture(V,Pe||ce[V]),be.type=V,be.texture=Pe)}function Ct(){let V=_e[me];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function bt(){try{i.compressedTexImage2D(...arguments)}catch(V){Qe("WebGLState:",V)}}function N(){try{i.compressedTexImage3D(...arguments)}catch(V){Qe("WebGLState:",V)}}function M(){try{i.texSubImage2D(...arguments)}catch(V){Qe("WebGLState:",V)}}function Z(){try{i.texSubImage3D(...arguments)}catch(V){Qe("WebGLState:",V)}}function j(){try{i.compressedTexSubImage2D(...arguments)}catch(V){Qe("WebGLState:",V)}}function re(){try{i.compressedTexSubImage3D(...arguments)}catch(V){Qe("WebGLState:",V)}}function Me(){try{i.texStorage2D(...arguments)}catch(V){Qe("WebGLState:",V)}}function we(){try{i.texStorage3D(...arguments)}catch(V){Qe("WebGLState:",V)}}function le(){try{i.texImage2D(...arguments)}catch(V){Qe("WebGLState:",V)}}function fe(){try{i.texImage3D(...arguments)}catch(V){Qe("WebGLState:",V)}}function Ee(V){return x[V]!==void 0?x[V]:i.getParameter(V)}function He(V,Pe){x[V]!==Pe&&(i.pixelStorei(V,Pe),x[V]=Pe)}function Re(V){Nt.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),Nt.copy(V))}function Ce(V){ct.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),ct.copy(V))}function Ye(V,Pe){let de=h.get(Pe);de===void 0&&(de=new WeakMap,h.set(Pe,de));let be=de.get(V);be===void 0&&(be=i.getUniformBlockIndex(Pe,V.name),de.set(V,be))}function Je(V,Pe){let be=h.get(Pe).get(V);c.get(Pe)!==be&&(i.uniformBlockBinding(Pe,be,V.__bindingPointIndex),c.set(Pe,be))}function it(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),d={},x={},me=null,_e={},u={},m=new WeakMap,y=[],T=null,v=!1,_=null,C=null,U=null,E=null,P=null,R=null,D=null,b=new je(0,0,0),I=0,B=!1,O=null,q=null,Q=null,G=null,te=null,Nt.set(0,0,i.canvas.width,i.canvas.height),ct.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:pe,disable:Ae,bindFramebuffer:et,drawBuffers:ze,useProgram:ut,setBlending:vt,setMaterial:mt,setFlipSided:dt,setCullFace:Tt,setLineWidth:Kt,setPolygonOffset:bn,setScissorTest:Vt,activeTexture:Pt,bindTexture:H,unbindTexture:Ct,compressedTexImage2D:bt,compressedTexImage3D:N,texImage2D:le,texImage3D:fe,pixelStorei:He,getParameter:Ee,updateUBOMapping:Ye,uniformBlockBinding:Je,texStorage2D:Me,texStorage3D:we,texSubImage2D:M,texSubImage3D:Z,compressedTexSubImage2D:j,compressedTexSubImage3D:re,scissor:Re,viewport:Ce,reset:it}}function Tx(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new ke,d=new WeakMap,x=new Set,u,m=new WeakMap,y=!1;try{y=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function T(N,M){return y?new OffscreenCanvas(N,M):mr("canvas")}function v(N,M,Z){let j=1,re=bt(N);if((re.width>Z||re.height>Z)&&(j=Z/Math.max(re.width,re.height)),j<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let Me=Math.floor(j*re.width),we=Math.floor(j*re.height);u===void 0&&(u=T(Me,we));let le=M?T(Me,we):u;return le.width=Me,le.height=we,le.getContext("2d").drawImage(N,0,0,Me,we),Ke("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+Me+"x"+we+")."),le}else return"data"in N&&Ke("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),N;return N}function _(N){return N.generateMipmaps}function C(N){i.generateMipmap(N)}function U(N){return N.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?i.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(N,M,Z,j,re,Me=!1){if(N!==null){if(i[N]!==void 0)return i[N];Ke("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let we;j&&(we=e.get("EXT_texture_norm16"),we||Ke("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let le=M;if(M===i.RED&&(Z===i.FLOAT&&(le=i.R32F),Z===i.HALF_FLOAT&&(le=i.R16F),Z===i.UNSIGNED_BYTE&&(le=i.R8),Z===i.UNSIGNED_SHORT&&we&&(le=we.R16_EXT),Z===i.SHORT&&we&&(le=we.R16_SNORM_EXT)),M===i.RED_INTEGER&&(Z===i.UNSIGNED_BYTE&&(le=i.R8UI),Z===i.UNSIGNED_SHORT&&(le=i.R16UI),Z===i.UNSIGNED_INT&&(le=i.R32UI),Z===i.BYTE&&(le=i.R8I),Z===i.SHORT&&(le=i.R16I),Z===i.INT&&(le=i.R32I)),M===i.RG&&(Z===i.FLOAT&&(le=i.RG32F),Z===i.HALF_FLOAT&&(le=i.RG16F),Z===i.UNSIGNED_BYTE&&(le=i.RG8),Z===i.UNSIGNED_SHORT&&we&&(le=we.RG16_EXT),Z===i.SHORT&&we&&(le=we.RG16_SNORM_EXT)),M===i.RG_INTEGER&&(Z===i.UNSIGNED_BYTE&&(le=i.RG8UI),Z===i.UNSIGNED_SHORT&&(le=i.RG16UI),Z===i.UNSIGNED_INT&&(le=i.RG32UI),Z===i.BYTE&&(le=i.RG8I),Z===i.SHORT&&(le=i.RG16I),Z===i.INT&&(le=i.RG32I)),M===i.RGB_INTEGER&&(Z===i.UNSIGNED_BYTE&&(le=i.RGB8UI),Z===i.UNSIGNED_SHORT&&(le=i.RGB16UI),Z===i.UNSIGNED_INT&&(le=i.RGB32UI),Z===i.BYTE&&(le=i.RGB8I),Z===i.SHORT&&(le=i.RGB16I),Z===i.INT&&(le=i.RGB32I)),M===i.RGBA_INTEGER&&(Z===i.UNSIGNED_BYTE&&(le=i.RGBA8UI),Z===i.UNSIGNED_SHORT&&(le=i.RGBA16UI),Z===i.UNSIGNED_INT&&(le=i.RGBA32UI),Z===i.BYTE&&(le=i.RGBA8I),Z===i.SHORT&&(le=i.RGBA16I),Z===i.INT&&(le=i.RGBA32I)),M===i.RGB&&(Z===i.UNSIGNED_SHORT&&we&&(le=we.RGB16_EXT),Z===i.SHORT&&we&&(le=we.RGB16_SNORM_EXT),Z===i.UNSIGNED_INT_5_9_9_9_REV&&(le=i.RGB9_E5),Z===i.UNSIGNED_INT_10F_11F_11F_REV&&(le=i.R11F_G11F_B10F)),M===i.RGBA){let fe=Me?ta:Mt.getTransfer(re);Z===i.FLOAT&&(le=i.RGBA32F),Z===i.HALF_FLOAT&&(le=i.RGBA16F),Z===i.UNSIGNED_BYTE&&(le=fe===Dt?i.SRGB8_ALPHA8:i.RGBA8),Z===i.UNSIGNED_SHORT&&we&&(le=we.RGBA16_EXT),Z===i.SHORT&&we&&(le=we.RGBA16_SNORM_EXT),Z===i.UNSIGNED_SHORT_4_4_4_4&&(le=i.RGBA4),Z===i.UNSIGNED_SHORT_5_5_5_1&&(le=i.RGB5_A1)}return(le===i.R16F||le===i.R32F||le===i.RG16F||le===i.RG32F||le===i.RGBA16F||le===i.RGBA32F)&&e.get("EXT_color_buffer_float"),le}function P(N,M){let Z;return N?M===null||M===Mi||M===Rr?Z=i.DEPTH24_STENCIL8:M===Si?Z=i.DEPTH32F_STENCIL8:M===Cr&&(Z=i.DEPTH24_STENCIL8,Ke("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Mi||M===Rr?Z=i.DEPTH_COMPONENT24:M===Si?Z=i.DEPTH_COMPONENT32F:M===Cr&&(Z=i.DEPTH_COMPONENT16),Z}function R(N,M){return _(N)===!0||N.isFramebufferTexture&&N.minFilter!==Mn&&N.minFilter!==wn?Math.log2(Math.max(M.width,M.height))+1:N.mipmaps!==void 0&&N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?M.mipmaps.length:1}function D(N){let M=N.target;M.removeEventListener("dispose",D),I(M),M.isVideoTexture&&d.delete(M),M.isHTMLTexture&&x.delete(M)}function b(N){let M=N.target;M.removeEventListener("dispose",b),O(M)}function I(N){let M=n.get(N);if(M.__webglInit===void 0)return;let Z=N.source,j=m.get(Z);if(j){let re=j[M.__cacheKey];re.usedTimes--,re.usedTimes===0&&B(N),Object.keys(j).length===0&&m.delete(Z)}n.remove(N)}function B(N){let M=n.get(N);i.deleteTexture(M.__webglTexture);let Z=N.source,j=m.get(Z);delete j[M.__cacheKey],a.memory.textures--}function O(N){let M=n.get(N);if(N.depthTexture&&(N.depthTexture.dispose(),n.remove(N.depthTexture)),N.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(M.__webglFramebuffer[j]))for(let re=0;re<M.__webglFramebuffer[j].length;re++)i.deleteFramebuffer(M.__webglFramebuffer[j][re]);else i.deleteFramebuffer(M.__webglFramebuffer[j]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[j])}else{if(Array.isArray(M.__webglFramebuffer))for(let j=0;j<M.__webglFramebuffer.length;j++)i.deleteFramebuffer(M.__webglFramebuffer[j]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let j=0;j<M.__webglColorRenderbuffer.length;j++)M.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[j]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let Z=N.textures;for(let j=0,re=Z.length;j<re;j++){let Me=n.get(Z[j]);Me.__webglTexture&&(i.deleteTexture(Me.__webglTexture),a.memory.textures--),n.remove(Z[j])}n.remove(N)}let q=0;function Q(){q=0}function G(){return q}function te(N){q=N}function he(){let N=q;return N>=s.maxTextures&&Ke("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,N}function oe(N){let M=[];return M.push(N.wrapS),M.push(N.wrapT),M.push(N.wrapR||0),M.push(N.magFilter),M.push(N.minFilter),M.push(N.anisotropy),M.push(N.internalFormat),M.push(N.format),M.push(N.type),M.push(N.generateMipmaps),M.push(N.premultiplyAlpha),M.push(N.flipY),M.push(N.unpackAlignment),M.push(N.colorSpace),M.join()}function ve(N,M){let Z=n.get(N);if(N.isVideoTexture&&H(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&Z.__version!==N.version){let j=N.image;if(j===null)Ke("WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)Ke("WebGLRenderer: Texture marked for update but image is incomplete");else{Ae(Z,N,M);return}}else N.isExternalTexture&&(Z.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,Z.__webglTexture,i.TEXTURE0+M)}function ae(N,M){let Z=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&Z.__version!==N.version){Ae(Z,N,M);return}else N.isExternalTexture&&(Z.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,Z.__webglTexture,i.TEXTURE0+M)}function me(N,M){let Z=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&Z.__version!==N.version){Ae(Z,N,M);return}t.bindTexture(i.TEXTURE_3D,Z.__webglTexture,i.TEXTURE0+M)}function _e(N,M){let Z=n.get(N);if(N.isCubeDepthTexture!==!0&&N.version>0&&Z.__version!==N.version){et(Z,N,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture,i.TEXTURE0+M)}let Te={[Lo]:i.REPEAT,[Ii]:i.CLAMP_TO_EDGE,[Do]:i.MIRRORED_REPEAT},Oe={[Mn]:i.NEAREST,[xd]:i.NEAREST_MIPMAP_NEAREST,[Ta]:i.NEAREST_MIPMAP_LINEAR,[wn]:i.LINEAR,[gl]:i.LINEAR_MIPMAP_NEAREST,[Ss]:i.LINEAR_MIPMAP_LINEAR},Nt={[Sd]:i.NEVER,[Ed]:i.ALWAYS,[bd]:i.LESS,[ec]:i.LEQUAL,[wd]:i.EQUAL,[tc]:i.GEQUAL,[Td]:i.GREATER,[Ad]:i.NOTEQUAL};function ct(N,M){if(M.type===Si&&e.has("OES_texture_float_linear")===!1&&(M.magFilter===wn||M.magFilter===gl||M.magFilter===Ta||M.magFilter===Ss||M.minFilter===wn||M.minFilter===gl||M.minFilter===Ta||M.minFilter===Ss)&&Ke("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(N,i.TEXTURE_WRAP_S,Te[M.wrapS]),i.texParameteri(N,i.TEXTURE_WRAP_T,Te[M.wrapT]),(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)&&i.texParameteri(N,i.TEXTURE_WRAP_R,Te[M.wrapR]),i.texParameteri(N,i.TEXTURE_MAG_FILTER,Oe[M.magFilter]),i.texParameteri(N,i.TEXTURE_MIN_FILTER,Oe[M.minFilter]),M.compareFunction&&(i.texParameteri(N,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(N,i.TEXTURE_COMPARE_FUNC,Nt[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Mn||M.minFilter!==Ta&&M.minFilter!==Ss||M.type===Si&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let Z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(N,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function Be(N,M){let Z=!1;N.__webglInit===void 0&&(N.__webglInit=!0,M.addEventListener("dispose",D));let j=M.source,re=m.get(j);re===void 0&&(re={},m.set(j,re));let Me=oe(M);if(Me!==N.__cacheKey){re[Me]===void 0&&(re[Me]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,Z=!0),re[Me].usedTimes++;let we=re[N.__cacheKey];we!==void 0&&(re[N.__cacheKey].usedTimes--,we.usedTimes===0&&B(M)),N.__cacheKey=Me,N.__webglTexture=re[Me].texture}return Z}function ce(N,M,Z){return Math.floor(Math.floor(N/Z)/M)}function pe(N,M,Z,j){let Me=N.updateRanges;if(Me.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,Z,j,M.data);else{Me.sort((He,Re)=>He.start-Re.start);let we=0;for(let He=1;He<Me.length;He++){let Re=Me[we],Ce=Me[He],Ye=Re.start+Re.count,Je=ce(Ce.start,M.width,4),it=ce(Re.start,M.width,4);Ce.start<=Ye+1&&Je===it&&ce(Ce.start+Ce.count-1,M.width,4)===Je?Re.count=Math.max(Re.count,Ce.start+Ce.count-Re.start):(++we,Me[we]=Ce)}Me.length=we+1;let le=t.getParameter(i.UNPACK_ROW_LENGTH),fe=t.getParameter(i.UNPACK_SKIP_PIXELS),Ee=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let He=0,Re=Me.length;He<Re;He++){let Ce=Me[He],Ye=Math.floor(Ce.start/4),Je=Math.ceil(Ce.count/4),it=Ye%M.width,V=Math.floor(Ye/M.width),Pe=Je,de=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,it),t.pixelStorei(i.UNPACK_SKIP_ROWS,V),t.texSubImage2D(i.TEXTURE_2D,0,it,V,Pe,de,Z,j,M.data)}N.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,le),t.pixelStorei(i.UNPACK_SKIP_PIXELS,fe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ee)}}function Ae(N,M,Z){let j=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(j=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(j=i.TEXTURE_3D);let re=Be(N,M),Me=M.source;t.bindTexture(j,N.__webglTexture,i.TEXTURE0+Z);let we=n.get(Me);if(Me.version!==we.__version||re===!0){if(t.activeTexture(i.TEXTURE0+Z),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let de=Mt.getPrimaries(Mt.workingColorSpace),be=M.colorSpace===Ki?null:Mt.getPrimaries(M.colorSpace),Ne=M.colorSpace===Ki||de===be?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ne)}t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment);let fe=v(M.image,!1,s.maxTextureSize);fe=Ct(M,fe);let Ee=r.convert(M.format,M.colorSpace),He=r.convert(M.type),Re=E(M.internalFormat,Ee,He,M.normalized,M.colorSpace,M.isVideoTexture);ct(j,M);let Ce,Ye=M.mipmaps,Je=M.isVideoTexture!==!0,it=we.__version===void 0||re===!0,V=Me.dataReady,Pe=R(M,fe);if(M.isDepthTexture)Re=P(M.format===bs,M.type),it&&(Je?t.texStorage2D(i.TEXTURE_2D,1,Re,fe.width,fe.height):t.texImage2D(i.TEXTURE_2D,0,Re,fe.width,fe.height,0,Ee,He,null));else if(M.isDataTexture)if(Ye.length>0){Je&&it&&t.texStorage2D(i.TEXTURE_2D,Pe,Re,Ye[0].width,Ye[0].height);for(let de=0,be=Ye.length;de<be;de++)Ce=Ye[de],Je?V&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ce.width,Ce.height,Ee,He,Ce.data):t.texImage2D(i.TEXTURE_2D,de,Re,Ce.width,Ce.height,0,Ee,He,Ce.data);M.generateMipmaps=!1}else Je?(it&&t.texStorage2D(i.TEXTURE_2D,Pe,Re,fe.width,fe.height),V&&pe(M,fe,Ee,He)):t.texImage2D(i.TEXTURE_2D,0,Re,fe.width,fe.height,0,Ee,He,fe.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){Je&&it&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Re,Ye[0].width,Ye[0].height,fe.depth);for(let de=0,be=Ye.length;de<be;de++)if(Ce=Ye[de],M.format!==ui)if(Ee!==null)if(Je){if(V)if(M.layerUpdates.size>0){let Ne=Ch(Ce.width,Ce.height,M.format,M.type);for(let xe of M.layerUpdates){let Ze=Ce.data.subarray(xe*Ne/Ce.data.BYTES_PER_ELEMENT,(xe+1)*Ne/Ce.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,xe,Ce.width,Ce.height,1,Ee,Ze)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,Ce.width,Ce.height,fe.depth,Ee,Ce.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,de,Re,Ce.width,Ce.height,fe.depth,0,Ce.data,0,0);else Ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Je?V&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,Ce.width,Ce.height,fe.depth,Ee,He,Ce.data):t.texImage3D(i.TEXTURE_2D_ARRAY,de,Re,Ce.width,Ce.height,fe.depth,0,Ee,He,Ce.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{Je&&it&&t.texStorage2D(i.TEXTURE_2D,Pe,Re,Ye[0].width,Ye[0].height);for(let de=0,be=Ye.length;de<be;de++)Ce=Ye[de],M.format!==ui?Ee!==null?Je?V&&t.compressedTexSubImage2D(i.TEXTURE_2D,de,0,0,Ce.width,Ce.height,Ee,Ce.data):t.compressedTexImage2D(i.TEXTURE_2D,de,Re,Ce.width,Ce.height,0,Ce.data):Ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Je?V&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ce.width,Ce.height,Ee,He,Ce.data):t.texImage2D(i.TEXTURE_2D,de,Re,Ce.width,Ce.height,0,Ee,He,Ce.data)}else if(M.isDataArrayTexture)if(Je){if(it&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Re,fe.width,fe.height,fe.depth),V)if(M.layerUpdates.size>0){let de=Ch(fe.width,fe.height,M.format,M.type);for(let be of M.layerUpdates){let Ne=fe.data.subarray(be*de/fe.data.BYTES_PER_ELEMENT,(be+1)*de/fe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,be,fe.width,fe.height,1,Ee,He,Ne)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,fe.width,fe.height,fe.depth,Ee,He,fe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Re,fe.width,fe.height,fe.depth,0,Ee,He,fe.data);else if(M.isData3DTexture)Je?(it&&t.texStorage3D(i.TEXTURE_3D,Pe,Re,fe.width,fe.height,fe.depth),V&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,fe.width,fe.height,fe.depth,Ee,He,fe.data)):t.texImage3D(i.TEXTURE_3D,0,Re,fe.width,fe.height,fe.depth,0,Ee,He,fe.data);else if(M.isFramebufferTexture){if(it)if(Je)t.texStorage2D(i.TEXTURE_2D,Pe,Re,fe.width,fe.height);else{let de=fe.width,be=fe.height;for(let Ne=0;Ne<Pe;Ne++)t.texImage2D(i.TEXTURE_2D,Ne,Re,de,be,0,Ee,He,null),de>>=1,be>>=1}}else if(M.isHTMLTexture){if("texElementImage2D"in i){let de=i.canvas;if(de.hasAttribute("layoutsubtree")||de.setAttribute("layoutsubtree","true"),fe.parentNode!==de){de.appendChild(fe),x.add(M),de.onpaint=be=>{let Ne=be.changedElements;for(let xe of x)Ne.includes(xe.image)&&(xe.needsUpdate=!0)},de.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,fe);else{let Ne=i.RGBA,xe=i.RGBA,Ze=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ne,xe,Ze,fe)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Ye.length>0){if(Je&&it){let de=bt(Ye[0]);t.texStorage2D(i.TEXTURE_2D,Pe,Re,de.width,de.height)}for(let de=0,be=Ye.length;de<be;de++)Ce=Ye[de],Je?V&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ee,He,Ce):t.texImage2D(i.TEXTURE_2D,de,Re,Ee,He,Ce);M.generateMipmaps=!1}else if(Je){if(it){let de=bt(fe);t.texStorage2D(i.TEXTURE_2D,Pe,Re,de.width,de.height)}V&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ee,He,fe)}else t.texImage2D(i.TEXTURE_2D,0,Re,Ee,He,fe);_(M)&&C(j),we.__version=Me.version,M.onUpdate&&M.onUpdate(M)}N.__version=M.version}function et(N,M,Z){if(M.image.length!==6)return;let j=Be(N,M),re=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+Z);let Me=n.get(re);if(re.version!==Me.__version||j===!0){t.activeTexture(i.TEXTURE0+Z);let we=Mt.getPrimaries(Mt.workingColorSpace),le=M.colorSpace===Ki?null:Mt.getPrimaries(M.colorSpace),fe=M.colorSpace===Ki||we===le?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,fe);let Ee=M.isCompressedTexture||M.image[0].isCompressedTexture,He=M.image[0]&&M.image[0].isDataTexture,Re=[];for(let xe=0;xe<6;xe++)!Ee&&!He?Re[xe]=v(M.image[xe],!0,s.maxCubemapSize):Re[xe]=He?M.image[xe].image:M.image[xe],Re[xe]=Ct(M,Re[xe]);let Ce=Re[0],Ye=r.convert(M.format,M.colorSpace),Je=r.convert(M.type),it=E(M.internalFormat,Ye,Je,M.normalized,M.colorSpace),V=M.isVideoTexture!==!0,Pe=Me.__version===void 0||j===!0,de=re.dataReady,be=R(M,Ce);ct(i.TEXTURE_CUBE_MAP,M);let Ne;if(Ee){V&&Pe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,be,it,Ce.width,Ce.height);for(let xe=0;xe<6;xe++){Ne=Re[xe].mipmaps;for(let Ze=0;Ze<Ne.length;Ze++){let qe=Ne[Ze];M.format!==ui?Ye!==null?V?de&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze,0,0,qe.width,qe.height,Ye,qe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze,it,qe.width,qe.height,0,qe.data):Ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze,0,0,qe.width,qe.height,Ye,Je,qe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze,it,qe.width,qe.height,0,Ye,Je,qe.data)}}}else{if(Ne=M.mipmaps,V&&Pe){Ne.length>0&&be++;let xe=bt(Re[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,be,it,xe.width,xe.height)}for(let xe=0;xe<6;xe++)if(He){V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,Re[xe].width,Re[xe].height,Ye,Je,Re[xe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,it,Re[xe].width,Re[xe].height,0,Ye,Je,Re[xe].data);for(let Ze=0;Ze<Ne.length;Ze++){let ye=Ne[Ze].image[xe].image;V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze+1,0,0,ye.width,ye.height,Ye,Je,ye.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze+1,it,ye.width,ye.height,0,Ye,Je,ye.data)}}else{V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,Ye,Je,Re[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,it,Ye,Je,Re[xe]);for(let Ze=0;Ze<Ne.length;Ze++){let qe=Ne[Ze];V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze+1,0,0,Ye,Je,qe.image[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ze+1,it,Ye,Je,qe.image[xe])}}}_(M)&&C(i.TEXTURE_CUBE_MAP),Me.__version=re.version,M.onUpdate&&M.onUpdate(M)}N.__version=M.version}function ze(N,M,Z,j,re,Me){let we=r.convert(Z.format,Z.colorSpace),le=r.convert(Z.type),fe=E(Z.internalFormat,we,le,Z.normalized,Z.colorSpace),Ee=n.get(M),He=n.get(Z);if(He.__renderTarget=M,!Ee.__hasExternalTextures){let Re=Math.max(1,M.width>>Me),Ce=Math.max(1,M.height>>Me);re===i.TEXTURE_3D||re===i.TEXTURE_2D_ARRAY?t.texImage3D(re,Me,fe,Re,Ce,M.depth,0,we,le,null):t.texImage2D(re,Me,fe,Re,Ce,0,we,le,null)}t.bindFramebuffer(i.FRAMEBUFFER,N),Pt(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,j,re,He.__webglTexture,0,Vt(M)):(re===i.TEXTURE_2D||re>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,j,re,He.__webglTexture,Me),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(N,M,Z){if(i.bindRenderbuffer(i.RENDERBUFFER,N),M.depthBuffer){let j=M.depthTexture,re=j&&j.isDepthTexture?j.type:null,Me=P(M.stencilBuffer,re),we=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Pt(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Vt(M),Me,M.width,M.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Vt(M),Me,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,Me,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,we,i.RENDERBUFFER,N)}else{let j=M.textures;for(let re=0;re<j.length;re++){let Me=j[re],we=r.convert(Me.format,Me.colorSpace),le=r.convert(Me.type),fe=E(Me.internalFormat,we,le,Me.normalized,Me.colorSpace);Pt(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Vt(M),fe,M.width,M.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Vt(M),fe,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,fe,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function nn(N,M,Z){let j=M.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,N),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let re=n.get(M.depthTexture);if(re.__renderTarget=M,(!re.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),j){if(re.__webglInit===void 0&&(re.__webglInit=!0,M.depthTexture.addEventListener("dispose",D)),re.__webglTexture===void 0){re.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,re.__webglTexture),ct(i.TEXTURE_CUBE_MAP,M.depthTexture);let Ee=r.convert(M.depthTexture.format),He=r.convert(M.depthTexture.type),Re;M.depthTexture.format===Li?Re=i.DEPTH_COMPONENT24:M.depthTexture.format===bs&&(Re=i.DEPTH24_STENCIL8);for(let Ce=0;Ce<6;Ce++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,0,Re,M.width,M.height,0,Ee,He,null)}}else ve(M.depthTexture,0);let Me=re.__webglTexture,we=Vt(M),le=j?i.TEXTURE_CUBE_MAP_POSITIVE_X+Z:i.TEXTURE_2D,fe=M.depthTexture.format===bs?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(M.depthTexture.format===Li)Pt(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,le,Me,0,we):i.framebufferTexture2D(i.FRAMEBUFFER,fe,le,Me,0);else if(M.depthTexture.format===bs)Pt(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,le,Me,0,we):i.framebufferTexture2D(i.FRAMEBUFFER,fe,le,Me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ot(N){let M=n.get(N),Z=N.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==N.depthTexture){let j=N.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),j){let re=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,j.removeEventListener("dispose",re)};j.addEventListener("dispose",re),M.__depthDisposeCallback=re}M.__boundDepthTexture=j}if(N.depthTexture&&!M.__autoAllocateDepthBuffer)if(Z)for(let j=0;j<6;j++)nn(M.__webglFramebuffer[j],N,j);else{let j=N.texture.mipmaps;j&&j.length>0?nn(M.__webglFramebuffer[0],N,0):nn(M.__webglFramebuffer,N,0)}else if(Z){M.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[j]),M.__webglDepthbuffer[j]===void 0)M.__webglDepthbuffer[j]=i.createRenderbuffer(),ut(M.__webglDepthbuffer[j],N,!1);else{let re=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Me=M.__webglDepthbuffer[j];i.bindRenderbuffer(i.RENDERBUFFER,Me),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,Me)}}else{let j=N.texture.mipmaps;if(j&&j.length>0?t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),ut(M.__webglDepthbuffer,N,!1);else{let re=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Me=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Me),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,Me)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function vt(N,M,Z){let j=n.get(N);M!==void 0&&ze(j.__webglFramebuffer,N,N.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Z!==void 0&&ot(N)}function mt(N){let M=N.texture,Z=n.get(N),j=n.get(M);N.addEventListener("dispose",b);let re=N.textures,Me=N.isWebGLCubeRenderTarget===!0,we=re.length>1;if(we||(j.__webglTexture===void 0&&(j.__webglTexture=i.createTexture()),j.__version=M.version,a.memory.textures++),Me){Z.__webglFramebuffer=[];for(let le=0;le<6;le++)if(M.mipmaps&&M.mipmaps.length>0){Z.__webglFramebuffer[le]=[];for(let fe=0;fe<M.mipmaps.length;fe++)Z.__webglFramebuffer[le][fe]=i.createFramebuffer()}else Z.__webglFramebuffer[le]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){Z.__webglFramebuffer=[];for(let le=0;le<M.mipmaps.length;le++)Z.__webglFramebuffer[le]=i.createFramebuffer()}else Z.__webglFramebuffer=i.createFramebuffer();if(we)for(let le=0,fe=re.length;le<fe;le++){let Ee=n.get(re[le]);Ee.__webglTexture===void 0&&(Ee.__webglTexture=i.createTexture(),a.memory.textures++)}if(N.samples>0&&Pt(N)===!1){Z.__webglMultisampledFramebuffer=i.createFramebuffer(),Z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let le=0;le<re.length;le++){let fe=re[le];Z.__webglColorRenderbuffer[le]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Z.__webglColorRenderbuffer[le]);let Ee=r.convert(fe.format,fe.colorSpace),He=r.convert(fe.type),Re=E(fe.internalFormat,Ee,He,fe.normalized,fe.colorSpace,N.isXRRenderTarget===!0),Ce=Vt(N);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ce,Re,N.width,N.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,Z.__webglColorRenderbuffer[le])}i.bindRenderbuffer(i.RENDERBUFFER,null),N.depthBuffer&&(Z.__webglDepthRenderbuffer=i.createRenderbuffer(),ut(Z.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Me){t.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),ct(i.TEXTURE_CUBE_MAP,M);for(let le=0;le<6;le++)if(M.mipmaps&&M.mipmaps.length>0)for(let fe=0;fe<M.mipmaps.length;fe++)ze(Z.__webglFramebuffer[le][fe],N,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+le,fe);else ze(Z.__webglFramebuffer[le],N,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0);_(M)&&C(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(we){for(let le=0,fe=re.length;le<fe;le++){let Ee=re[le],He=n.get(Ee),Re=i.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Re=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Re,He.__webglTexture),ct(Re,Ee),ze(Z.__webglFramebuffer,N,Ee,i.COLOR_ATTACHMENT0+le,Re,0),_(Ee)&&C(Re)}t.unbindTexture()}else{let le=i.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(le=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(le,j.__webglTexture),ct(le,M),M.mipmaps&&M.mipmaps.length>0)for(let fe=0;fe<M.mipmaps.length;fe++)ze(Z.__webglFramebuffer[fe],N,M,i.COLOR_ATTACHMENT0,le,fe);else ze(Z.__webglFramebuffer,N,M,i.COLOR_ATTACHMENT0,le,0);_(M)&&C(le),t.unbindTexture()}N.depthBuffer&&ot(N)}function dt(N){let M=N.textures;for(let Z=0,j=M.length;Z<j;Z++){let re=M[Z];if(_(re)){let Me=U(N),we=n.get(re).__webglTexture;t.bindTexture(Me,we),C(Me),t.unbindTexture()}}}let Tt=[],Kt=[];function bn(N){if(N.samples>0){if(Pt(N)===!1){let M=N.textures,Z=N.width,j=N.height,re=i.COLOR_BUFFER_BIT,Me=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,we=n.get(N),le=M.length>1;if(le)for(let Ee=0;Ee<M.length;Ee++)t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,we.__webglMultisampledFramebuffer);let fe=N.texture.mipmaps;fe&&fe.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Ee=0;Ee<M.length;Ee++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(re|=i.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(re|=i.STENCIL_BUFFER_BIT)),le){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,we.__webglColorRenderbuffer[Ee]);let He=n.get(M[Ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,He,0)}i.blitFramebuffer(0,0,Z,j,0,0,Z,j,re,i.NEAREST),c===!0&&(Tt.length=0,Kt.length=0,Tt.push(i.COLOR_ATTACHMENT0+Ee),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&(Tt.push(Me),Kt.push(Me),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Kt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Tt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),le)for(let Ee=0;Ee<M.length;Ee++){t.bindFramebuffer(i.FRAMEBUFFER,we.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,we.__webglColorRenderbuffer[Ee]);let He=n.get(M[Ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,we.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,He,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,we.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){let M=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function Vt(N){return Math.min(s.maxSamples,N.samples)}function Pt(N){let M=n.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function H(N){let M=a.render.frame;d.get(N)!==M&&(d.set(N,M),N.update())}function Ct(N,M){let Z=N.colorSpace,j=N.format,re=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||Z!==ea&&Z!==Ki&&(Mt.getTransfer(Z)===Dt?(j!==ui||re!==qn)&&Ke("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qe("WebGLTextures: Unsupported texture color space:",Z)),M}function bt(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(h.width=N.naturalWidth||N.width,h.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(h.width=N.displayWidth,h.height=N.displayHeight):(h.width=N.width,h.height=N.height),h}this.allocateTextureUnit=he,this.resetTextureUnits=Q,this.getTextureUnits=G,this.setTextureUnits=te,this.setTexture2D=ve,this.setTexture2DArray=ae,this.setTexture3D=me,this.setTextureCube=_e,this.rebindTextures=vt,this.setupRenderTarget=mt,this.updateRenderTargetMipmap=dt,this.updateMultisampleRenderTarget=bn,this.setupDepthRenderbuffer=ot,this.setupFrameBufferTexture=ze,this.useMultisampledRTT=Pt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Ax(i,e){function t(n,s=Ki){let r,a=Mt.getTransfer(s);if(n===qn)return i.UNSIGNED_BYTE;if(n===xl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===vl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===_h)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===xh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===mh)return i.BYTE;if(n===gh)return i.SHORT;if(n===Cr)return i.UNSIGNED_SHORT;if(n===_l)return i.INT;if(n===Mi)return i.UNSIGNED_INT;if(n===Si)return i.FLOAT;if(n===bi)return i.HALF_FLOAT;if(n===vh)return i.ALPHA;if(n===yh)return i.RGB;if(n===ui)return i.RGBA;if(n===Li)return i.DEPTH_COMPONENT;if(n===bs)return i.DEPTH_STENCIL;if(n===Mh)return i.RED;if(n===yl)return i.RED_INTEGER;if(n===ws)return i.RG;if(n===Ml)return i.RG_INTEGER;if(n===Sl)return i.RGBA_INTEGER;if(n===Aa||n===Ea||n===Ca||n===Ra)if(a===Dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Aa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ca)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Aa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ea)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ca)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ra)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===bl||n===wl||n===Tl||n===Al)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===bl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===wl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Tl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Al)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===El||n===Cl||n===Rl||n===Pl||n===Il||n===Pa||n===Ll)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===El||n===Cl)return a===Dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Rl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Pl)return r.COMPRESSED_R11_EAC;if(n===Il)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Pa)return r.COMPRESSED_RG11_EAC;if(n===Ll)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Dl||n===Nl||n===Ul||n===Fl||n===Ol||n===Bl||n===zl||n===kl||n===Vl||n===Gl||n===Hl||n===Wl||n===Xl||n===ql)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Dl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Nl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ul)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ol)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Bl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===zl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===kl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Vl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Gl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Hl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Wl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Xl)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ql)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Yl||n===Zl||n===$l)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Yl)return a===Dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Zl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===$l)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Jl||n===Kl||n===Ia||n===jl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Jl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ia)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===jl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Rr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Ex=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cx=`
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

}`,Yh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ca(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new _n({vertexShader:Ex,fragmentShader:Cx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ft(new $i(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Zh=class extends Di{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,h=null,d=null,x=null,u=null,m=null,y=null,T=typeof XRWebGLBinding<"u",v=new Yh,_={},C=t.getContextAttributes(),U=null,E=null,P=[],R=[],D=new ke,b=null,I=null,B=new Pn;B.viewport=new $t;let O=new Pn;O.viewport=new $t;let q=[B,O],Q=new ul,G=null,te=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ce){let pe=P[ce];return pe===void 0&&(pe=new vr,P[ce]=pe),pe.getTargetRaySpace()},this.getControllerGrip=function(ce){let pe=P[ce];return pe===void 0&&(pe=new vr,P[ce]=pe),pe.getGripSpace()},this.getHand=function(ce){let pe=P[ce];return pe===void 0&&(pe=new vr,P[ce]=pe),pe.getHandSpace()};function he(ce){let pe=R.indexOf(ce.inputSource);if(pe===-1)return;let Ae=P[pe];Ae!==void 0&&(Ae.update(ce.inputSource,ce.frame,h||a),Ae.dispatchEvent({type:ce.type,data:ce.inputSource}))}function oe(){s.removeEventListener("select",he),s.removeEventListener("selectstart",he),s.removeEventListener("selectend",he),s.removeEventListener("squeeze",he),s.removeEventListener("squeezestart",he),s.removeEventListener("squeezeend",he),s.removeEventListener("end",oe),s.removeEventListener("inputsourceschange",ve);for(let ce=0;ce<P.length;ce++){let pe=R[ce];pe!==null&&(R[ce]=null,P[ce].disconnect(pe))}G=null,te=null,v.reset();for(let ce in _)delete _[ce];if(e.setRenderTarget(U),m=null,u=null,x=null,s=null,E=null,Be.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(D.width,D.height,!1),I!==null){let ce=I.camera;ce.fov=I.fov,ce.zoom=I.zoom,ce.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ce){r=ce,n.isPresenting===!0&&Ke("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ce){o=ce,n.isPresenting===!0&&Ke("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function(ce){h=ce},this.getBaseLayer=function(){return u!==null?u:m},this.getBinding=function(){return x===null&&T&&(x=new XRWebGLBinding(s,t)),x},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(ce){if(s=ce,s!==null){if(U=e.getRenderTarget(),s.addEventListener("select",he),s.addEventListener("selectstart",he),s.addEventListener("selectend",he),s.addEventListener("squeeze",he),s.addEventListener("squeezestart",he),s.addEventListener("squeezeend",he),s.addEventListener("end",oe),s.addEventListener("inputsourceschange",ve),C.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(D),T&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ae=null,et=null,ze=null;C.depth&&(ze=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=C.stencil?bs:Li,et=C.stencil?Rr:Mi);let ut={colorFormat:t.RGBA8,depthFormat:ze,scaleFactor:r};x=this.getBinding(),u=x.createProjectionLayer(ut),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),E=new Wn(u.textureWidth,u.textureHeight,{format:ui,type:qn,depthTexture:new us(u.textureWidth,u.textureHeight,et,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Ae={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),E=new Wn(m.framebufferWidth,m.framebufferHeight,{format:ui,type:qn,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(c),h=null,a=await s.requestReferenceSpace(o),Be.setContext(s),Be.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function ve(ce){for(let pe=0;pe<ce.removed.length;pe++){let Ae=ce.removed[pe],et=R.indexOf(Ae);et>=0&&(R[et]=null,P[et].disconnect(Ae))}for(let pe=0;pe<ce.added.length;pe++){let Ae=ce.added[pe],et=R.indexOf(Ae);if(et===-1){for(let ut=0;ut<P.length;ut++)if(ut>=R.length){R.push(Ae),et=ut;break}else if(R[ut]===null){R[ut]=Ae,et=ut;break}if(et===-1)break}let ze=P[et];ze&&ze.connect(Ae)}}let ae=new F,me=new F;function _e(ce,pe,Ae){ae.setFromMatrixPosition(pe.matrixWorld),me.setFromMatrixPosition(Ae.matrixWorld);let et=ae.distanceTo(me),ze=pe.projectionMatrix.elements,ut=Ae.projectionMatrix.elements,nn=ze[14]/(ze[10]-1),ot=ze[14]/(ze[10]+1),vt=(ze[9]+1)/ze[5],mt=(ze[9]-1)/ze[5],dt=(ze[8]-1)/ze[0],Tt=(ut[8]+1)/ut[0],Kt=nn*dt,bn=nn*Tt,Vt=et/(-dt+Tt),Pt=Vt*-dt;if(pe.matrixWorld.decompose(ce.position,ce.quaternion,ce.scale),ce.translateX(Pt),ce.translateZ(Vt),ce.matrixWorld.compose(ce.position,ce.quaternion,ce.scale),ce.matrixWorldInverse.copy(ce.matrixWorld).invert(),ze[10]===-1)ce.projectionMatrix.copy(pe.projectionMatrix),ce.projectionMatrixInverse.copy(pe.projectionMatrixInverse);else{let H=nn+Vt,Ct=ot+Vt,bt=Kt-Pt,N=bn+(et-Pt),M=vt*ot/Ct*H,Z=mt*ot/Ct*H;ce.projectionMatrix.makePerspective(bt,N,M,Z,H,Ct),ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert()}}function Te(ce,pe){pe===null?ce.matrixWorld.copy(ce.matrix):ce.matrixWorld.multiplyMatrices(pe.matrixWorld,ce.matrix),ce.matrixWorldInverse.copy(ce.matrixWorld).invert()}this.updateCamera=function(ce){if(s===null)return;let pe=ce.near,Ae=ce.far;v.texture!==null&&(v.depthNear>0&&(pe=v.depthNear),v.depthFar>0&&(Ae=v.depthFar)),Q.near=O.near=B.near=pe,Q.far=O.far=B.far=Ae,(G!==Q.near||te!==Q.far)&&(s.updateRenderState({depthNear:Q.near,depthFar:Q.far}),G=Q.near,te=Q.far),Q.layers.mask=ce.layers.mask|6,B.layers.mask=Q.layers.mask&-5,O.layers.mask=Q.layers.mask&-3;let et=ce.parent,ze=Q.cameras;Te(Q,et);for(let ut=0;ut<ze.length;ut++)Te(ze[ut],et);ze.length===2?_e(Q,B,O):Q.projectionMatrix.copy(B.projectionMatrix),I===null&&ce.isPerspectiveCamera&&(I={camera:ce,fov:ce.fov,zoom:ce.zoom}),Oe(ce,Q,et)};function Oe(ce,pe,Ae){Ae===null?ce.matrix.copy(pe.matrixWorld):(ce.matrix.copy(Ae.matrixWorld),ce.matrix.invert(),ce.matrix.multiply(pe.matrixWorld)),ce.matrix.decompose(ce.position,ce.quaternion,ce.scale),ce.updateMatrixWorld(!0),ce.projectionMatrix.copy(pe.projectionMatrix),ce.projectionMatrixInverse.copy(pe.projectionMatrixInverse),ce.isPerspectiveCamera&&(ce.fov=Uo*2*Math.atan(1/ce.projectionMatrix.elements[5]),ce.zoom=1)}this.getCamera=function(){return Q},this.getFoveation=function(){if(!(u===null&&m===null))return c},this.setFoveation=function(ce){c=ce,u!==null&&(u.fixedFoveation=ce),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=ce)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(Q)},this.getCameraTexture=function(ce){return _[ce]};let Nt=null;function ct(ce,pe){if(d=pe.getViewerPose(h||a),y=pe,d!==null){let Ae=d.views;m!==null&&(e.setRenderTargetFramebuffer(E,m.framebuffer),e.setRenderTarget(E));let et=!1;Ae.length!==Q.cameras.length&&(Q.cameras.length=0,et=!0);for(let ot=0;ot<Ae.length;ot++){let vt=Ae[ot],mt=null;if(m!==null)mt=m.getViewport(vt);else{let Tt=x.getViewSubImage(u,vt);mt=Tt.viewport,ot===0&&(e.setRenderTargetTextures(E,Tt.colorTexture,Tt.depthStencilTexture),e.setRenderTarget(E))}let dt=q[ot];dt===void 0&&(dt=new Pn,dt.layers.enable(ot),dt.viewport=new $t,q[ot]=dt),dt.matrix.fromArray(vt.transform.matrix),dt.matrix.decompose(dt.position,dt.quaternion,dt.scale),dt.projectionMatrix.fromArray(vt.projectionMatrix),dt.projectionMatrixInverse.copy(dt.projectionMatrix).invert(),dt.viewport.set(mt.x,mt.y,mt.width,mt.height),ot===0&&(Q.matrix.copy(dt.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale)),et===!0&&Q.cameras.push(dt)}let ze=s.enabledFeatures;if(ze&&ze.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&T){x=n.getBinding();let ot=x.getDepthInformation(Ae[0]);ot&&ot.isValid&&ot.texture&&v.init(ot,s.renderState)}if(ze&&ze.includes("camera-access")&&T){e.state.unbindTexture(),x=n.getBinding();for(let ot=0;ot<Ae.length;ot++){let vt=Ae[ot].camera;if(vt){let mt=_[vt];mt||(mt=new ca,_[vt]=mt);let dt=x.getCameraImage(vt);mt.sourceTexture=dt}}}}for(let Ae=0;Ae<P.length;Ae++){let et=R[Ae],ze=P[Ae];et!==null&&ze!==void 0&&ze.update(et,pe,h||a)}Nt&&Nt(ce,pe),pe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:pe}),y=null}let Be=new rf;Be.setAnimationLoop(ct),this.setAnimationLoop=function(ce){Nt=ce},this.dispose=function(){}}},Rx=new zt,uf=new st;uf.set(-1,0,0,0,1,0,0,0,1);function Px(i,e){function t(v,_){v.matrixAutoUpdate===!0&&v.updateMatrix(),_.value.copy(v.matrix)}function n(v,_){_.color.getRGB(v.fogColor.value,Th(i)),_.isFog?(v.fogNear.value=_.near,v.fogFar.value=_.far):_.isFogExp2&&(v.fogDensity.value=_.density)}function s(v,_,C,U,E){_.isNodeMaterial?_.uniformsNeedUpdate=!1:_.isMeshBasicMaterial?r(v,_):_.isMeshLambertMaterial?(r(v,_),_.envMap&&(v.envMapIntensity.value=_.envMapIntensity)):_.isMeshToonMaterial?(r(v,_),x(v,_)):_.isMeshPhongMaterial?(r(v,_),d(v,_),_.envMap&&(v.envMapIntensity.value=_.envMapIntensity)):_.isMeshStandardMaterial?(r(v,_),u(v,_),_.isMeshPhysicalMaterial&&m(v,_,E)):_.isMeshMatcapMaterial?(r(v,_),y(v,_)):_.isMeshDepthMaterial?r(v,_):_.isMeshDistanceMaterial?(r(v,_),T(v,_)):_.isMeshNormalMaterial?r(v,_):_.isLineBasicMaterial?(a(v,_),_.isLineDashedMaterial&&o(v,_)):_.isPointsMaterial?c(v,_,C,U):_.isSpriteMaterial?h(v,_):_.isShadowMaterial?(v.color.value.copy(_.color),v.opacity.value=_.opacity):_.isShaderMaterial&&(_.uniformsNeedUpdate=!1)}function r(v,_){v.opacity.value=_.opacity,_.color&&v.diffuse.value.copy(_.color),_.emissive&&v.emissive.value.copy(_.emissive).multiplyScalar(_.emissiveIntensity),_.map&&(v.map.value=_.map,t(_.map,v.mapTransform)),_.alphaMap&&(v.alphaMap.value=_.alphaMap,t(_.alphaMap,v.alphaMapTransform)),_.bumpMap&&(v.bumpMap.value=_.bumpMap,t(_.bumpMap,v.bumpMapTransform),v.bumpScale.value=_.bumpScale,_.side===Sn&&(v.bumpScale.value*=-1)),_.normalMap&&(v.normalMap.value=_.normalMap,t(_.normalMap,v.normalMapTransform),v.normalScale.value.copy(_.normalScale),_.side===Sn&&v.normalScale.value.negate()),_.displacementMap&&(v.displacementMap.value=_.displacementMap,t(_.displacementMap,v.displacementMapTransform),v.displacementScale.value=_.displacementScale,v.displacementBias.value=_.displacementBias),_.emissiveMap&&(v.emissiveMap.value=_.emissiveMap,t(_.emissiveMap,v.emissiveMapTransform)),_.specularMap&&(v.specularMap.value=_.specularMap,t(_.specularMap,v.specularMapTransform)),_.alphaTest>0&&(v.alphaTest.value=_.alphaTest);let C=e.get(_),U=C.envMap,E=C.envMapRotation;U&&(v.envMap.value=U,v.envMapRotation.value.setFromMatrix4(Rx.makeRotationFromEuler(E)).transpose(),U.isCubeTexture&&U.isRenderTargetTexture===!1&&v.envMapRotation.value.premultiply(uf),v.reflectivity.value=_.reflectivity,v.ior.value=_.ior,v.refractionRatio.value=_.refractionRatio),_.lightMap&&(v.lightMap.value=_.lightMap,v.lightMapIntensity.value=_.lightMapIntensity,t(_.lightMap,v.lightMapTransform)),_.aoMap&&(v.aoMap.value=_.aoMap,v.aoMapIntensity.value=_.aoMapIntensity,t(_.aoMap,v.aoMapTransform))}function a(v,_){v.diffuse.value.copy(_.color),v.opacity.value=_.opacity,_.map&&(v.map.value=_.map,t(_.map,v.mapTransform))}function o(v,_){v.dashSize.value=_.dashSize,v.totalSize.value=_.dashSize+_.gapSize,v.scale.value=_.scale}function c(v,_,C,U){v.diffuse.value.copy(_.color),v.opacity.value=_.opacity,v.size.value=_.size*C,v.scale.value=U*.5,_.map&&(v.map.value=_.map,t(_.map,v.uvTransform)),_.alphaMap&&(v.alphaMap.value=_.alphaMap,t(_.alphaMap,v.alphaMapTransform)),_.alphaTest>0&&(v.alphaTest.value=_.alphaTest)}function h(v,_){v.diffuse.value.copy(_.color),v.opacity.value=_.opacity,v.rotation.value=_.rotation,_.map&&(v.map.value=_.map,t(_.map,v.mapTransform)),_.alphaMap&&(v.alphaMap.value=_.alphaMap,t(_.alphaMap,v.alphaMapTransform)),_.alphaTest>0&&(v.alphaTest.value=_.alphaTest)}function d(v,_){v.specular.value.copy(_.specular),v.shininess.value=Math.max(_.shininess,1e-4)}function x(v,_){_.gradientMap&&(v.gradientMap.value=_.gradientMap)}function u(v,_){v.metalness.value=_.metalness,_.metalnessMap&&(v.metalnessMap.value=_.metalnessMap,t(_.metalnessMap,v.metalnessMapTransform)),v.roughness.value=_.roughness,_.roughnessMap&&(v.roughnessMap.value=_.roughnessMap,t(_.roughnessMap,v.roughnessMapTransform)),_.envMap&&(v.envMapIntensity.value=_.envMapIntensity)}function m(v,_,C){v.ior.value=_.ior,_.sheen>0&&(v.sheenColor.value.copy(_.sheenColor).multiplyScalar(_.sheen),v.sheenRoughness.value=_.sheenRoughness,_.sheenColorMap&&(v.sheenColorMap.value=_.sheenColorMap,t(_.sheenColorMap,v.sheenColorMapTransform)),_.sheenRoughnessMap&&(v.sheenRoughnessMap.value=_.sheenRoughnessMap,t(_.sheenRoughnessMap,v.sheenRoughnessMapTransform))),_.clearcoat>0&&(v.clearcoat.value=_.clearcoat,v.clearcoatRoughness.value=_.clearcoatRoughness,_.clearcoatMap&&(v.clearcoatMap.value=_.clearcoatMap,t(_.clearcoatMap,v.clearcoatMapTransform)),_.clearcoatRoughnessMap&&(v.clearcoatRoughnessMap.value=_.clearcoatRoughnessMap,t(_.clearcoatRoughnessMap,v.clearcoatRoughnessMapTransform)),_.clearcoatNormalMap&&(v.clearcoatNormalMap.value=_.clearcoatNormalMap,t(_.clearcoatNormalMap,v.clearcoatNormalMapTransform),v.clearcoatNormalScale.value.copy(_.clearcoatNormalScale),_.side===Sn&&v.clearcoatNormalScale.value.negate())),_.dispersion>0&&(v.dispersion.value=_.dispersion),_.retroreflectivity>0&&(v.retroreflectivity.value=_.retroreflectivity),_.iridescence>0&&(v.iridescence.value=_.iridescence,v.iridescenceIOR.value=_.iridescenceIOR,v.iridescenceThicknessMinimum.value=_.iridescenceThicknessRange[0],v.iridescenceThicknessMaximum.value=_.iridescenceThicknessRange[1],_.iridescenceMap&&(v.iridescenceMap.value=_.iridescenceMap,t(_.iridescenceMap,v.iridescenceMapTransform)),_.iridescenceThicknessMap&&(v.iridescenceThicknessMap.value=_.iridescenceThicknessMap,t(_.iridescenceThicknessMap,v.iridescenceThicknessMapTransform))),_.transmission>0&&(v.transmission.value=_.transmission,v.transmissionSamplerMap.value=C.texture,v.transmissionSamplerSize.value.set(C.width,C.height),_.transmissionMap&&(v.transmissionMap.value=_.transmissionMap,t(_.transmissionMap,v.transmissionMapTransform)),v.thickness.value=_.thickness,_.thicknessMap&&(v.thicknessMap.value=_.thicknessMap,t(_.thicknessMap,v.thicknessMapTransform)),v.attenuationDistance.value=_.attenuationDistance,v.attenuationColor.value.copy(_.attenuationColor)),_.anisotropy>0&&(v.anisotropyVector.value.set(_.anisotropy*Math.cos(_.anisotropyRotation),_.anisotropy*Math.sin(_.anisotropyRotation)),_.anisotropyMap&&(v.anisotropyMap.value=_.anisotropyMap,t(_.anisotropyMap,v.anisotropyMapTransform))),v.specularIntensity.value=_.specularIntensity,v.specularColor.value.copy(_.specularColor),_.specularColorMap&&(v.specularColorMap.value=_.specularColorMap,t(_.specularColorMap,v.specularColorMapTransform)),_.specularIntensityMap&&(v.specularIntensityMap.value=_.specularIntensityMap,t(_.specularIntensityMap,v.specularIntensityMapTransform))}function y(v,_){_.matcap&&(v.matcap.value=_.matcap)}function T(v,_){let C=e.get(_).light;v.referencePosition.value.setFromMatrixPosition(C.matrixWorld),v.nearDistance.value=C.shadow.camera.near,v.farDistance.value=C.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ix(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(E,P){let R=P.program;n.uniformBlockBinding(E,R)}function h(E,P){let R=s[E.id];R===void 0&&(v(E),R=d(E),s[E.id]=R,E.addEventListener("dispose",C));let D=P.program;n.updateUBOMapping(E,D);let b=e.render.frame;r[E.id]!==b&&(u(E),r[E.id]=b)}function d(E){let P=x();E.__bindingPointIndex=P;let R=i.createBuffer(),D=E.__size,b=E.usage;return i.bindBuffer(i.UNIFORM_BUFFER,R),i.bufferData(i.UNIFORM_BUFFER,D,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,P,R),R}function x(){for(let E=0;E<o;E++)if(a.indexOf(E)===-1)return a.push(E),E;return Qe("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(E){let P=s[E.id],R=E.uniforms,D=E.__cache;i.bindBuffer(i.UNIFORM_BUFFER,P);for(let b=0,I=R.length;b<I;b++){let B=R[b];if(Array.isArray(B))for(let O=0,q=B.length;O<q;O++)m(B[O],b,O,D);else m(B,b,0,D)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(E,P,R,D){if(T(E,P,R,D)===!0){let b=E.__offset,I=E.value;if(Array.isArray(I)){let B=0;for(let O=0;O<I.length;O++){let q=I[O],Q=_(q);y(q,E.__data,B),typeof q!="number"&&typeof q!="boolean"&&!q.isMatrix3&&!ArrayBuffer.isView(q)&&(B+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}}else y(I,E.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,E.__data)}}function y(E,P,R){typeof E=="number"||typeof E=="boolean"?P[0]=E:E.isMatrix3?(P[0]=E.elements[0],P[1]=E.elements[1],P[2]=E.elements[2],P[3]=0,P[4]=E.elements[3],P[5]=E.elements[4],P[6]=E.elements[5],P[7]=0,P[8]=E.elements[6],P[9]=E.elements[7],P[10]=E.elements[8],P[11]=0):ArrayBuffer.isView(E)?P.set(new E.constructor(E.buffer,E.byteOffset,P.length)):E.toArray(P,R)}function T(E,P,R,D){let b=E.value,I=P+"_"+R;if(D[I]===void 0)return typeof b=="number"||typeof b=="boolean"?D[I]=b:ArrayBuffer.isView(b)?D[I]=b.slice():D[I]=b.clone(),!0;{let B=D[I];if(typeof b=="number"||typeof b=="boolean"){if(B!==b)return D[I]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(B.equals(b)===!1)return B.copy(b),!0}}return!1}function v(E){let P=E.uniforms,R=0,D=16;for(let I=0,B=P.length;I<B;I++){let O=Array.isArray(P[I])?P[I]:[P[I]];for(let q=0,Q=O.length;q<Q;q++){let G=O[q],te=Array.isArray(G.value)?G.value:[G.value];for(let he=0,oe=te.length;he<oe;he++){let ve=te[he],ae=_(ve),me=R%D,_e=me%ae.boundary,Te=me+_e;R+=_e,Te!==0&&D-Te<ae.storage&&(R+=D-Te),G.__data=new Float32Array(ae.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=R,R+=ae.storage}}}let b=R%D;return b>0&&(R+=D-b),E.__size=R,E.__cache={},this}function _(E){let P={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(P.boundary=4,P.storage=4):E.isVector2?(P.boundary=8,P.storage=8):E.isVector3||E.isColor?(P.boundary=16,P.storage=12):E.isVector4?(P.boundary=16,P.storage=16):E.isMatrix3?(P.boundary=48,P.storage=48):E.isMatrix4?(P.boundary=64,P.storage=64):E.isTexture?Ke("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(P.boundary=16,P.storage=E.byteLength):Ke("WebGLRenderer: Unsupported uniform value type.",E),P}function C(E){let P=E.target;P.removeEventListener("dispose",C);let R=a.indexOf(P.__bindingPointIndex);a.splice(R,1),i.deleteBuffer(s[P.id]),delete s[P.id],delete r[P.id]}function U(){for(let E in s)i.deleteBuffer(s[E]);a=[],s={},r={}}return{bind:c,update:h,dispose:U}}var Lx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Oi=null;function Dx(){return Oi===null&&(Oi=new ko(Lx,16,16,ws,bi),Oi.name="DFG_LUT",Oi.minFilter=wn,Oi.magFilter=wn,Oi.wrapS=Ii,Oi.wrapT=Ii,Oi.generateMipmaps=!1,Oi.needsUpdate=!0),Oi}var ac=class{constructor(e={}){let{canvas:t=Cd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:x=!1,reversedDepthBuffer:u=!1,outputBufferType:m=qn}=e;this.isWebGLRenderer=!0;let y;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");y=n.getContextAttributes().alpha}else y=a;let T=m,v=new Set([Sl,Ml,yl]),_=new Set([qn,Mi,Cr,Rr,xl,vl]),C=new Uint32Array(4),U=new Int32Array(4),E=new F,P=null,R=null,D=[],b=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let B=this,O=!1,q=null,Q=null,G=null,te=null;this._outputColorSpace=mn;let he=0,oe=0,ve=null,ae=-1,me=null,_e=new $t,Te=new $t,Oe=null,Nt=new je(0),ct=0,Be=t.width,ce=t.height,pe=1,Ae=null,et=null,ze=new $t(0,0,Be,ce),ut=new $t(0,0,Be,ce),nn=!1,ot=new yr,vt=!1,mt=!1,dt=new zt,Tt=new F,Kt=new $t,bn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Vt=!1;function Pt(){return ve===null?pe:1}let H=n;function Ct(w,L){return t.getContext(w,L)}let bt,N,M,Z,j,re,Me,we,le,fe,Ee,He,Re,Ce,Ye,Je,it,V,Pe,de,be,Ne,xe;try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:d,failIfMajorPerformanceCaveat:x};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",ye,!1),t.addEventListener("webglcontextrestored",At,!1),t.addEventListener("webglcontextcreationerror",Bn,!1),H===null){let L="webgl2";if(H=Ct(L,w),H===null)throw Ct(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ze()}catch(w){throw t.removeEventListener("webglcontextlost",ye,!1),t.removeEventListener("webglcontextrestored",At,!1),t.removeEventListener("webglcontextcreationerror",Bn,!1),Qe("WebGLRenderer: "+w.message),w}function Ze(){bt=new kg(H),bt.init(),be=new Ax(H,bt),N=new Pg(H,bt,e,be),M=new wx(H,bt),N.reversedDepthBuffer&&u&&M.buffers.depth.setReversed(!0),Q=H.createFramebuffer(),G=H.createFramebuffer(),te=H.createFramebuffer(),Z=new Hg(H),j=new hx,re=new Tx(H,bt,M,j,N,be,Z),Me=new zg(B),we=new Xp(H),Ne=new Cg(H,we),le=new Vg(H,we,Z,Ne),fe=new Xg(H,le,we,Ne,Z),V=new Wg(H,N,re),Ye=new Ig(j),Ee=new cx(B,Me,bt,N,Ne,Ye),He=new Px(B,j),Re=new dx,Ce=new xx(bt),it=new Eg(B,Me,M,fe,y,c),Je=new bx(B,fe,N),xe=new Ix(H,Z,N,M),Pe=new Rg(H,bt,Z),de=new Gg(H,bt,Z),Z.programs=Ee.programs,B.capabilities=N,B.extensions=bt,B.properties=j,B.renderLists=Re,B.shadowMap=Je,B.state=M,B.info=Z}T!==qn&&(I=new Yg(T,t.width,t.height,o,s,r));let qe=new Zh(B,H);this.xr=qe,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let w=bt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=bt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(w){w!==void 0&&(pe=w,this.setSize(Be,ce,!1))},this.getSize=function(w){return w.set(Be,ce)},this.setSize=function(w,L,ne=!0){if(qe.isPresenting){Ke("WebGLRenderer: Can't change size while VR device is presenting.");return}Be=w,ce=L,t.width=Math.floor(w*pe),t.height=Math.floor(L*pe),ne===!0&&(t.style.width=w+"px",t.style.height=L+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,w,L)},this.getDrawingBufferSize=function(w){return w.set(Be*pe,ce*pe).floor()},this.setDrawingBufferSize=function(w,L,ne){Be=w,ce=L,pe=ne,t.width=Math.floor(w*ne),t.height=Math.floor(L*ne),this.setViewport(0,0,w,L)},this.setEffects=function(w){if(T===qn){Qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let L=0;L<w.length;L++)if(w[L].isOutputPass===!0){Ke("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(_e)},this.getViewport=function(w){return w.copy(ze)},this.setViewport=function(w,L,ne,$){w.isVector4?ze.set(w.x,w.y,w.z,w.w):ze.set(w,L,ne,$),M.viewport(_e.copy(ze).multiplyScalar(pe).round())},this.getScissor=function(w){return w.copy(ut)},this.setScissor=function(w,L,ne,$){w.isVector4?ut.set(w.x,w.y,w.z,w.w):ut.set(w,L,ne,$),M.scissor(Te.copy(ut).multiplyScalar(pe).round())},this.getScissorTest=function(){return nn},this.setScissorTest=function(w){M.setScissorTest(nn=w)},this.setOpaqueSort=function(w){Ae=w},this.setTransparentSort=function(w){et=w},this.getClearColor=function(w){return w.copy(it.getClearColor())},this.setClearColor=function(){it.setClearColor(...arguments)},this.getClearAlpha=function(){return it.getClearAlpha()},this.setClearAlpha=function(){it.setClearAlpha(...arguments)},this.clear=function(w=!0,L=!0,ne=!0){let $=0;if(w){let J=!1;if(ve!==null){let Le=ve.texture.format;J=v.has(Le)}if(J){let Le=ve.texture.type,De=_.has(Le),Ie=it.getClearColor(),We=it.getClearAlpha(),Xe=Ie.r,rt=Ie.g,lt=Ie.b;De?(C[0]=Xe,C[1]=rt,C[2]=lt,C[3]=We,H.clearBufferuiv(H.COLOR,0,C)):(U[0]=Xe,U[1]=rt,U[2]=lt,U[3]=We,H.clearBufferiv(H.COLOR,0,U))}else $|=H.COLOR_BUFFER_BIT}L&&($|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ne&&($|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&H.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),q=w},this.dispose=function(){t.removeEventListener("webglcontextlost",ye,!1),t.removeEventListener("webglcontextrestored",At,!1),t.removeEventListener("webglcontextcreationerror",Bn,!1),it.dispose(),Re.dispose(),Ce.dispose(),j.dispose(),Me.dispose(),fe.dispose(),Ne.dispose(),xe.dispose(),Ee.dispose(),qe.dispose(),qe.removeEventListener("sessionstart",Oa),qe.removeEventListener("sessionend",Zn),Ti.stop()};function ye(w){w.preventDefault(),na("WebGLRenderer: Context Lost."),O=!0}function At(){na("WebGLRenderer: Context Restored."),O=!1;let w=Z.autoReset,L=Je.enabled,ne=Je.autoUpdate,$=Je.needsUpdate,J=Je.type;Ze(),Z.autoReset=w,Je.enabled=L,Je.autoUpdate=ne,Je.needsUpdate=$,Je.type=J}function Bn(w){Qe("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function ri(w){let L=w.target;L.removeEventListener("dispose",ri),cc(L)}function cc(w){hc(w),j.remove(w)}function hc(w){let L=j.get(w).programs;L!==void 0&&(L.forEach(function(ne){Ee.releaseProgram(ne)}),w.isShaderMaterial&&Ee.releaseShaderCache(w))}this.renderBufferDirect=function(w,L,ne,$,J,Le){L===null&&(L=bn);let De=J.isMesh&&J.matrixWorld.determinantAffine()<0,Ie=Va(w,L,ne,$,J);M.setMaterial($,De);let We=ne.index,Xe=1;if($.wireframe===!0){if(We=le.getWireframeAttribute(ne),We===void 0)return;Xe=2}let rt=ne.drawRange,lt=ne.attributes.position,Ve=rt.start*Xe,wt=(rt.start+rt.count)*Xe;Le!==null&&(Ve=Math.max(Ve,Le.start*Xe),wt=Math.min(wt,(Le.start+Le.count)*Xe)),We!==null?(Ve=Math.max(Ve,0),wt=Math.min(wt,We.count)):lt!=null&&(Ve=Math.max(Ve,0),wt=Math.min(wt,lt.count));let Xt=wt-Ve;if(Xt<0||Xt===1/0)return;Ne.setup(J,$,Ie,ne,We);let Ut,ie=Pe;if(We!==null&&(Ut=we.get(We),ie=de,ie.setIndex(Ut)),J.isMesh)$.wireframe===!0?(M.setLineWidth($.wireframeLinewidth*Pt()),ie.setMode(H.LINES)):ie.setMode(H.TRIANGLES);else if(J.isLine){let Ft=$.linewidth;Ft===void 0&&(Ft=1),M.setLineWidth(Ft*Pt()),J.isLineSegments?ie.setMode(H.LINES):J.isLineLoop?ie.setMode(H.LINE_LOOP):ie.setMode(H.LINE_STRIP)}else J.isPoints?ie.setMode(H.POINTS):J.isSprite&&ie.setMode(H.TRIANGLES);if(J.isBatchedMesh)if(bt.get("WEBGL_multi_draw"))ie.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{let Ft=J._multiDrawStarts,Fe=J._multiDrawCounts,fn=J._multiDrawCount,yt=We?we.get(We).bytesPerElement:1,an=j.get($).currentProgram.getUniforms();for(let Jn=0;Jn<fn;Jn++)an.setValue(H,"_gl_DrawID",Jn),ie.render(Ft[Jn]/yt,Fe[Jn])}else if(J.isInstancedMesh)ie.renderInstances(Ve,Xt,J.count);else if(ne.isInstancedBufferGeometry){let Ft=ne._maxInstanceCount!==void 0?ne._maxInstanceCount:1/0,Fe=Math.min(ne.instanceCount,Ft);ie.renderInstances(Ve,Xt,Fe)}else ie.render(Ve,Xt)};function ge(w,L,ne,$){q!==null&&w.isNodeMaterial&&q.setObject($,w),vt===!0&&Ye.setState(w,ne,!1),w.transparent===!0&&w.side===Xn&&w.forceSinglePass===!1?(w.side=Sn,w.needsUpdate=!0,ki(w,L,$),w.side=vs,w.needsUpdate=!0,ki(w,L,$),w.side=Xn):ki(w,L,$)}this.compile=function(w,L,ne=null){ne===null&&(ne=w),q!==null&&q.renderStart(w,L,ne),R=Ce.get(ne),R.init(L),b.push(R),ne.traverseVisible(function(J){J.isLight&&J.layers.test(L.layers)&&(R.pushLight(J),J.castShadow&&R.pushShadow(J))}),w!==ne&&w.traverseVisible(function(J){J.isLight&&J.layers.test(L.layers)&&(R.pushLight(J),J.castShadow&&R.pushShadow(J))}),R.setupLights(),q!==null&&q.updateLights(R.state.lightsArray),mt=this.localClippingEnabled,vt=Ye.init(this.clippingPlanes,mt),vt===!0&&Ye.setGlobalState(this.clippingPlanes,L),q!==null&&Je.render(R.state.shadowsArray,ne,L);let $=new Set;return w.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;let Le=J.material;if(Le)if(Array.isArray(Le))for(let De=0;De<Le.length;De++){let Ie=Le[De];ge(Ie,ne,L,J),$.add(Ie)}else ge(Le,ne,L,J),$.add(Le)}),R=b.pop(),q!==null&&q.renderEnd(),$},this.compileAsync=function(w,L,ne=null){let $=this.compile(w,L,ne);return new Promise(J=>{function Le(){if($.forEach(function(De){let We=j.get(De).currentProgram;(We===void 0||We.isReady())&&$.delete(De)}),$.size===0){J(w);return}setTimeout(Le,10)}bt.get("KHR_parallel_shader_compile")!==null?Le():setTimeout(Le,10)})};let Vs=null;function Nr(w){Vs&&Vs(w)}function Oa(){Ti.stop()}function Zn(){Ti.start()}let Ti=new rf;Ti.setAnimationLoop(Nr),typeof self<"u"&&Ti.setContext(self),this.setAnimationLoop=function(w){Vs=w,qe.setAnimationLoop(w),w===null?Ti.stop():Ti.start()},qe.addEventListener("sessionstart",Oa),qe.addEventListener("sessionend",Zn),this.render=function(w,L){if(L!==void 0&&L.isCamera!==!0){Qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;q!==null&&q.renderStart(w,L);let ne=qe.enabled===!0&&qe.isPresenting===!0,$=I!==null&&(ve===null||ne)&&I.begin(B,ve);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),qe.enabled===!0&&qe.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(qe.cameraAutoUpdate===!0&&qe.updateCamera(L),L=qe.getCamera()),w.isScene===!0&&w.onBeforeRender(B,w,L,ve),R=Ce.get(w,b.length),R.init(L),R.state.textureUnits=re.getTextureUnits(),b.push(R),dt.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),ot.setFromProjectionMatrix(dt,_i,L.reversedDepth),mt=this.localClippingEnabled,vt=Ye.init(this.clippingPlanes,mt),P=Re.get(w,D.length),P.init(),D.push(P),qe.enabled===!0&&qe.isPresenting===!0){let De=B.xr.getDepthSensingMesh();De!==null&&Ur(De,L,-1/0,B.sortObjects)}Ur(w,L,0,B.sortObjects),P.finish(),q!==null&&q.updateLights(R.state.lightsArray),B.sortObjects===!0&&P.sort(Ae,et),Vt=qe.enabled===!1||qe.isPresenting===!1||qe.hasDepthSensing()===!1,Vt&&it.addToRenderList(P,w),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),vt===!0&&Ye.beginShadows();let J=R.state.shadowsArray;if(Je.render(J,w,L),vt===!0&&Ye.endShadows(),($&&I.hasRenderPass())===!1){let De=P.opaque,Ie=P.transmissive;if(R.setupLights(),L.isArrayCamera){let We=L.cameras;if(Ie.length>0)for(let Xe=0,rt=We.length;Xe<rt;Xe++){let lt=We[Xe];Fr(De,Ie,w,lt)}Vt&&it.render(w);for(let Xe=0,rt=We.length;Xe<rt;Xe++){let lt=We[Xe];Ba(P,w,lt,lt.viewport)}}else Ie.length>0&&Fr(De,Ie,w,L),Vt&&it.render(w),Ba(P,w,L)}ve!==null&&oe===0&&(re.updateMultisampleRenderTarget(ve),re.updateRenderTargetMipmap(ve)),$&&I.end(B),w.isScene===!0&&w.onAfterRender(B,w,L),Ne.resetDefaultState(),ae=-1,me=null,b.pop(),b.length>0?(R=b[b.length-1],re.setTextureUnits(R.state.textureUnits),vt===!0&&Ye.setGlobalState(B.clippingPlanes,R.state.camera)):R=null,D.pop(),D.length>0?P=D[D.length-1]:P=null,q!==null&&q.renderEnd()};function Ur(w,L,ne,$){if(w.visible===!1)return;if(w.layers.test(L.layers)){if(w.isGroup)ne=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(L);else if(w.isLightProbeGrid)R.pushLightProbeGrid(w);else if(w.isLight)R.pushLight(w),w.castShadow&&R.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||w.intersectsFrustum(ot)){$&&Kt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(dt);let De=fe.update(w),Ie=w.material;Ie.visible&&P.push(w,De,Ie,ne,Kt.z,null,L)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||w.intersectsFrustum(ot))){let De=fe.update(w),Ie=w.material;if($&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Kt.copy(w.boundingSphere.center)):(De.boundingSphere===null&&De.computeBoundingSphere(),Kt.copy(De.boundingSphere.center)),Kt.applyMatrix4(w.matrixWorld).applyMatrix4(dt)),Array.isArray(Ie)){let We=De.groups;for(let Xe=0,rt=We.length;Xe<rt;Xe++){let lt=We[Xe],Ve=Ie[lt.materialIndex];Ve&&Ve.visible&&P.push(w,De,Ve,ne,Kt.z,lt,L)}}else Ie.visible&&P.push(w,De,Ie,ne,Kt.z,null,L)}}let Le=w.children;for(let De=0,Ie=Le.length;De<Ie;De++)Ur(Le[De],L,ne,$)}function Ba(w,L,ne,$){let{opaque:J,transmissive:Le,transparent:De}=w;R.setupLightsView(ne),vt===!0&&Ye.setGlobalState(B.clippingPlanes,ne),$&&M.viewport(_e.copy($)),J.length>0&&zi(J,L,ne),Le.length>0&&zi(Le,L,ne),De.length>0&&zi(De,L,ne),M.buffers.depth.setTest(!0),M.buffers.depth.setMask(!0),M.buffers.color.setMask(!0),M.setPolygonOffset(!1)}function Fr(w,L,ne,$){if((ne.isScene===!0?ne.overrideMaterial:null)!==null)return;if(R.state.transmissionRenderTarget[$.id]===void 0){let Ve=bt.has("EXT_color_buffer_half_float")||bt.has("EXT_color_buffer_float");R.state.transmissionRenderTarget[$.id]=new Wn(1,1,{generateMipmaps:!0,type:Ve?bi:qn,minFilter:Ss,samples:Math.max(4,N.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}let Le=R.state.transmissionRenderTarget[$.id],De=$.viewport||_e;Le.setSize(De.z*B.transmissionResolutionScale,De.w*B.transmissionResolutionScale);let Ie=B.getRenderTarget(),We=B.getActiveCubeFace(),Xe=B.getActiveMipmapLevel();B.setRenderTarget(Le),B.getClearColor(Nt),ct=B.getClearAlpha(),ct<1&&B.setClearColor(16777215,.5),B.clear(),Vt&&it.render(ne);let rt=B.toneMapping;B.toneMapping=yi;let lt=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),R.setupLightsView($),vt===!0&&Ye.setGlobalState(B.clippingPlanes,$),zi(w,ne,$),re.updateMultisampleRenderTarget(Le),re.updateRenderTargetMipmap(Le),bt.has("WEBGL_multisampled_render_to_texture")===!1){let Ve=!1;for(let wt=0,Xt=L.length;wt<Xt;wt++){let Ut=L[wt],{object:ie,geometry:Ft,material:Fe,group:fn}=Ut;if(Fe.side===Xn&&ie.layers.test($.layers)){let yt=Fe.side;Fe.side=Sn,Fe.needsUpdate=!0,$n(ie,ne,$,Ft,Fe,fn),Fe.side=yt,Fe.needsUpdate=!0,Ve=!0}}Ve===!0&&(re.updateMultisampleRenderTarget(Le),re.updateRenderTargetMipmap(Le))}B.setRenderTarget(Ie,We,Xe),B.setClearColor(Nt,ct),lt!==void 0&&($.viewport=lt),B.toneMapping=rt}function zi(w,L,ne){let $=L.isScene===!0?L.overrideMaterial:null;for(let J=0,Le=w.length;J<Le;J++){let De=w[J],{object:Ie,geometry:We,group:Xe}=De,rt=De.material;rt.allowOverride===!0&&$!==null&&(rt=$),Ie.layers.test(ne.layers)&&$n(Ie,L,ne,We,rt,Xe)}}function $n(w,L,ne,$,J,Le){q!==null&&J.isNodeMaterial&&q.setObject(w,J),w.onBeforeRender(B,L,ne,$,J,Le),w.modelViewMatrix.multiplyMatrices(ne.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),J.onBeforeRender(B,L,ne,$,w,Le),J.transparent===!0&&J.side===Xn&&J.forceSinglePass===!1?(J.side=Sn,J.needsUpdate=!0,B.renderBufferDirect(ne,L,$,J,w,Le),J.side=vs,J.needsUpdate=!0,B.renderBufferDirect(ne,L,$,J,w,Le),J.side=Xn):B.renderBufferDirect(ne,L,$,J,w,Le),w.onAfterRender(B,L,ne,$,J,Le)}function ki(w,L,ne){L.isScene!==!0&&(L=bn);let $=j.get(w),J=R.state.lights,Le=R.state.shadowsArray,De=J.state.version,Ie=Ee.getParameters(w,J.state,Le,L,ne,R.state.lightProbeGridArray),We=Ee.getProgramCacheKey(Ie),Xe=$.programs;$.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?L.environment:null,$.fog=L.fog;let rt=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;$.envMap=Me.get(w.envMap||$.environment,rt),$.envMapRotation=$.environment!==null&&w.envMap===null?L.environmentRotation:w.envMapRotation,Xe===void 0&&(w.addEventListener("dispose",ri),Xe=new Map,$.programs=Xe);let lt=Xe.get(We);if(lt!==void 0){if($.currentProgram===lt&&$.lightsStateVersion===De)return ka(w,Ie),lt}else Ie.uniforms=Ee.getUniforms(w),q!==null&&w.isNodeMaterial&&q.build(w,ne,Ie),w.onBeforeCompile(Ie,B),lt=Ee.acquireProgram(Ie,We),Xe.set(We,lt),$.uniforms=Ie.uniforms;let Ve=$.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ve.clippingPlanes=Ye.uniform),ka(w,Ie),$.needsLights=Or(w),$.lightsStateVersion=De,$.needsLights&&(Ve.ambientLightColor.value=J.state.ambient,Ve.lightProbe.value=J.state.probe,Ve.sunLights.value=J.state.sun,Ve.sunLightShadows.value=J.state.sunShadow,Ve.directionalLights.value=J.state.directional,Ve.directionalLightShadows.value=J.state.directionalShadow,Ve.spotLights.value=J.state.spot,Ve.spotLightShadows.value=J.state.spotShadow,Ve.rectAreaLights.value=J.state.rectArea,Ve.ltc_1.value=J.state.rectAreaLTC1,Ve.ltc_2.value=J.state.rectAreaLTC2,Ve.pointLights.value=J.state.point,Ve.pointLightShadows.value=J.state.pointShadow,Ve.hemisphereLights.value=J.state.hemi,Ve.sunShadowMatrix.value=J.state.sunShadowMatrix,Ve.sunShadowCascade.value=J.state.sunShadowCascade,Ve.directionalShadowMatrix.value=J.state.directionalShadowMatrix,Ve.spotLightMatrix.value=J.state.spotLightMatrix,Ve.spotLightMap.value=J.state.spotLightMap,Ve.pointShadowMatrix.value=J.state.pointShadowMatrix),$.lightProbeGrid=R.state.lightProbeGridArray.length>0,$.currentProgram=lt,$.uniformsList=null,lt}function za(w){if(w.uniformsList===null){let L=w.currentProgram.getUniforms();w.uniformsList=Lr.seqWithValue(L.seq,w.uniforms)}return w.uniformsList}function ka(w,L){let ne=j.get(w);ne.outputColorSpace=L.outputColorSpace,ne.batching=L.batching,ne.batchingColor=L.batchingColor,ne.instancing=L.instancing,ne.instancingColor=L.instancingColor,ne.instancingMorph=L.instancingMorph,ne.skinning=L.skinning,ne.morphTargets=L.morphTargets,ne.morphNormals=L.morphNormals,ne.morphColors=L.morphColors,ne.morphTargetsCount=L.morphTargetsCount,ne.numClippingPlanes=L.numClippingPlanes,ne.numIntersection=L.numClipIntersection,ne.vertexAlphas=L.vertexAlphas,ne.vertexTangents=L.vertexTangents,ne.toneMapping=L.toneMapping}function uc(w,L){if(w.length===0)return null;if(w.length===1)return w[0].texture!==null?w[0]:null;E.setFromMatrixPosition(L.matrixWorld);for(let ne=0,$=w.length;ne<$;ne++){let J=w[ne];if(J.texture!==null&&J.boundingBox.containsPoint(E))return J}return null}function Va(w,L,ne,$,J){L.isScene!==!0&&(L=bn),re.resetTextureUnits();let Le=L.fog,De=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?L.environment:null,Ie=ve===null?B.outputColorSpace:ve.isXRRenderTarget===!0?ve.texture.colorSpace:Mt.workingColorSpace,We=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,Xe=Me.get($.envMap||De,We),rt=$.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,lt=!!ne.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Ve=!!ne.morphAttributes.position,wt=!!ne.morphAttributes.normal,Xt=!!ne.morphAttributes.color,Ut=yi;$.toneMapped&&(ve===null||ve.isXRRenderTarget===!0)&&(Ut=B.toneMapping);let ie=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,Ft=ie!==void 0?ie.length:0,Fe=j.get($),fn=R.state.lights;if(vt===!0&&(mt===!0||w!==me)){let Ot=w===me&&$.id===ae;Ye.setState($,w,Ot)}let yt=!1;$.version===Fe.__version?(Fe.needsLights&&Fe.lightsStateVersion!==fn.state.version||Fe.outputColorSpace!==Ie||J.isBatchedMesh&&Fe.batching===!1||!J.isBatchedMesh&&Fe.batching===!0||J.isBatchedMesh&&Fe.batchingColor===!0&&J._colorsTexture===null||J.isBatchedMesh&&Fe.batchingColor===!1&&J._colorsTexture!==null||J.isInstancedMesh&&Fe.instancing===!1||!J.isInstancedMesh&&Fe.instancing===!0||J.isSkinnedMesh&&Fe.skinning===!1||!J.isSkinnedMesh&&Fe.skinning===!0||J.isInstancedMesh&&Fe.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&Fe.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&Fe.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&Fe.instancingMorph===!1&&J.morphTexture!==null||Fe.envMap!==Xe||$.fog===!0&&Fe.fog!==Le||Fe.numClippingPlanes!==void 0&&(Fe.numClippingPlanes!==Ye.numPlanes||Fe.numIntersection!==Ye.numIntersection)||Fe.vertexAlphas!==rt||Fe.vertexTangents!==lt||Fe.morphTargets!==Ve||Fe.morphNormals!==wt||Fe.morphColors!==Xt||Fe.toneMapping!==Ut||Fe.morphTargetsCount!==Ft||!!Fe.lightProbeGrid!=R.state.lightProbeGridArray.length>0)&&(yt=!0):(yt=!0,Fe.__version=$.version);let an=Fe.currentProgram;yt===!0&&(an=ki($,L,J),q&&$.isNodeMaterial&&q.onUpdateProgram($,an,Fe));let Jn=!1,En=!1,Ai=!1,Et=an.getUniforms(),Gt=Fe.uniforms;if(M.useProgram(an.program)&&(Jn=!0,En=!0,Ai=!0),$.id!==ae&&(ae=$.id,En=!0),Fe.needsLights){let Ot=uc(R.state.lightProbeGridArray,J);Fe.lightProbeGrid!==Ot&&(Fe.lightProbeGrid=Ot,En=!0)}if(Jn||me!==w){M.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Et.setValue(H,"projectionMatrix",w.projectionMatrix),Et.setValue(H,"viewMatrix",w.matrixWorldInverse);let Ci=Et.map.cameraPosition;Ci!==void 0&&Ci.setValue(H,Tt.setFromMatrixPosition(w.matrixWorld)),N.logarithmicDepthBuffer&&Et.setValue(H,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&Et.setValue(H,"isOrthographic",w.isOrthographicCamera===!0),me!==w&&(me=w,En=!0,Ai=!0)}if(Fe.needsLights&&(fn.state.sunShadowMap.length>0&&Et.setValue(H,"sunShadowMap",fn.state.sunShadowMap,re),fn.state.directionalShadowMap.length>0&&Et.setValue(H,"directionalShadowMap",fn.state.directionalShadowMap,re),fn.state.spotShadowMap.length>0&&Et.setValue(H,"spotShadowMap",fn.state.spotShadowMap,re),fn.state.pointShadowMap.length>0&&Et.setValue(H,"pointShadowMap",fn.state.pointShadowMap,re)),J.isSkinnedMesh){Et.setOptional(H,J,"bindMatrix"),Et.setOptional(H,J,"bindMatrixInverse");let Ot=J.skeleton;Ot&&(Ot.boneTexture===null&&Ot.computeBoneTexture(),Et.setValue(H,"boneTexture",Ot.boneTexture,re))}J.isBatchedMesh&&(Et.setOptional(H,J,"batchingTexture"),Et.setValue(H,"batchingTexture",J._matricesTexture,re),Et.setOptional(H,J,"batchingIdTexture"),Et.setValue(H,"batchingIdTexture",J._indirectTexture,re),Et.setOptional(H,J,"batchingColorTexture"),J._colorsTexture!==null&&Et.setValue(H,"batchingColorTexture",J._colorsTexture,re));let Ei=ne.morphAttributes;if((Ei.position!==void 0||Ei.normal!==void 0||Ei.color!==void 0)&&V.update(J,ne,an),(En||Fe.receiveShadow!==J.receiveShadow)&&(Fe.receiveShadow=J.receiveShadow,Et.setValue(H,"receiveShadow",J.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&L.environment!==null&&(Gt.envMapIntensity.value=L.environmentIntensity),Gt.dfgLUT!==void 0&&(Gt.dfgLUT.value=Dx()),En){if(Et.setValue(H,"toneMappingExposure",B.toneMappingExposure),Fe.needsLights&&Ts(Gt,Ai),Le&&$.fog===!0&&He.refreshFogUniforms(Gt,Le),He.refreshMaterialUniforms(Gt,$,pe,ce,R.state.transmissionRenderTarget[w.id]),Fe.needsLights&&Fe.lightProbeGrid){let Ot=Fe.lightProbeGrid;Gt.probesSH.value=Ot.texture,Gt.probesMin.value.copy(Ot.boundingBox.min),Gt.probesMax.value.copy(Ot.boundingBox.max),Gt.probesResolution.value.copy(Ot.resolution)}Lr.upload(H,za(Fe),Gt,re)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(Lr.upload(H,za(Fe),Gt,re),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&Et.setValue(H,"center",J.center),Et.setValue(H,"modelViewMatrix",J.modelViewMatrix),Et.setValue(H,"normalMatrix",J.normalMatrix),Et.setValue(H,"modelMatrix",J.matrixWorld),$.uniformsGroups!==void 0){let Ot=$.uniformsGroups;for(let Ci=0,ji=Ot.length;Ci<ji;Ci++){let Br=Ot[Ci];xe.update(Br,an),xe.bind(Br,an)}}return an}function Ts(w,L){w.ambientLightColor.needsUpdate=L,w.lightProbe.needsUpdate=L,w.sunLights.needsUpdate=L,w.sunLightShadows.needsUpdate=L,w.directionalLights.needsUpdate=L,w.directionalLightShadows.needsUpdate=L,w.pointLights.needsUpdate=L,w.pointLightShadows.needsUpdate=L,w.spotLights.needsUpdate=L,w.spotLightShadows.needsUpdate=L,w.rectAreaLights.needsUpdate=L,w.hemisphereLights.needsUpdate=L}function Or(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return he},this.getActiveMipmapLevel=function(){return oe},this.getRenderTarget=function(){return ve},this.setRenderTargetTextures=function(w,L,ne){let $=j.get(w);$.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),j.get(w.texture).__webglTexture=L,j.get(w.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:ne,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,L){let ne=j.get(w);ne.__webglFramebuffer=L,ne.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(w,L=0,ne=0){ve=w,he=L,oe=ne;let $=null,J=!1,Le=!1;if(w){let Ie=j.get(w);if(Ie.__useDefaultFramebuffer!==void 0){M.bindFramebuffer(H.FRAMEBUFFER,Ie.__webglFramebuffer),_e.copy(w.viewport),Te.copy(w.scissor),Oe=w.scissorTest,M.viewport(_e),M.scissor(Te),M.setScissorTest(Oe),ae=-1;return}else if(Ie.__webglFramebuffer===void 0)re.setupRenderTarget(w);else if(Ie.__hasExternalTextures)re.rebindTextures(w,j.get(w.texture).__webglTexture,j.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let rt=w.depthTexture;if(Ie.__boundDepthTexture!==rt){if(rt!==null&&j.has(rt)&&(w.width!==rt.image.width||w.height!==rt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");re.setupDepthRenderbuffer(w)}}let We=w.texture;(We.isData3DTexture||We.isDataArrayTexture||We.isCompressedArrayTexture)&&(Le=!0);let Xe=j.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Xe[L])?$=Xe[L][ne]:$=Xe[L],J=!0):w.samples>0&&re.useMultisampledRTT(w)===!1?$=j.get(w).__webglMultisampledFramebuffer:Array.isArray(Xe)?$=Xe[ne]:$=Xe,_e.copy(w.viewport),Te.copy(w.scissor),Oe=w.scissorTest}else _e.copy(ze).multiplyScalar(pe).floor(),Te.copy(ut).multiplyScalar(pe).floor(),Oe=nn;if(ne!==0&&($=Q),M.bindFramebuffer(H.FRAMEBUFFER,$)&&M.drawBuffers(w,$),M.viewport(_e),M.scissor(Te),M.setScissorTest(Oe),J){let Ie=j.get(w.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+L,Ie.__webglTexture,ne)}else if(Le){let Ie=L;for(let We=0;We<w.textures.length;We++){let Xe=j.get(w.textures[We]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+We,Xe.__webglTexture,ne,Ie)}}else if(w!==null&&ne!==0){let Ie=j.get(w.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Ie.__webglTexture,ne)}ae=-1};function As(w){let L=j.get(w);return(L.__readFormat!==w.format||L.__readType!==w.type)&&(L.__readFormat=w.format,L.__readType=w.type,L.__formatReadable=N.textureFormatReadable(w.format),L.__typeReadable=N.textureTypeReadable(w.type)),L}this.readRenderTargetPixels=function(w,L,ne,$,J,Le,De,Ie=0){if(!(w&&w.isWebGLRenderTarget)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let We=j.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&De!==void 0&&(We=We[De]),We){M.bindFramebuffer(H.FRAMEBUFFER,We);try{let Xe=w.textures[Ie],rt=Xe.format,lt=Xe.type;w.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Ie);let Ve=As(Xe);if(Ve.__formatReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ve.__typeReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=w.width-$&&ne>=0&&ne<=w.height-J&&H.readPixels(L,ne,$,J,be.convert(rt),be.convert(lt),Le)}finally{let Xe=ve!==null?j.get(ve).__webglFramebuffer:null;M.bindFramebuffer(H.FRAMEBUFFER,Xe)}}},this.readRenderTargetPixelsAsync=async function(w,L,ne,$,J,Le,De,Ie=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let We=j.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&De!==void 0&&(We=We[De]),We)if(L>=0&&L<=w.width-$&&ne>=0&&ne<=w.height-J){M.bindFramebuffer(H.FRAMEBUFFER,We);let Xe=w.textures[Ie],rt=Xe.format,lt=Xe.type;w.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Ie);let Ve=As(Xe);if(Ve.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ve.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let wt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,wt),H.bufferData(H.PIXEL_PACK_BUFFER,Le.byteLength,H.STREAM_READ),H.readPixels(L,ne,$,J,be.convert(rt),be.convert(lt),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let Xt=ve!==null?j.get(ve).__webglFramebuffer:null;M.bindFramebuffer(H.FRAMEBUFFER,Xt);let Ut=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Pd(H,Ut,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,wt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,Le),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(wt),H.deleteSync(Ut),Le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,L=null,ne=0){let $=Math.pow(2,-ne),J=Math.floor(w.image.width*$),Le=Math.floor(w.image.height*$),De=L!==null?L.x:0,Ie=L!==null?L.y:0;re.setTexture2D(w,0),H.copyTexSubImage2D(H.TEXTURE_2D,ne,0,0,De,Ie,J,Le),M.unbindTexture()},this.copyTextureToTexture=function(w,L,ne=null,$=null,J=0,Le=0){let De,Ie,We,Xe,rt,lt,Ve,wt,Xt,Ut=w.isCompressedTexture?w.mipmaps[Le]:w.image;if(ne!==null)De=ne.max.x-ne.min.x,Ie=ne.max.y-ne.min.y,We=ne.isBox3?ne.max.z-ne.min.z:1,Xe=ne.min.x,rt=ne.min.y,lt=ne.isBox3?ne.min.z:0;else{let Gt=Math.pow(2,-J);De=Math.floor(Ut.width*Gt),Ie=Math.floor(Ut.height*Gt),w.isDataArrayTexture?We=Ut.depth:w.isData3DTexture?We=Math.floor(Ut.depth*Gt):We=1,Xe=0,rt=0,lt=0}$!==null?(Ve=$.x,wt=$.y,Xt=$.z):(Ve=0,wt=0,Xt=0);let ie=be.convert(L.format),Ft=be.convert(L.type),Fe;L.isData3DTexture?(re.setTexture3D(L,0),Fe=H.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(re.setTexture2DArray(L,0),Fe=H.TEXTURE_2D_ARRAY):(re.setTexture2D(L,0),Fe=H.TEXTURE_2D),M.activeTexture(H.TEXTURE0),M.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,L.flipY),M.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),M.pixelStorei(H.UNPACK_ALIGNMENT,L.unpackAlignment);let fn=M.getParameter(H.UNPACK_ROW_LENGTH),yt=M.getParameter(H.UNPACK_IMAGE_HEIGHT),an=M.getParameter(H.UNPACK_SKIP_PIXELS),Jn=M.getParameter(H.UNPACK_SKIP_ROWS),En=M.getParameter(H.UNPACK_SKIP_IMAGES);M.pixelStorei(H.UNPACK_ROW_LENGTH,Ut.width),M.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Ut.height),M.pixelStorei(H.UNPACK_SKIP_PIXELS,Xe),M.pixelStorei(H.UNPACK_SKIP_ROWS,rt),M.pixelStorei(H.UNPACK_SKIP_IMAGES,lt);let Ai=w.isDataArrayTexture||w.isData3DTexture,Et=L.isDataArrayTexture||L.isData3DTexture;if(w.isDepthTexture){let Gt=j.get(w),Ei=j.get(L),Ot=j.get(Gt.__renderTarget),Ci=j.get(Ei.__renderTarget);M.bindFramebuffer(H.READ_FRAMEBUFFER,Ot.__webglFramebuffer),M.bindFramebuffer(H.DRAW_FRAMEBUFFER,Ci.__webglFramebuffer);for(let ji=0;ji<We;ji++)Ai&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,j.get(w).__webglTexture,J,lt+ji),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,j.get(L).__webglTexture,Le,Xt+ji)),H.blitFramebuffer(Xe,rt,De,Ie,Ve,wt,De,Ie,H.DEPTH_BUFFER_BIT,H.NEAREST);M.bindFramebuffer(H.READ_FRAMEBUFFER,null),M.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(J!==0||w.isRenderTargetTexture||j.has(w)){let Gt=j.get(w),Ei=j.get(L);M.bindFramebuffer(H.READ_FRAMEBUFFER,G),M.bindFramebuffer(H.DRAW_FRAMEBUFFER,te);for(let Ot=0;Ot<We;Ot++)Ai?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Gt.__webglTexture,J,lt+Ot):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Gt.__webglTexture,J),Et?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Ei.__webglTexture,Le,Xt+Ot):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Ei.__webglTexture,Le),J!==0?H.blitFramebuffer(Xe,rt,De,Ie,Ve,wt,De,Ie,H.COLOR_BUFFER_BIT,H.NEAREST):Et?H.copyTexSubImage3D(Fe,Le,Ve,wt,Xt+Ot,Xe,rt,De,Ie):H.copyTexSubImage2D(Fe,Le,Ve,wt,Xe,rt,De,Ie);M.bindFramebuffer(H.READ_FRAMEBUFFER,null),M.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Et?w.isDataTexture||w.isData3DTexture?H.texSubImage3D(Fe,Le,Ve,wt,Xt,De,Ie,We,ie,Ft,Ut.data):L.isCompressedArrayTexture?H.compressedTexSubImage3D(Fe,Le,Ve,wt,Xt,De,Ie,We,ie,Ut.data):H.texSubImage3D(Fe,Le,Ve,wt,Xt,De,Ie,We,ie,Ft,Ut):w.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,Le,Ve,wt,De,Ie,ie,Ft,Ut.data):w.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,Le,Ve,wt,Ut.width,Ut.height,ie,Ut.data):H.texSubImage2D(H.TEXTURE_2D,Le,Ve,wt,De,Ie,ie,Ft,Ut);M.pixelStorei(H.UNPACK_ROW_LENGTH,fn),M.pixelStorei(H.UNPACK_IMAGE_HEIGHT,yt),M.pixelStorei(H.UNPACK_SKIP_PIXELS,an),M.pixelStorei(H.UNPACK_SKIP_ROWS,Jn),M.pixelStorei(H.UNPACK_SKIP_IMAGES,En),Le===0&&L.generateMipmaps&&H.generateMipmap(Fe),M.unbindTexture()},this.initRenderTarget=function(w){j.get(w).__webglFramebuffer===void 0&&re.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?re.setTextureCube(w,0):w.isData3DTexture?re.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?re.setTexture2DArray(w,0):re.setTexture2D(w,0),M.unbindTexture()},this.resetState=function(){he=0,oe=0,ve=null,M.reset(),Ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}};var Wt='"Sora", "Manrope", system-ui, sans-serif',rn='"Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',kt="#F4F6FA",tn="#A7B0C0",Tn="#5EEAD4",Ua="#FBBF24",Nx={listening:"Listening",thinking:"Thinking"},$h=1;async function Ux(){if(typeof FontFace>"u"||!document.fonts)return;let i=[new FontFace("Sora","url(../fonts/sora.woff2)",{weight:"300 800"}),new FontFace("Manrope","url(../fonts/manrope.woff2)",{weight:"400 700"})],e=Promise.all(i.map(async t=>{await t.load(),document.fonts.add(t)}));await Promise.race([e,new Promise(t=>setTimeout(t,2500))]).catch(()=>{})}var Fx=`
varying vec3 vNormal; varying vec3 vEye; varying vec3 vLocal;
void main() {
  vLocal = position;
  vNormal = normalMatrix * normal;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vEye = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`,Ox=`
uniform vec3 uAccent;
uniform float uEnergy; uniform float uTime; uniform float uState;
varying vec3 vNormal; varying vec3 vEye; varying vec3 vLocal;
float roundedPanel(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float fillShape(float d) {
  float aa = max(fwidth(d), 0.00018);
  return 1.0 - smoothstep(-aa, aa, d);
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vEye);
  vec3 lamp = normalize(vec3(-0.48, 0.58, 0.72));
  float key = max(dot(n, lamp), 0.0);
  float edge = pow(1.0 - max(dot(n, v), 0.0), 2.4);
  vec3 h = normalize(lamp + v);
  float sheen = pow(max(dot(n, h), 0.0), 19.0);
  float flank = max(dot(n, normalize(vec3(0.55, -0.3, 0.4))), 0.0);
  vec3 shell = vec3(0.15, 0.17, 0.20) * (0.22 + 0.79 * key + 0.14 * flank);
  shell += vec3(0.16, 0.18, 0.21) * (0.42 * sheen + 0.26 * edge);
  float seam = fillShape(abs(vLocal.z + 0.014) - 0.0013);
  shell *= 1.0 - 0.48 * seam;
  float front = smoothstep(0.029, 0.037, vLocal.z);
  vec2 panelAt = vLocal.xy - vec2(0.0, 0.002);
  float panel = front * fillShape(roundedPanel(panelAt, vec2(0.076, 0.034), 0.011));
  float liner = front * fillShape(roundedPanel(panelAt, vec2(0.079, 0.037), 0.013));
  vec3 glass = vec3(0.009, 0.014, 0.020) + sheen * vec3(0.024, 0.036, 0.048);
  glass += exp(-pow((vLocal.y + 0.21 * vLocal.x - 0.021) * 106.0, 2.0)) * 0.023;
  vec3 shade = mix(shell, vec3(0.047, 0.056, 0.066) * (0.45 + 0.8 * key), liner);
  shade = mix(shade, glass, panel);
  // Nine tiny light pipes sit under the glass. No emissive cloud around the body.
  float slot = floor(vLocal.x / 0.012 + 0.5);
  float bx = vLocal.x - slot * 0.012;
  float center = exp(-abs(slot) * 0.24);
  float pulse = 0.55 + 0.45 * sin(uTime * 6.0 - slot * 0.74);
  float stateOn = step(0.5, uState);
  float size = 0.0022 + stateOn * center * (0.002 + 0.014 * uEnergy * pulse);
  float bar = step(abs(slot), 4.0) * fillShape(roundedPanel(vec2(bx, vLocal.y), vec2(0.0018, size), 0.0015));
  float sweep = 0.28 + 0.72 * exp(-1.4 * abs(slot - sin(uTime * 1.55) * 4.0));
  float brightness = mix(0.22 + 0.5 * center, 0.48 + 0.44 * uEnergy, stateOn);
  if (uState > 1.5 && uState < 2.5) brightness = sweep;
  shade += panel * bar * uAccent * brightness;
  gl_FragColor = vec4(shade, 1.0);
  #include <colorspace_fragment>
}`;function Bx(){let i=new F(.105,.063,.044),e=.016,t=i.clone().addScalar(-e),n=t.clone().negate(),s=new ci(i.x*2,i.y*2,i.z*2,22,16,12),r=s.getAttribute("position"),a=s.getAttribute("normal"),o=new F,c=new F,h=new F;for(let d=0;d<r.count;d++)o.fromBufferAttribute(r,d),c.copy(o).clamp(n,t),h.subVectors(o,c).normalize(),o.copy(c).addScaledVector(h,e),r.setXYZ(d,o.x,o.y,o.z),a.setXYZ(d,h.x,h.y,h.z);return s}function zx(i=8246268){let e=new _n({uniforms:{uTime:{value:0},uEnergy:{value:0},uState:{value:0},uAccent:{value:new je(i)}},vertexShader:Fx,fragmentShader:Ox}),t=new ft(Bx(),e);return t.rotation.set(.1,-.18,0),t}function Jt(i,e,t=2400){let n=document.createElement("canvas");n.width=Math.max(8,Math.round(i*t)),n.height=Math.max(8,Math.round(e*t));let s=n.getContext("2d"),r=new Us(n);r.colorSpace=mn,r.anisotropy=$h;let a=new un({map:r,transparent:!0,depthWrite:!1}),o=new ft(new $i(i,e),a);return{canvas:n,ctx:s,tex:r,mesh:o,w:n.width,h:n.height,update(){r.needsUpdate=!0}}}function Yn(i,e,t,n,s,r){r=Math.min(r,n/2,s/2),i.beginPath(),i.moveTo(e+r,t),i.arcTo(e+n,t,e+n,t+s,r),i.arcTo(e+n,t+s,e,t+s,r),i.arcTo(e,t+s,e,t,r),i.arcTo(e,t,e+n,t,r),i.closePath()}function Dn(i,e,t,n,s={}){i.clearRect(0,0,e,t);let r=3,a=r;Yn(i,a,a,e-a*2,t-a*2,n);let o=i.createLinearGradient(0,0,0,t);if(o.addColorStop(0,s.fill0||"rgba(24, 27, 36, 0.94)"),o.addColorStop(1,s.fill1||"rgba(13, 15, 21, 0.95)"),i.fillStyle=o,i.fill(),i.lineWidth=s.hot?r*1.6:r,i.strokeStyle=s.hot?"rgba(94, 234, 212, 0.9)":"rgba(255, 255, 255, 0.13)",i.stroke(),!s.hot){let c=i.createLinearGradient(a+n,0,e-a-n,0);c.addColorStop(0,"rgba(255,255,255,0)"),c.addColorStop(.5,"rgba(255,255,255,0.34)"),c.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=c,i.fillRect(a+n,a-r/2,e-2*(a+n),r)}}function gt(i,e,t,n,s,r,a=500,o="left",c=rn,h="0px"){i.font=`${a} ${s}px ${c}`,i.fillStyle=r,i.textAlign=o,i.textBaseline="alphabetic","letterSpacing"in i&&(i.letterSpacing=h),i.fillText(e,t,n),"letterSpacing"in i&&(i.letterSpacing="0px")}function An(i,e,t){if(e=String(e||""),i.measureText(e).width<=t)return e;for(;e&&i.measureText(e+"\u2026").width>t;)e=e.slice(0,-1);return e+"\u2026"}function kx(){let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,0.9)"),t.addColorStop(.35,"rgba(255,255,255,0.32)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128);let n=new Us(i);return n.colorSpace=mn,n}var Vx={mic(i){i.beginPath(),Yn(i,39,16,22,42,11),i.stroke(),i.beginPath(),i.arc(50,48,22,.12*Math.PI,.88*Math.PI),i.stroke(),i.beginPath(),i.moveTo(50,70),i.lineTo(50,84),i.stroke()},done(i){i.beginPath(),i.moveTo(27,52),i.lineTo(43,68),i.lineTo(74,35),i.stroke()},quiet(i){i.beginPath(),Yn(i,32,32,36,36,7),i.stroke()},end(i){i.beginPath(),i.moveTo(20,60),i.quadraticCurveTo(50,32,80,60),i.lineTo(72,69),i.lineTo(61,61),i.lineTo(61,53),i.quadraticCurveTo(50,48,39,53),i.lineTo(39,61),i.lineTo(28,69),i.closePath(),i.stroke()},eye(i){i.beginPath(),i.moveTo(14,50),i.quadraticCurveTo(50,16,86,50),i.quadraticCurveTo(50,84,14,50),i.stroke(),i.beginPath(),i.arc(50,50,11,0,Math.PI*2),i.stroke()},pc(i){i.beginPath(),Yn(i,16,22,68,44,6),i.stroke(),i.beginPath(),i.moveTo(36,82),i.lineTo(64,82),i.moveTo(50,66),i.lineTo(50,82),i.stroke()},pin(i){i.beginPath(),i.moveTo(50,86),i.lineTo(50,62),i.stroke(),i.beginPath(),i.moveTo(31,62),i.lineTo(69,62),i.lineTo(62,46),i.lineTo(62,20),i.lineTo(38,20),i.lineTo(38,46),i.closePath(),i.stroke()},leave(i){i.beginPath(),i.moveTo(32,32),i.lineTo(68,68),i.moveTo(68,32),i.lineTo(32,68),i.stroke()},think(i){for(let e=0;e<3;e++)i.beginPath(),i.arc(30+e*20,50,4.5,0,Math.PI*2),i.stroke()},photos(i){i.beginPath(),Yn(i,16,24,68,52,8),i.stroke(),i.beginPath(),i.moveTo(23,69),i.lineTo(42,49),i.lineTo(56,62),i.lineTo(65,54),i.lineTo(78,69),i.stroke(),i.beginPath(),i.arc(64,38,5,0,Math.PI*2),i.stroke()},style(i){let e=(t,n,s)=>{i.beginPath(),i.moveTo(t,n-s),i.quadraticCurveTo(t,n,t+s,n),i.quadraticCurveTo(t,n,t,n+s),i.quadraticCurveTo(t,n,t-s,n),i.quadraticCurveTo(t,n,t,n-s),i.stroke()};e(44,56,26),e(74,28,12)},folder(i){i.beginPath(),i.moveTo(14,30),i.lineTo(40,30),i.lineTo(48,38),i.lineTo(86,38),i.lineTo(86,78),i.lineTo(14,78),i.closePath(),i.stroke()},doc(i){i.beginPath(),i.moveTo(28,14),i.lineTo(60,14),i.lineTo(76,30),i.lineTo(76,86),i.lineTo(28,86),i.closePath(),i.stroke(),i.beginPath(),i.moveTo(38,50),i.lineTo(66,50),i.moveTo(38,62),i.lineTo(66,62),i.moveTo(38,74),i.lineTo(56,74),i.stroke()},close(i){i.beginPath(),i.moveTo(34,34),i.lineTo(66,66),i.moveTo(66,34),i.lineTo(34,66),i.stroke()},back(i){i.beginPath(),i.moveTo(58,30),i.lineTo(38,50),i.lineTo(58,70),i.stroke()},next(i){i.beginPath(),i.moveTo(42,30),i.lineTo(62,50),i.lineTo(42,70),i.stroke()},up(i){i.beginPath(),i.moveTo(30,56),i.lineTo(50,36),i.lineTo(70,56),i.moveTo(50,36),i.lineTo(50,74),i.stroke()},search(i){i.beginPath(),i.arc(44,44,20,0,Math.PI*2),i.stroke(),i.beginPath(),i.moveTo(59,59),i.lineTo(76,76),i.stroke()},pause(i){i.beginPath(),i.moveTo(40,32),i.lineTo(40,68),i.moveTo(60,32),i.lineTo(60,68),i.stroke()},holo(i){i.beginPath(),i.moveTo(50,22),i.lineTo(76,36),i.lineTo(76,64),i.lineTo(50,78),i.lineTo(24,64),i.lineTo(24,36),i.closePath(),i.stroke(),i.beginPath(),i.moveTo(24,36),i.lineTo(50,50),i.lineTo(76,36),i.moveTo(50,50),i.lineTo(50,78),i.stroke()}};function df(i,e){let{ctx:t,w:n,h:s}=i;t.clearRect(0,0,n,s),t.beginPath(),t.arc(n/2,s/2,n/2-4,0,Math.PI*2),t.fillStyle="rgba(20, 23, 31, 0.95)",t.fill(),t.lineWidth=3,t.strokeStyle="rgba(255,255,255,0.18)",t.stroke(),wi(t,e,n/2,s/2,n*.62,kt,7),i.update()}function wi(i,e,t,n,s,r=kt,a=6){i.save();let o=s/100;i.translate(t-50*o,n-50*o),i.scale(o,o),i.strokeStyle=r,i.fillStyle=r,i.lineWidth=a,i.lineCap="round",i.lineJoin="round",Vx[e]?.(i),i.restore()}async function YM({mode:i,session:e,api:t,tint:n}){let s=i==="flat",r=i==="immersive-ar",a=t.util;await Ux();let o=new ac({antialias:!0,alpha:!0,powerPreference:"high-performance"});o.setClearColor(0,0),o.outputColorSpace=mn,o.setPixelRatio(s?Math.min(2,window.devicePixelRatio||1):1),$h=Math.max(1,o.capabilities.getMaxAnisotropy?.()||1),o.setSize(window.innerWidth,window.innerHeight);let c=o.domElement;Object.assign(c.style,{position:"fixed",inset:"0",width:"100vw",height:"100vh",zIndex:"2147483000",touchAction:"none",display:s?"block":"none"}),document.body.appendChild(c);let h=new sa,d=new Pn(70,window.innerWidth/window.innerHeight,.01,100);d.position.set(0,1.6,0),h.add(d);let x=[],u=l=>(x.push(l),l),m=[],y=0,T=(()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}})(),v=l=>1-Math.pow(1-Math.min(1,Math.max(0,l)),4),_=!1,C=new je,U=0,E=!1;try{U=Math.max(0,Fa.findIndex(l=>l.name===localStorage.getItem("izuki.vr.theme")))}catch{}function P(l){let p=Fa[l];C.setHex(p.halo),l===0&&/^#[0-9a-f]{6}$/i.test(n||"")&&C.lerp(new je(n),.68),M?.set(p);let g=!!p.light&&!!M;if(g!==E){E=g;for(let S of ve)S.draw()}}function R(){U=(U+1)%Fa.length,P(U);try{localStorage.setItem("izuki.vr.theme",Fa[U].name)}catch{}return"This is "+Fa[U].name+(r?".":", with its own sky.")+" Say \u201Cchange your look\u201D again for the next one."}let D=new Zt;D.visible=!1,h.add(D);let b=zx(),I=u(b.material);u(b.geometry),D.add(b);let B=Jt(.56,.19);B.mesh.position.set(0,-.2,.01),D.add(B.mesh),u(B.tex),u(B.mesh.material),u(B.mesh.geometry),m.push(B.mesh.material);let O={state:"",you:"",reply:"",stage:"",mic:0,energy:0,hovered:!1,hint:s?"Click Nova to talk. Drag to look around.":"Point at Nova and pull the trigger (or pinch) to talk."};function q(){let{ctx:l,w:p,h:g}=B;Dn(l,p,g,52);let S=56,f=30,A=Nx[O.state]||O.stage||"";A?(l.beginPath(),l.arc(S+9,f+34,9,0,Math.PI*2),l.fillStyle=Tn,l.fill(),l.font=`600 30px ${Wt}`,gt(l,An(l,A,p-S*2-40),S+34,f+45,30,Tn,600,"left",Wt,"0.02em"),f+=62):f+=14,O.you&&(l.font=`500 34px ${rn}`,gt(l,An(l,O.you,p-S*2),S,f+=40,34,tn,500),f+=10);let k=O.reply||(O.you?"":O.hint),z=(X,ee)=>(l.font=`500 ${ee}px ${rn}`,l.measureText(X).width),Y=O.notice?a.fitLines(O.notice,p-S*2,2,30,26,z):null,W=Y?Y.lines.length*Y.size*1.3+22:0;if(k){let X=g-f-36-W,ee=Math.max(1,Math.floor(X/(32*1.32))),se=a.fitLines(k,p-S*2,Math.min(ee,5),50,32,z),Se=se.size*1.32;f+=6;for(let ue of se.lines)gt(l,ue,S,f+=Se,se.size,O.reply?kt:tn,500)}if(te(O.notice||O.reply),Y){let X=g-32-(Y.lines.length-1)*Y.size*1.3;for(let ee of Y.lines)gt(l,ee,S,X,Y.size,O.noticeWarn?Ua:tn,500),X+=Y.size*1.3}B.update()}let Q=null,G=!1,te=l=>{G&&Q&&l&&Q.textContent!==l&&(Q.textContent=l)},he=0;function oe(l,p=12e3,g=!1){O.notice=String(l||""),O.noticeWarn=!!g,clearTimeout(he),he=setTimeout(()=>{O.notice="",q()},p),q()}let ve=[];function ae(l,p,g){let S=Jt(.088,.112,2400);u(S.tex),u(S.mesh.material),u(S.mesh.geometry),m.push(S.mesh.material);let f={c:S,icon:l,label:p,hot:!1,on:!1,shown:!0};return f.draw=()=>{let{ctx:A,w:k,h:z}=S;A.clearRect(0,0,k,z);let Y=k*.38,W=k/2,X=Y+10;A.beginPath(),A.arc(W,X,Y,0,Math.PI*2);let ee=A.createLinearGradient(0,X-Y,0,X+Y);ee.addColorStop(0,f.hot?"rgba(44, 50, 64, 0.97)":"rgba(26, 29, 38, 0.95)"),ee.addColorStop(1,f.hot?"rgba(26, 30, 40, 0.97)":"rgba(14, 16, 22, 0.95)"),A.fillStyle=ee,A.fill(),A.lineWidth=f.hot||f.on?5:3,A.strokeStyle=f.on?Tn:f.hot?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.16)",A.stroke(),wi(A,f.icon,W,X,Y*1.05,f.on?Tn:kt,6.5);let se=E?{on:"#0F766E",hot:"#11151C",rest:"#2A303B"}:{on:Tn,hot:kt,rest:tn};gt(A,f.label,W,z-12,30,f.on?se.on:f.hot?se.hot:se.rest,600,"center",Wt,"0.01em"),S.update()},f.set=(A,k)=>{A===f.icon&&k===f.label||(f.icon=A,f.label=k,f.draw())},f.setOn=A=>{!!A!==f.on&&(f.on=!!A,f.draw())},f.draw(),Te(S.mesh,{tap:g,hover:A=>{f.hot=A,f.draw(),S.mesh.position.z=A?.026:.02}}),D.add(S.mesh),ve.push(f),f}function me(){let l=ve.filter(g=>g.shown),p=l.length>6?.088:.1;l.forEach((g,S)=>{g.c.mesh.visible=!0,g.c.mesh.position.set((S-(l.length-1)/2)*p,-.375,.02)});for(let g of ve)g.shown||(g.c.mesh.visible=!1)}let _e=[];function Te(l,p){return l.userData.ui=p,_e.push(l),l}function Oe(l){let p=_e.indexOf(l);p>=0&&_e.splice(p,1)}let Nt=l=>{for(let p=l;p;p=p.parent)if(!p.visible)return!1;return!0},ct=new Sa;ct.far=10;let Be=new F,ce=new F,pe=new li,Ae=0,et=[],ze=u(new Fs(.006,20)),ut=u(new Lt().setAttribute("position",new nt([0,0,0,0,0,-1],3)));function nn(l,p){let g={kind:l,ctrl:p,source:null,hit:null,hover:null,press:null,origin:new F,dir:new F,buttons:[],scrollAt:0};return g.dot=new ft(ze,u(new un({color:16777215,transparent:!0,opacity:.9,depthTest:!1}))),g.dot.renderOrder=999,g.dot.visible=!1,h.add(g.dot),p&&(g.line=new Ui(ut,u(new ni({color:10482666,transparent:!0,opacity:.5}))),g.line.visible=!1,p.add(g.line)),et.push(g),g}let ot=(l,p=.25,g=16)=>{try{l.source?.gamepad?.hapticActuators?.[0]?.pulse?.(p,g)}catch{}};function vt(l,p=!1){if(!l.hit)return;let g=l.hit.object.userData.ui,S=g.drag?g.drag():null;if(l.press={u:g,obj:l.hit.object,hit:l.hit,drag:S,grabOnly:p,dist:l.hit.distance,start:l.hit.point.clone(),offset:S?S.position.clone().sub(l.hit.point):null,moved:!1,t0:performance.now()},!S&&g.turn&&(l.press.turn=eu(g.turn())),ot(l,.35,20),!p)try{g.down?.(l)}catch(f){console.warn("vr down",f)}}let mt=new F,dt=new F,Tt=new F;function Kt(l,p){let g=l.source?.hand?o.xr.getHand(l.index):null,S=g?.joints?.["index-finger-tip"],f=g?.joints?.["thumb-tip"];return S&&f?(S.getWorldPosition(p),f.getWorldPosition(dt),p.add(dt).multiplyScalar(.5)):l.ctrl.getWorldPosition(p)}function bn(l){if(s||!l.source)return!1;Kt(l,mt);let p=null,g=1/0;for(let f of _e){let A=f.userData.ui;if(!(A.drag||A.grab||A.turn)||!Nt(f))continue;let k=f.geometry;k.boundingBox||k.computeBoundingBox(),f.updateWorldMatrix(!0,!1),Tt.copy(mt),f.worldToLocal(Tt);let z=k.boundingBox,Y=f.getWorldScale(dt),W=(f===b?.07:.03)/Math.max(.001,Y.x),X=Math.max(z.min.x-Tt.x,0,Tt.x-z.max.x),ee=Math.max(z.min.y-Tt.y,0,Tt.y-z.max.y),se=Math.max(z.min.z-Tt.z,0,Tt.z-z.max.z);if(X>W||ee>W||se>W+.05/Math.max(.001,Y.x))continue;let Se=Math.hypot(X,ee,se);Se<g&&(g=Se,p={m:f,u:A})}if(!p)return!1;if(!(p.u.drag||p.u.grab)&&p.u.turn)return l.press={u:p.u,obj:p.m,hit:null,drag:null,turn:eu(p.u.turn()),direct:!0,grabOnly:!1,start:mt.clone(),moved:!1,t0:performance.now()},ot(l,.5,28),!0;let S=(p.u.drag||p.u.grab)();return S?(l.press={u:p.u,obj:p.m,hit:null,drag:S,direct:!0,grabOnly:!1,offset:S.position.clone().sub(mt),start:mt.clone(),moved:!1,t0:performance.now()},ot(l,.5,28),!0):!1}function Vt(l,p=!0){let g=l.press;if(l.press=null,!!g){if(!g.grabOnly)try{g.u.up?.(performance.now()-g.t0,p&&!g.moved)}catch(S){console.warn("vr up",S)}if(g.moved&&g.turn){K.view.spin=Math.max(-4,Math.min(4,g.turn.vel));return}if(g.moved){g.u.dropped?.();return}if(g.direct){if(!p)return;let S=null,f=g.obj.geometry?.parameters;if(f?.width&&f?.height){Kt(l,mt);let A=g.obj.worldToLocal(mt.clone());S={uv:{x:Math.max(0,Math.min(1,A.x/f.width+.5)),y:Math.max(0,Math.min(1,A.y/f.height+.5))},point:mt.clone()}}try{g.u.tap?.(S,l)}catch(A){console.warn("vr tap",A)}return}if(!(g.grabOnly||!p)&&!(!l.hit||l.hit.object!==g.obj))try{g.u.tap?.(l.hit,l)}catch(S){console.warn("vr tap",S)}}}function Pt(l){l.lookAt(Be.x,l.position.y,Be.z)}let H=[],Ct=(l,p,g,S)=>{l.addEventListener(p,g,S),H.push(()=>l.removeEventListener(p,g,S))},bt=null;if(!s){for(let l=0;l<2;l++){let p=o.xr.getController(l);h.add(p);let g=nn("xr",p);g.index=l,Ct(p,"connected",S=>{g.source=S.data,g.line.visible=!0}),Ct(p,"disconnected",()=>{g.source=null,g.line.visible=!1,g.dot.visible=!1,g.press=null}),Ct(p,"selectstart",()=>{g.selected=!1,!bn(g)&&(le(g),vt(g))}),Ct(p,"select",()=>{g.selected=!0}),Ct(p,"selectend",()=>{le(g),Vt(g,g.selected),g.selected=!1}),Ct(p,"squeezestart",()=>{bn(g)||(le(g),vt(g,!0))}),Ct(p,"squeezeend",()=>Vt(g,!1))}for(let l=0;l<2;l++)h.add(o.xr.getHand(l));if(!r){let l=u(new On(.006,8,6)),p=u(new un({color:13496317,transparent:!0,opacity:.85}));bt={jointGeo:l,jointMat:p}}}let N=0;if(!s)try{o.xr.enabled=!0;let l=e.enabledFeatures,p=!l||l.includes("local-floor")?"local-floor":"local";p==="local"&&(N=-1.6),o.xr.setReferenceSpaceType(p);try{o.xr.setFramebufferScaleFactor(1.25)}catch{}await o.xr.setSession(e);try{o.xr.setFoveation(.2)}catch{}let g=[...e.inputSources||[]].filter(S=>!et.some(f=>f.source===S));if(g.length){let S=new Event("inputsourceschange");Object.assign(S,{session:e,added:g,removed:[]}),e.dispatchEvent(S)}}catch(l){for(let p of H)try{p()}catch{}c.remove(),o.dispose();try{await e.end()}catch{}throw l}let M=r?null:Gx(h,N);P(U);let Z=new ke,j=s?nn("mouse",null):null,re=null,Me=-.2,we=0;if(s){j.source={};let l=p=>{Z.set(p.clientX/window.innerWidth*2-1,-(p.clientY/window.innerHeight)*2+1)};Ct(c,"pointermove",p=>{l(p),re&&(we-=(p.clientX-re.x)*.004,Me-=(p.clientY-re.y)*.004,Me=Math.max(-1.2,Math.min(1.2,Me)),re={x:p.clientX,y:p.clientY})}),Ct(c,"pointerdown",p=>{l(p),le(j),j.hit?vt(j):re={x:p.clientX,y:p.clientY},c.setPointerCapture?.(p.pointerId)}),Ct(c,"pointerup",p=>{l(p),re=null,le(j),Vt(j)}),Ct(c,"pointercancel",()=>{re=null,j.press=null}),Ct(c,"wheel",p=>{let g=j.hit?.object.userData.ui;g?.scroll&&(p.preventDefault(),g.scroll(Math.sign(p.deltaY)*Math.min(5,Math.ceil(Math.abs(p.deltaY)/60))))},{passive:!1}),Ct(window,"keydown",p=>{p.key==="Escape"?Gr():p.key===" "&&p.target===document.body&&(p.preventDefault(),t.tapOrb())}),Ct(window,"resize",()=>{d.aspect=window.innerWidth/window.innerHeight,d.updateProjectionMatrix(),o.setSize(window.innerWidth,window.innerHeight)})}function le(l){if(l.kind==="mouse")ct.setFromCamera(Z,d),l.origin.copy(ct.ray.origin),l.dir.copy(ct.ray.direction);else{if(!l.source)return!1;l.ctrl.getWorldPosition(l.origin),l.ctrl.getWorldQuaternion(pe),l.dir.set(0,0,-1).applyQuaternion(pe)}ct.set(l.origin,l.dir);let p=ct.intersectObjects(_e,!1);return l.hit=p.find(g=>Nt(g.object))||null,!0}function fe(l){l.holdAt=performance.now(),l.holdListening=O.state==="listening",l.holdListening||t.tapOrb()}function Ee(l,p){let g=l.holdListening;l.holdListening=!1,(g||p>600)&&t.tapOrb()}Te(b,{tap:()=>t.tapOrb(),drag:()=>D,dropped:()=>{D.userData.placed=!0},hover:l=>{O.hovered=l}}),Te(B.mesh,{drag:()=>D,dropped:()=>{D.userData.placed=!0}});let He=ae("mic","Talk",null);Object.assign(He.c.mesh.userData.ui,{tap:null,down:()=>fe(He),up:(l,p)=>{p&&Ee(He,l)}});let Re=ae("pause","Pause",()=>t.hangUp()),Ce=ae("eye","Look",()=>{cc(),t.look()}),Ye=()=>{ge.open?zi():Fr().then(l=>{l&&t.speak(l)})},Je=()=>{let l=t.lastReply();l?ru(l):t.speak("There's nothing to pin yet. Ask me something first.")},it=()=>{if(L.open)return lt();if(!t.pc.current())return oe("Your photos are on your PC: pair this headset with it once (leave the room, Remote, Pair).",12e3,!0);rt("Pictures").then(l=>{l&&oe(l,12e3,!0)})},V=()=>oe(R(),5e3),Pe=ae("photos","Photos",it),de=ae("pc","My PC",Ye);ae("pin","Pin",Je),ae("style","Style",V),ae("leave","Leave",()=>Gr()),Re.shown=!1,Ce.shown=!1,me();let be=[];function Ne(l,p,g){let S=Jt(.205,.054,2400);u(S.tex),u(S.mesh.material),u(S.mesh.geometry),_||m.push(S.mesh.material);let f={c:S,hot:!1};return f.draw=()=>{let{ctx:A,w:k,h:z}=S;Dn(A,k,z,(z-6)/2,{hot:f.hot}),wi(A,l,58,z/2,50,Tn,7),A.font=`500 37px ${rn}`,gt(A,An(A,p,k-124),98,z/2+13,37,kt,500),S.update()},f.draw(),Te(S.mesh,{tap:()=>{Ze(),t.ask(g)},hover:A=>{f.hot=A,f.draw()}}),D.add(S.mesh),be.push(f),f}let xe=!1;try{xe=localStorage.getItem("izuki.vr.tried")!=="1"}catch{}function Ze(){xe=!1;for(let l of be)l.c.mesh.visible=!1;try{localStorage.setItem("izuki.vr.tried","1")}catch{}}function qe(){be.forEach((l,p)=>{l.c.mesh.position.set((p-(be.length-1)/2)*.218,.17,.01)}),gc()}t.hasCamera().then(l=>{Ce.shown=!!l,me(),Ne(l?"eye":"mic",l?"\u201CWhat's this?\u201D":"\u201CWhat can you do?\u201D",l?"What's this?":"What can you do?"),Ne("photos","\u201CShow my photos\u201D","Show my photos"),Ne("style","\u201CChange your look\u201D","Change your look"),qe()});let ye={group:new Zt,photo:null,text:Jt(.5,.15),img:null,url:"",want:"",closed:"",seq:0,marks:[],say:"",t0:0,anim:!1,close:Jt(.05,.05)};ye.group.visible=!1,h.add(ye.group),Te(ye.text.mesh,{drag:()=>ye.group}),u(ye.text.tex),u(ye.close.tex),ye.group.add(ye.text.mesh,ye.close.mesh),df(ye.close,"close"),Te(ye.close.mesh,{tap:()=>{ye.seq++,ye.closed=ye.want,ye.group.visible=!1}});function At(){let{ctx:l,w:p,h:g}=ye.text;Dn(l,p,g,44);let S=(k,z)=>(l.font=`500 ${z}px ${rn}`,l.measureText(k).width),f=a.fitLines(ye.say,p-96,4,38,26,S),A=22;for(let k of f.lines)gt(l,k,48,A+=f.size*1.32,f.size,kt,500);ye.text.update(),te(ye.say)}function Bn(l){let p=ye.photo;if(!p||!ye.img)return;let{ctx:g,w:S,h:f}=p;g.clearRect(0,0,S,f),g.save(),Yn(g,0,0,S,f,28),g.clip(),g.drawImage(ye.img,0,0,S,f),g.restore();let A=ye.marks.length,k=S*(ye.steps?.03:.065),z=Y=>({x:Y.x/1e3*S,y:Y.y/1e3*f});ye.marks.forEach((Y,W)=>{let X=Math.max(0,Math.min(1,l*A-W));if(X<=0)return;let{x:ee,y:se}=z(Y);if(ye.steps&&W>0&&ri(g,z(ye.marks[W-1]),{x:ee,y:se},k,Math.min(1,X*2)),g.save(),g.shadowColor="rgba(0,0,0,0.55)",g.shadowBlur=10,g.shadowOffsetY=3,g.strokeStyle=Tn,g.lineWidth=6,g.lineCap="round",g.beginPath(),g.arc(ee,se,k,-Math.PI/2,-Math.PI/2+Math.PI*2*X),g.stroke(),g.restore(),ye.steps&&A>1&&X>.3){let Se=Math.min(S-26,Math.max(26,ee-k*.75)),ue=Math.min(f-26,Math.max(26,se-k*.75));g.save(),g.shadowColor="rgba(0,0,0,0.5)",g.shadowBlur=8,g.fillStyle=Tn,g.beginPath(),g.arc(Se,ue,22,0,Math.PI*2),g.fill(),g.restore(),g.font=`700 26px ${rn}`;let $e=String(W+1);gt(g,$e,Se-g.measureText($e).width/2,ue+9,26,"#0b1016",700)}if(X>.85&&Y.label){g.font=`600 28px ${rn}`;let Se=g.measureText(Y.label).width,ue=Math.min(S-Se-40,Math.max(10,ee-Se/2-16)),$e=se+k+12>f-50?se-k-56:se+k+12;ye.steps&&(ue=ee+k+16+Se+32<=S-10?ee+k+16:Math.max(10,ee-k-16-Se-32),$e=Math.min(f-54,Math.max(10,se-22))),Yn(g,ue,$e,Se+32,44,22),g.fillStyle="rgba(14,16,22,0.88)",g.fill(),gt(g,Y.label,ue+16,$e+31,28,kt,600)}}),p.update()}function ri(l,p,g,S,f){let A=g.x-p.x,k=g.y-p.y,z=Math.hypot(A,k);if(z<=2*S+12)return;let Y=A/z,W=k/z,X=p.x+Y*(S+6),ee=p.y+W*(S+6),se=(z-2*S-12)*f,Se=X+Y*se,ue=ee+W*se;if(l.save(),l.shadowColor="rgba(0,0,0,0.5)",l.shadowBlur=8,l.strokeStyle=Tn,l.lineWidth=5,l.lineCap="round",l.setLineDash([16,12]),l.beginPath(),l.moveTo(X,ee),l.lineTo(Se,ue),l.stroke(),l.setLineDash([]),f>=1){let tt=-W,ht=Y;l.fillStyle=Tn,l.beginPath(),l.moveTo(Se+Y*4,ue+W*4),l.lineTo(Se-Y*18+tt*18*.6,ue-W*18+ht*18*.6),l.lineTo(Se-Y*18-tt*18*.6,ue-W*18-ht*18*.6),l.closePath(),l.fill()}l.restore()}function cc(){ye.group.visible&&(ye.say="Looking\u2026",At())}async function hc({url:l,w:p,h:g,marks:S,say:f,picked:A,steps:k}){if(A)ye.closed="";else if(l===ye.closed)return;let z=++ye.seq;if(ye.want=l,l!==ye.url){let Y=new Image;Y.src=l;try{await Y.decode()}catch{return}if(z!==ye.seq)return;ye.img=Y,ye.url=l;let W=g/Math.max(1,p),X=Math.min(.42,.5*W),ee=X/W;ye.photo&&(Oe(ye.photo.mesh),ye.group.remove(ye.photo.mesh),ye.photo.tex.dispose(),ye.photo.mesh.geometry.dispose(),ye.photo.mesh.material.dispose()),ye.photo=Jt(ee,X,2048),ye.group.add(ye.photo.mesh),Te(ye.photo.mesh,{drag:()=>ye.group}),ye.photo.mesh.position.set(0,.1,0),ye.text.mesh.position.set(0,.1-X/2-.09,0),ye.close.mesh.position.set(ee/2-.01,.1+X/2-.01,.005)}if(ye.marks=Array.isArray(S)?S:[],ye.steps=!!k,ye.say=String(f||""),ye.t0=performance.now(),ye.anim=ye.marks.length>0,!ye.group.visible){let Y=Ae-.6,W=.85;ye.group.position.set(Be.x-Math.sin(Y)*W,Be.y-.08,Be.z-Math.cos(Y)*W),Pt(ye.group)}ye.group.visible=!0,Bn(ye.anim?0:1),At()}let ge={group:new Zt,open:!1,live:!1,gen:0,target:null,err:"",clicks:Promise.resolve(),doing:"",busy:!1,screen:null,bar:Jt(1.6,.09),handle:Jt(.32,.035),aspect:9/16};ge.group.visible=!1,h.add(ge.group),u(ge.bar.tex),u(ge.handle.tex);function Vs(l,p){ge.screen&&(Oe(ge.screen.mesh),ge.group.remove(ge.screen.mesh),ge.screen.tex.dispose(),ge.screen.mesh.geometry.dispose(),ge.screen.mesh.material.dispose());let g=p/l,S=Math.min(1.6,1.1/g),f=Jt(S,S*g,l/S);f.mesh.material.transparent=!1,f.mesh.material.depthWrite=!0,ge.screen=f,ge.aspect=g,ge.group.add(f.mesh);let A=S*g/2;return ge.bar.mesh.position.set(0,-A-.06,0),ge.handle.mesh.position.set(0,A+.04,0),Te(f.mesh,{tap:k=>{if(!k?.uv||!ge.live)return;let{nx:z,ny:Y}=a.pcPoint(k.uv.x,k.uv.y),W=ge.gen;ka(k.point);let X=()=>ge.open&&W===ge.gen&&ge.live;ge.clicks=ge.clicks.then(async()=>{if(!X())return;let ee=await t.pc.send({op:"point",nx:z,ny:Y},ge.target);if(ee?.ok===!1){W===ge.gen&&(ge.err=ee.error||"",Zn());return}if(!X())return;let se=await t.pc.send({op:"click",button:"left"},ge.target);X()&&(ge.err=se?.ok===!0?"":se?.error||"The click wasn't confirmed. Check the PC before trying again.",Zn())}).catch(ee=>{X()&&(ge.err=String(ee?.message||"The click wasn't confirmed. Check the PC before trying again."),Zn())})},scroll:k=>{ge.live&&t.pc.send({op:"scroll",dy:k},ge.target)}}),f}Vs(1280,720),ge.group.add(ge.bar.mesh,ge.handle.mesh);{let{ctx:l,w:p,h:g}=ge.handle;l.clearRect(0,0,p,g),Yn(l,4,4,p-8,g-8,(g-8)/2),l.fillStyle="rgba(255,255,255,0.34)",l.fill(),ge.handle.update()}Te(ge.handle.mesh,{drag:()=>ge.group});function Nr(l){ge.live=!1;let p=ge.screen,{ctx:g,w:S,h:f}=p;Dn(g,S,f,24),g.font=`500 ${Math.round(f*.05)}px ${rn}`;let A=a.wrapLines(l,S*.7,k=>g.measureText(k).width);A.forEach((k,z)=>gt(g,k,S/2,f/2+(z-(A.length-1)/2)*f*.075,Math.round(f*.05),tn,500,"center")),p.update()}function Oa(l){(Math.abs(l.height/l.width-ge.aspect)>.01||ge.screen.w!==l.width)&&Vs(l.width,l.height);let p=ge.screen;p.ctx.drawImage(l,0,0,p.w,p.h),p.update(),ge.live=!0}function Zn(){let{ctx:l,w:p,h:g}=ge.bar;Dn(l,p,g,48),l.beginPath(),l.arc(72,g/2,13,0,Math.PI*2),l.fillStyle=ge.err?Ua:Tn,l.fill();let S=ge.err||(ge.doing?"Izuki: "+ge.doing:(ge.target?.name||t.pc.name())+" \xB7 point and click, thumbstick to scroll");l.font=`500 60px ${rn}`,gt(l,An(l,S,p-800),116,g/2+21,60,ge.err?Ua:kt,500);let f=(A,k,z)=>{Yn(l,A,30,280,g-60,(g-60)/2),l.fillStyle=z?"rgba(220, 38, 38, 0.82)":"rgba(255, 255, 255, 0.07)",l.fill(),z||(l.lineWidth=3,l.strokeStyle="rgba(255,255,255,0.16)",l.stroke()),gt(l,k,A+140,g/2+19,52,kt,600,"center",Wt,"0.02em")};ge.busy&&f(p-620,"Stop",!0),f(p-310,"Close",!1),ge.bar.update()}Te(ge.bar.mesh,{tap:l=>{let p=(l?.uv?.x??0)*ge.bar.w;if(p>ge.bar.w-320)zi();else if(ge.busy&&p>ge.bar.w-630){let g=ge.gen;t.pc.send({op:"stop"},ge.target).then(S=>{!ge.open||g!==ge.gen||(S?.ok===!1?ge.err=S.error||"Your PC didn't confirm it stopped.":(ge.busy=!1,ge.err=""),Zn())})}},drag:()=>ge.group});let Ti=l=>new Promise(p=>setTimeout(p,l));async function Ur(l){for(;ge.open&&l===ge.gen;){let p=performance.now(),g=await t.pc.shot(1280,ge.target);if(!ge.open||l!==ge.gen)break;if(g.blob){let S=()=>ge.open&&l===ge.gen,f=null;try{f=await createImageBitmap(g.blob),S()&&(Oa(f),ge.err&&(ge.err="",Zn()))}catch{S()&&(ge.err="A picture from your PC didn't come through.",Nr(ge.err),Zn())}finally{f?.close?.()}}else ge.err=g.error||"Your PC didn't answer.",Nr(ge.err),Zn();await Ti(g.blob?Math.max(120,320-(performance.now()-p)):3e3)}}async function Ba(l){for(;ge.open&&l===ge.gen;){let p=await t.pc.status(ge.target);if(!ge.open||l!==ge.gen)break;p.error||(ge.doing=p.doing,ge.busy=p.busy,Zn()),await Ti(3e3)}}async function Fr(){if(!t.pc.current())return"This headset isn't paired with your PC yet. Leave VR, open Remote in Izuki and pair your PC once.";let l=1.55;ge.group.position.set(Be.x-Math.sin(Ae)*l,Be.y-.02,Be.z-Math.cos(Ae)*l),Pt(ge.group),ge.group.visible=!0,ge.open=!0,ge.err="",ge.target=t.pc.current(),$n("pc");let p=++ge.gen;return Nr("Connecting to "+(ge.target?.name||t.pc.name())+"\u2026"),Zn(),Ur(p),Ba(p),""}function zi(){ge.open=!1,ge.gen++,ge.group.visible=!1,D.userData.placed==="pc"&&(L?.open?D.userData.placed="files":ie?.open?D.userData.placed="web":K?.open?D.userData.placed="holo":qs())}function $n(l){if(D.userData.placed!==!0){if(!D.userData.placed){let p=Ae+.7;jn={x:Be.x-Math.sin(p)*.7,y:Be.y-.17,z:Be.z-Math.cos(p)*.7}}D.userData.placed=l}}let ki=[],za=u(new ms(.012,.018,32));function ka(l){let p=new ft(za,new un({color:6220500,transparent:!0,opacity:.9,depthTest:!1}));p.position.copy(l),p.lookAt(Be),p.renderOrder=998,h.add(p),ki.push({m:p,t0:performance.now()})}let uc=1,Va=.74,Ts=4,Or=3,As=Ts*Or,w=.12,L={group:new Zt,card:Jt(uc,Va),handle:Jt(.3,.035),open:!1,gen:0,path:"",up:"",items:[],page:0,title:"",err:"",loading:!1,thumbs:new Map,pending:new Set,btns:[]};L.group.visible=!1,h.add(L.group),L.group.add(L.card.mesh,L.handle.mesh),L.handle.mesh.position.set(0,Va/2+.035,0),u(L.card.tex),u(L.handle.tex);{let{ctx:l,w:p,h:g}=L.handle;Yn(l,4,4,p-8,g-8,(g-8)/2),l.fillStyle="rgba(255,255,255,0.34)",l.fill(),L.handle.update()}Te(L.handle.mesh,{drag:()=>L.group});let ne=()=>L.items.slice(L.page*As,L.page*As+As),$=()=>Math.max(1,Math.ceil(L.items.length/As)),J=l=>L.path+"|"+l.name;function Le(l){let{w:p,h:g}=L.card,S=g*w,f=p*.018,A=(p-f*(Ts+1))/Ts,k=(g-S-f*(Or+1))/Or;return{x:f+l%Ts*(A+f),y:S+f+Math.floor(l/Ts)*(k+f),w:A,h:k}}function De(){let{ctx:l,w:p,h:g}=L.card;Dn(l,p,g,56);let S=g*w;L.btns=[];let f=S*.62,A=S*.56,k=p-44,z=(W,X)=>{let ee=k-f/2;l.beginPath(),l.arc(ee,A,f/2,0,Math.PI*2),l.fillStyle="rgba(255,255,255,0.06)",l.fill(),l.lineWidth=3,l.strokeStyle="rgba(255,255,255,0.16)",l.stroke(),wi(l,W,ee,A,f*.62,kt,7),L.btns.push({x0:k-f,x1:k,act:X}),k-=f+20};z("close",()=>lt()),L.page+1<$()&&z("next",()=>{L.page++,De(),Ie(L.gen)}),L.page>0&&z("back",()=>{L.page--,De(),Ie(L.gen)}),L.path&&z("up",()=>{Xe(L.up,"")}),l.font=`600 50px ${Wt}`;let Y=An(l,L.title||"Your folders",k-220);if(gt(l,Y,56,A+18,50,kt,600,"left",Wt,"-0.01em"),$()>1){l.font=`600 50px ${Wt}`;let W=l.measureText(Y).width;gt(l,`${L.page+1} / ${$()}`,56+W+28,A+16,34,tn,500)}if(L.loading||L.err||!L.items.length){let W=L.loading?"Opening\u2026":L.err||"This folder is empty.";l.font=`500 46px ${rn}`;let X=a.wrapLines(W,p*.7,ee=>l.measureText(ee).width);X.forEach((ee,se)=>gt(l,ee,p/2,g*.55+(se-(X.length-1)/2)*64,46,L.err?Ua:tn,500,"center")),L.card.update();return}ne().forEach((W,X)=>{let ee=Le(X);l.save(),Yn(l,ee.x,ee.y,ee.w,ee.h,26),l.fillStyle="rgba(255,255,255,0.045)",l.fill(),l.clip();let se=L.thumbs.get(J(W));if(se){let ue=Math.max(ee.w/se.width,ee.h/se.height);l.drawImage(se,ee.x+(ee.w-se.width*ue)/2,ee.y+(ee.h-se.height*ue)/2,se.width*ue,se.height*ue)}else wi(l,W.dir?"folder":t.isPicture(W.name)?"photos":"doc",ee.x+ee.w/2,ee.y+ee.h*.42,Math.min(ee.w,ee.h)*.4,W.dir?kt:tn,4);let Se=l.createLinearGradient(0,ee.y+ee.h-92,0,ee.y+ee.h);Se.addColorStop(0,"rgba(10,12,18,0)"),Se.addColorStop(1,"rgba(10,12,18,0.86)"),l.fillStyle=Se,l.fillRect(ee.x,ee.y+ee.h-92,ee.w,92),l.font=`500 30px ${rn}`,gt(l,An(l,W.name,ee.w-36),ee.x+18,ee.y+ee.h-20,30,kt,500),l.restore()}),L.card.update()}async function Ie(l){for(let p of ne()){if(l!==L.gen||!L.open)return;let g=J(p);if(p.dir||!t.isPicture(p.name)||L.thumbs.has(g)||L.pending.has(g))continue;L.pending.add(g);let S=null;try{S=await t.thumb(L.path,p)}finally{l===L.gen&&L.pending.delete(g)}if(l!==L.gen||!L.open){S?.close?.();return}if(L.thumbs.has(g)){S?.close?.();continue}L.thumbs.set(g,S||null),S&&De()}}function We(){for(let l of L.thumbs.values())l?.close?.();L.thumbs.clear(),L.pending.clear()}async function Xe(l,p){let g=++L.gen;We(),Object.assign(L,{loading:!0,err:"",items:[],page:0,title:p||L.title}),De();let S;if(l)S=await t.pc.list(l);else{let f=await t.pc.roots();S=f.error?f:{path:"",up:"",items:f.roots.map(A=>({name:A.name,dir:!0,at:A.path}))}}return g!==L.gen||!L.open?"":(L.loading=!1,S.error?(L.err=S.error,De(),S.error):(Object.assign(L,{path:S.path,up:S.up,items:S.items}),p||(L.title=S.path?String(S.path).split(/[\\/]/).filter(Boolean).slice(-2).join(" \u203A "):"Your folders"),De(),Ie(g),""))}Te(L.card.mesh,{tap:l=>{if(!l?.uv)return;let{w:p,h:g}=L.card,S=l.uv.x*p,f=(1-l.uv.y)*g;if(f<g*w){L.btns.find(z=>S>=z.x0&&S<=z.x1)?.act();return}if(L.loading)return;let A=ne().findIndex((z,Y)=>{let W=Le(Y);return S>=W.x&&S<=W.x+W.w&&f>=W.y&&f<=W.y+W.h}),k=ne()[A];k&&(k.dir?Xe(k.at||t.joinPath(L.path,k.name),k.name):t.openPhoto(L.path,k).then(z=>{z&&oe(z,12e3,!0)}))},scroll:l=>{let p=Math.max(0,Math.min($()-1,L.page+Math.sign(l)));p!==L.page&&(L.page=p,De(),Ie(L.gen))}});async function rt(l){if(!L.open){let f=Ae-(ge.open?.85:.05),A=1.15;L.group.position.set(Be.x-Math.sin(f)*A,Be.y-.04,Be.z-Math.cos(f)*A),Pt(L.group),$n("files")}if(L.open=!0,L.group.visible=!0,!l)return Xe("","Your folders");let p=++L.gen;Object.assign(L,{loading:!0,err:""}),De();let g=await t.pc.roots();if(!L.open||p!==L.gen)return"";if(g.error)return L.loading=!1,L.err=g.error,De(),g.error;let S=g.roots.find(f=>String(f.name).toLowerCase()===l.toLowerCase());return S?Xe(S.path,S.name):(await Xe("","Your folders"),"I couldn't find a "+l+" folder on your PC, so here are all your folders.")}function lt(){L.open=!1,L.gen++,L.group.visible=!1,We(),D.userData.placed==="files"&&(ge.open?D.userData.placed="pc":ie.open?D.userData.placed="web":K.open?D.userData.placed="holo":qs())}let Ve=1,wt=.1,Xt=.62,Ut=5,ie={group:new Zt,head:Jt(Ve,wt),body:Jt(Ve,Xt),handle:Jt(.3,.035),open:!1,gen:0,q:"",typed:"",mode:"",results:[],page:null,title:"",paras:[],first:0,line:0,next:null,history:[],more:!1,err:"",btns:[],rows:[]},Ft=null;ie.group.visible=!1,h.add(ie.group),ie.group.add(ie.head.mesh,ie.body.mesh,ie.handle.mesh),ie.head.mesh.position.set(0,Xt/2+.008+wt/2,0),ie.handle.mesh.position.set(0,Xt/2+.016+wt+.02,0),u(ie.head.tex),u(ie.body.tex),u(ie.handle.tex);{let{ctx:l,w:p,h:g}=ie.handle;Yn(l,4,4,p-8,g-8,(g-8)/2),l.fillStyle="rgba(255,255,255,0.34)",l.fill(),ie.handle.update()}Te(ie.handle.mesh,{drag:()=>ie.group});let Fe=()=>ie.mode==="reading"||ie.mode==="page-loading"||ie.mode==="page-error";function fn(){let{ctx:l,w:p,h:g}=ie.head;Dn(l,p,g,48);let S=g/2,f=g*.6;ie.btns=[];let A=p-36,k=(Se,ue)=>{let $e=A-f/2;l.beginPath(),l.arc($e,S,f/2,0,Math.PI*2),l.fillStyle="rgba(255,255,255,0.06)",l.fill(),l.lineWidth=3,l.strokeStyle="rgba(255,255,255,0.16)",l.stroke(),wi(l,Se,$e,S,f*.62,kt,7),ie.btns.push({x0:A-f,x1:A,act:ue}),A-=f+18};k("close",()=>Ga()),Fe()&&k("back",Jn);let z=30,Y=A-12-z,W=g*.66;Yn(l,z,S-W/2,Y,W,W/2),l.fillStyle="rgba(255,255,255,0.06)",l.fill(),l.lineWidth=3,l.strokeStyle=ie.mode==="typing"||ie.mode==="searching"?"rgba(94,234,212,0.75)":"rgba(255,255,255,0.16)",l.stroke(),wi(l,"search",z+W*.58,S,W*.6,tn,7);let X=Fe()?ie.page?.site||"":ie.typed;l.font=`500 40px ${rn}`;let ee=An(l,X||"Search Google",Y-W*1.4-24),se=z+W*1.1;gt(l,ee,se,S+14,40,X?kt:tn,500),ie.mode==="typing"&&(l.font=`500 40px ${rn}`,l.fillStyle=Tn,l.fillRect(se+(X?l.measureText(ee).width:0)+6,S-22,4,44)),ie.head.update()}function yt(){let{ctx:l,w:p,h:g}=ie.body;Dn(l,p,g,48),ie.rows=[];let S=56,f=(k,z=tn)=>{l.font=`500 44px ${rn}`;let Y=a.wrapLines(k,p*.76,W=>l.measureText(W).width);Y.forEach((W,X)=>gt(l,W,p/2,g*.5+(X-(Y.length-1)/2)*62,44,z,500,"center"))},A=ie.mode;if(A==="")f("Say \u201Csearch the web for\u2026\u201D and anything you want to know. I'll look it up right here.");else if(A==="typing")f("");else if(A==="searching")f("Searching Google\u2026");else if(A==="error"||A==="page-error")f(ie.err,Ua);else if(A==="page-loading")f("Reading "+(ie.page?.site||"the page")+"\u2026");else if(A==="results"){ie.results.length||f("Google didn't return any pages for that. Try other words.");let k=(g-40)/Ut;ie.results.slice(0,Ut).forEach((z,Y)=>{let W=20+Y*k;Y&&(l.fillStyle="rgba(255,255,255,0.08)",l.fillRect(S,W,p-S*2,2)),l.font=`600 40px ${Wt}`,gt(l,An(l,z.site,p-S*2),S,W+66,40,Tn,600,"left",Wt),l.font=`500 34px ${rn}`;let X=a.wrapLines(z.snippet||"Tap to read this page.",p-S*2,ee=>l.measureText(ee).width).slice(0,2);X.length===2&&(z.snippet||"").length>0&&a.wrapLines(z.snippet,p-S*2,se=>l.measureText(se).width).length>2&&(X[1]=An(l,X[1]+" \u2026",p-S*2)),X.forEach((ee,se)=>gt(l,ee,S,W+122+se*46,34,tn,500)),ie.rows.push({y0:W,y1:W+k,r:z})})}else if(A==="reading"){l.font=`600 46px ${Wt}`;let k=a.wrapLines(ie.title,p-S*2,X=>l.measureText(X).width).slice(0,2),z=30;for(let X of k)gt(l,X,S,z+=60,46,kt,600,"left",Wt);z+=30,l.font=`500 36px ${rn}`;let Y=g-70;ie.more=!1,ie.next=null;e:for(let X=ie.first;X<ie.paras.length;X++){let ee=a.wrapLines(ie.paras[X],p-S*2,se=>l.measureText(se).width);if(z+ee.length*50>Y&&X>ie.first){ie.next={first:X,line:0};break}for(let se=X===ie.first?ie.line:0;se<ee.length;se++){if(z+50>Y){ie.next={first:X,line:se};break e}gt(l,ee[se],S,z+=50,36,kt,500)}z+=20}ie.more=!!ie.next;let W=`${ie.first+1} / ${ie.paras.length}`+(ie.more?"  \xB7  thumbstick or tap for more":"");gt(l,W,p-S,g-28,26,tn,500,"right")}ie.body.update(),Ai()}function an(){fn(),yt()}function Jn(){ie.gen++,ie.mode="results",an()}function En(l,p){let g=document.createElement("button");return g.type="button",g.textContent=l,Object.assign(g.style,{font:`600 14px ${rn}`,color:kt,background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.12)",borderRadius:"999px",padding:"8px 14px",cursor:"pointer",whiteSpace:"normal"}),g.onclick=p,g}function Ai(){if(!Ft)return;let l=document.activeElement,p=Ft.contains(l)?l.dataset.webAction:null;if(Ft.replaceChildren(),Ft.hidden=!ie.open,!ie.open)return;let g=(f,A,k,z=!1)=>{let Y=En(A,k);return Y.dataset.webAction=f,Y.disabled=z,Ft.append(Y),Y};Fe()&&g("back","Back to results",Jn),ie.mode==="results"&&ie.results.slice(0,Ut).forEach((f,A)=>g("result-"+A,f.site||"Read result "+(A+1),()=>{Br(f)})),ie.mode==="reading"&&(g("previous","Previous page",()=>Et(-1),!ie.history.length),g("next","Next page",()=>Et(1),!ie.more));let S=g("close","Close web",Ga);p&&([...Ft.children].find(f=>f.dataset.webAction===p&&!f.disabled)||S).focus()}Te(ie.head.mesh,{tap:l=>{if(!l?.uv)return;let p=l.uv.x*ie.head.w;ie.btns.find(g=>p>=g.x0&&p<=g.x1)?.act()},grab:()=>ie.group}),Te(ie.body.mesh,{tap:l=>{if(!l?.uv)return;let p=(1-l.uv.y)*ie.body.h;if(ie.mode==="results"){let g=ie.rows.find(S=>p>=S.y0&&p<S.y1);g&&Br(g.r)}else ie.mode==="reading"&&Et(1)},scroll:l=>Et(l),grab:()=>ie.group});function Et(l){if(ie.mode!=="reading"||!l)return;let p=l>0?ie.next:ie.history.pop();p&&(l>0&&ie.history.push({first:ie.first,line:ie.line}),Object.assign(ie,p),yt())}let Gt=new F;function Ei(){D.userData.placed!==!0&&(ie.group.updateWorldMatrix(!0,!1),Gt.set(-Ve/2-.36,Xt/2-.02,.06),ie.group.localToWorld(Gt),jn={x:Gt.x,y:Gt.y,z:Gt.z},D.userData.placed="web")}function Ot(){if(!ie.open){let l=Ae-(ge.open||L.open?.85:.08),p=1.2;ie.group.position.set(Be.x-Math.sin(l)*p,Be.y-.02,Be.z-Math.cos(l)*p),Pt(ie.group)}ie.open=!0,ie.group.visible=!0}function Ci(l,p){return T?(ie.typed=l,fn(),Promise.resolve()):new Promise(g=>{let S=0,f=()=>{if(p!==ie.gen||!ie.open)return g();if(S=Math.min(l.length,S+(l.length>36?2:1)),ie.typed=l.slice(0,S),fn(),S>=l.length)return setTimeout(g,220);setTimeout(f,45+Math.random()*35)};f()})}async function ji(l){l=String(l||"").trim(),Ot();let p=++ie.gen;if(Object.assign(ie,{q:l,typed:"",results:[],page:null,err:"",mode:l?"typing":""}),an(),!l)return"What should I search for? Say search the web for, and what you want to know.";if(Ei(),await Ci(l,p),p!==ie.gen||!ie.open)return"";ie.mode="searching",an();let g;try{g=await t.search(l)}catch(S){g={error:String(S?.message||S)}}return p!==ie.gen||!ie.open?"":!g||g.error?(Object.assign(ie,{mode:"error",err:g?.error||"The search didn't work."}),an(),ie.err):(Object.assign(ie,{mode:"results",results:Array.isArray(g.results)?g.results:[]}),an(),g.answer||(ie.results.length?"Here's what Google found. Point at one and I'll read it to you.":"Google didn't find anything for that."))}async function Br(l){let p=++ie.gen;Object.assign(ie,{mode:"page-loading",page:l,paras:[],first:0,line:0,next:null,history:[],title:"",err:""}),an();let g;try{g=await t.read(l,ie.q)}catch(S){g={error:String(S?.message||S)}}if(!(p!==ie.gen||!ie.open)){if(!g||g.error){Object.assign(ie,{mode:"page-error",err:g?.error||"I couldn't read that page."}),an();return}Object.assign(ie,{mode:"reading",title:g.title||l.site,paras:Array.isArray(g.paras)&&g.paras.length?g.paras:["That page gave me nothing to read."]}),an(),t.speak?.(ie.paras[0])}}function Ga(){ie.open=!1,ie.gen++,ie.group.visible=!1,Ai(),D.userData.placed==="web"&&(ge.open?(D.userData.placed=!1,$n("pc")):K.open?(D.userData.placed=!1,$n("holo")):qs())}let on={teal:6220500,sky:8246268,violet:12891645,rose:16622767,amber:16569165,lime:12513892,white:15331063},ff=l=>"#"+(on[l]??on.teal).toString(16).padStart(6,"0"),K={group:new Zt,stage:new Zt,open:!1,spec:null,nodes:[],links:[],bar:Jt(.86,.1),t0:0,focus:null,step:-1,building:null,btns:[],view:null},Jh=()=>({spin:0,spinT:0,size:1,sizeT:1,turnT:null,ex:0,exT:0});K.view=Jh(),K.group.visible=!1,K.group.add(K.stage,K.bar.mesh),K.bar.mesh.position.set(0,-.42,.02),h.add(K.group),u(K.bar.tex);let Gs=u(kx()),pf=u(new On(1,32,24)),mf=u(new ci(1,1,1)),gf=(()=>{let l=new ps(1,1),p=u(new wr(l));return l.dispose(),p})(),Kh={value:0};function Hs(l){return new _n({uniforms:{color:{value:new je(l)},opacity:{value:.82},time:Kh},vertexShader:`varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
  vY = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * mv; }`,fragmentShader:`uniform vec3 color; uniform float opacity; uniform float time; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
  float lines = 0.8 + 0.2 * step(0.5, fract(vY * 150.0 - time * 0.9));
  gl_FragColor = vec4(color * (0.5 + rim * 1.5) * lines, opacity * (0.45 + rim * 0.55));
  #include <colorspace_fragment>
}`,transparent:!0,depthWrite:!1})}let St={group:new Zt,rings:[],beam:null,dots:null,scan:null,scanT0:-1,speed:[]};{let l=S=>new un({color:on.teal,transparent:!0,opacity:S,blending:dn,depthWrite:!1,side:Xn});for(let[S,f,A,k,z]of[[.985,1,.32,96,.25],[.7,.71,.24,96,-.4],[.4,.44,.14,6,.6]]){let Y=new ft(u(new ms(S,f,k)),u(l(A)));Y.rotation.x=-Math.PI/2,St.group.add(Y),St.rings.push(Y),St.speed.push(z)}St.beam=new ft(u(new hi(.85,1,1,48,1,!0)),u(new _n({uniforms:{color:{value:new je(on.teal)},strength:{value:.14}},vertexShader:"varying float vY; void main(){ vY = position.y + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 color; uniform float strength; varying float vY;
void main(){ float a = strength * pow(1.0 - vY, 2.2); gl_FragColor = vec4(color * a, a);
  #include <colorspace_fragment>
}`,transparent:!0,blending:dn,depthWrite:!1,side:Xn}))),St.beam.position.y=.5,St.group.add(St.beam);let p=70,g=new Float32Array(p*3);St.rise=[];for(let S=0;S<p;S++){let f=Math.random()*Math.PI*2,A=Math.sqrt(Math.random())*.88;g.set([Math.cos(f)*A,Math.random(),Math.sin(f)*A],S*3),St.rise.push(.05+Math.random()*.1)}St.dots=new Ns(u(new Lt().setAttribute("position",new nt(g,3))),u(new hs({color:on.teal,size:.006,transparent:!0,opacity:.75,blending:dn,depthWrite:!1}))),St.group.add(St.dots),St.scan=new ft(u(new ms(.95,1,96)),u(l(0))),St.scan.rotation.x=-Math.PI/2,St.group.add(St.scan),St.group.visible=!1,K.group.add(St.group)}function zr(l,p){let g=Math.max(.24,Math.min(.7,l));St.group.scale.set(g,.68,g),St.group.position.set(0,-.34,0),St.group.visible=!0,St.scanT0=p&&!T?performance.now():-1,St.scan.material.opacity=0}function _f(l,p){if(!St.group.visible||T)return;St.rings.forEach((S,f)=>{S.rotation.z+=l*St.speed[f]});let g=St.dots.geometry.attributes.position;for(let S=0;S<g.count;S++){let f=g.getY(S)+l*St.rise[S];f>1&&(f-=1),g.setY(S,f)}if(g.needsUpdate=!0,St.scanT0>=0){let S=(p-St.scanT0)/1100;S>=1?(St.scanT0=-1,St.scan.material.opacity=0):(St.scan.position.y=S,St.scan.material.opacity=.9*Math.sin(Math.PI*S))}}function kr(){zn.gen++;for(let l of K.nodes){for(let p of[l.mat,l.glow.material,l.label.mesh.material])p.dispose();l.label.tex.dispose(),l.label.mesh.geometry.dispose(),l.ring?.geometry.dispose(),l.ring?.material.dispose(),l.shell?.material.dispose(),Oe(l.body),Oe(l.label.mesh)}for(let l of K.links)l.line.geometry.dispose(),l.line.material.dispose(),l.pulse?.material.dispose();K.building&&(K.building.geometry.dispose(),K.building.material.dispose()),Sf(),Af(),Pf(),K.stage.clear(),K.nodes=[],K.links=[],K.building=null,K.view=Jh(),K.stage.rotation.set(0,0,0),K.stage.scale.setScalar(1),K.stage.position.set(0,0,0)}function Ha(){let l=Ae-(ge.open?.9:0),p=1.35;K.group.position.set(Be.x-Math.sin(l)*p,Be.y+.02,Be.z-Math.cos(l)*p),Pt(K.group)}function Ws(l){let{ctx:p,w:g,h:S}=K.bar;Dn(p,g,S,48);let f=S/2,A=S*.6;K.btns=[];let k=g-36,z=(ee,se)=>{let Se=k-A/2;p.beginPath(),p.arc(Se,f,A/2,0,Math.PI*2),p.fillStyle="rgba(255,255,255,0.06)",p.fill(),p.lineWidth=3,p.strokeStyle="rgba(255,255,255,0.16)",p.stroke(),wi(p,ee,Se,f,A*.62,kt,7),K.btns.push({x0:k-A,x1:k,act:se}),k-=A+18};z("close",()=>dc());let Y=K.spec,W=Y?.steps?.length||0;Y&&W&&(K.step<W-1&&z("next",()=>t.holoStep?.(1)),K.step>0&&z("back",()=>t.holoStep?.(-1))),wi(p,"holo",30+A/2,f,A*.7,Tn,6);let X=30+A+16;if(p.font=`600 38px ${Wt}`,p.font=`600 44px ${Wt}`,gt(p,An(p,l||Y?.title||"",k-X-190),X,f+15,44,kt,600,"left",Wt),Y&&W){let ee=K.step<0?`${W} steps \xB7 say next`:`Step ${K.step+1} of ${W}`;gt(p,ee,k-8,f+12,32,tn,500,"right")}K.bar.update()}Te(K.bar.mesh,{tap:l=>{if(!l?.uv)return;let p=l.uv.x*K.bar.w;K.btns.find(g=>p>=g.x0&&p<=g.x1)?.act()},drag:()=>K.group});function xf(l){kr(),K.spec=null,K.step=-1,K.focus=null,K.open||Ha(),K.open=!0,K.group.visible=!0;let p=new ft(new br(.16,.0025,8,96),new un({color:on.teal,transparent:!0,opacity:.7,depthWrite:!1}));K.stage.add(p),K.building=p,zr(.3,!1),Ws("Building "+(l?"\u201C"+String(l).slice(0,48)+"\u201D":"a hologram")+"\u2026"),$n("holo")}function vf(l,p,g,S){let f=on[l.color]??on.teal,A=new Zt,k=g==="chart"?new un({color:f,transparent:!0,opacity:.82,depthWrite:!0}):Hs(f),z,Y;g==="chart"?(z=new ft(mf,k),Y=.04):(Y=g==="model"?.022+l.size*.016:g==="map"&&p===0?.055:.03,z=new ft(pf,k),z.scale.setScalar(Y));let W=new Ni(new vi({map:Gs,color:f,transparent:!0,opacity:.5,blending:dn,depthWrite:!1}));W.scale.setScalar(Y*(g==="chart"?3:5.5));let X=g==="steps"||g==="map"&&p===0,ee=g==="model",se=Jt(ee?.15:X?.26:.24,ee?.05:X?.13:.085);{let{ctx:tt,w:ht,h:Rt}=se;Dn(tt,ht,Rt,30,{fill0:"rgba(16,19,27,0.82)",fill1:"rgba(10,12,18,0.86)"});let en=ee?-2:16,Ge=ee?"":g==="timeline"&&l.when?l.when:g==="steps"?String(p+1):g==="chart"&&Number.isFinite(l.value)?String(l.value)+(S.unit?" "+S.unit:""):"";if(Ge&&(gt(tt,Ge,26,en+=34,30,ff(l.color),700,"left",Wt),en+=4),tt.font=`600 36px ${Wt}`,gt(tt,An(tt,l.label,ht-52),26,en+=40,36,kt,600,"left",Wt),l.note&&!ee){tt.font=`500 26px ${rn}`;let at=a.wrapLines(l.note,ht-52,Ht=>tt.measureText(Ht).width).slice(0,X?3:1);for(let Ht of at)gt(tt,Ht,26,en+=34,26,tn,500)}se.update()}se.mesh.material.opacity=1,A.add(z,W,se.mesh);let Se=null;g!=="chart"&&(Se=new Ds(gf,new ni({color:f,transparent:!0,opacity:.3,blending:dn,depthWrite:!1})),Se.scale.setScalar(Y*1.45),Se.rotation.set(p*.7,p*1.3,0),A.add(Se));let ue={it:l,i:p,g:A,body:z,mat:k,glow:W,label:se,shell:Se,r:Y,kind:g,base:new F,angle:0,speed:0,orbitR:0,parent:null,shown:0,emph:1},$e=()=>t.ask?.(`Tell me more about ${l.label}`+(S.title?`, in ${S.title}`:"")+".");return Te(z,{tap:$e,hover:tt=>{ue.hot=tt},turn:()=>K.stage}),Te(se.mesh,{tap:$e,hover:tt=>{ue.hot=tt}}),ue}function yf(l,p){let g=p.length,S=(A,k)=>g>1?(A/(g-1)-.5)*k:0;if(l.kind==="model"){let A=p.filter(z=>z.it.orbit<0);A.forEach((z,Y)=>{z.base.set(A.length>1?(Y/(A.length-1)-.5)*Math.min(.95,.32*A.length):0,.02,0)});let k=new Map;for(let z of p)if(z.it.orbit>=0){let Y=p[z.it.orbit],W=k.get(Y)||0;k.set(Y,W+1),z.parent=Y,z.orbitR=Y.r+z.r+.07+W*.075,z.angle=W*2.1+.6,z.speed=.45/(1+W*.55);let X=[];for(let ee=0;ee<=64;ee++){let se=ee/64*Math.PI*2;X.push(Math.cos(se)*z.orbitR,Math.sin(se)*z.orbitR*.22,Math.sin(se)*z.orbitR*.85)}z.ring=new Ui(new Lt().setAttribute("position",new nt(X,3)),new ni({color:on[Y.it.color]??on.teal,transparent:!0,opacity:.28,depthWrite:!1})),K.stage.add(z.ring)}for(let z of p)z.label.mesh.position.set(0,-(z.r+.06),.01)}else if(l.kind==="map"){p[0].base.set(0,.02,0),p[0].label.mesh.position.set(0,-.14,.01);let A=p.slice(1);A.forEach((k,z)=>{let Y=-Math.PI/2+(z+.5)/A.length*Math.PI*2;k.base.set(Math.cos(Y)*.46,Math.sin(Y)*.27+.02,.03+z%2*.05),k.label.mesh.position.set(0,-.075,.01)})}else if(l.kind==="steps")p.forEach((A,k)=>{let z=S(k,Math.min(1.1,.28*g));A.base.set(z,.13,.16*(1-(z/.6)**2)),A.label.mesh.position.set(0,-.12,.01)});else if(l.kind==="timeline"){p.forEach((z,Y)=>{z.base.set(S(Y,Math.min(1.15,.27*g)),0,0),z.label.mesh.position.set(0,Y%2?-.1:.1,.01)});let A=[-.62,0,0,.62,0,0],k=new Ui(new Lt().setAttribute("position",new nt(A,3)),new ni({color:on.white,transparent:!0,opacity:.35,depthWrite:!1}));K.stage.add(k),K.links.push({line:k,a:null,b:null})}else if(l.kind==="chart"){let A=Math.max(...p.map(W=>Math.abs(W.it.value)||0),1e-9),k=p.some(W=>W.it.value<0),z=k?-.02:-.26,Y=k?.24:.46;p.forEach((W,X)=>{let ee=Number.isFinite(W.it.value)?W.it.value:0,se=Math.max(.01,Y*Math.abs(ee)/A),Se=ee<0;W.body.scale.set(.075,se,.075),W.base.set(S(X,Math.min(1.05,.22*g)),z+(Se?-se/2:se/2),0),W.glow.position.set(0,Se?-se/2:se/2,0),W.label.mesh.position.set(0,Se?se/2+.06:-se/2-.06,.05)})}let f=[];for(let A of p)for(let k of A.it.link)p[k]&&k!==A.i&&f.push([A,p[k]]);if(l.kind==="map"&&!f.length)for(let A of p.slice(1))f.push([p[0],A]);if(l.kind==="steps")for(let A=1;A<g;A++)f.push([p[A-1],p[A]]);for(let[A,k]of f){let z=new Ui(new Lt().setAttribute("position",new nt([0,0,0,0,0,0],3)),new ni({color:on.teal,transparent:!0,opacity:0,depthWrite:!1}));K.stage.add(z);let Y=new Ni(new vi({map:Gs,color:on[k.it.color]??on.teal,transparent:!0,opacity:0,blending:dn,depthWrite:!1}));Y.scale.setScalar(.05),K.stage.add(Y),K.links.push({line:z,a:A,b:k,pulse:Y,off:K.links.length*.37})}}function Mf(l){if(kr(),Vr(),K.spec=l,K.step=-1,K.focus=null,K.t0=performance.now(),K.open||Ha(),K.open=!0,K.group.visible=!0,l.kind==="sketch"){zr(bf(l)+.06,!0),Ws(),$n("holo");return}K.nodes=l.items.map((g,S)=>vf(g,S,l.kind,l));for(let g of K.nodes)K.stage.add(g.g);yf(l,K.nodes);for(let g of K.nodes)g.g.position.copy(g.base),g.g.scale.setScalar(T?1:.001);let p=Math.max(.2,...K.nodes.map(g=>Math.abs(g.base.x)+g.r+(g.parent?g.orbitR+Math.abs(g.parent.base.x):0)));K.reach=p,zr(p+.06,!0),Ws(),$n("holo")}let sn=.32,Nn={parts:[],made:[],turnables:[]};function Sf(){for(let l of Nn.parts)l.label&&Oe(l.label.mesh);for(let l of Nn.made)try{l.dispose()}catch{}for(let l of Nn.turnables)Oe(l);Nn.parts=[],Nn.made=[],Nn.turnables=[]}function bf(l){let p=A=>(Nn.made.push(A),A),g=A=>new F(A[0]*sn,A[1]*sn+.04,A[2]*sn),S=(A,k)=>{k==="x"?A.rotation.z=-Math.PI/2:k==="z"&&(A.rotation.x=Math.PI/2)},f=.2;return l.shapes.forEach((A,k)=>{let z=on[A.color]??on.teal,Y=new Zt,W=p(new un({color:z,transparent:!0,opacity:.95,blending:dn,depthWrite:!1})),X=null,ee=null,se=null,Se=(Ge,at=!1)=>{let Ht=p(new ma(Ge,96,.0045,6,at));ee=new ft(Ht,W),Y.add(ee),X=Ge},ue=g(A.center),$e=(Ge,at,Ht,_t=48)=>{let cn=[];for(let It=0;It<_t;It++){let di=It/_t*Math.PI*2,Gn=Math.cos(di)*at,Hn=Math.sin(di)*at;cn.push(Ht==="y"?new F(Ge.x+Gn,Ge.y,Ge.z+Hn):Ht==="x"?new F(Ge.x,Ge.y+Gn,Ge.z+Hn):new F(Ge.x+Gn,Ge.y+Hn,Ge.z))}return new fs(cn,!0)};if(A.type==="line"||A.type==="arrow"){let Ge=new fa;for(let at=1;at<A.points.length;at++)Ge.add(new Sr(g(A.points[at-1]),g(A.points[at])));if(Se(Ge),A.type==="arrow"){let at=g(A.points[A.points.length-1]),Ht=g(A.points[A.points.length-2]),_t=new ft(p(new ds(.016,.04,10)),W);_t.position.copy(at),_t.quaternion.setFromUnitVectors(new F(0,1,0),at.clone().sub(Ht).normalize()),Y.add(_t)}}else if(A.type==="curve")Se(new fs(A.points.map(g)));else if(A.type==="circle")Se($e(ue,A.radius*sn,A.axis),!0);else if(A.type==="spiral"||A.type==="wave"){let Ge=[];for(let Ht=0;Ht<=120;Ht++){let _t=Ht/120;if(A.type==="spiral"){let cn=_t*A.turns*Math.PI*2,It=(_t-.5)*A.height*sn,di=Math.cos(cn)*A.radius*sn,Gn=Math.sin(cn)*A.radius*sn;Ge.push(A.axis==="x"?new F(ue.x+It,ue.y+di,ue.z+Gn):A.axis==="z"?new F(ue.x+di,ue.y+Gn,ue.z+It):new F(ue.x+di,ue.y+It,ue.z+Gn))}else{let cn=(_t-.5)*2*A.radius*sn*2,It=Math.sin(_t*Math.PI*2*A.turns)*A.height*sn*.25;Ge.push(new F(ue.x+cn,ue.y+It,ue.z))}}Se(new fs(Ge))}else{let Ge;A.type==="sphere"?Ge=new On(A.radius*sn,20,14):A.type==="cone"?Ge=new ds(A.radius*sn,A.height*sn,20,1,!0):A.type==="cylinder"?Ge=new hi(A.radius*sn,A.radius*sn,A.height*sn,20,1,!0):Ge=new ci(A.size[0]*sn,A.size[1]*sn,A.size[2]*sn),p(Ge);let at=new ft(Ge,p(Hs(z)));at.material.uniforms.opacity.value=.35;let Ht=new Ds(p(new wr(Ge)),p(new ni({color:z,transparent:!0,opacity:.55,blending:dn,depthWrite:!1}))),_t=new Zt;_t.add(at,Ht),se={body:at.material,wire:Ht.material},S(_t,A.axis),_t.position.copy(ue),Y.add(_t),A.flow&&(X=$e(ue,(A.type==="box"?Math.max(A.size[0],A.size[2])/2:A.radius)*sn*1.08,A.axis==="y"?"y":A.axis==="x"?"x":"z"))}let tt=[];if(A.flow&&X)for(let Ge=0;Ge<6;Ge++){let at=new Ni(p(new vi({map:Gs,color:z,transparent:!0,opacity:0,blending:dn,depthWrite:!1})));at.scale.setScalar(.04),Y.add(at),tt.push({sp:at,off:Ge/6})}let ht=null;if(A.label){ht=Jt(.16,.045),p(ht.tex),p(ht.mesh.geometry),p(ht.mesh.material);let{ctx:Ge,w:at,h:Ht}=ht;Dn(Ge,at,Ht,26,{fill0:"rgba(16,19,27,0.82)",fill1:"rgba(10,12,18,0.86)"}),Ge.font=`600 34px ${Wt}`,gt(Ge,An(Ge,A.label,at-40),20,Ht/2+12,34,kt,600,"left",Wt),ht.update();let _t=X&&(A.type==="line"||A.type==="curve"||A.type==="arrow"||A.type==="spiral"||A.type==="wave")?X.getPointAt(.55,new F):ue.clone().add(new F((A.type==="box"?A.size[0]/2:A.radius)*sn*.7,0,0)),cn=k%2?-1:1;ht.mesh.position.set(_t.x+cn*.1,_t.y,_t.z+.03),Y.add(ht.mesh),Te(ht.mesh,{tap:()=>t.ask?.(`Tell me more about the ${A.label}`+(l.title?`, in ${l.title}`:"")+".")})}Y.visible=T,K.stage.add(Y);let Rt=ee?ee.geometry.index.count:0;ee&&!T&&ee.geometry.setDrawRange(0,0),Nn.parts.push({s:A,i:k,g:Y,tube:ee,count:Rt,path:X,flows:tt,label:ht,lineMat:W,solid:se,emph:1});for(let Ge of[ee,se&&Y.children.find(at=>at.isGroup)?.children[0]])Ge&&(Te(Ge,{turn:()=>K.stage}),Nn.turnables.push(Ge));let en=A.points.length?A.points:[A.center];for(let Ge of en)f=Math.max(f,Math.abs(Ge[0]*sn)+(A.type==="line"||A.type==="curve"||A.type==="arrow"?0:A.radius*sn))}),f}let jh=new F;function wf(l,p){let g=p-K.t0,S=Nn.parts.length;Nn.parts.forEach(f=>{let A=T?1:Math.max(0,Math.min(1,(g-250-f.i*(1600/Math.max(1,S)))/700));A>0&&(f.g.visible=!0),f.tube&&f.count&&f.tube.geometry.setDrawRange(0,Math.floor(f.count*A/3)*3),f.tube||f.g.scale.setScalar(Math.max(.001,1-(1-A)**3));let k=K.focus?K.focus.has(f.i)?1.15:.25:1;f.emph+=(k-f.emph)*Math.min(1,l*6);let z=f.s.pulse&&!T?.75+.25*Math.sin(p/380+f.i):1;if(f.lineMat.opacity=.95*Math.min(1,f.emph)*z,f.solid&&(f.solid.body.uniforms.opacity.value=.35*Math.min(1,f.emph)*z,f.solid.wire.opacity=.55*Math.min(1,f.emph)*z),f.label&&(f.label.mesh.material.opacity=Math.max(.3,Math.min(1,f.emph))),f.s.spin&&!T&&(f.g.rotation.y+=l*.35),f.path&&f.flows.length)for(let Y of f.flows){let W=T?Y.off:(p/2400+Y.off)%1;f.path.getPointAt(W,jh),Y.sp.position.copy(jh),Y.sp.material.opacity=A>=1?.9*Math.min(1,f.emph)*(T?.6:Math.sin(Math.PI*W)*.6+.4):0}})}let zn={card:null,gen:0};function Vr(){zn.gen++,zn.card&&(Oe(zn.card.mesh),K.group.remove(zn.card.mesh),zn.card.tex.dispose(),zn.card.mesh.geometry.dispose(),zn.card.mesh.material.dispose(),zn.card=null)}async function Tf({url:l,title:p,note:g}){if(!K.open)return;let S=++zn.gen,f=new Image;f.crossOrigin="anonymous",f.src=l;try{await f.decode()}catch{return}if(!K.open||S!==zn.gen)return;Vr();let A=Jt(.34,.3,1024),{ctx:k,w:z,h:Y}=A;Dn(k,z,Y,36);let W=z-40,X=Y-150,ee=f.width/f.height,se=W/X,Se=ee>se?f.height*se:f.width,ue=ee>se?f.height:f.width/se;k.save(),Yn(k,20,20,W,X,22),k.clip(),k.drawImage(f,(f.width-Se)/2,(f.height-ue)/2,Se,ue,20,20,W,X),k.restore(),k.font=`600 40px ${Wt}`,gt(k,An(k,p,z-60),30,Y-82,40,kt,600,"left",Wt),k.font=`500 26px ${rn}`,gt(k,An(k,(g?g+" \xB7 ":"")+"Photo: Wikipedia",z-60),30,Y-36,26,tn,500),A.update(),A.mesh.position.set(Math.max(.62,(K.reach||.4)+.26),.06,.04),A.mesh.rotation.y=-.35,K.group.add(A.mesh),zn.card=A,Te(A.mesh,{tap:()=>t.ask?.(`Tell me more about ${p}.`),drag:()=>K.group})}let ln={mesh:null,mark:null,made:[],credit:null};function Af(){for(let l of ln.made)try{l.dispose()}catch{}ln.credit&&Oe(ln.credit.mesh),ln.turnable&&Oe(ln.turnable),Object.assign(ln,{mesh:null,mark:null,made:[],credit:null,turnable:null})}function Ef({title:l,map:p,rings:g,glow:S}){kr(),Vr(),K.spec={title:l,kind:"globe",steps:[],items:[]},K.step=-1,K.focus=null,K.t0=performance.now(),K.open||Ha(),K.open=!0,K.group.visible=!0;let f=X=>(ln.made.push(X),X),A=f(new _a().setCrossOrigin("anonymous").load(p));A.colorSpace=mn,A.anisotropy=4;let k=.2,z=new ft(f(new On(k,64,40)),f(new un({map:A})));z.position.set(0,.12,0),z.rotation.x=.41,K.stage.add(z);let Y=new Ni(f(new vi({map:Gs,color:S?16757575:10475775,transparent:!0,opacity:S?.9:.35,blending:dn,depthWrite:!1})));if(Y.scale.setScalar(k*(S?4.2:2.7)),Y.position.copy(z.position),K.stage.add(Y),g){let X=new ft(f(new ms(k*1.25,k*2.1,96)),f(new un({color:14272416,transparent:!0,opacity:.55,side:Xn,depthWrite:!1})));X.rotation.x=-Math.PI/2+.45,X.position.copy(z.position),K.stage.add(X)}let W=Jt(.26,.04);f(W.tex),f(W.mesh.geometry),f(W.mesh.material);{let{ctx:X,w:ee,h:se}=W;Dn(X,ee,se,22,{fill0:"rgba(16,19,27,0.7)",fill1:"rgba(10,12,18,0.75)"}),gt(X,"Map: Solar System Scope \xB7 CC BY 4.0",20,se/2+9,26,tn,500),W.update()}W.mesh.position.set(0,-.15,.05),K.stage.add(W.mesh),ln.mesh=z,ln.credit=W,Te(z,{turn:()=>K.stage,tap:()=>t.ask?.("Tell me something amazing about "+l+".")}),ln.turnable=z,K.reach=k*(g?2.1:1.3),zr(K.reach+.06,!0),Ws(),$n("holo")}function Cf(l,p){if(!ln.mesh)return;let g=.2*1.01,S=(Number(p)+180)/360*Math.PI*2,f=(90-Number(l))/180*Math.PI;if(!ln.mark){let A=new Ni(new vi({map:Gs,color:16734810,transparent:!0,opacity:1,blending:dn,depthWrite:!1}));ln.made.push(A.material),A.scale.setScalar(.08),ln.mesh.add(A),ln.mark=A}ln.mark.position.set(-g*Math.cos(S)*Math.sin(f),g*Math.cos(f),g*Math.sin(S)*Math.sin(f))}function Rf(l,p){ln.mesh&&(T||(ln.mesh.rotation.y+=l*.12),ln.mark&&!T&&ln.mark.scale.setScalar(.07+.03*Math.abs(Math.sin(p/300))))}let kn=-.22,Qi=.36,Vn=.34,jt={spec:null,made:[],st:null,card:null,readAt:0,parts:null};function Pf(){for(let l of jt.made)try{l.dispose()}catch{}jt.card&&Oe(jt.card.mesh),Object.assign(jt,{spec:null,made:[],st:null,card:null,readAt:0,parts:null})}let pn=l=>(jt.made.push(l),l);function es(l,p){let g=new Zt,S=new ft(pn(new On(p,20,14)),pn(Hs(l)));S.material.uniforms.opacity.value=.95;let f=new Ni(pn(new vi({map:Gs,color:l,transparent:!0,opacity:.8,blending:dn,depthWrite:!1})));return f.scale.setScalar(p*5),g.add(S,f),g}function ai(l,p,g=.9){let S=pn(new Lt().setAttribute("position",new nt(new Float32Array(l*3),3))),f=S.attributes.position.array;S.setDrawRange(0,0);let A=new Ui(S,pn(new ni({color:p,transparent:!0,opacity:g,blending:dn,depthWrite:!1})));return A.frustumCulled=!1,{line:A,pos:f,geo:S,n:l,used:0,set(k,z,Y,W=0){f[k*3]=z,f[k*3+1]=Y,f[k*3+2]=W},draw(k){this.used=k,S.setDrawRange(0,k),S.attributes.position.needsUpdate=!0},push(k,z,Y=0){this.used>=l&&(f.copyWithin(0,3),this.used=l-1),this.set(this.used,k,z,Y),this.draw(this.used+1)},clear(){this.draw(0)}}}function Wa(l){let p=ai(2,on.white,.35);if(p.set(0,-Vn,kn),p.set(1,Vn,kn),p.draw(2),K.stage.add(p.line),!l)return;let g=Jt(.16,.036);pn(g.tex),pn(g.mesh.geometry),pn(g.mesh.material),gt(g.ctx,l,g.w-8,g.h/2+10,30,tn,500,"right"),g.update(),g.mesh.position.set(Vn-.08,kn-.025,.01),K.stage.add(g.mesh)}let Qt=(l,p)=>Number.isFinite(l)?(Math.abs(l)>=100?Math.round(l):Math.abs(l)>=10?l.toFixed(1):l.toFixed(2))+(p?" "+p:""):"\u2014";function Qh(l){let p=jt.card;if(!p)return;let{ctx:g,w:S,h:f}=p;Dn(g,S,f,30,{fill0:"rgba(16,19,27,0.86)",fill1:"rgba(10,12,18,0.9)"}),gt(g,An(g,l[0],S-60),30,58,40,Tn,600,"left",Wt),g.font=`500 34px ${rn}`,gt(g,An(g,l[1]||"",S-60),30,112,34,kt,500),p.update()}function If(l,p){kr(),Vr(),K.spec={title:l.title,kind:"sim",steps:[],items:[]},K.step=-1,K.focus=null,K.t0=performance.now(),K.open||Ha(),K.open=!0,K.group.visible=!0,jt.spec=l;let g=Jt(.6,.06);pn(g.tex),pn(g.mesh.geometry),pn(g.mesh.material),g.mesh.position.set(0,kn-.085,.04),K.stage.add(g.mesh),jt.card=g,Te(g.mesh,{tap:()=>t.ask?.("Explain why the "+l.type+" moves like that, simply.")});let S=l.g,f=on.teal,A=on.amber,k=on.sky,z=on.white,Y={};if(l.type==="pendulum"){let W=new F(0,Qi,0),X=Qi-kn-.08,ee=new ft(pn(new hi(.0032,.0032,1,8)),pn(new un({color:z,transparent:!0,opacity:.85,blending:dn,depthWrite:!1}))),se=ai(90,f,.55),Se=ai(49,z,.18),ue=l.angle*Math.PI/180;for(let ht=0;ht<=48;ht++){let Rt=-ue+2*ue*ht/48;Se.set(ht,Math.sin(Rt)*X,Qi-Math.cos(Rt)*X)}Se.draw(49);let $e=es(f,.026),tt=es(z,.008);tt.position.copy(W),K.stage.add(ee,se.line,Se.line,$e,tt),Object.assign(Y,{pivot:W,Ld:X,bar:ee,trail:se,bob:$e}),jt.st={th:ue,w:0,t:0,lastCross:-1,period:NaN,dir:0},Wa("")}else if(l.type==="projectile"){let W=l.angle*Math.PI/180,X=l.speed,ee=S>0?X*X*Math.sin(2*W)/S:X*3,se=S>0?X*X*Math.sin(W)**2/(2*S):X*3*Math.sin(W),Se=0,ue=0;if(p?.type==="projectile"&&p.g>0){let _t=p.angle*Math.PI/180;Se=p.speed**2*Math.sin(2*_t)/p.g,ue=p.speed**2*Math.sin(_t)**2/(2*p.g)}let $e=Math.min((2*Vn-.04)/Math.max(ee,Se,.5),(Qi-kn-.04)/Math.max(se,ue,.25)),tt=-Vn+.02,ht=(_t,cn,It)=>{let di=_t.g>0?2*_t.speed*Math.sin(_t.angle*Math.PI/180)/_t.g:3;for(let Gn=0;Gn<It;Gn++){let Hn=di*Gn/(It-1),Ys=_t.angle*Math.PI/180;cn.set(Gn,tt+_t.speed*Math.cos(Ys)*Hn*$e,kn+(_t.speed*Math.sin(Ys)*Hn-_t.g*Hn*Hn/2)*$e)}cn.draw(It)},Rt=ai(64,z,.16);if(ht(l,Rt,64),K.stage.add(Rt.line),Se){let _t=ai(64,k,.28);ht(p,_t,64),K.stage.add(_t.line)}let en=es(A,.016),Ge=ai(200,A,.85),at=ai(2,f,.9),Ht=es(f,.009);Ht.visible=!1,K.stage.add(en,Ge.line,at.line,Ht),Object.assign(Y,{scale:$e,x0:tt,th:W,v:X,ball:en,trail:Ge,arrow:at,mark:Ht,R:ee}),jt.st={t:0,rest:0},Wa(Qt(2*Vn/$e,"m"))}else if(l.type==="drop"){let W=(Qi-kn-.04)/l.length,X=kn+l.length*W,ee=es(A,.02);ee.position.set(l.feather?-.09:0,X,0),K.stage.add(ee);let se=null;if(l.feather){se=new Zt;let ue=new ft(pn(new On(1,16,10)),pn(Hs(z)));ue.scale.set(.011,.034,.004),se.add(ue),se.position.set(.09,X,0),K.stage.add(se)}let Se=ai(2,z,.25);Se.set(0,-Vn+.03,kn),Se.set(1,-Vn+.03,X),Se.draw(2),K.stage.add(Se.line),Object.assign(Y,{scale:W,top:X,hammer:ee,feather:se}),jt.st={t:0,y:l.length,v:0,fy:l.length,fv:0,landed:-1,fLanded:-1,rest:0},Wa(Qt(l.length,"m")+" drop")}else if(l.type==="orbit"){let W=new ft(pn(new On(.05,32,20)),pn(Hs(k)));W.position.set(0,.07,0);let X=.13,ee=6,se=2*Math.PI*X/ee,Se=se*se*X,ue=es(z,.014),$e=ai(420,f,.6);K.stage.add(W,ue,$e.line),Object.assign(Y,{planet:W,moon:ue,trail:$e,GM:Se,r0:X}),jt.st={x:X,y:0,vx:0,vy:se*l.rate,t:0,rest:0}}else if(l.type==="spring"){let W=Qi,X=.06,ee=ai(160,f,.85),se=ai(2,z,.6);se.set(0,-.06,W),se.set(1,.06,W),se.draw(2);let Se=new ft(pn(new ci(.06,.05,.06)),pn(Hs(A)));K.stage.add(ee.line,se.line,Se);let ue=20,$e=Math.sqrt(ue/l.mass);Object.assign(Y,{top:W,rest:X,coil:ee,box:Se,omega:$e}),jt.st={t:0},Wa("")}else if(l.type==="wave"){let X=ai(96,f,.9),ee=[];for(let Se=0;Se<16;Se++){let ue=es(Se===7?A:z,Se===7?.011:.006);ee.push(ue),K.stage.add(ue)}let se=es(f,.012);K.stage.add(X.line,se),Object.assign(Y,{n:96,line:X,beads:ee,crest:se,perM:2*Vn/2}),jt.st={t:0}}jt.parts=Y,K.reach=Vn,zr(Vn+.06,!0),Ws(),$n("holo"),Qh([l.title,"\u2026"])}function Lf(l,p){let g=jt.spec,S=jt.parts,f=jt.st;if(!g||!S||!f)return;l=Math.min(l,.05);let A=g.g,k=null;if(g.type==="pendulum"){let z=g.length;for(let X=0;X<4;X++){let ee=l/4,se=f.th;f.w+=-(A/z)*Math.sin(f.th)*ee,f.th+=f.w*ee,f.t+=ee,se<0&&f.th>=0&&(f.lastCross>=0&&(f.period=f.t-f.lastCross),f.lastCross=f.t)}let Y=Math.sin(f.th)*S.Ld,W=Qi-Math.cos(f.th)*S.Ld;S.bob.position.set(Y,W,0),S.bar.position.set(Y/2,(Qi+W)/2,0),S.bar.scale.set(1,S.Ld,1),S.bar.rotation.z=f.th,S.trail.push(Y,W),S.trail.used>40&&(S.trail.pos.copyWithin(0,3),S.trail.draw(40)),k=()=>[A>0?"T = 2\u03C0\u221A(L/g) \u2248 "+Qt(2*Math.PI*Math.sqrt(z/A),"s"):"No gravity: no swing","angle "+Math.round(f.th*180/Math.PI)+"\xB0   speed "+Qt(Math.abs(f.w)*z,"m/s")+"   measured swing "+(Number.isFinite(f.period)?Qt(f.period,"s"):"\u2026")]}else if(g.type==="projectile"){if(f.rest>0)f.rest-=l,f.rest<=0&&(f.t=0,S.trail.clear(),S.mark.visible=!1);else{f.t+=l;let z=S.v*Math.cos(S.th)*f.t,Y=S.v*Math.sin(S.th)*f.t-A*f.t*f.t/2,W=A>0?2*S.v*Math.sin(S.th)/A:3;f.t>=W&&(f.t=W,z=S.v*Math.cos(S.th)*W,Y=A>0?0:Y,f.rest=1.6,S.mark.visible=A>0,S.mark.position.set(S.x0+z*S.scale,kn,0)),S.ball.position.set(S.x0+z*S.scale,kn+Math.max(0,Y)*S.scale,0),S.trail.push(S.ball.position.x,S.ball.position.y);let X=S.v*Math.cos(S.th),ee=S.v*Math.sin(S.th)-A*f.t,se=.06/Math.max(1,S.v);S.arrow.set(0,S.ball.position.x,S.ball.position.y),S.arrow.set(1,S.ball.position.x+X*se,S.ball.position.y+ee*se),S.arrow.draw(2),f.x=z,f.y=Math.max(0,Y),f.sp=Math.hypot(X,ee)}k=()=>["range = v\xB2\xB7sin 2\u03B8 / g = "+Qt(S.R,"m"),"time "+Qt(f.t,"s")+"   height "+Qt(f.y??0,"m")+"   distance "+Qt(f.x??0,"m")+"   speed "+Qt(f.sp??g.speed,"m/s")]}else if(g.type==="drop")f.rest>0?(f.rest-=l,f.rest<=0&&Object.assign(f,{t:0,y:g.length,v:0,fy:g.length,fv:0,landed:-1,fLanded:-1})):A>0&&(f.t+=l,f.landed<0&&(f.v+=A*l,f.y-=f.v*l,f.y<=0&&(f.y=0,f.landed=f.t)),S.feather&&f.fLanded<0&&(f.fv+=(g.air?A*(1-f.fv*f.fv/(.5*.5)):A)*l,f.fy-=f.fv*l,f.fy<=0&&(f.fy=0,f.fLanded=f.t)),f.landed>=0&&(!S.feather||f.fLanded>=0||f.t-f.landed>6)&&(f.rest=2)),S.hammer.position.y=kn+f.y*S.scale+.02,S.feather&&(S.feather.position.y=kn+f.fy*S.scale+.02,S.feather.position.x=.09+(g.air&&f.fLanded<0?Math.sin(f.t*3)*.02:0),S.feather.rotation.z=g.air&&f.fLanded<0?Math.sin(f.t*3)*.5:0),k=()=>[A>0?"t = \u221A(2h/g) = "+Qt(Math.sqrt(2*g.length/A),"s"):"No gravity: nothing falls","time "+Qt(f.landed>=0?f.landed:f.t,"s")+"   fallen "+Qt(g.length-f.y,"m")+"   speed "+Qt(f.landed>=0?Math.sqrt(2*A*g.length):f.v,"m/s")+(S.feather?"   feather "+(f.fLanded>=0?"landed at "+Qt(f.fLanded,"s"):Qt(g.length-f.fy,"m")+" down"):"")];else if(g.type==="orbit"){if(f.rest>0)f.rest-=l,f.rest<=0&&(Object.assign(f,{x:S.r0,y:0,vx:0,vy:Math.sqrt(S.GM/S.r0)*g.rate,t:0}),S.trail.clear(),S.moon.visible=!0);else{for(let Y=0;Y<8;Y++){let W=l/8,X=Math.hypot(f.x,f.y),ee=-S.GM/(X*X*X);f.vx+=.5*ee*f.x*W,f.vy+=.5*ee*f.y*W,f.x+=f.vx*W,f.y+=f.vy*W;let se=Math.hypot(f.x,f.y),Se=-S.GM/(se*se*se);f.vx+=.5*Se*f.x*W,f.vy+=.5*Se*f.y*W}f.t+=l;let z=Math.hypot(f.x,f.y);(z<.055||z>.9)&&(f.rest=1.2,S.moon.visible=!1),S.moon.position.set(f.x,.07+f.y,0),S.trail.push(f.x,.07+f.y)}k=()=>{let z=Math.hypot(f.x,f.y),Y=Math.hypot(f.vx,f.vy),W=Math.sqrt(2*S.GM/Math.max(z,.001));return["gravity pulls in \xB7 speed carries it round","speed "+Qt(g.rate,"\xD7")+" a circle's   "+(Y>=W?"escaping":g.rate>1.02||g.rate<.98?"an ellipse":"a circle")+"   distance "+Qt(z/S.r0,"\xD7")]}}else if(g.type==="spring"){f.t+=l;let z=.07,Y=S.top-.2,W=Y+z*Math.cos(S.omega*f.t);S.box.position.set(0,W-.025,0);let X=S.coil.n,ee=12;for(let se=0;se<X;se++){let Se=se/(X-1),ue=Se*ee*Math.PI*2,$e=S.top+(W-S.top)*Se,tt=Se<.04||Se>.96?0:1;S.coil.set(se,Math.cos(ue)*.025*tt,$e,Math.sin(ue)*.025*tt)}S.coil.draw(X),k=()=>["T = 2\u03C0\u221A(m/k) = "+Qt(2*Math.PI/S.omega,"s"),"mass "+Qt(g.mass,"kg")+"   spring 20 N/m   speed "+Qt(Math.abs(z*S.omega*Math.sin(S.omega*f.t))*1,"m/s")+"   gravity doesn't change the pace"]}else if(g.type==="wave"){f.t+=l;let z=g.rate,Y=1/z,W=2*Math.PI/Y,X=2*Math.PI*z,ee=.06,se=.07;for(let ue=0;ue<S.n;ue++){let $e=ue/(S.n-1)*2;S.line.set(ue,-Vn+$e*S.perM,se+ee*Math.sin(W*$e-X*f.t))}S.line.draw(S.n),S.beads.forEach((ue,$e)=>{let tt=$e/15*2;ue.position.set(-Vn+tt*S.perM,se+ee*Math.sin(W*tt-X*f.t),0)});let Se=((X*f.t/W+Y/4)%2+2)%2;S.crest.position.set(-Vn+Se*S.perM,se+ee+.02,0),k=()=>["speed = frequency \xD7 wavelength = 1 m/s","frequency "+Qt(z,"Hz")+"   wavelength "+Qt(Y,"m")+"   the gold bead only moves up and down"]}k&&p-jt.readAt>160&&(jt.readAt=p,Qh(k()))}function eu(l){return{obj:l,yaw0:l.rotation.y,vel:0,lastYaw:l.rotation.y,lastT:performance.now()}}let tu=new F;function Df(l,p,g){let S=l.turn;tu.set(1,0,0).applyQuaternion(K.group.quaternion);let f=S.yaw0+p.clone().sub(l.start).dot(tu)*7,A=Math.max(1,g-S.lastT)/1e3;S.vel=S.vel*.6+(f-S.lastYaw)/A*.4,S.lastYaw=f,S.lastT=g,S.obj.rotation.y=f,K.view.spin=0,K.view.turnT=null}function Nf(l){let p=K.view,g=K.stage;if(p.size+=(p.sizeT-p.size)*Math.min(1,l*5),g.scale.setScalar(p.size),g.position.y=(p.size-1)*.12,p.spin+=(p.spinT-p.spin)*Math.min(1,l*1.2),Math.abs(p.spin)>.001&&(g.rotation.y+=l*p.spin),p.turnT!=null){let S=p.turnT-g.rotation.y;g.rotation.y+=S*Math.min(1,l*3.5),Math.abs(S)<.003&&(g.rotation.y=p.turnT,p.turnT=null)}p.ex+=(p.exT-p.ex)*Math.min(1,l*(T?20:3)),zn.card&&(zn.card.mesh.position.x=Math.max(.62,((K.reach||.4)+p.ex*.2)*p.size+.26))}function Uf(){let l=(S,f)=>{let A=S.clone();return A.length()<.02&&A.set(Math.cos(f*2.4),.35,Math.sin(f*2.4)),A.normalize().add(new F(0,.3*Math.sin(f*2.4+1),.55*Math.cos(f*2.4))),A.y=Math.max(-.2,A.y),A.normalize()};if(K.spec?.kind==="sketch"){if(Nn.parts.length<2)return!1;let S=new F,f=Nn.parts.map(A=>new F(...A.s.points.length?A.s.points.reduce((k,z)=>[k[0]+z[0]/A.s.points.length,k[1]+z[1]/A.s.points.length,k[2]+z[2]/A.s.points.length],[0,0,0]):A.s.center));return f.forEach(A=>S.add(A)),S.multiplyScalar(1/f.length),Nn.parts.forEach((A,k)=>{A.exDir=l(f[k].sub(S),k)}),!0}let p=K.nodes.filter(S=>!S.parent);if(p.length<2||!["model","map"].includes(K.spec?.kind))return!1;let g=new F;return p.forEach(S=>g.add(S.base)),g.multiplyScalar(1/p.length),p.forEach(S=>{S.exDir=l(S.base.clone().sub(g),S.i)}),!0}function Ff(l){if(!K.open||!K.spec)return"";let p=K.view;return l==="spin"?(p.spinT=.7,p.turnT=null,"spin"):l==="still"?(p.spinT=0,p.spin=0,"still"):l==="around"?(p.spinT=0,p.spin=0,p.turnT=K.stage.rotation.y+Math.PI,"around"):l==="bigger"?(p.sizeT=Math.min(2.4,p.sizeT*1.4),p.sizeT>=2.4?"biggest":"bigger"):l==="smaller"?(p.sizeT=Math.max(.45,p.sizeT/1.4),p.sizeT<=.45?"smallest":"smaller"):l==="apart"?Uf()?(p.exT=1,"apart"):"no-parts":l==="together"?(p.exT=0,"together"):""}function Of(l,p){K.step=p??K.step,K.focus=Array.isArray(l)&&l.length?new Set(l):null,Ws()}function dc(){kr(),Vr(),St.group.visible=!1,K.open=!1,K.spec=null,K.group.visible=!1,t.holoClosed?.(),D.userData.placed==="holo"&&(ge.open?(D.userData.placed=!1,$n("pc")):qs())}let Un={group:null,sky:null,parts:null,dots:null,kind:"none",made:[],t0:0,spec:null};function fc(){if(!Un.group)return!1;h.remove(Un.group);for(let l of Un.made)try{l.dispose()}catch{}return Object.assign(Un,{group:null,sky:null,parts:null,dots:null,made:[],spec:null}),!0}function Bf(l){fc();let p=ue=>(Un.made.push(ue),ue),g=ue=>new je(ue),S=new Zt;S.position.set(Be.x,N,Be.z),S.rotation.y=Ae;let f=new ft(p(new On(36,48,24)),p(new _n({side:Sn,transparent:!0,depthWrite:!0,uniforms:{top:{value:g(l.sky.top)},mid:{value:g(l.sky.horizon)},low:{value:g(l.sky.bottom)},fade:{value:T?1:0}},vertexShader:"varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform float fade; varying vec3 vW;
void main(){ float h = vW.y; vec3 c = h < 0.0 ? mix(mid, low, clamp(-h * 3.0, 0.0, 1.0)) : mix(mid, top, clamp(pow(h, 0.7) * 1.3, 0.0, 1.0));
  gl_FragColor = vec4(c, fade);
  #include <colorspace_fragment>
}`})));f.renderOrder=-9,S.add(f);let A=new va(g(l.sky.top),g(l.ground.color),1.1),k=new Ma(g(l.light),1.4);k.position.set(6,10,4),S.add(A,k);let z=l.ground.kind;if(z!=="none"){let ue;if(z==="dunes"||z==="rock"||z==="snow"){ue=new $i(68,68,64,64);let ht=ue.attributes.position;for(let Rt=0;Rt<ht.count;Rt++){let en=ht.getX(Rt),Ge=ht.getY(Rt),at=Math.hypot(en,Ge),Ht=z==="dunes"?.55:z==="rock"?.35:.2;ht.setZ(Rt,at<3?0:Ht*Math.min(1,(at-3)/6)*(Math.sin(en*.45)*Math.cos(Ge*.38)+.5*Math.sin((en+Ge)*.9)))}ue.computeVertexNormals()}else ue=new Fs(34,72);p(ue);let $e=p(z==="water"?new Ji({color:g(l.ground.color),transparent:!0,opacity:.92,emissive:g(l.ground.color),emissiveIntensity:.25}):z==="clouds"?new Ji({color:g(l.ground.color),transparent:!0,opacity:.85}):new Ji({color:g(l.ground.color),flatShading:z!=="grass"&&z!=="grid"})),tt=new ft(ue,$e);if(tt.rotation.x=-Math.PI/2,tt.position.y=z==="clouds"?-.4:.002,tt.renderOrder=-8,S.add(tt),z==="grid"){let ht=[];for(let Rt=-30;Rt<=30;Rt+=1.5)ht.push(Rt,.01,-30,Rt,.01,30,-30,.01,Rt,30,.01,Rt);S.add(new Ds(p(new Lt().setAttribute("position",new nt(ht,3))),p(new ni({color:g(l.light),transparent:!0,opacity:.55}))))}}let Y=new Zt,W={},X=(ue,$e)=>W[ue]||(W[ue]=p($e())),ee={near:[4,9],mid:[9,17],far:[18,30]};for(let ue of l.shapes){let $e=p(new Ji({color:g(ue.color),flatShading:!0})),tt=p(new un({color:g(ue.color)})),ht=p(new Ji({color:g(ue.color).multiplyScalar(.35),flatShading:!0})),Rt=ue.kind==="mountain"?ee.far:ue.kind==="planet"||ue.kind==="moon"?[22,30]:ee[ue.spread];for(let en=0;en<ue.count;en++){let Ge=en/ue.count*Math.PI*2+Math.random()*.9,at=Rt[0]+Math.random()*(Rt[1]-Rt[0]);Math.abs(Math.atan2(Math.sin(Ge),Math.cos(Ge)))<.65&&at<12&&ue.kind!=="lantern"&&(at+=7);let _t=ue.size*(.75+Math.random()*.5),cn=new Zt,It=(Hn,Ys,_c=0,Qf=1,ep=1,tp=1)=>{let Za=new ft(Hn,Ys);return Za.position.y=_c,Za.scale.set(Qf,ep,tp),cn.add(Za),Za};if(ue.kind==="tree")It(X("trunk",()=>new hi(.06,.09,.7,6)),ht,.35),It(X("blob",()=>new ps(.45,0)),$e,.95);else if(ue.kind==="pine")It(X("trunk",()=>new hi(.06,.09,.7,6)),ht,.3),It(X("cone",()=>new ds(.42,1.3,7)),$e,1.05);else if(ue.kind==="palm")It(X("stem",()=>new hi(.04,.07,1.9,6)),ht,.95),It(X("blob",()=>new ps(.45,0)),$e,1.95,1.4,.35,1.4);else if(ue.kind==="rock")It(X("rock",()=>new ha(.4,0)),$e,.15,1,.6,1);else if(ue.kind==="crystal")It(X("crystal",()=>new pa(.3,0)),tt,.7,.8,2.3,.8);else if(ue.kind==="pillar")It(X("pillar",()=>new hi(.25,.3,3,10)),$e,1.5);else if(ue.kind==="tower")It(X("tower",()=>new ci(1,6,1)),$e,3);else if(ue.kind==="mountain")It(X("mountain",()=>new ds(6,8,7)),$e,4);else if(ue.kind==="arch")It(X("arch",()=>new br(1.2,.15,8,24,Math.PI)),$e,0);else if(ue.kind==="lantern")It(X("lantern",()=>new On(.12,12,8)),tt,1.3);else if(ue.kind==="cloud"){let Hn=X("puff",()=>new ps(.7,1));It(Hn,$e,0,1.4,.8,1);let Ys=It(Hn,$e,.15,1,.7,1);Ys.position.x=.9;let _c=It(Hn,$e,.1,1.1,.75,1);_c.position.x=-.9}else(ue.kind==="planet"||ue.kind==="moon")&&It(X(ue.kind,()=>new On(ue.kind==="planet"?3:1.5,32,20)),ue.kind==="moon"?tt:$e,0);cn.scale.setScalar(_t);let di=ue.kind==="planet"||ue.kind==="moon"?10+Math.random()*10:ue.kind==="cloud"?6+Math.random()*5:0,Gn=ue.float&&di===0?.8+Math.random()*2.5:0;cn.position.set(Math.sin(Ge)*at,di+Gn,-Math.cos(Ge)*at),cn.rotation.y=Math.random()*Math.PI*2,cn.userData={bob:ue.float||ue.kind==="cloud"||ue.kind==="lantern"?Math.random()*6:-1,y:cn.position.y},Y.add(cn)}}T||Y.scale.setScalar(.001),S.add(Y);let se=l.particles.kind,Se=null;if(se!=="none"){let ue=Math.round(se==="stars"?500+700*l.particles.amount:150+900*l.particles.amount),$e=new Float32Array(ue*3),tt=new Float32Array(ue);for(let Rt=0;Rt<ue;Rt++){if(se==="stars"){let en=Math.random()*Math.PI*2,Ge=Math.random()*.9+.08,at=33;$e.set([Math.cos(en)*Math.sqrt(1-Ge*Ge)*at,Ge*at,Math.sin(en)*Math.sqrt(1-Ge*Ge)*at],Rt*3)}else{let en=Math.random()*Math.PI*2,Ge=1.2+Math.sqrt(Math.random())*13;$e.set([Math.cos(en)*Ge,Math.random()*9,Math.sin(en)*Ge],Rt*3)}tt[Rt]=Math.random()*100}let ht={stars:.09,snow:.05,rain:.03,fireflies:.07,embers:.05,bubbles:.08,petals:.06,dust:.03}[se];Se=new Ns(p(new Lt().setAttribute("position",new nt($e,3))),p(new hs({color:g(l.particles.color),size:ht,transparent:!0,opacity:se==="dust"?.5:.9,depthWrite:!1,blending:se==="fireflies"||se==="embers"||se==="stars"?dn:ys}))),Se.userData.seed=tt,S.add(Se)}h.add(S),Object.assign(Un,{group:S,sky:f,parts:Y,dots:Se,kind:se,t0:performance.now(),spec:l}),oe(l.title,5e3)}function zf(l,p){if(!Un.group)return;let g=(p-Un.t0)/1e3;if(!T){Un.sky.material.uniforms.fade.value=Math.min(1,g/1.2);let W=Math.max(0,Math.min(1,(g-.5)/1.4));Un.parts.scale.setScalar(Math.max(.001,1-(1-W)**3));for(let X of Un.parts.children)X.userData.bob>=0&&(X.position.y=X.userData.y+Math.sin(p/1600+X.userData.bob)*.15)}let S=Un.dots;if(!S||T||Un.kind==="stars")return;let f=S.geometry.attributes.position,A=S.userData.seed,k=Un.kind,z=p/1e3,Y={snow:-.5,rain:-7,fireflies:0,embers:.7,bubbles:.45,petals:-.35,dust:.03}[k]??0;for(let W=0;W<f.count;W++){let X=f.getY(W)+Y*l*(.7+A[W]%1*.6);if(X<0?X+=9:X>9&&(X-=9),f.setY(W,X),k!=="rain"){let ee=A[W];f.setX(W,f.getX(W)+Math.sin(z*.6+ee)*l*(k==="fireflies"?.35:.12)),f.setZ(W,f.getZ(W)+Math.cos(z*.5+ee*1.3)*l*(k==="fireflies"?.35:.12))}}f.needsUpdate=!0,k==="fireflies"&&(S.material.opacity=.6+.35*Math.sin(z*2.1))}let qt={card:Jt(.2,.09),until:0,total:0,words:"",shown:"",doneAt:0};qt.card.mesh.visible=!1,qt.card.mesh.position.set(.36,.1,.01),D.add(qt.card.mesh),u(qt.card.tex);function pc(l){let{ctx:p,w:g,h:S}=qt.card,f=l<=0;Dn(p,g,S,40,f?{hot:!0}:{});let A=Math.max(0,Math.ceil(l/1e3)),k=Math.floor(A/3600),z=Math.floor(A%3600/60),Y=A%60,W=f?"Time's up":(k?k+":"+String(z).padStart(2,"0"):String(z))+":"+String(Y).padStart(2,"0");gt(p,"Timer \xB7 "+qt.words,34,56,26,tn,600,"left",Wt,"0.02em"),gt(p,W,34,S-40,f?56:72,f?Tn:kt,600,"left",Wt);let X=qt.total?Math.max(0,Math.min(1,l/qt.total)):0;p.fillStyle="rgba(255,255,255,0.1)",p.fillRect(34,S-22,g-68,4),p.fillStyle=Tn,p.fillRect(34,S-22,(g-68)*X,4),wi(p,"close",g-52,52,40,tn,7),qt.card.update()}function kf(l,p){Object.assign(qt,{until:performance.now()+l,total:l,words:p||"",shown:"",doneAt:0}),qt.card.mesh.visible=!0,pc(l)}function mc(){let l=qt.until>0;return qt.until=0,qt.doneAt=0,qt.card.mesh.visible=!1,l}Te(qt.card.mesh,{tap:()=>mc(),drag:()=>D,dropped:()=>{D.userData.placed=!0}});function Vf(l){if(!qt.until)return;let p=qt.until-l;if(p>0){let g=String(Math.ceil(p/1e3));g!==qt.shown&&(qt.shown=g,pc(p));return}qt.doneAt?l-qt.doneAt>15e3&&mc():(qt.doneAt=l,pc(0),oe("Time's up: your "+qt.words+" timer.",12e3),t.speak?.("Time's up! Your "+qt.words+" timer is done."))}let Xa=[["Breathe in\u2026",4e3],["Hold\u2026",4e3],["Breathe out\u2026",6e3]],Kn={on:!1,t0:0,rounds:0,phase:-1,grow:0};function Gf(l=4){Object.assign(Kn,{on:!0,t0:performance.now(),rounds:l,phase:-1})}function nu(l){Kn.on&&(Kn.on=!1,O.reply=l||"",q())}function Hf(l){if(!Kn.on){Kn.grow+=(0-Kn.grow)*.08;return}let p=14e3,g=l-Kn.t0,S=Math.floor(g/p);if(S>=Kn.rounds){nu("Nicely done. How do you feel?"),t.speak?.("Nicely done. How do you feel?");return}let f=g%p,A=0;for(;f>Xa[A][1];)f-=Xa[A][1],A++;let k=f/Xa[A][1],z=W=>.5-Math.cos(Math.PI*W)/2;Kn.grow=A===0?z(k):A===1?1:1-z(k);let Y=S*3+A;Y!==Kn.phase&&(Kn.phase=Y,O.reply=Xa[A][0]+"  "+(S+1)+" of "+Kn.rounds,O.stage="",q())}let iu=new F;function Wf(l,p){if(!K.open)return;if(_f(l,p),Kh.value=p/1e3,K.building){K.building.rotation.y+=l*1.4,K.building.rotation.x=.5;return}if(Nf(l),K.spec?.kind==="sketch"){wf(l,p);let f=K.view.ex;for(let A of Nn.parts)A.exDir&&A.g.position.copy(A.exDir).multiplyScalar(f*.17);return}if(K.spec?.kind==="globe"){Rf(l,p);return}if(K.spec?.kind==="sim"){Lf(l,p);return}let g=p-K.t0;for(let f of K.nodes){let A=T?1:Math.max(0,Math.min(1,(g-f.i*110)/520));f.shown=T?1:1-(1-A)**3,f.parent?(T||(f.angle+=l*f.speed),iu.set(Math.cos(f.angle)*f.orbitR,Math.sin(f.angle)*f.orbitR*.22,Math.sin(f.angle)*f.orbitR*.85),f.g.position.copy(f.parent.g.position).add(iu),f.ring.position.copy(f.parent.g.position)):(f.g.position.set(f.base.x,f.base.y+(T?0:Math.sin(p/1400+f.i)*.004),f.base.z),f.exDir&&K.view.ex>.001&&f.g.position.addScaledVector(f.exDir,K.view.ex*.2));let k=K.focus?K.focus.has(f.i)?1.18:.32:f.hot?1.1:1;f.emph+=(k-f.emph)*Math.min(1,l*6);let z=Math.min(1,f.emph);f.g.scale.setScalar(Math.max(.001,f.shown*(f.emph>1?f.emph:1))),f.mat.uniforms?f.mat.uniforms.opacity.value=.82*z:f.mat.opacity=.82*z,f.shell&&(f.shell.material.opacity=.3*z*(f.hot?1.6:1),T||(f.shell.rotation.y+=l*.5,f.shell.rotation.x+=l*.17)),f.glow.material.opacity=.5*z*(f.hot?1.4:1),f.label.mesh.material.opacity=Math.max(.25,z)}let S=T?1:Math.max(0,Math.min(1,(g-K.nodes.length*110)/500));for(let f of K.links){if(!f.a)continue;let A=f.line.geometry.attributes.position;A.setXYZ(0,f.a.g.position.x,f.a.g.position.y,f.a.g.position.z),A.setXYZ(1,f.b.g.position.x,f.b.g.position.y,f.b.g.position.z),A.needsUpdate=!0;let k=K.focus?K.focus.has(f.a.i)&&K.focus.has(f.b.i)?.7:.12:.45;if(f.line.material.opacity=k*S,f.pulse){let z=T?.5:(p/1200+f.off)%1;f.pulse.position.lerpVectors(f.a.g.position,f.b.g.position,z);let Y=K.focus?k>.5?1:.1:.55;f.pulse.material.opacity=(T?.4:Math.sin(Math.PI*z))*Y*S,f.pulse.scale.setScalar(K.focus&&k>.5?.075:.05)}}}function Xf(){if(!ge.open||!ge.live)return null;let l=ge.screen,p=Math.min(1,1600/Math.max(l.w,l.h)),g=document.createElement("canvas");g.width=Math.max(1,Math.round(l.w*p)),g.height=Math.max(1,Math.round(l.h*p)),g.getContext("2d").drawImage(l.canvas,0,0,g.width,g.height);let S=g.toDataURL("image/jpeg",.85);return{b64:S.slice(S.indexOf(",")+1),url:S,w:g.width,h:g.height}}let Xs=[];function su(l){Oe(l.c.mesh),Oe(l.x.mesh),h.remove(l.group);for(let g of[l.c,l.x])g.tex.dispose(),g.mesh.geometry.dispose(),g.mesh.material.dispose();let p=Xs.indexOf(l);p>=0&&Xs.splice(p,1)}function ru(l,p,g=!1,S=""){if(!g){let X=t.notes.add(l,S);p=X[X.length-1]?.at??Date.now();let ee=new Set(X.map(se=>se.at));for(let se of[...Xs])ee.has(se.at)||su(se)}let f=new Zt,A=Jt(.3,.19),k=Jt(.04,.04);{let{ctx:X,w:ee,h:se}=A;Dn(X,ee,se,44),wi(X,"pin",62,66,34,tn,7),X.font=`600 28px ${Wt}`,gt(X,S?An(X,"Pinned \xB7 "+S,ee-140):"Pinned",88,76,28,tn,600,"left",Wt,"0.02em");let Se=(tt,ht)=>(X.font=`500 ${ht}px ${rn}`,X.measureText(tt).width),ue=a.fitLines(l,ee-96,6,34,22,Se),$e=92;for(let tt of ue.lines)gt(X,tt,48,$e+=ue.size*1.32,ue.size,kt,500);A.update(),df(k,"close")}k.mesh.position.set(.135,.08,.004),f.add(A.mesh,k.mesh),h.add(f);let z=new Set(Xs.map(X=>X.slot)),Y=0;for(;z.has(Y);)Y++;let W={group:f,c:A,x:k,at:p,text:l,slot:Y};Xs.push(W),Te(A.mesh,{tap:()=>t.resume?t.resume({text:l,ask:S}):t.speak(l),drag:()=>f}),Te(k.mesh,{tap:()=>{su(W),t.notes.remove(p)}}),qa?au(W):f.visible=!1}function au(l){let p=l.slot,g=Ae-1.1-p%4*.42,S=.95,f=Math.floor(p/4);l.group.position.set(Be.x-Math.sin(g)*S,Be.y-.05+f*.24-p%2*.05,Be.z-Math.cos(g)*S),Pt(l.group),l.group.visible=!0}let qa=!1;function qf(){let l=s?d:o.xr.getCamera();Be.setFromMatrixPosition(l.matrixWorld),pe.setFromRotationMatrix(l.matrixWorld),ce.set(0,0,-1).applyQuaternion(pe),Math.hypot(ce.x,ce.z)>.15&&(Ae=Math.atan2(-ce.x,-ce.z))}function Yf(){D.position.set(Be.x-Math.sin(Ae)*.75,Be.y-.1,Be.z-Math.cos(Ae)*.75),Pt(D),D.visible=!0,qa=!0,y=performance.now(),Xs.forEach(au)}function Zf(l){if(!y||_)return;let p=T?1:v((l-y)/1100),g=T?1:v((l-y-350)/600);b.scale.multiplyScalar(.3+.7*p);for(let S of m)S.opacity=g;p>=1&&g>=1&&(_=!0)}let jn=null;function $f(l){if(et.some(p=>p.press?.drag===D)){jn=null;return}if(!D.userData.placed){let p=a.followTarget({x:Be.x,y:Be.y,z:Be.z,yaw:Ae},D.position);p&&(jn=p)}if(jn){let p=1-Math.exp(-l*2.6);D.position.x+=(jn.x-D.position.x)*p,D.position.y+=(jn.y-D.position.y)*p,D.position.z+=(jn.z-D.position.z)*p,Math.hypot(jn.x-D.position.x,jn.y-D.position.y,jn.z-D.position.z)<.02&&(jn=null)}Pt(D)}function qs(){D.userData.placed=!1,jn={x:Be.x-Math.sin(Ae)*.75,y:Be.y-.1,z:Be.z-Math.cos(Ae)*.75}}let Jf={listening:[1,6220500],thinking:[2,11508730],speaking:[3,16237967]};function Kf(l,p){let g=.06+Math.sin(p*1.4)*.02;O.state==="listening"?g=Math.max(.12,O.mic):O.state==="thinking"?g=.28:O.state==="speaking"&&(g=.34+.36*Math.abs(Math.sin(p*7.3)*Math.sin(p*3.1+1))),O.energy+=(g-O.energy)*Math.min(1,l*8);let S=Jf[O.state];I.uniforms.uTime.value=T?0:p,I.uniforms.uEnergy.value=T?.35:O.energy,I.uniforms.uState.value=S?S[0]:0,S?I.uniforms.uAccent.value.setHex(S[1]):I.uniforms.uAccent.value.copy(C);let f=(O.hovered?1.035:1)*(1+Kn.grow*.45);b.scale.setScalar(f),jf(l,p)}let Ya=(()=>{let l=u(new $i(.008,1)),p=u(new un({color:6220500,transparent:!0,opacity:0,depthWrite:!1,blending:dn})),g=[];for(let S of[-1,1])for(let f=0;f<4;f++){let A=new ft(l,p);A.position.set(S*(.142+f*.016),0,.01),A.userData={k:f,phase:Math.random()*6,h:.004},A.scale.y=.004,D.add(A),g.push(A)}return{bars:g,mat:p}})();function jf(l,p){let g=O.state==="listening";if(Ya.mat.opacity+=((g?.9:0)-Ya.mat.opacity)*Math.min(1,l*8),!(Ya.mat.opacity<.01))for(let S of Ya.bars){let{k:f,phase:A}=S.userData,k=T?.6:.55+.45*Math.abs(Math.sin(p*(7+f*1.7)+A)),z=g?.006+O.mic*.07*(1-f*.18)*k:.004;S.userData.h+=(z-S.userData.h)*Math.min(1,l*14),S.scale.y=Math.max(.004,S.userData.h)}}function gc(){let l=O.state;l==="listening"?He.set("done","Done"):l==="speaking"?He.set("quiet","Quiet"):l==="thinking"?He.set("think","Working"):He.set("mic","Talk");let p=!!t.calling?.();p!==Re.shown&&(Re.shown=p,me()),Pe.setOn(L.open),de.setOn(ge.open);let g=xe&&(l===""||l==="listening")&&!!t.ready?.();for(let S of be)S.c.mesh.visible=g}let ou=performance.now(),lu=0,cu=0,hu=!1,uu=0,du=new Map;o.setAnimationLoop(()=>{let l=performance.now(),p=Math.min(.05,(l-ou)/1e3);ou=l,lu+=p,cu++,s&&(d.rotation.set(Me,we,0,"YXZ"),d.updateMatrixWorld()),qf(),!qa&&cu>3&&Yf(),qa&&$f(p),Kf(p,lu),Zf(l),Wf(p,l),zf(p,l),Vf(l),Hf(l);for(let g of et){if(!le(g))continue;let S=g.hit,f=S?.object.userData.ui||null;f!==g.hover&&(g.hover?.hover?.(!1),f?.hover?.(!0),f&&ot(g,.12,10),g.hover=f),g.dot.visible=!!S,S&&(g.dot.position.copy(S.point).addScaledVector(g.dir,-.003),g.dot.lookAt(g.origin)),g.line&&(g.line.scale.z=S?S.distance:1.2);let A=g.press;if(A?.turn){let z=A.direct?Kt(g,mt):g.origin.clone().addScaledVector(g.dir,A.dist);!A.moved&&z.distanceTo(A.start)>(A.direct?.012:.03)&&(A.moved=!0),A.moved&&Df(A,z,l)}else if(A?.direct)Kt(g,mt),!A.moved&&mt.distanceTo(A.start)>.012&&(A.moved=!0),A.moved&&(A.drag.position.copy(mt).add(A.offset),Pt(A.drag));else if(A?.drag){let z=g.origin.clone().addScaledVector(g.dir,A.dist);!A.moved&&z.distanceTo(A.start)>.03&&(A.moved=!0),A.moved&&(A.drag.position.copy(z).add(A.offset),Pt(A.drag))}let k=g.source?.gamepad;if(k){let z=k.axes[3]??0;Math.abs(z)>.45&&f?.scroll&&l-g.scrollAt>140&&(f.scroll(Math.sign(z)*(Math.abs(z)>.85?3:1)),g.scrollAt=l);let Y=du.get(g)||[],W=!!k.buttons[4]?.pressed,X=!!k.buttons[5]?.pressed;W&&!Y[0]&&fe(g),!W&&Y[0]&&Ee(g,l-(g.holdAt||l)),X&&!Y[1]&&qs(),du.set(g,[W,X])}}if(bt)for(let g=0;g<2;g++){let S=o.xr.getHand(g);for(let f of Object.values(S.joints||{}))if(!f.userData.dot){let A=new ft(bt.jointGeo,bt.jointMat);f.add(A),f.userData.dot=A}}if(ye.anim){let g=(l-ye.t0)/(650*Math.max(1,ye.marks.length));Bn(Math.min(1,g)),g>=1&&(ye.anim=!1)}for(let g=ki.length-1;g>=0;g--){let S=ki[g],f=(l-S.t0)/350;S.m.scale.setScalar(1+f*1.6),S.m.material.opacity=Math.max(0,.9*(1-f)),f>=1&&(h.remove(S.m),S.m.material.dispose(),ki.splice(g,1))}l-uu>200&&(uu=l,gc()),o.render(h,d)});let ts=null;if(s){G=!0,ts=document.createElement("div"),ts.setAttribute("role","status"),Object.assign(ts.style,{position:"fixed",top:"max(12px, env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",zIndex:"2147483001",display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"8px 10px",alignItems:"center",padding:"8px 8px 8px 16px",borderRadius:"24px",background:"rgba(18,20,27,.9)",color:kt,font:`500 14px ${rn}`,border:"1px solid rgba(255,255,255,.14)",width:"max-content",maxWidth:"calc(100vw - 32px)",boxSizing:"border-box"});let l=document.createElement("span");l.textContent="3D preview \xB7 click Nova to talk, drag to look",Object.assign(l.style,{color:tn,textAlign:"center",flex:"1 1 auto"}),ts.append(l,En("Talk",()=>t.tapOrb()),En("Photos",it),En("My PC",Ye),En("Pin",Je),En("Style",V),En("Leave",()=>Gr())),Ft=document.createElement("div"),Ft.setAttribute("role","group"),Ft.setAttribute("aria-label","Web browser"),Object.assign(Ft.style,{flexBasis:"100%",maxHeight:"40vh",overflowY:"auto"}),ts.append(Ft),Ai(),Q=document.createElement("span"),Q.setAttribute("aria-live","polite"),Object.assign(Q.style,{position:"absolute",width:"1px",height:"1px",overflow:"hidden",clip:"rect(0 0 0 0)",whiteSpace:"nowrap"}),ts.append(Q),document.body.appendChild(ts)}else Ct(e,"end",()=>Gr(!1));function Gr(l=!0){if(!hu){if(hu=!0,zi(),lt(),Ga(),dc(),fc(),clearTimeout(he),o.setAnimationLoop(null),!s&&l)try{Promise.resolve(e.end()).catch(()=>{})}catch{}for(let p of H)try{p()}catch{}ts?.remove(),c.remove(),h.traverse(p=>{p.geometry?.dispose?.();let g=p.material;if(g)for(let S of Array.isArray(g)?g:[g])S.map?.dispose?.(),S.dispose?.()});for(let p of x)try{p.dispose?.()}catch{}o.dispose(),t.exited()}}return q(),Zn(),{orb(l){let p=l||"";p!==O.state&&(O.state=p,p==="listening"&&(O.hint="",O.stage=""),p===""&&(O.stage=""),q(),gc())},heard(l){let p=String(l||"");p!==O.you&&(O.you=p,p&&p!=="\u2026"&&(O.reply=""),O.hint="",q())},said(l){let p=String(l||"");!p||p===O.reply||(O.reply=p,O.stage="",q())},line(l,p,g){let S=String(p||"");S&&(l==="me"?(O.you=S,O.reply="",O.hint="",xe&&Ze()):l==="izuki"&&(g?.thinking?O.stage=S:(O.reply=S,O.stage="")),q())},level(l){O.mic=Math.max(0,Math.min(1,Number(l)||0))},showLook:hc,lookShown:()=>ye.group.visible,pin:ru,comeHere:qs,pcOpen:Fr,pcTarget:()=>ge.open?ge.target:null,pcClose:zi,pcShown:()=>ge.open,pcFrame:Xf,filesOpen:rt,filesClose:lt,webSearch:ji,webClose:Ga,webShown:()=>ie.open,holoBuilding:xf,holoShow:Mf,holoFocus:Of,holoClose:dc,holoShown:()=>K.open,holoPhoto:Tf,globeShow:Ef,globeMark:Cf,simShow:If,holoView:Ff,holoViewNow:()=>({...K.view,yaw:K.stage.rotation.y}),simShown:()=>K.open&&K.spec?.kind==="sim",simProbe:()=>jt.st?{...jt.st,type:jt.spec?.type}:null,dreamShow:Bf,dreamClose:fc,dreamShown:()=>!!Un.group,timerStart:kf,timerStop:mc,breathe:Gf,breatheStop:()=>nu(""),nextTheme:R,notice:oe,stop:Gr}}function Gx(i,e){let t={uLow:{value:new je},uMid:{value:new je},uTop:{value:new je},uBand:{value:new je},uBandAmt:{value:0}},n=new ft(new On(40,48,24),new _n({side:Sn,depthWrite:!1,uniforms:t,vertexShader:"varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec3 vW;
      uniform vec3 uLow; uniform vec3 uMid; uniform vec3 uTop; uniform vec3 uBand; uniform float uBandAmt;
      void main(){
        float h = vW.y;
        vec3 c = h < 0.0 ? mix(uMid, uLow, clamp(-h * 2.5, 0.0, 1.0)) : mix(uMid, uTop, clamp(h * 1.6, 0.0, 1.0));
        // The horizon glow: brightest at eye level, fading up and down.
        c += uBand * exp(-abs(h) * 7.0) * uBandAmt;
        gl_FragColor = vec4(c, 1.0);
      }`}));n.renderOrder=-10,i.add(n);let s=320,r=new Float32Array(s*3);for(let y=0;y<s;y++){let T=Math.random()*Math.PI*2,v=Math.random()*.85+.12,_=30;r[y*3]=Math.cos(T)*Math.sqrt(1-v*v)*_,r[y*3+1]=v*_,r[y*3+2]=Math.sin(T)*Math.sqrt(1-v*v)*_}let a=new Ns(new Lt().setAttribute("position",new nt(r,3)),new hs({color:14674165,size:.05,transparent:!0,opacity:.5,depthWrite:!1}));i.add(a);let o=document.createElement("canvas");o.width=o.height=2048;let c=o.getContext("2d"),h=1024,d=1024/3.2,x=c.createRadialGradient(h,h,0,h,h,1024);x.addColorStop(0,"rgba(255,255,255,0.10)"),x.addColorStop(.5,"rgba(255,255,255,0.03)"),x.addColorStop(1,"rgba(255,255,255,0)"),c.fillStyle=x,c.fillRect(0,0,2048,2048);for(let y=.4;y<=3.2+1e-6;y+=.4){let T=y/3.2;c.beginPath(),c.arc(h,h,y*d,0,Math.PI*2),c.lineWidth=2.2-T,c.strokeStyle=`rgba(255,255,255,${(.34*(1-T)+.04).toFixed(3)})`,c.stroke()}let u=new Us(o);u.colorSpace=mn,u.anisotropy=$h;let m=new ft(new Fs(3.2,128),new un({map:u,transparent:!0,depthWrite:!1}));return m.rotation.x=-Math.PI/2,m.position.y=e,i.add(m),{set(y){t.uLow.value.setRGB(...y.low),t.uMid.value.setRGB(...y.mid),t.uTop.value.setRGB(...y.top),t.uBand.value.setRGB(...y.band),t.uBandAmt.value=y.bandAmt,a.material.opacity=y.stars,a.visible=y.stars>.02,m.material.color.setRGB(...y.floor)}}}var Fa=[{name:"Nova",halo:8246268,low:[.008,.01,.014],mid:[.03,.036,.05],top:[.012,.014,.022],band:[.08,.2,.2],bandAmt:.55,stars:.5,floor:[.6,1,.95]},{name:"Midnight",halo:9684477,low:[.006,.01,.02],mid:[.02,.04,.08],top:[.008,.014,.03],band:[.1,.16,.32],bandAmt:.6,stars:.6,floor:[.7,.82,1]},{name:"Aurora",halo:7268279,low:[.006,.012,.012],mid:[.02,.045,.045],top:[.01,.018,.022],band:[.08,.3,.18],bandAmt:.7,stars:.5,floor:[.6,1,.8]},{name:"Dawn",halo:16701354,low:[.012,.009,.01],mid:[.06,.04,.045],top:[.02,.016,.026],band:[.32,.16,.1],bandAmt:.55,stars:.2,floor:[1,.85,.75]},{name:"Pearl",light:!0,halo:14870768,low:[.42,.44,.48],mid:[.66,.68,.73],top:[.8,.81,.85],band:[.06,.06,.07],bandAmt:.4,stars:0,floor:[.2,.22,.28]}];export{Fa as THEMES,zx as makeNovaCompanion,YM as start};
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
