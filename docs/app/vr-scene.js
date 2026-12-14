// Izuki in VR, the 3D room: built from vr-scene.src.js by tools/build-vr.cjs. Includes three.js (MIT, notice at the end).
var rd=0,ch=1,ad=2;var Aa=1,od=2,Pr=3,vs=0,wn=1,Zn=2,Bi=0,ys=1,Kt=2,hh=3,uh=4,ld=5;var Os=100,cd=101,hd=102,ud=103,dd=104,fd=200,pd=201,md=202,gd=203,dh=204,fh=205,_d=206,xd=207,vd=208,yd=209,Md=210,Sd=211,bd=212,wd=213,Td=214,Ro=0,Po=1,Io=2,gr=3,Lo=4,Do=5,No=6,Uo=7,_l=0,Ad=1,Ed=2,wi=0,ph=1,mh=2,gh=3,_h=4,xh=5,vh=6,yh=7;var Mh=300,Ms=301,Bs=302,xl=303,vl=304,Ea=306,Fo=1e3,Di=1001,Oo=1002,bn=1003,Cd=1004;var Ca=1005;var Tn=1006,yl=1007;var Ss=1008;var $n=1009,Sh=1010,bh=1011,Ir=1012,Ml=1013,Ti=1014,Ai=1015,Ei=1016,Sl=1017,bl=1018,Lr=1020,wh=35902,Th=35899,Ah=1021,Eh=1022,pi=1023,Ni=1026,bs=1027,Ch=1028,wl=1029,ws=1030,Tl=1031;var Al=1033,Ra=33776,Pa=33777,Ia=33778,La=33779,El=35840,Cl=35841,Rl=35842,Pl=35843,Il=36196,Ll=37492,Dl=37496,Nl=37488,Ul=37489,Da=37490,Fl=37491,Ol=37808,Bl=37809,kl=37810,zl=37811,Vl=37812,Gl=37813,Hl=37814,Wl=37815,Xl=37816,ql=37817,Yl=37818,Zl=37819,$l=37820,Jl=37821,Kl=36492,jl=36494,Ql=36495,ec=36283,tc=36284,Na=36285,nc=36286;var na=2300,Bo=2301,Ao=2302,Qc=2303,eh=2400,th=2401,nh=2402;var Rd=3200;var ic=0,Pd=1,Ki="",_n="srgb",ia="srgb-linear",sa="linear",Ft="srgb";var Eo=7680;var Id=519,Ld=512,Dd=513,Nd=514,sc=515,Ud=516,Fd=517,rc=518,Od=519,Rh=35044;var Ph="300 es",yi=2e3,_r=2001;function Mp(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Sp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function xr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Bd(){let i=xr("canvas");return i.style.display="block",i}var bu={},vr=null;function ra(...i){let e="THREE."+i.shift();vr?vr("log",e,...i):console.log(e,...i)}function kd(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Qe(...i){i=kd(i);let e="THREE."+i.shift();if(vr)vr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function it(...i){i=kd(i);let e="THREE."+i.shift();if(vr)vr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Is(...i){let e=i.join(" ");e in bu||(bu[e]=!0,Qe(...i))}function zd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Vd={[Ro]:Po,[Io]:No,[Lo]:Uo,[gr]:Do,[Po]:Ro,[No]:Io,[Uo]:Lo,[Do]:gr},Ui=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Tc=Math.PI/180,ko=180/Math.PI;function ls(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Cn[i&255]+Cn[i>>8&255]+Cn[i>>16&255]+Cn[i>>24&255]+"-"+Cn[e&255]+Cn[e>>8&255]+"-"+Cn[e>>16&15|64]+Cn[e>>24&255]+"-"+Cn[t&63|128]+Cn[t>>8&255]+"-"+Cn[t>>16&255]+Cn[t>>24&255]+Cn[n&255]+Cn[n>>8&255]+Cn[n>>16&255]+Cn[n>>24&255]).toLowerCase()}function vt(i,e,t){return Math.max(e,Math.min(t,i))}function bp(i,e){return(i%e+e)%e}function Ac(i,e,t){return(1-t)*i+t*e}function Li(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function zt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Fh=class Fh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=vt(this.x,e.x,t.x),this.y=vt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=vt(this.x,e,t),this.y=vt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(vt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(vt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Fh.prototype.isVector2=!0;var Ve=Fh,di=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],h=n[s+1],d=n[s+2],_=n[s+3],u=r[a+0],g=r[a+1],M=r[a+2],w=r[a+3];if(_!==w||c!==u||h!==g||d!==M){let v=c*u+h*g+d*M+_*w;v<0&&(u=-u,g=-g,M=-M,w=-w,v=-v);let m=1-o;if(v<.9995){let R=Math.acos(v),D=Math.sin(R);m=Math.sin(m*R)/D,o=Math.sin(o*R)/D,c=c*m+u*o,h=h*m+g*o,d=d*m+M*o,_=_*m+w*o}else{c=c*m+u*o,h=h*m+g*o,d=d*m+M*o,_=_*m+w*o;let R=1/Math.sqrt(c*c+h*h+d*d+_*_);c*=R,h*=R,d*=R,_*=R}}e[t]=c,e[t+1]=h,e[t+2]=d,e[t+3]=_}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],h=n[s+2],d=n[s+3],_=r[a],u=r[a+1],g=r[a+2],M=r[a+3];return e[t]=o*M+d*_+c*g-h*u,e[t+1]=c*M+d*u+h*_-o*g,e[t+2]=h*M+d*g+o*u-c*_,e[t+3]=d*M-o*_-c*u-h*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,h=o(n/2),d=o(s/2),_=o(r/2),u=c(n/2),g=c(s/2),M=c(r/2);switch(a){case"XYZ":this._x=u*d*_+h*g*M,this._y=h*g*_-u*d*M,this._z=h*d*M+u*g*_,this._w=h*d*_-u*g*M;break;case"YXZ":this._x=u*d*_+h*g*M,this._y=h*g*_-u*d*M,this._z=h*d*M-u*g*_,this._w=h*d*_+u*g*M;break;case"ZXY":this._x=u*d*_-h*g*M,this._y=h*g*_+u*d*M,this._z=h*d*M+u*g*_,this._w=h*d*_-u*g*M;break;case"ZYX":this._x=u*d*_-h*g*M,this._y=h*g*_+u*d*M,this._z=h*d*M-u*g*_,this._w=h*d*_+u*g*M;break;case"YZX":this._x=u*d*_+h*g*M,this._y=h*g*_+u*d*M,this._z=h*d*M-u*g*_,this._w=h*d*_-u*g*M;break;case"XZY":this._x=u*d*_-h*g*M,this._y=h*g*_-u*d*M,this._z=h*d*M+u*g*_,this._w=h*d*_+u*g*M;break;default:Qe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],h=t[2],d=t[6],_=t[10],u=n+o+_;if(u>0){let g=.5/Math.sqrt(u+1);this._w=.25/g,this._x=(d-c)*g,this._y=(r-h)*g,this._z=(a-s)*g}else if(n>o&&n>_){let g=2*Math.sqrt(1+n-o-_);this._w=(d-c)/g,this._x=.25*g,this._y=(s+a)/g,this._z=(r+h)/g}else if(o>_){let g=2*Math.sqrt(1+o-n-_);this._w=(r-h)/g,this._x=(s+a)/g,this._y=.25*g,this._z=(c+d)/g}else{let g=2*Math.sqrt(1+_-n-o);this._w=(a-s)/g,this._x=(r+h)/g,this._y=(c+d)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(vt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,h=t._z,d=t._w;return this._x=n*d+a*o+s*h-r*c,this._y=s*d+a*c+r*o-n*h,this._z=r*d+a*h+n*c-s*o,this._w=a*d-n*o-s*c-r*h,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let h=Math.acos(o),d=Math.sin(h);c=Math.sin(c*h)/d,t=Math.sin(t*h)/d,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Oh=class Oh{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(wu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(wu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,h=2*(a*s-o*n),d=2*(o*t-r*s),_=2*(r*n-a*t);return this.x=t+c*h+a*_-o*d,this.y=n+c*d+o*h-r*_,this.z=s+c*_+r*d-a*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=vt(this.x,e.x,t.x),this.y=vt(this.y,e.y,t.y),this.z=vt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=vt(this.x,e,t),this.y=vt(this.y,e,t),this.z=vt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(vt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ec.copy(this).projectOnVector(e),this.sub(Ec)}reflect(e){return this.sub(Ec.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(vt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Oh.prototype.isVector3=!0;var N=Oh,Ec=new N,wu=new di,Bh=class Bh{constructor(e,t,n,s,r,a,o,c,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,h)}set(e,t,n,s,r,a,o,c,h){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=c,d[6]=n,d[7]=a,d[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],h=n[1],d=n[4],_=n[7],u=n[2],g=n[5],M=n[8],w=s[0],v=s[3],m=s[6],R=s[1],D=s[4],E=s[7],I=s[2],P=s[5],F=s[8];return r[0]=a*w+o*R+c*I,r[3]=a*v+o*D+c*P,r[6]=a*m+o*E+c*F,r[1]=h*w+d*R+_*I,r[4]=h*v+d*D+_*P,r[7]=h*m+d*E+_*F,r[2]=u*w+g*R+M*I,r[5]=u*v+g*D+M*P,r[8]=u*m+g*E+M*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],d=e[8];return t*a*d-t*o*h-n*r*d+n*o*c+s*r*h-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],d=e[8],_=d*a-o*h,u=o*c-d*r,g=h*r-a*c,M=t*_+n*u+s*g;if(M===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/M;return e[0]=_*w,e[1]=(s*h-d*n)*w,e[2]=(o*n-s*a)*w,e[3]=u*w,e[4]=(d*t-s*c)*w,e[5]=(s*r-o*t)*w,e[6]=g*w,e[7]=(n*c-h*t)*w,e[8]=(a*t-n*r)*w,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),h=Math.sin(r);return this.set(n*c,n*h,-n*(c*a+h*o)+a+e,-s*h,s*c,-s*(-h*a+c*o)+o+t,0,0,1),this}scale(e,t){return Is("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Cc.makeScale(e,t)),this}rotate(e){return Is("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Cc.makeRotation(-e)),this}translate(e,t){return Is("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Cc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Bh.prototype.isMatrix3=!0;var ot=Bh,Cc=new ot,Tu=new ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Au=new ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function wp(){let i={enabled:!0,workingColorSpace:ia,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ft&&(s.r=Yi(s.r),s.g=Yi(s.g),s.b=Yi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ft&&(s.r=mr(s.r),s.g=mr(s.g),s.b=mr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ki?sa:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Is("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Is("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ia]:{primaries:e,whitePoint:n,transfer:sa,toXYZ:Tu,fromXYZ:Au,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_n},outputColorSpaceConfig:{drawingBufferColorSpace:_n}},[_n]:{primaries:e,whitePoint:n,transfer:Ft,toXYZ:Tu,fromXYZ:Au,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_n}}}),i}var yt=wp();function Yi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function mr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ks,zo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ks===void 0&&(Ks=xr("canvas")),Ks.width=e.width,Ks.height=e.height;let s=Ks.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ks}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=xr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Yi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Yi(t[n]/255)*255):t[n]=Yi(t[n]);return{data:t,width:e.width,height:e.height}}else return Qe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Tp=0,yr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Tp++}),this.uuid=ls(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Rc(s[a].image)):r.push(Rc(s[a]))}else r=Rc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Rc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?zo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Qe("Texture: Unable to serialize Texture."),{})}var Ap=0,Pc=new N,In=class i extends Ui{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Di,s=Di,r=Tn,a=Ss,o=pi,c=$n,h=i.DEFAULT_ANISOTROPY,d=Ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ap++}),this.uuid=ls(),this.name="",this.source=new yr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ve(0,0),this.repeat=new Ve(1,1),this.center=new Ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Pc).x}get height(){return this.source.getSize(Pc).y}get depth(){return this.source.getSize(Pc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Qe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Qe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Mh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Fo:e.x=e.x-Math.floor(e.x);break;case Di:e.x=e.x<0?0:1;break;case Oo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Fo:e.y=e.y-Math.floor(e.y);break;case Di:e.y=e.y<0?0:1;break;case Oo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};In.DEFAULT_IMAGE=null;In.DEFAULT_MAPPING=Mh;In.DEFAULT_ANISOTROPY=1;var kh=class kh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,h=c[0],d=c[4],_=c[8],u=c[1],g=c[5],M=c[9],w=c[2],v=c[6],m=c[10];if(Math.abs(d-u)<.01&&Math.abs(_-w)<.01&&Math.abs(M-v)<.01){if(Math.abs(d+u)<.1&&Math.abs(_+w)<.1&&Math.abs(M+v)<.1&&Math.abs(h+g+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let D=(h+1)/2,E=(g+1)/2,I=(m+1)/2,P=(d+u)/4,F=(_+w)/4,b=(M+v)/4;return D>E&&D>I?D<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(D),s=P/n,r=F/n):E>I?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=P/s,r=b/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=F/r,s=b/r),this.set(n,s,r,t),this}let R=Math.sqrt((v-M)*(v-M)+(_-w)*(_-w)+(u-d)*(u-d));return Math.abs(R)<.001&&(R=1),this.x=(v-M)/R,this.y=(_-w)/R,this.z=(u-d)/R,this.w=Math.acos((h+g+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=vt(this.x,e.x,t.x),this.y=vt(this.y,e.y,t.y),this.z=vt(this.z,e.z,t.z),this.w=vt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=vt(this.x,e,t),this.y=vt(this.y,e,t),this.z=vt(this.z,e,t),this.w=vt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(vt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};kh.prototype.isVector4=!0;var jt=kh,Vo=class extends Ui{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new jt(0,0,e,t),this.scissorTest=!1,this.viewport=new jt(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:n.depth},r=new In(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new yr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qn=class extends Vo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},aa=class extends In{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bn,this.minFilter=bn,this.wrapR=Di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Go=class extends In{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bn,this.minFilter=bn,this.wrapR=Di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var gl=class gl{constructor(e,t,n,s,r,a,o,c,h,d,_,u,g,M,w,v){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,h,d,_,u,g,M,w,v)}set(e,t,n,s,r,a,o,c,h,d,_,u,g,M,w,v){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=c,m[2]=h,m[6]=d,m[10]=_,m[14]=u,m[3]=g,m[7]=M,m[11]=w,m[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new gl().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/js.setFromMatrixColumn(e,0).length(),r=1/js.setFromMatrixColumn(e,1).length(),a=1/js.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),h=Math.sin(s),d=Math.cos(r),_=Math.sin(r);if(e.order==="XYZ"){let u=a*d,g=a*_,M=o*d,w=o*_;t[0]=c*d,t[4]=-c*_,t[8]=h,t[1]=g+M*h,t[5]=u-w*h,t[9]=-o*c,t[2]=w-u*h,t[6]=M+g*h,t[10]=a*c}else if(e.order==="YXZ"){let u=c*d,g=c*_,M=h*d,w=h*_;t[0]=u+w*o,t[4]=M*o-g,t[8]=a*h,t[1]=a*_,t[5]=a*d,t[9]=-o,t[2]=g*o-M,t[6]=w+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*d,g=c*_,M=h*d,w=h*_;t[0]=u-w*o,t[4]=-a*_,t[8]=M+g*o,t[1]=g+M*o,t[5]=a*d,t[9]=w-u*o,t[2]=-a*h,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*d,g=a*_,M=o*d,w=o*_;t[0]=c*d,t[4]=M*h-g,t[8]=u*h+w,t[1]=c*_,t[5]=w*h+u,t[9]=g*h-M,t[2]=-h,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,g=a*h,M=o*c,w=o*h;t[0]=c*d,t[4]=w-u*_,t[8]=M*_+g,t[1]=_,t[5]=a*d,t[9]=-o*d,t[2]=-h*d,t[6]=g*_+M,t[10]=u-w*_}else if(e.order==="XZY"){let u=a*c,g=a*h,M=o*c,w=o*h;t[0]=c*d,t[4]=-_,t[8]=h*d,t[1]=u*_+w,t[5]=a*d,t[9]=g*_-M,t[2]=M*_-g,t[6]=o*d,t[10]=w*_+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ep,e,Cp)}lookAt(e,t,n){let s=this.elements;return ei.subVectors(e,t),ei.lengthSq()===0&&(ei.z=1),ei.normalize(),is.crossVectors(n,ei),is.lengthSq()===0&&(Math.abs(n.z)===1?ei.x+=1e-4:ei.z+=1e-4,ei.normalize(),is.crossVectors(n,ei)),is.normalize(),Qa.crossVectors(ei,is),s[0]=is.x,s[4]=Qa.x,s[8]=ei.x,s[1]=is.y,s[5]=Qa.y,s[9]=ei.y,s[2]=is.z,s[6]=Qa.z,s[10]=ei.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],h=n[12],d=n[1],_=n[5],u=n[9],g=n[13],M=n[2],w=n[6],v=n[10],m=n[14],R=n[3],D=n[7],E=n[11],I=n[15],P=s[0],F=s[4],b=s[8],C=s[12],U=s[1],G=s[5],q=s[9],K=s[13],z=s[2],ne=s[6],oe=s[10],le=s[14],Me=s[3],ce=s[7],xe=s[11],ve=s[15];return r[0]=a*P+o*U+c*z+h*Me,r[4]=a*F+o*G+c*ne+h*ce,r[8]=a*b+o*q+c*oe+h*xe,r[12]=a*C+o*K+c*le+h*ve,r[1]=d*P+_*U+u*z+g*Me,r[5]=d*F+_*G+u*ne+g*ce,r[9]=d*b+_*q+u*oe+g*xe,r[13]=d*C+_*K+u*le+g*ve,r[2]=M*P+w*U+v*z+m*Me,r[6]=M*F+w*G+v*ne+m*ce,r[10]=M*b+w*q+v*oe+m*xe,r[14]=M*C+w*K+v*le+m*ve,r[3]=R*P+D*U+E*z+I*Me,r[7]=R*F+D*G+E*ne+I*ce,r[11]=R*b+D*q+E*oe+I*xe,r[15]=R*C+D*K+E*le+I*ve,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],h=e[13],d=e[2],_=e[6],u=e[10],g=e[14],M=e[3],w=e[7],v=e[11],m=e[15],R=c*g-h*u,D=o*g-h*_,E=o*u-c*_,I=a*g-h*d,P=a*u-c*d,F=a*_-o*d;return t*(w*R-v*D+m*E)-n*(M*R-v*I+m*P)+s*(M*D-w*I+m*F)-r*(M*E-w*P+v*F)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],h=e[6],d=e[10];return t*(a*d-o*h)-n*(r*d-o*c)+s*(r*h-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],d=e[8],_=e[9],u=e[10],g=e[11],M=e[12],w=e[13],v=e[14],m=e[15],R=t*o-n*a,D=t*c-s*a,E=t*h-r*a,I=n*c-s*o,P=n*h-r*o,F=s*h-r*c,b=d*w-_*M,C=d*v-u*M,U=d*m-g*M,G=_*v-u*w,q=_*m-g*w,K=u*m-g*v,z=R*K-D*q+E*G+I*U-P*C+F*b;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let ne=1/z;return e[0]=(o*K-c*q+h*G)*ne,e[1]=(s*q-n*K-r*G)*ne,e[2]=(w*F-v*P+m*I)*ne,e[3]=(u*P-_*F-g*I)*ne,e[4]=(c*U-a*K-h*C)*ne,e[5]=(t*K-s*U+r*C)*ne,e[6]=(v*E-M*F-m*D)*ne,e[7]=(d*F-u*E+g*D)*ne,e[8]=(a*q-o*U+h*b)*ne,e[9]=(n*U-t*q-r*b)*ne,e[10]=(M*P-w*E+m*R)*ne,e[11]=(_*E-d*P-g*R)*ne,e[12]=(o*C-a*G-c*b)*ne,e[13]=(t*G-n*C+s*b)*ne,e[14]=(w*D-M*I-v*R)*ne,e[15]=(d*I-_*D+u*R)*ne,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,h=r*a,d=r*o;return this.set(h*a+n,h*o-s*c,h*c+s*o,0,h*o+s*c,d*o+n,d*c-s*a,0,h*c-s*o,d*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,h=r+r,d=a+a,_=o+o,u=r*h,g=r*d,M=r*_,w=a*d,v=a*_,m=o*_,R=c*h,D=c*d,E=c*_,I=n.x,P=n.y,F=n.z;return s[0]=(1-(w+m))*I,s[1]=(g+E)*I,s[2]=(M-D)*I,s[3]=0,s[4]=(g-E)*P,s[5]=(1-(u+m))*P,s[6]=(v+R)*P,s[7]=0,s[8]=(M+D)*F,s[9]=(v-R)*F,s[10]=(1-(u+w))*F,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=js.set(s[0],s[1],s[2]).length(),o=js.set(s[4],s[5],s[6]).length(),c=js.set(s[8],s[9],s[10]).length();r<0&&(a=-a),gi.copy(this);let h=1/a,d=1/o,_=1/c;return gi.elements[0]*=h,gi.elements[1]*=h,gi.elements[2]*=h,gi.elements[4]*=d,gi.elements[5]*=d,gi.elements[6]*=d,gi.elements[8]*=_,gi.elements[9]*=_,gi.elements[10]*=_,t.setFromRotationMatrix(gi),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=yi,c=!1){let h=this.elements,d=2*r/(t-e),_=2*r/(n-s),u=(t+e)/(t-e),g=(n+s)/(n-s),M,w;if(c)M=r/(a-r),w=a*r/(a-r);else if(o===yi)M=-(a+r)/(a-r),w=-2*a*r/(a-r);else if(o===_r)M=-a/(a-r),w=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=d,h[4]=0,h[8]=u,h[12]=0,h[1]=0,h[5]=_,h[9]=g,h[13]=0,h[2]=0,h[6]=0,h[10]=M,h[14]=w,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=yi,c=!1){let h=this.elements,d=2/(t-e),_=2/(n-s),u=-(t+e)/(t-e),g=-(n+s)/(n-s),M,w;if(c)M=1/(a-r),w=a/(a-r);else if(o===yi)M=-2/(a-r),w=-(a+r)/(a-r);else if(o===_r)M=-1/(a-r),w=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=d,h[4]=0,h[8]=0,h[12]=u,h[1]=0,h[5]=_,h[9]=0,h[13]=g,h[2]=0,h[6]=0,h[10]=M,h[14]=w,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};gl.prototype.isMatrix4=!0;var Vt=gl,js=new N,gi=new Vt,Ep=new N(0,0,0),Cp=new N(1,1,1),is=new N,Qa=new N,ei=new N,Eu=new Vt,Cu=new di,Zi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],h=s[5],d=s[9],_=s[2],u=s[6],g=s[10];switch(t){case"XYZ":this._y=Math.asin(vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,g),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,h),this._z=0);break;case"YXZ":this._x=Math.asin(-vt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,g),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-_,r),this._z=0);break;case"ZXY":this._x=Math.asin(vt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-_,g),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-vt(_,-1,1)),Math.abs(_)<.9999999?(this._x=Math.atan2(u,g),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(vt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,h),this._y=Math.atan2(-_,r)):(this._x=0,this._y=Math.atan2(o,g));break;case"XZY":this._z=Math.asin(-vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,h),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,g),this._y=0);break;default:Qe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Eu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Eu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Cu.setFromEuler(this),this.setFromQuaternion(Cu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Zi.DEFAULT_ORDER="XYZ";var Mr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Rp=0,Ru=new N,Qs=new di,Vi=new Vt,eo=new N,qr=new N,Pp=new N,Ip=new di,Pu=new N(1,0,0),Iu=new N(0,1,0),Lu=new N(0,0,1),Du={type:"added"},Lp={type:"removed"},er={type:"childadded",child:null},Ic={type:"childremoved",child:null},xn=class i extends Ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=ls(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new N,t=new Zi,n=new di,s=new N(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Vt},normalMatrix:{value:new ot}}),this.matrix=new Vt,this.matrixWorld=new Vt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Mr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qs.setFromAxisAngle(e,t),this.quaternion.multiply(Qs),this}rotateOnWorldAxis(e,t){return Qs.setFromAxisAngle(e,t),this.quaternion.premultiply(Qs),this}rotateX(e){return this.rotateOnAxis(Pu,e)}rotateY(e){return this.rotateOnAxis(Iu,e)}rotateZ(e){return this.rotateOnAxis(Lu,e)}translateOnAxis(e,t){return Ru.copy(e).applyQuaternion(this.quaternion),this.position.add(Ru.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Pu,e)}translateY(e){return this.translateOnAxis(Iu,e)}translateZ(e){return this.translateOnAxis(Lu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?eo.copy(e):eo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),qr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vi.lookAt(qr,eo,this.up):Vi.lookAt(eo,qr,this.up),this.quaternion.setFromRotationMatrix(Vi),s&&(Vi.extractRotation(s.matrixWorld),Qs.setFromRotationMatrix(Vi),this.quaternion.premultiply(Qs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(it("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Du),er.child=e,this.dispatchEvent(er),er.child=null):it("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Lp),Ic.child=e,this.dispatchEvent(Ic),Ic.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Du),er.child=e,this.dispatchEvent(er),er.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qr,e,Pp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qr,Ip,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let h=0,d=c.length;h<d;h++){let _=c[h];r(e.shapes,_)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),h=a(e.textures),d=a(e.images),_=a(e.shapes),u=a(e.skeletons),g=a(e.animations),M=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),d.length>0&&(n.images=d),_.length>0&&(n.shapes=_),u.length>0&&(n.skeletons=u),g.length>0&&(n.animations=g),M.length>0&&(n.nodes=M)}return n.object=s,n;function a(o){let c=[];for(let h in o){let d=o[h];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};xn.DEFAULT_UP=new N(0,1,0);xn.DEFAULT_MATRIX_AUTO_UPDATE=!0;xn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Jt=class extends xn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Dp={type:"move"},Sr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(h&&e.hand){a=!0;for(let w of e.hand.values()){let v=t.getJointPose(w,n),m=this._getHandJoint(h,w);v!==null&&(m.matrix.fromArray(v.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=v.radius),m.visible=v!==null}let d=h.joints["index-finger-tip"],_=h.joints["thumb-tip"],u=d.position.distanceTo(_.position),g=.02,M=.005;h.inputState.pinching&&u>g+M?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&u<=g-M&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Dp)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Jt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Gd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ss={h:0,s:0,l:0},to={h:0,s:0,l:0};function Lc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var je=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_n){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,yt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=yt.workingColorSpace){return this.r=e,this.g=t,this.b=n,yt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=yt.workingColorSpace){if(e=bp(e,1),t=vt(t,0,1),n=vt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Lc(a,r,e+1/3),this.g=Lc(a,r,e),this.b=Lc(a,r,e-1/3)}return yt.colorSpaceToWorking(this,s),this}setStyle(e,t=_n){function n(r){r!==void 0&&parseFloat(r)<1&&Qe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Qe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Qe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_n){let n=Gd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Qe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yi(e.r),this.g=Yi(e.g),this.b=Yi(e.b),this}copyLinearToSRGB(e){return this.r=mr(e.r),this.g=mr(e.g),this.b=mr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_n){return yt.workingToColorSpace(Rn.copy(this),e),Math.round(vt(Rn.r*255,0,255))*65536+Math.round(vt(Rn.g*255,0,255))*256+Math.round(vt(Rn.b*255,0,255))}getHexString(e=_n){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=yt.workingColorSpace){yt.workingToColorSpace(Rn.copy(this),t);let n=Rn.r,s=Rn.g,r=Rn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,h,d=(o+a)/2;if(o===a)c=0,h=0;else{let _=a-o;switch(h=d<=.5?_/(a+o):_/(2-a-o),a){case n:c=(s-r)/_+(s<r?6:0);break;case s:c=(r-n)/_+2;break;case r:c=(n-s)/_+4;break}c/=6}return e.h=c,e.s=h,e.l=d,e}getRGB(e,t=yt.workingColorSpace){return yt.workingToColorSpace(Rn.copy(this),t),e.r=Rn.r,e.g=Rn.g,e.b=Rn.b,e}getStyle(e=_n){yt.workingToColorSpace(Rn.copy(this),e);let t=Rn.r,n=Rn.g,s=Rn.b;return e!==_n?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ss),this.setHSL(ss.h+e,ss.s+t,ss.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ss),e.getHSL(to);let n=Ac(ss.h,to.h,t),s=Ac(ss.s,to.s,t),r=Ac(ss.l,to.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Rn=new je;je.NAMES=Gd;var oa=class extends xn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Zi,this.environmentIntensity=1,this.environmentRotation=new Zi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_i=new N,Gi=new N,Dc=new N,Hi=new N,tr=new N,nr=new N,Nu=new N,Nc=new N,Uc=new N,Fc=new N,Oc=new jt,Bc=new jt,kc=new jt,qi=class i{constructor(e=new N,t=new N,n=new N){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),_i.subVectors(e,t),s.cross(_i);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){_i.subVectors(s,t),Gi.subVectors(n,t),Dc.subVectors(e,t);let a=_i.dot(_i),o=_i.dot(Gi),c=_i.dot(Dc),h=Gi.dot(Gi),d=Gi.dot(Dc),_=a*h-o*o;if(_===0)return r.set(0,0,0),null;let u=1/_,g=(h*c-o*d)*u,M=(a*d-o*c)*u;return r.set(1-g-M,M,g)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Hi)===null?!1:Hi.x>=0&&Hi.y>=0&&Hi.x+Hi.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Hi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Hi.x),c.addScaledVector(a,Hi.y),c.addScaledVector(o,Hi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Oc.setScalar(0),Bc.setScalar(0),kc.setScalar(0),Oc.fromBufferAttribute(e,t),Bc.fromBufferAttribute(e,n),kc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Oc,r.x),a.addScaledVector(Bc,r.y),a.addScaledVector(kc,r.z),a}static isFrontFacing(e,t,n,s){return _i.subVectors(n,t),Gi.subVectors(e,t),_i.cross(Gi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _i.subVectors(this.c,this.b),Gi.subVectors(this.a,this.b),_i.cross(Gi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;tr.subVectors(s,n),nr.subVectors(r,n),Nc.subVectors(e,n);let c=tr.dot(Nc),h=nr.dot(Nc);if(c<=0&&h<=0)return t.copy(n);Uc.subVectors(e,s);let d=tr.dot(Uc),_=nr.dot(Uc);if(d>=0&&_<=d)return t.copy(s);let u=c*_-d*h;if(u<=0&&c>=0&&d<=0)return a=c/(c-d),t.copy(n).addScaledVector(tr,a);Fc.subVectors(e,r);let g=tr.dot(Fc),M=nr.dot(Fc);if(M>=0&&g<=M)return t.copy(r);let w=g*h-c*M;if(w<=0&&h>=0&&M<=0)return o=h/(h-M),t.copy(n).addScaledVector(nr,o);let v=d*M-g*_;if(v<=0&&_-d>=0&&g-M>=0)return Nu.subVectors(r,s),o=(_-d)/(_-d+(g-M)),t.copy(s).addScaledVector(Nu,o);let m=1/(v+w+u);return a=w*m,o=u*m,t.copy(n).addScaledVector(tr,a).addScaledVector(nr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},cs=class{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,xi):xi.fromBufferAttribute(r,a),xi.applyMatrix4(e.matrixWorld),this.expandByPoint(xi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),no.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),no.copy(n.boundingBox)),no.applyMatrix4(e.matrixWorld),this.union(no)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xi),xi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Yr),io.subVectors(this.max,Yr),ir.subVectors(e.a,Yr),sr.subVectors(e.b,Yr),rr.subVectors(e.c,Yr),rs.subVectors(sr,ir),as.subVectors(rr,sr),Es.subVectors(ir,rr);let t=[0,-rs.z,rs.y,0,-as.z,as.y,0,-Es.z,Es.y,rs.z,0,-rs.x,as.z,0,-as.x,Es.z,0,-Es.x,-rs.y,rs.x,0,-as.y,as.x,0,-Es.y,Es.x,0];return!zc(t,ir,sr,rr,io)||(t=[1,0,0,0,1,0,0,0,1],!zc(t,ir,sr,rr,io))?!1:(so.crossVectors(rs,as),t=[so.x,so.y,so.z],zc(t,ir,sr,rr,io))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Wi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Wi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Wi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Wi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Wi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Wi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Wi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Wi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Wi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Wi=[new N,new N,new N,new N,new N,new N,new N,new N],xi=new N,no=new cs,ir=new N,sr=new N,rr=new N,rs=new N,as=new N,Es=new N,Yr=new N,io=new N,so=new N,Cs=new N;function zc(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Cs.fromArray(i,r);let o=s.x*Math.abs(Cs.x)+s.y*Math.abs(Cs.y)+s.z*Math.abs(Cs.z),c=e.dot(Cs),h=t.dot(Cs),d=n.dot(Cs);if(Math.max(-Math.max(c,h,d),Math.min(c,h,d))>o)return!1}return!0}var fn=new N,ro=new Ve,Np=0,ni=class extends Ui{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Np++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Rh,this.updateRanges=[],this.gpuType=Ai,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ro.fromBufferAttribute(this,t),ro.applyMatrix3(e),this.setXY(t,ro.x,ro.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix3(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyMatrix4(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.applyNormalMatrix(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fn.fromBufferAttribute(this,t),fn.transformDirection(e),this.setXYZ(t,fn.x,fn.y,fn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Li(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=zt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Li(t,this.array)),t}setX(e,t){return this.normalized&&(t=zt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Li(t,this.array)),t}setY(e,t){return this.normalized&&(t=zt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Li(t,this.array)),t}setZ(e,t){return this.normalized&&(t=zt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Li(t,this.array)),t}setW(e,t){return this.normalized&&(t=zt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=zt(t,this.array),n=zt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=zt(t,this.array),n=zt(n,this.array),s=zt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=zt(t,this.array),n=zt(n,this.array),s=zt(s,this.array),r=zt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}};var la=class extends ni{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ca=class extends ni{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var st=class extends ni{constructor(e,t,n){super(new Float32Array(e),t,n)}},Up=new cs,Zr=new N,Vc=new N,hs=class{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Up.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Zr.subVectors(e,this.center);let t=Zr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Zr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Vc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Zr.copy(e.center).add(Vc)),this.expandByPoint(Zr.copy(e.center).sub(Vc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Fp=0,ui=new Vt,Gc=new xn,ar=new N,ti=new cs,$r=new cs,Sn=new N,It=class i extends Ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Fp++}),this.uuid=ls(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Mp(e)?ca:la)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ot().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ui.makeRotationFromQuaternion(e),this.applyMatrix4(ui),this}rotateX(e){return ui.makeRotationX(e),this.applyMatrix4(ui),this}rotateY(e){return ui.makeRotationY(e),this.applyMatrix4(ui),this}rotateZ(e){return ui.makeRotationZ(e),this.applyMatrix4(ui),this}translate(e,t,n){return ui.makeTranslation(e,t,n),this.applyMatrix4(ui),this}scale(e,t,n){return ui.makeScale(e,t,n),this.applyMatrix4(ui),this}lookAt(e){return Gc.lookAt(e),Gc.updateMatrix(),this.applyMatrix4(Gc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ar).negate(),this.translate(ar.x,ar.y,ar.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new st(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Qe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];ti.setFromBufferAttribute(r),this.morphTargetsRelative?(Sn.addVectors(this.boundingBox.min,ti.min),this.boundingBox.expandByPoint(Sn),Sn.addVectors(this.boundingBox.max,ti.max),this.boundingBox.expandByPoint(Sn)):(this.boundingBox.expandByPoint(ti.min),this.boundingBox.expandByPoint(ti.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&it('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){let n=this.boundingSphere.center;if(ti.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];$r.setFromBufferAttribute(o),this.morphTargetsRelative?(Sn.addVectors(ti.min,$r.min),ti.expandByPoint(Sn),Sn.addVectors(ti.max,$r.max),ti.expandByPoint(Sn)):(ti.expandByPoint($r.min),ti.expandByPoint($r.max))}ti.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Sn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Sn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let h=0,d=o.count;h<d;h++)Sn.fromBufferAttribute(o,h),c&&(ar.fromBufferAttribute(e,h),Sn.add(ar)),s=Math.max(s,n.distanceToSquared(Sn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&it('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){it("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ni(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[];for(let b=0;b<n.count;b++)o[b]=new N,c[b]=new N;let h=new N,d=new N,_=new N,u=new Ve,g=new Ve,M=new Ve,w=new N,v=new N;function m(b,C,U){h.fromBufferAttribute(n,b),d.fromBufferAttribute(n,C),_.fromBufferAttribute(n,U),u.fromBufferAttribute(r,b),g.fromBufferAttribute(r,C),M.fromBufferAttribute(r,U),d.sub(h),_.sub(h),g.sub(u),M.sub(u);let G=1/(g.x*M.y-M.x*g.y);isFinite(G)&&(w.copy(d).multiplyScalar(M.y).addScaledVector(_,-g.y).multiplyScalar(G),v.copy(_).multiplyScalar(g.x).addScaledVector(d,-M.x).multiplyScalar(G),o[b].add(w),o[C].add(w),o[U].add(w),c[b].add(v),c[C].add(v),c[U].add(v))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let b=0,C=R.length;b<C;++b){let U=R[b],G=U.start,q=U.count;for(let K=G,z=G+q;K<z;K+=3)m(e.getX(K+0),e.getX(K+1),e.getX(K+2))}let D=new N,E=new N,I=new N,P=new N;function F(b){I.fromBufferAttribute(s,b),P.copy(I);let C=o[b];D.copy(C),D.sub(I.multiplyScalar(I.dot(C))).normalize(),E.crossVectors(P,C);let G=E.dot(c[b])<0?-1:1;a.setXYZW(b,D.x,D.y,D.z,G)}for(let b=0,C=R.length;b<C;++b){let U=R[b],G=U.start,q=U.count;for(let K=G,z=G+q;K<z;K+=3)F(e.getX(K+0)),F(e.getX(K+1)),F(e.getX(K+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ni(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,g=n.count;u<g;u++)n.setXYZ(u,0,0,0);let s=new N,r=new N,a=new N,o=new N,c=new N,h=new N,d=new N,_=new N;if(e)for(let u=0,g=e.count;u<g;u+=3){let M=e.getX(u+0),w=e.getX(u+1),v=e.getX(u+2);s.fromBufferAttribute(t,M),r.fromBufferAttribute(t,w),a.fromBufferAttribute(t,v),d.subVectors(a,r),_.subVectors(s,r),d.cross(_),o.fromBufferAttribute(n,M),c.fromBufferAttribute(n,w),h.fromBufferAttribute(n,v),o.add(d),c.add(d),h.add(d),n.setXYZ(M,o.x,o.y,o.z),n.setXYZ(w,c.x,c.y,c.z),n.setXYZ(v,h.x,h.y,h.z)}else for(let u=0,g=t.count;u<g;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),_.subVectors(s,r),d.cross(_),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Sn.fromBufferAttribute(e,t),Sn.normalize(),e.setXYZ(t,Sn.x,Sn.y,Sn.z)}toNonIndexed(){function e(o,c){let h=o.array,d=o.itemSize,_=o.normalized,u=new h.constructor(c.length*d),g=0,M=0;for(let w=0,v=c.length;w<v;w++){o.isInterleavedBufferAttribute?g=c[w]*o.data.stride+o.offset:g=c[w]*d;for(let m=0;m<d;m++)u[M++]=h[g++]}return new ni(u,d,_)}if(this.index===null)return Qe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],h=e(c,n);t.setAttribute(o,h)}let r=this.morphAttributes;for(let o in r){let c=[],h=r[o];for(let d=0,_=h.length;d<_;d++){let u=h[d],g=e(u,n);c.push(g)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let h=a[o];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(e[h]=c[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let h=n[c];e.data.attributes[c]=h.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],d=[];for(let _=0,u=h.length;_<u;_++){let g=h[_];d.push(g.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let h in s){let d=s[h];this.setAttribute(h,d.clone(t))}let r=e.morphAttributes;for(let h in r){let d=[],_=r[h];for(let u=0,g=_.length;u<g;u++)d.push(_[u].clone(t));this.morphAttributes[h]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let h=0,d=a.length;h<d;h++){let _=a[h];this.addGroup(_.start,_.count,_.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ho=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Rh,this.updateRanges=[],this.version=0,this.uuid=ls()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ls()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ls()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},kn=new N,ha=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)kn.fromBufferAttribute(this,t),kn.applyMatrix4(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)kn.fromBufferAttribute(this,t),kn.applyNormalMatrix(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)kn.fromBufferAttribute(this,t),kn.transformDirection(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Li(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=zt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=zt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=zt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=zt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=zt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Li(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Li(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Li(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Li(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=zt(t,this.array),n=zt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=zt(t,this.array),n=zt(n,this.array),s=zt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=zt(t,this.array),n=zt(n,this.array),s=zt(s,this.array),r=zt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){ra("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new ni(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){ra("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Hc=new N,Op=new N,Bp=new ot,vi=class{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Hc.subVectors(n,t).cross(Op.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Hc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Bp.getNormalMatrix(e),s=this.coplanarPoint(Hc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},kp=0,Mi=class extends Ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=ls(),this.name="",this.type="Material",this.blending=ys,this.side=vs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=dh,this.blendDst=fh,this.blendEquation=Os,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new je(0,0,0),this.blendAlpha=0,this.depthFunc=gr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Id,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Eo,this.stencilZFail=Eo,this.stencilZPass=Eo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Qe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Qe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new je().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new vi().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ve().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ve().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},fi=class extends Mi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new je(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},or,Jr=new N,lr=new N,cr=new N,hr=new Ve,Kr=new Ve,Hd=new Vt,ao=new N,jr=new N,oo=new N,Uu=new Ve,Wc=new Ve,Fu=new Ve,Si=class extends xn{constructor(e=new fi){if(super(),this.isSprite=!0,this.type="Sprite",or===void 0){or=new It;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ho(t,5);or.setIndex([0,1,2,0,2,3]),or.setAttribute("position",new ha(n,3,0,!1)),or.setAttribute("uv",new ha(n,2,3,!1))}this.geometry=or,this.material=e,this.center=new Ve(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&it('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),lr.setFromMatrixScale(this.matrixWorld),Hd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),cr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&lr.multiplyScalar(-cr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;lo(ao.set(-.5,-.5,0),cr,a,lr,s,r),lo(jr.set(.5,-.5,0),cr,a,lr,s,r),lo(oo.set(.5,.5,0),cr,a,lr,s,r),Uu.set(0,0),Wc.set(1,0),Fu.set(1,1);let o=e.ray.intersectTriangle(ao,jr,oo,!1,Jr);if(o===null&&(lo(jr.set(-.5,.5,0),cr,a,lr,s,r),Wc.set(0,1),o=e.ray.intersectTriangle(ao,oo,jr,!1,Jr),o===null))return;let c=e.ray.origin.distanceTo(Jr);c<e.near||c>e.far||t.push({distance:c,point:Jr.clone(),uv:qi.getInterpolation(Jr,ao,jr,oo,Uu,Wc,Fu,new Ve),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function lo(i,e,t,n,s,r){hr.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Kr.x=r*hr.x-s*hr.y,Kr.y=s*hr.x+r*hr.y):Kr.copy(hr),i.copy(e),i.x+=Kr.x,i.y+=Kr.y,i.applyMatrix4(Hd)}var Xi=new N,Xc=new N,co=new N,ho=new N,Ls=class{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Xi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Xi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Xi.copy(this.origin).addScaledVector(this.direction,t),Xi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Xc.copy(e).add(t).multiplyScalar(.5),co.copy(t).sub(e).normalize(),ho.copy(this.origin).sub(Xc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(co),o=ho.dot(this.direction),c=-ho.dot(co),h=ho.lengthSq(),d=Math.abs(1-a*a),_,u,g,M;if(d>0)if(_=a*c-o,u=a*o-c,M=r*d,_>=0)if(u>=-M)if(u<=M){let w=1/d;_*=w,u*=w,g=_*(_+a*u+2*o)+u*(a*_+u+2*c)+h}else u=r,_=Math.max(0,-(a*u+o)),g=-_*_+u*(u+2*c)+h;else u=-r,_=Math.max(0,-(a*u+o)),g=-_*_+u*(u+2*c)+h;else u<=-M?(_=Math.max(0,-(-a*r+o)),u=_>0?-r:Math.min(Math.max(-r,-c),r),g=-_*_+u*(u+2*c)+h):u<=M?(_=0,u=Math.min(Math.max(-r,-c),r),g=u*(u+2*c)+h):(_=Math.max(0,-(a*r+o)),u=_>0?r:Math.min(Math.max(-r,-c),r),g=-_*_+u*(u+2*c)+h);else u=a>0?-r:r,_=Math.max(0,-(a*u+o)),g=-_*_+u*(u+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,_),s&&s.copy(Xc).addScaledVector(co,u),g}intersectSphere(e,t){if(e.radius<0)return null;Xi.subVectors(e.center,this.origin);let n=Xi.dot(this.direction),s=Xi.dot(Xi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,h=1/this.direction.x,d=1/this.direction.y,_=1/this.direction.z,u=this.origin;return h>=0?(n=(e.min.x-u.x)*h,s=(e.max.x-u.x)*h):(n=(e.max.x-u.x)*h,s=(e.min.x-u.x)*h),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),_>=0?(o=(e.min.z-u.z)*_,c=(e.max.z-u.z)*_):(o=(e.max.z-u.z)*_,c=(e.min.z-u.z)*_),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Xi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,h=o.y,d=o.z,_=e.x-a.x,u=e.y-a.y,g=e.z-a.z,M=t.x-a.x,w=t.y-a.y,v=t.z-a.z,m=n.x-a.x,R=n.y-a.y,D=n.z-a.z,E=Math.abs(c),I=Math.abs(h),P=Math.abs(d),F,b,C,U,G,q,K,z,ne,oe,le,Me;if(E>=I&&E>=P?(C=c,q=_,ne=M,Me=m,c>=0?(F=h,b=d,U=u,G=g,K=w,z=v,oe=R,le=D):(F=d,b=h,U=g,G=u,K=v,z=w,oe=D,le=R)):I>=P?(C=h,q=u,ne=w,Me=R,h>=0?(F=d,b=c,U=g,G=_,K=v,z=M,oe=D,le=m):(F=c,b=d,U=_,G=g,K=M,z=v,oe=m,le=D)):(C=d,q=g,ne=v,Me=D,d>=0?(F=c,b=h,U=_,G=u,K=M,z=w,oe=m,le=R):(F=h,b=c,U=u,G=_,K=w,z=M,oe=R,le=m)),C===0)return null;let ce=F/C,xe=b/C,ve=1/C,fe=U-ce*q,Ge=G-xe*q,Tt=K-ce*ne,_t=z-xe*ne,At=oe-ce*Me,he=le-xe*Me,ge=At*_t-he*Tt,Be=fe*he-Ge*At,Ke=Tt*Ge-_t*fe;if(s){if(ge<0||Be<0||Ke<0)return null}else if((ge<0||Be<0||Ke<0)&&(ge>0||Be>0||Ke>0))return null;let Oe=ge+Be+Ke;if(Oe===0)return null;let ct=ve*(ge*q+Be*ne+Ke*Me);return(Oe>0?ct<0:ct>0)?null:this.at(ct/Oe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},rn=class extends Mi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.combine=_l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ou=new Vt,Rs=new Ls,uo=new hs,Bu=new N,fo=new N,po=new N,mo=new N,qc=new N,go=new N,ku=new N,_o=new N,lt=class extends xn{constructor(e=new It,t=new rn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){go.set(0,0,0);for(let c=0,h=r.length;c<h;c++){let d=o[c],_=r[c];d!==0&&(qc.fromBufferAttribute(_,e),a?go.addScaledVector(qc,d):go.addScaledVector(qc.sub(t),d))}t.add(go)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),uo.copy(n.boundingSphere),uo.applyMatrix4(r),Rs.copy(e.ray).recast(e.near),!(uo.containsPoint(Rs.origin)===!1&&(Rs.intersectSphere(uo,Bu)===null||Rs.origin.distanceToSquared(Bu)>(e.far-e.near)**2))&&(Ou.copy(r).invert(),Rs.copy(e.ray).applyMatrix4(Ou),!(n.boundingBox!==null&&Rs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Rs)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,h=r.attributes.uv,d=r.attributes.uv1,_=r.attributes.normal,u=r.groups,g=r.drawRange;if(o!==null)if(Array.isArray(a))for(let M=0,w=u.length;M<w;M++){let v=u[M],m=a[v.materialIndex],R=Math.max(v.start,g.start),D=Math.min(o.count,Math.min(v.start+v.count,g.start+g.count));for(let E=R,I=D;E<I;E+=3){let P=o.getX(E),F=o.getX(E+1),b=o.getX(E+2);s=xo(this,m,e,n,h,d,_,P,F,b),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let M=Math.max(0,g.start),w=Math.min(o.count,g.start+g.count);for(let v=M,m=w;v<m;v+=3){let R=o.getX(v),D=o.getX(v+1),E=o.getX(v+2);s=xo(this,a,e,n,h,d,_,R,D,E),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let M=0,w=u.length;M<w;M++){let v=u[M],m=a[v.materialIndex],R=Math.max(v.start,g.start),D=Math.min(c.count,Math.min(v.start+v.count,g.start+g.count));for(let E=R,I=D;E<I;E+=3){let P=E,F=E+1,b=E+2;s=xo(this,m,e,n,h,d,_,P,F,b),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=v.materialIndex,t.push(s))}}else{let M=Math.max(0,g.start),w=Math.min(c.count,g.start+g.count);for(let v=M,m=w;v<m;v+=3){let R=v,D=v+1,E=v+2;s=xo(this,a,e,n,h,d,_,R,D,E),s&&(s.faceIndex=Math.floor(v/3),t.push(s))}}}};function zp(i,e,t,n,s,r,a,o){let c;if(e.side===wn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===vs,o),c===null)return null;_o.copy(o),_o.applyMatrix4(i.matrixWorld);let h=t.ray.origin.distanceTo(_o);return h<t.near||h>t.far?null:{distance:h,point:_o.clone(),object:i}}function xo(i,e,t,n,s,r,a,o,c,h){i.getVertexPosition(o,fo),i.getVertexPosition(c,po),i.getVertexPosition(h,mo);let d=zp(i,e,t,n,fo,po,mo,ku);if(d){let _=new N;qi.getBarycoord(ku,fo,po,mo,_),s&&(d.uv=qi.getInterpolatedAttribute(s,o,c,h,_,new Ve)),r&&(d.uv1=qi.getInterpolatedAttribute(r,o,c,h,_,new Ve)),a&&(d.normal=qi.getInterpolatedAttribute(a,o,c,h,_,new N),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let u={a:o,b:c,c:h,normal:new N,materialIndex:0};qi.getNormal(fo,po,mo,u.normal),d.face=u,d.barycoord=_}return d}var Wo=class extends In{constructor(e=null,t=1,n=1,s,r,a,o,c,h=bn,d=bn,_,u){super(null,a,o,c,h,d,s,r,_,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ps=new hs,Vp=new Ve(.5,.5),vo=new N,br=class{constructor(e=new vi,t=new vi,n=new vi,s=new vi,r=new vi,a=new vi){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yi,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],h=r[3],d=r[4],_=r[5],u=r[6],g=r[7],M=r[8],w=r[9],v=r[10],m=r[11],R=r[12],D=r[13],E=r[14],I=r[15];if(s[0].setComponents(h-a,g-d,m-M,I-R).normalize(),s[1].setComponents(h+a,g+d,m+M,I+R).normalize(),s[2].setComponents(h+o,g+_,m+w,I+D).normalize(),s[3].setComponents(h-o,g-_,m-w,I-D).normalize(),n)s[4].setComponents(c,u,v,E).normalize(),s[5].setComponents(h-c,g-u,m-v,I-E).normalize();else if(s[4].setComponents(h-c,g-u,m-v,I-E).normalize(),t===yi)s[5].setComponents(h+c,g+u,m+v,I+E).normalize();else if(t===_r)s[5].setComponents(c,u,v,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ps.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ps.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ps)}intersectsSprite(e){Ps.center.set(0,0,0);let t=Vp.distanceTo(e.center);return Ps.radius=.7071067811865476+t,Ps.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ps)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(vo.x=s.normal.x>0?e.max.x:e.min.x,vo.y=s.normal.y>0?e.max.y:e.min.y,vo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(vo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ii=class extends Mi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new je(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Xo=new N,qo=new N,zu=new Vt,Qr=new Ls,yo=new hs,Yc=new N,Vu=new N,Fi=class extends xn{constructor(e=new It,t=new ii){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Xo.fromBufferAttribute(t,s-1),qo.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Xo.distanceTo(qo);e.setAttribute("lineDistance",new st(n,1))}else Qe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),yo.copy(n.boundingSphere),yo.applyMatrix4(s),yo.radius+=r,e.ray.intersectsSphere(yo)===!1)return;zu.copy(s).invert(),Qr.copy(e.ray).applyMatrix4(zu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){let g=Math.max(0,a.start),M=Math.min(d.count,a.start+a.count);for(let w=g,v=M-1;w<v;w+=h){let m=d.getX(w),R=d.getX(w+1),D=Mo(this,e,Qr,c,m,R,w);D&&t.push(D)}if(this.isLineLoop){let w=d.getX(M-1),v=d.getX(g),m=Mo(this,e,Qr,c,w,v,M-1);m&&t.push(m)}}else{let g=Math.max(0,a.start),M=Math.min(u.count,a.start+a.count);for(let w=g,v=M-1;w<v;w+=h){let m=Mo(this,e,Qr,c,w,w+1,w);m&&t.push(m)}if(this.isLineLoop){let w=Mo(this,e,Qr,c,M-1,g,M-1);w&&t.push(w)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Mo(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Xo.fromBufferAttribute(o,s),qo.fromBufferAttribute(o,r),t.distanceSqToSegment(Xo,qo,Yc,Vu)>n)return;Yc.applyMatrix4(i.matrixWorld);let h=e.ray.origin.distanceTo(Yc);if(!(h<e.near||h>e.far))return{distance:h,point:Vu.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Gu=new N,Hu=new N,Ds=class extends Fi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Gu.fromBufferAttribute(t,s),Hu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Gu.distanceTo(Hu);e.setAttribute("lineDistance",new st(n,1))}else Qe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var us=class extends Mi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new je(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Wu=new Vt,ih=new Ls,So=new hs,bo=new N,Ns=class extends xn{constructor(e=new It,t=new us){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),So.copy(n.boundingSphere),So.applyMatrix4(s),So.radius+=r,e.ray.intersectsSphere(So)===!1)return;Wu.copy(s).invert(),ih.copy(e.ray).applyMatrix4(Wu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,h=n.index,_=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let M=u,w=g;M<w;M++){let v=h.getX(M);bo.fromBufferAttribute(_,v),Xu(bo,v,c,s,e,t,this)}}else{let u=Math.max(0,a.start),g=Math.min(_.count,a.start+a.count);for(let M=u,w=g;M<w;M++)bo.fromBufferAttribute(_,M),Xu(bo,M,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Xu(i,e,t,n,s,r,a){let o=ih.distanceSqToPoint(i);if(o<t){let c=new N;ih.closestPointToPoint(i,c),c.applyMatrix4(n);let h=s.ray.origin.distanceTo(c);if(h<s.near||h>s.far)return;r.push({distance:h,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ua=class extends In{constructor(e=[],t=Ms,n,s,r,a,o,c,h,d){super(e,t,n,s,r,a,o,c,h,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Us=class extends In{constructor(e,t,n,s,r,a,o,c,h){super(e,t,n,s,r,a,o,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ds=class extends In{constructor(e,t,n=Ti,s,r,a,o=bn,c=bn,h,d=Ni,_=1){if(d!==Ni&&d!==bs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:_};super(u,s,r,a,o,c,d,n,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new yr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Yo=class extends ds{constructor(e,t=Ti,n=Ms,s,r,a=bn,o=bn,c,h=Ni){let d={width:e,height:e,depth:1},_=[d,d,d,d,d,d];super(e,e,t,n,s,r,a,o,c,h),this.image=_,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},da=class extends In{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},si=class i extends It{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],h=[],d=[],_=[],u=0,g=0;M("z","y","x",-1,-1,n,t,e,a,r,0),M("z","y","x",1,-1,n,t,-e,a,r,1),M("x","z","y",1,1,e,n,t,s,a,2),M("x","z","y",1,-1,e,n,-t,s,a,3),M("x","y","z",1,-1,e,t,n,s,r,4),M("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new st(h,3)),this.setAttribute("normal",new st(d,3)),this.setAttribute("uv",new st(_,2));function M(w,v,m,R,D,E,I,P,F,b,C){let U=E/F,G=I/b,q=E/2,K=I/2,z=P/2,ne=F+1,oe=b+1,le=0,Me=0,ce=new N;for(let xe=0;xe<oe;xe++){let ve=xe*G-K;for(let fe=0;fe<ne;fe++){let Ge=fe*U-q;ce[w]=Ge*R,ce[v]=ve*D,ce[m]=z,h.push(ce.x,ce.y,ce.z),ce[w]=0,ce[v]=0,ce[m]=P>0?1:-1,d.push(ce.x,ce.y,ce.z),_.push(fe/F),_.push(1-xe/b),le+=1}}for(let xe=0;xe<b;xe++)for(let ve=0;ve<F;ve++){let fe=u+ve+ne*xe,Ge=u+ve+ne*(xe+1),Tt=u+(ve+1)+ne*(xe+1),_t=u+(ve+1)+ne*xe;c.push(fe,Ge,_t),c.push(Ge,Tt,_t),Me+=6}o.addGroup(g,Me,C),g+=Me,u+=le}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},wr=class i extends It{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],h=[],d=t/2,_=Math.PI/2*e,u=t,g=2*_+u,M=n*2+r,w=s+1,v=new N,m=new N;for(let R=0;R<=M;R++){let D=0,E=0,I=0,P=0;if(R<=n){let C=R/n,U=C*Math.PI/2;E=-d-e*Math.cos(U),I=e*Math.sin(U),P=-e*Math.cos(U),D=C*_}else if(R<=n+r){let C=(R-n)/r;E=-d+C*t,I=e,P=0,D=_+C*u}else{let C=(R-n-r)/n,U=C*Math.PI/2;E=d+e*Math.sin(U),I=e*Math.cos(U),P=e*Math.sin(U),D=_+u+C*_}let F=Math.max(0,Math.min(1,D/g)),b=0;R===0?b=.5/s:R===M&&(b=-.5/s);for(let C=0;C<=s;C++){let U=C/s,G=U*Math.PI*2,q=Math.sin(G),K=Math.cos(G);m.x=-I*K,m.y=E,m.z=I*q,o.push(m.x,m.y,m.z),v.set(-I*K,P,I*q),v.normalize(),c.push(v.x,v.y,v.z),h.push(U+b,F)}if(R>0){let C=(R-1)*w;for(let U=0;U<s;U++){let G=C+U,q=C+U+1,K=R*w+U,z=R*w+U+1;a.push(G,q,K),a.push(q,z,K)}}}this.setIndex(a),this.setAttribute("position",new st(o,3)),this.setAttribute("normal",new st(c,3)),this.setAttribute("uv",new st(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Fs=class i extends It{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],h=new N,d=new Ve;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let _=0,u=3;_<=t;_++,u+=3){let g=n+_/t*s;h.x=e*Math.cos(g),h.y=e*Math.sin(g),a.push(h.x,h.y,h.z),o.push(0,0,1),d.x=(a[u]/e+1)/2,d.y=(a[u+1]/e+1)/2,c.push(d.x,d.y)}for(let _=1;_<=t;_++)r.push(_,_+1,0);this.setIndex(r),this.setAttribute("position",new st(a,3)),this.setAttribute("normal",new st(o,3)),this.setAttribute("uv",new st(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Yn=class i extends It{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let h=this;s=Math.floor(s),r=Math.floor(r);let d=[],_=[],u=[],g=[],M=0,w=[],v=n/2,m=0;R(),a===!1&&(e>0&&D(!0),t>0&&D(!1)),this.setIndex(d),this.setAttribute("position",new st(_,3)),this.setAttribute("normal",new st(u,3)),this.setAttribute("uv",new st(g,2));function R(){let E=new N,I=new N,P=0,F=(t-e)/n;for(let b=0;b<=r;b++){let C=[],U=b/r,G=U*(t-e)+e;for(let q=0;q<=s;q++){let K=q/s,z=K*c+o,ne=Math.sin(z),oe=Math.cos(z);I.x=G*ne,I.y=-U*n+v,I.z=G*oe,_.push(I.x,I.y,I.z),E.set(ne,F,oe).normalize(),u.push(E.x,E.y,E.z),g.push(K,1-U),C.push(M++)}w.push(C)}for(let b=0;b<s;b++)for(let C=0;C<r;C++){let U=w[C][b],G=w[C+1][b],q=w[C+1][b+1],K=w[C][b+1];(e>0||C!==0)&&(d.push(U,G,K),P+=3),(t>0||C!==r-1)&&(d.push(G,q,K),P+=3)}h.addGroup(m,P,0),m+=P}function D(E){let I=M,P=new Ve,F=new N,b=0,C=E===!0?e:t,U=E===!0?1:-1;for(let q=1;q<=s;q++)_.push(0,v*U,0),u.push(0,U,0),g.push(.5,.5),M++;let G=M;for(let q=0;q<=s;q++){let z=q/s*c+o,ne=Math.cos(z),oe=Math.sin(z);F.x=C*oe,F.y=v*U,F.z=C*ne,_.push(F.x,F.y,F.z),u.push(0,U,0),P.x=ne*.5+.5,P.y=oe*.5*U+.5,g.push(P.x,P.y),M++}for(let q=0;q<s;q++){let K=I+q,z=G+q;E===!0?d.push(z,z+1,K):d.push(z+1,z,K),b+=3}h.addGroup(m,b,E===!0?1:2),m+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},$i=class i extends Yn{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Tr=class i extends It{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),h(n),d(),this.setAttribute("position",new st(r,3)),this.setAttribute("normal",new st(r.slice(),3)),this.setAttribute("uv",new st(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(R){let D=new N,E=new N,I=new N;for(let P=0;P<t.length;P+=3)g(t[P+0],D),g(t[P+1],E),g(t[P+2],I),c(D,E,I,R)}function c(R,D,E,I){let P=I+1,F=[];for(let b=0;b<=P;b++){F[b]=[];let C=R.clone().lerp(E,b/P),U=D.clone().lerp(E,b/P),G=P-b;for(let q=0;q<=G;q++)q===0&&b===P?F[b][q]=C:F[b][q]=C.clone().lerp(U,q/G)}for(let b=0;b<P;b++)for(let C=0;C<2*(P-b)-1;C++){let U=Math.floor(C/2);C%2===0?(u(F[b][U+1]),u(F[b+1][U]),u(F[b][U])):(u(F[b][U+1]),u(F[b+1][U+1]),u(F[b+1][U]))}}function h(R){let D=new N;for(let E=0;E<r.length;E+=3)D.x=r[E+0],D.y=r[E+1],D.z=r[E+2],D.normalize().multiplyScalar(R),r[E+0]=D.x,r[E+1]=D.y,r[E+2]=D.z}function d(){let R=new N;for(let D=0;D<r.length;D+=3){R.x=r[D+0],R.y=r[D+1],R.z=r[D+2];let E=v(R)/2/Math.PI+.5,I=m(R)/Math.PI+.5;a.push(E,1-I)}M(),_()}function _(){for(let R=0;R<a.length;R+=6){let D=a[R+0],E=a[R+2],I=a[R+4],P=Math.max(D,E,I),F=Math.min(D,E,I);P>.9&&F<.1&&(D<.2&&(a[R+0]+=1),E<.2&&(a[R+2]+=1),I<.2&&(a[R+4]+=1))}}function u(R){r.push(R.x,R.y,R.z)}function g(R,D){let E=R*3;D.x=e[E+0],D.y=e[E+1],D.z=e[E+2]}function M(){let R=new N,D=new N,E=new N,I=new N,P=new Ve,F=new Ve,b=new Ve;for(let C=0,U=0;C<r.length;C+=9,U+=6){R.set(r[C+0],r[C+1],r[C+2]),D.set(r[C+3],r[C+4],r[C+5]),E.set(r[C+6],r[C+7],r[C+8]),P.set(a[U+0],a[U+1]),F.set(a[U+2],a[U+3]),b.set(a[U+4],a[U+5]),I.copy(R).add(D).add(E).divideScalar(3);let G=v(I);w(P,U+0,R,G),w(F,U+2,D,G),w(b,U+4,E,G)}}function w(R,D,E,I){I<0&&R.x===1&&(a[D]=R.x-1),E.x===0&&E.z===0&&(a[D]=I/2/Math.PI+.5)}function v(R){return Math.atan2(R.z,-R.x)}function m(R){return Math.atan2(-R.y,Math.sqrt(R.x*R.x+R.z*R.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}},fa=class i extends Tr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var ri=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qe("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,h;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),h=n[s]-a,h<0)o=s+1;else if(h>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let d=n[s],u=n[s+1]-d,g=(a-d)/u;return(s+g)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Ve:new N);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new N,s=[],r=[],a=[],o=new N,c=new Vt;for(let g=0;g<=e;g++){let M=g/e;s[g]=this.getTangentAt(M,new N)}r[0]=new N,a[0]=new N;let h=Number.MAX_VALUE,d=Math.abs(s[0].x),_=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=h&&(h=d,n.set(1,0,0)),_<=h&&(h=_,n.set(0,1,0)),u<=h&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let g=1;g<=e;g++){if(r[g]=r[g-1].clone(),a[g]=a[g-1].clone(),o.crossVectors(s[g-1],s[g]),o.length()>Number.EPSILON){o.normalize();let M=Math.acos(vt(s[g-1].dot(s[g]),-1,1));r[g].applyMatrix4(c.makeRotationAxis(o,M))}a[g].crossVectors(s[g],r[g])}if(t===!0){let g=Math.acos(vt(r[0].dot(r[e]),-1,1));g/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(g=-g);for(let M=1;M<=e;M++)r[M].applyMatrix4(c.makeRotationAxis(s[M],g*M)),a[M].crossVectors(s[M],r[M])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},pa=class extends ri{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new Ve){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(o),h=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),_=Math.sin(this.aRotation),u=c-this.aX,g=h-this.aY;c=u*d-g*_+this.aX,h=u*_+g*d+this.aY}return n.set(c,h)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Zo=class extends pa{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ih(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,h){s(a,o,h*(o-r),h*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,h,d,_){let u=(a-r)/h-(o-r)/(h+d)+(o-a)/d,g=(o-a)/d-(c-a)/(d+_)+(c-o)/_;u*=d,g*=d,s(a,o,u,g)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var qu=new N,Yu=new N,Zc=new Ih,$c=new Ih,Jc=new Ih,fs=class extends ri{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new N){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let h,d;this.closed||o>0?h=s[(o-1)%r]:(Yu.subVectors(s[0],s[1]).add(s[0]),h=Yu);let _=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(qu.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=qu),this.curveType==="centripetal"||this.curveType==="chordal"){let g=this.curveType==="chordal"?.5:.25,M=Math.pow(h.distanceToSquared(_),g),w=Math.pow(_.distanceToSquared(u),g),v=Math.pow(u.distanceToSquared(d),g);w<1e-4&&(w=1),M<1e-4&&(M=w),v<1e-4&&(v=w),Zc.initNonuniformCatmullRom(h.x,_.x,u.x,d.x,M,w,v),$c.initNonuniformCatmullRom(h.y,_.y,u.y,d.y,M,w,v),Jc.initNonuniformCatmullRom(h.z,_.z,u.z,d.z,M,w,v)}else this.curveType==="catmullrom"&&(Zc.initCatmullRom(h.x,_.x,u.x,d.x,this.tension),$c.initCatmullRom(h.y,_.y,u.y,d.y,this.tension),Jc.initCatmullRom(h.z,_.z,u.z,d.z,this.tension));return n.set(Zc.calc(c),$c.calc(c),Jc.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new N().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Zu(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,c=i*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*i+t}function Gp(i,e){let t=1-i;return t*t*e}function Hp(i,e){return 2*(1-i)*i*e}function Wp(i,e){return i*i*e}function ea(i,e,t,n){return Gp(i,e)+Hp(i,t)+Wp(i,n)}function Xp(i,e){let t=1-i;return t*t*t*e}function qp(i,e){let t=1-i;return 3*t*t*i*e}function Yp(i,e){return 3*(1-i)*i*i*e}function Zp(i,e){return i*i*i*e}function ta(i,e,t,n,s){return Xp(i,e)+qp(i,t)+Yp(i,n)+Zp(i,s)}var $o=class extends ri{constructor(e=new Ve,t=new Ve,n=new Ve,s=new Ve){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Ve){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ta(e,s.x,r.x,a.x,o.x),ta(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Jo=class extends ri{constructor(e=new N,t=new N,n=new N,s=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new N){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ta(e,s.x,r.x,a.x,o.x),ta(e,s.y,r.y,a.y,o.y),ta(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ko=class extends ri{constructor(e=new Ve,t=new Ve){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ve){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ve){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ar=class extends ri{constructor(e=new N,t=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new N){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new N){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},jo=class extends ri{constructor(e=new Ve,t=new Ve,n=new Ve){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Ve){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ea(e,s.x,r.x,a.x),ea(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ma=class extends ri{constructor(e=new N,t=new N,n=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new N){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(ea(e,s.x,r.x,a.x),ea(e,s.y,r.y,a.y),ea(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Qo=class extends ri{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ve){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],h=s[a],d=s[a>s.length-2?s.length-1:a+1],_=s[a>s.length-3?s.length-1:a+2];return n.set(Zu(o,c.x,h.x,d.x,_.x),Zu(o,c.y,h.y,d.y,_.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Ve().fromArray(s))}return this}},sh=Object.freeze({__proto__:null,ArcCurve:Zo,CatmullRomCurve3:fs,CubicBezierCurve:$o,CubicBezierCurve3:Jo,EllipseCurve:pa,LineCurve:Ko,LineCurve3:Ar,QuadraticBezierCurve:jo,QuadraticBezierCurve3:ma,SplineCurve:Qo}),ga=class extends ri{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new sh[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),h=c===0?0:1-a/c;return o.getPointAt(h,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let h=0;h<c.length;h++){let d=c[h];n&&n.equals(d)||(t.push(d),n=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new sh[s.type]().fromJSON(s))}return this}};var ps=class i extends Tr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var _a=class i extends Tr{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Oi=class i extends It{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),h=o+1,d=c+1,_=e/o,u=t/c,g=[],M=[],w=[],v=[];for(let m=0;m<d;m++){let R=m*u-a;for(let D=0;D<h;D++){let E=D*_-r;M.push(E,-R,0),w.push(0,0,1),v.push(D/o),v.push(1-m/c)}}for(let m=0;m<c;m++)for(let R=0;R<o;R++){let D=R+h*m,E=R+h*(m+1),I=R+1+h*(m+1),P=R+1+h*m;g.push(D,E,P),g.push(E,I,P)}this.setIndex(g),this.setAttribute("position",new st(M,3)),this.setAttribute("normal",new st(w,3)),this.setAttribute("uv",new st(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},ms=class i extends It{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],h=[],d=[],_=e,u=(t-e)/s,g=new N,M=new Ve;for(let w=0;w<=s;w++){for(let v=0;v<=n;v++){let m=r+v/n*a;g.x=_*Math.cos(m),g.y=_*Math.sin(m),c.push(g.x,g.y,g.z),h.push(0,0,1),M.x=(g.x/t+1)/2,M.y=(g.y/t+1)/2,d.push(M.x,M.y)}_+=u}for(let w=0;w<s;w++){let v=w*(n+1);for(let m=0;m<n;m++){let R=m+v,D=R,E=R+n+1,I=R+n+2,P=R+1;o.push(D,E,P),o.push(E,I,P)}}this.setIndex(o),this.setAttribute("position",new st(c,3)),this.setAttribute("normal",new st(h,3)),this.setAttribute("uv",new st(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Ln=class i extends It{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),h=0,d=[],_=new N,u=new N,g=[],M=[],w=[],v=[];for(let m=0;m<=n;m++){let R=[],D=m/n,E=a+D*o,I=e*Math.cos(E),P=Math.sqrt(e*e-I*I),F=0;m===0&&a===0?F=.5/t:m===n&&c===Math.PI&&(F=-.5/t);for(let b=0;b<=t;b++){let C=b/t,U=s+C*r;_.x=-P*Math.cos(U),_.y=I,_.z=P*Math.sin(U),M.push(_.x,_.y,_.z),u.copy(_).normalize(),w.push(u.x,u.y,u.z),v.push(C+F,1-D),R.push(h++)}d.push(R)}for(let m=0;m<n;m++)for(let R=0;R<t;R++){let D=d[m][R+1],E=d[m][R],I=d[m+1][R],P=d[m+1][R+1];(m!==0||a>0)&&g.push(D,E,P),(m!==n-1||c<Math.PI)&&g.push(E,I,P)}this.setIndex(g),this.setAttribute("position",new st(M,3)),this.setAttribute("normal",new st(w,3)),this.setAttribute("uv",new st(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var bi=class i extends It{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],h=[],d=[],_=[],u=new N,g=new N,M=new N;for(let w=0;w<=n;w++){let v=a+w/n*o;for(let m=0;m<=s;m++){let R=m/s*r;g.x=(e+t*Math.cos(v))*Math.cos(R),g.y=(e+t*Math.cos(v))*Math.sin(R),g.z=t*Math.sin(v),h.push(g.x,g.y,g.z),u.x=e*Math.cos(R),u.y=e*Math.sin(R),M.subVectors(g,u).normalize(),d.push(M.x,M.y,M.z),_.push(m/s),_.push(w/n)}}for(let w=1;w<=n;w++)for(let v=1;v<=s;v++){let m=(s+1)*w+v-1,R=(s+1)*(w-1)+v-1,D=(s+1)*(w-1)+v,E=(s+1)*w+v;c.push(m,R,E),c.push(R,D,E)}this.setIndex(c),this.setAttribute("position",new st(h,3)),this.setAttribute("normal",new st(d,3)),this.setAttribute("uv",new st(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var xa=class i extends It{constructor(e=new ma(new N(-1,-1,0),new N(-1,1,0),new N(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new N,c=new N,h=new Ve,d=new N,_=[],u=[],g=[],M=[];w(),this.setIndex(M),this.setAttribute("position",new st(_,3)),this.setAttribute("normal",new st(u,3)),this.setAttribute("uv",new st(g,2));function w(){for(let D=0;D<t;D++)v(D);v(r===!1?t:0),R(),m()}function v(D){d=e.getPointAt(D/t,d);let E=a.normals[D],I=a.binormals[D];for(let P=0;P<=s;P++){let F=P/s*Math.PI*2,b=Math.sin(F),C=-Math.cos(F);c.x=C*E.x+b*I.x,c.y=C*E.y+b*I.y,c.z=C*E.z+b*I.z,c.normalize(),u.push(c.x,c.y,c.z),o.x=d.x+n*c.x,o.y=d.y+n*c.y,o.z=d.z+n*c.z,_.push(o.x,o.y,o.z)}}function m(){for(let D=1;D<=t;D++)for(let E=1;E<=s;E++){let I=(s+1)*(D-1)+(E-1),P=(s+1)*D+(E-1),F=(s+1)*D+E,b=(s+1)*(D-1)+E;M.push(I,P,b),M.push(P,F,b)}}function R(){for(let D=0;D<=t;D++)for(let E=0;E<=s;E++)h.x=D/t,h.y=E/s,g.push(h.x,h.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new sh[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},Er=class extends It{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,s=new N,r=new N;if(e.index!==null){let a=e.attributes.position,o=e.index,c=e.groups;c.length===0&&(c=[{start:0,count:o.count,materialIndex:0}]);for(let h=0,d=c.length;h<d;++h){let _=c[h],u=_.start,g=_.count;for(let M=u,w=u+g;M<w;M+=3)for(let v=0;v<3;v++){let m=o.getX(M+v),R=o.getX(M+(v+1)%3);s.fromBufferAttribute(a,m),r.fromBufferAttribute(a,R),$u(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}}else{let a=e.attributes.position;for(let o=0,c=a.count/3;o<c;o++)for(let h=0;h<3;h++){let d=3*o+h,_=3*o+(h+1)%3;s.fromBufferAttribute(a,d),r.fromBufferAttribute(a,_),$u(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}this.setAttribute("position",new st(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function $u(i,e,t){let n=`${i.x},${i.y},${i.z}-${e.x},${e.y},${e.z}`,s=`${e.x},${e.y},${e.z}-${i.x},${i.y},${i.z}`;return t.has(n)===!0||t.has(s)===!0?!1:(t.add(n),t.add(s),!0)}function ks(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Ju(s))s.isRenderTargetTexture?(Qe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Ju(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Dn(i){let e={};for(let t=0;t<i.length;t++){let n=ks(i[t]);for(let s in n)e[s]=n[s]}return e}function Ju(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function $p(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Lh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:yt.workingColorSpace}var Wd={clone:ks,merge:Dn},Jp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,pn=class extends Mi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Jp,this.fragmentShader=Kp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ks(e.uniforms),this.uniformsGroups=$p(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new je().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ve().fromArray(s.value);break;case"v3":this.uniforms[n].value=new N().fromArray(s.value);break;case"v4":this.uniforms[n].value=new jt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ot().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Vt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},el=class extends pn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Ji=class extends Mi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ic,this.normalScale=new Ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Zi,this.combine=_l,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},tl=class extends Mi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Rd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},nl=class extends Mi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ur(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Kc(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var gs=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},il=class extends gs{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:eh,endingEnd:eh}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case th:r=e,o=2*t-n;break;case nh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case th:a=e,c=2*n-t;break;case nh:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let h=(n-t)*.5,d=this.valueSize;this._weightPrev=h/(t-o),this._weightNext=h/(c-n),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,d=this._offsetPrev,_=this._offsetNext,u=this._weightPrev,g=this._weightNext,M=(n-t)/(s-t),w=M*M,v=w*M,m=-u*v+2*u*w-u*M,R=(1+u)*v+(-1.5-2*u)*w+(-.5+u)*M+1,D=(-1-g)*v+(1.5+g)*w+.5*M,E=g*v-g*w;for(let I=0;I!==o;++I)r[I]=m*a[d+I]+R*a[h+I]+D*a[c+I]+E*a[_+I];return r}},sl=class extends gs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,d=(n-t)/(s-t),_=1-d;for(let u=0;u!==o;++u)r[u]=a[h+u]*_+a[c+u]*d;return r}},rl=class extends gs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},al=class extends gs{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,d=this.inTangents,_=this.outTangents;if(!d||!_){let M=(n-t)/(s-t),w=1-M;for(let v=0;v!==o;++v)r[v]=a[h+v]*w+a[c+v]*M;return r}let u=o*2,g=e-1;for(let M=0;M!==o;++M){let w=a[h+M],v=a[c+M],m=g*u+M*2,R=_[m],D=_[m+1],E=e*u+M*2,I=d[E],P=d[E+1],F=Qp(n,t,R,I,s);r[M]=Xd(F,w,D,P,v)}return r}};function Xd(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function jp(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Qp(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Xd(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=jp(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var ai=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ur(t,this.TimeBufferType),this.values=ur(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ur(e.times,Array),values:ur(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Kc(e.settings)&&(n.settings={inTangents:ur(e.settings.inTangents,Array),outTangents:ur(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new rl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new sl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new il(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new al(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case na:t=this.InterpolantFactoryMethodDiscrete;break;case Bo:t=this.InterpolantFactoryMethodLinear;break;case Ao:t=this.InterpolantFactoryMethodSmooth;break;case Qc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Qe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return na;case this.InterpolantFactoryMethodLinear:return Bo;case this.InterpolantFactoryMethodSmooth:return Ao;case this.InterpolantFactoryMethodBezier:return Qc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Kc(this.settings)&&(Ku(this.settings.inTangents,e),Ku(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(it("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(it("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){it("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){it("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Sp(s))for(let o=0,c=s.length;o!==c;++o){let h=s[o];if(isNaN(h)){it("KeyframeTrack: Value is not a valid number.",this,o,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ao,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,h=e[o],d=e[o+1];if(h!==d&&(o!==1||h!==e[0]))if(s)c=!0;else{let _=o*n,u=_-n,g=_+n;for(let M=0;M!==n;++M){let w=t[_+M];if(w!==t[u+M]||w!==t[g+M]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let _=o*n,u=a*n;for(let g=0;g!==n;++g)t[u+g]=t[_+g]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,h=0;h!==n;++h)t[c+h]=t[o+h];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Kc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Ku(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}ai.prototype.ValueTypeName="";ai.prototype.TimeBufferType=Float32Array;ai.prototype.ValueBufferType=Float32Array;ai.prototype.DefaultInterpolation=Bo;var _s=class extends ai{constructor(e,t,n){super(e,t,n)}};_s.prototype.ValueTypeName="bool";_s.prototype.ValueBufferType=Array;_s.prototype.DefaultInterpolation=na;_s.prototype.InterpolantFactoryMethodLinear=void 0;_s.prototype.InterpolantFactoryMethodSmooth=void 0;var ol=class extends ai{constructor(e,t,n,s){super(e,t,n,s)}};ol.prototype.ValueTypeName="color";var ll=class extends ai{constructor(e,t,n,s){super(e,t,n,s)}};ll.prototype.ValueTypeName="number";var cl=class extends gs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),h=e*o;for(let d=h+o;h!==d;h+=4)di.slerpFlat(r,0,a,h-o,a,h,c);return r}},va=class extends ai{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new cl(this.times,this.values,this.getValueSize(),e)}};va.prototype.ValueTypeName="quaternion";va.prototype.InterpolantFactoryMethodSmooth=void 0;var xs=class extends ai{constructor(e,t,n){super(e,t,n)}};xs.prototype.ValueTypeName="string";xs.prototype.ValueBufferType=Array;xs.prototype.DefaultInterpolation=na;xs.prototype.InterpolantFactoryMethodLinear=void 0;xs.prototype.InterpolantFactoryMethodSmooth=void 0;var hl=class extends ai{constructor(e,t,n,s){super(e,t,n,s)}};hl.prototype.ValueTypeName="vector";var Co={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(ju(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!ju(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function ju(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var ul=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),c?c(d):d},this.setURLModifier=function(d){return c=d,this},this.addHandler=function(d,_){return h.push(d,_),this},this.removeHandler=function(d){let _=h.indexOf(d);return _!==-1&&h.splice(_,2),this},this.getHandler=function(d){for(let _=0,u=h.length;_<u;_+=2){let g=h[_],M=h[_+1];if(g.global&&(g.lastIndex=0),g.test(d))return M}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},qd=new ul,Cr=class{constructor(e){this.manager=e!==void 0?e:qd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Cr.DEFAULT_MATERIAL_NAME="__DEFAULT";var dr=new WeakMap,dl=class extends Cr{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Co.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let _=dr.get(a);_===void 0&&(_=[],dr.set(a,_)),_.push({onLoad:t,onError:s})}return a}let o=xr("img");function c(){d(),t&&t(this);let _=dr.get(this)||[];for(let u=0;u<_.length;u++){let g=_[u];g.onLoad&&g.onLoad(this)}dr.delete(this),r.manager.itemEnd(e)}function h(_){d(),s&&s(_),Co.remove(`image:${e}`);let u=dr.get(this)||[];for(let g=0;g<u.length;g++){let M=u[g];M.onError&&M.onError(_)}dr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",c,!1),o.removeEventListener("error",h,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",h,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Co.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var ya=class extends Cr{constructor(e){super(e)}load(e,t,n,s){let r=new In,a=new dl(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Ma=class extends xn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new je(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Sa=class extends Ma{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new je(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},jc=new Vt,Qu=new N,ed=new N,fl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ve(512,512),this.mapType=$n,this.map=null,this.mapPass=null,this.matrix=new Vt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new br,this._frameExtents=new Ve(1,1),this._viewportCount=1,this._viewports=[new jt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Qu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Qu),ed.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(ed),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){jc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(jc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,h=s?s.y/r.y:0;e.coordinateSystem===_r||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+h,0,0,.5,.5,0,0,0,1),t.multiply(jc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},wo=new N,To=new di,Ii=new N,ba=class extends xn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Vt,this.projectionMatrix=new Vt,this.projectionMatrixInverse=new Vt,this.coordinateSystem=yi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(wo,To,Ii),Ii.x===1&&Ii.y===1&&Ii.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wo,To,Ii.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(wo,To,Ii),Ii.x===1&&Ii.y===1&&Ii.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wo,To,Ii.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},os=new N,td=new Ve,nd=new Ve,Pn=class extends ba{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ko*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Tc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ko*2*Math.atan(Math.tan(Tc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){os.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(os.x,os.y).multiplyScalar(-e/os.z),os.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(os.x,os.y).multiplyScalar(-e/os.z)}getViewSize(e,t){return this.getViewBounds(e,td,nd),t.subVectors(nd,td)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Tc*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,h=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/h,s*=a.width/c,n*=a.height/h}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Rr=class extends ba{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,a=r+h*this.view.width,o-=d*this.view.offsetY,c=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},rh=class extends fl{constructor(){super(new Rr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},wa=class extends Ma{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xn.DEFAULT_UP),this.updateMatrix(),this.target=new xn,this.shadow=new rh}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var fr=-90,pr=1,pl=class extends xn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Pn(fr,pr,e,t);s.layers=this.layers,this.add(s);let r=new Pn(fr,pr,e,t);r.layers=this.layers,this.add(r);let a=new Pn(fr,pr,e,t);a.layers=this.layers,this.add(a);let o=new Pn(fr,pr,e,t);o.layers=this.layers,this.add(o);let c=new Pn(fr,pr,e,t);c.layers=this.layers,this.add(c);let h=new Pn(fr,pr,e,t);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let h of t)this.remove(h);if(e===yi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===_r)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let h of t)this.add(h),h.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,h,d]=this.children,_=e.getRenderTarget(),u=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),M=e.xr.enabled;e.xr.enabled=!1;let w=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let v=!1;e.isWebGLRenderer===!0?v=e.state.buffers.depth.getReversed():v=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),n.texture.generateMipmaps=w,e.setRenderTarget(n,5,s),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(_,u,g),e.xr.enabled=M,n.texture.needsPMREMUpdate=!0}},ml=class extends Pn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Dh="\\[\\]\\.:\\/",em=new RegExp("["+Dh+"]","g"),Nh="[^"+Dh+"]",tm="[^"+Dh.replace("\\.","")+"]",nm=/((?:WC+[\/:])*)/.source.replace("WC",Nh),im=/(WCOD+)?/.source.replace("WCOD",tm),sm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Nh),rm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Nh),am=new RegExp("^"+nm+im+sm+rm+"$"),om=["material","materials","bones","map"],ah=class{constructor(e,t,n){let s=n||$t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},$t=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(em,"")}static parseTrackName(e){let t=am.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);om.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Qe("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=t.objectIndex;switch(n){case"materials":if(!e.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){it("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){it("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===h){h=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){it("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){it("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(h!==void 0){if(e[h]===void 0){it("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let a=e[s];if(a===void 0){let h=t.nodeName;it("PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$t.Composite=ah;$t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};$t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};$t.prototype.GetterByBindingType=[$t.prototype._getValue_direct,$t.prototype._getValue_array,$t.prototype._getValue_arrayElement,$t.prototype._getValue_toArray];$t.prototype.SetterByBindingTypeAndVersioning=[[$t.prototype._setValue_direct,$t.prototype._setValue_direct_setNeedsUpdate,$t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_array,$t.prototype._setValue_array_setNeedsUpdate,$t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_arrayElement,$t.prototype._setValue_arrayElement_setNeedsUpdate,$t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$t.prototype._setValue_fromArray,$t.prototype._setValue_fromArray_setNeedsUpdate,$t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var rv=new Float32Array(1);var id=new Vt,Ta=class{constructor(e,t,n=0,s=1/0){this.ray=new Ls(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Mr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):it("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return id.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(id),this}intersectObject(e,t=!0,n=[]){return oh(e,this,n,t),n.sort(sd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)oh(e[s],this,n,t);return n.sort(sd),n}};function sd(i,e){return i.distance-e.distance}function oh(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)oh(r[a],e,t,!0)}}var zh=class zh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};zh.prototype.isMatrix2=!0;var lh=zh;function Uh(i,e,t,n){let s=lm(n);switch(t){case Ah:return i*e;case Ch:return i*e/s.components*s.byteLength;case wl:return i*e/s.components*s.byteLength;case ws:return i*e*2/s.components*s.byteLength;case Tl:return i*e*2/s.components*s.byteLength;case Eh:return i*e*3/s.components*s.byteLength;case pi:return i*e*4/s.components*s.byteLength;case Al:return i*e*4/s.components*s.byteLength;case Ra:case Pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ia:case La:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Cl:case Pl:return Math.max(i,16)*Math.max(e,8)/4;case El:case Rl:return Math.max(i,8)*Math.max(e,8)/2;case Il:case Ll:case Nl:case Ul:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Dl:case Da:case Fl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ol:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Bl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case kl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case zl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Vl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Gl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Hl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Wl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Xl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ql:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Yl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Zl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case $l:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Jl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Kl:case jl:case Ql:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ec:case tc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Na:case nc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function lm(i){switch(i){case $n:case Sh:return{byteLength:1,components:1};case Ir:case bh:case Ei:return{byteLength:2,components:1};case Sl:case bl:return{byteLength:2,components:4};case Ti:case Ml:case Ai:return{byteLength:4,components:1};case wh:case Th:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Qe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function mf(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function hm(i){let e=new WeakMap;function t(o,c){let h=o.array,d=o.usage,_=h.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,h,d),o.onUploadCallback();let g;if(h instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=i.HALF_FLOAT;else if(h instanceof Uint16Array)o.isFloat16BufferAttribute?g=i.HALF_FLOAT:g=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=i.SHORT;else if(h instanceof Uint32Array)g=i.UNSIGNED_INT;else if(h instanceof Int32Array)g=i.INT;else if(h instanceof Int8Array)g=i.BYTE;else if(h instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:_}}function n(o,c,h){let d=c.array,_=c.updateRanges;if(i.bindBuffer(h,o),_.length===0)i.bufferSubData(h,0,d);else{_.sort((g,M)=>g.start-M.start);let u=0;for(let g=1;g<_.length;g++){let M=_[u],w=_[g];w.start<=M.start+M.count+1?M.count=Math.max(M.count,w.start+w.count-M.start):(++u,_[u]=w)}_.length=u+1;for(let g=0,M=_.length;g<M;g++){let w=_[g];i.bufferSubData(h,w.start*d.BYTES_PER_ELEMENT,d,w.start,w.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let h=e.get(o);if(h===void 0)e.set(o,t(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,o,c),h.version=o.version}}return{get:s,remove:r,update:a}}var um=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dm=`#ifdef USE_ALPHAHASH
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
#endif`,fm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,pm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,gm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_m=`#ifdef USE_AOMAP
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
#endif`,xm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vm=`#ifdef USE_BATCHING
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
#endif`,ym=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Mm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Sm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,wm=`#ifdef USE_IRIDESCENCE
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
#endif`,Tm=`#ifdef USE_BUMPMAP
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
#endif`,Am=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Em=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Rm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Pm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Im=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Lm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Dm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Nm=`#define PI 3.141592653589793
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
} // validated`,Um=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Fm=`vec3 transformedNormal = objectNormal;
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
#endif`,Om=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,km=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hm=`#ifdef USE_ENVMAP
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
#endif`,Wm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Xm=`#ifdef USE_ENVMAP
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
#endif`,qm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ym=`#ifdef USE_ENVMAP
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
#endif`,Zm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,$m=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Km=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jm=`#ifdef USE_GRADIENTMAP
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
}`,Qm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,e0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,t0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,n0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,i0=`#ifdef USE_ENVMAP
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
#endif`,s0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,r0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,a0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,o0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,l0=`PhysicalMaterial material;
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
#endif`,c0=`uniform sampler2D dfgLUT;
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
}`,h0=`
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
#endif`,u0=`#if defined( RE_IndirectDiffuse )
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
#endif`,d0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,f0=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,p0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,m0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,g0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,x0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,v0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,y0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,M0=`#if defined( USE_POINTS_UV )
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
#endif`,S0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,b0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,w0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,T0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,A0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,E0=`#ifdef USE_MORPHTARGETS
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
#endif`,C0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,R0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,P0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,I0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,L0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,D0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,N0=`#ifdef USE_NORMALMAP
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
#endif`,U0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,F0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,O0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,B0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,k0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,z0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,V0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,G0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,H0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,W0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,X0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,q0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Y0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Z0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,J0=`float getShadowMask() {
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
}`,K0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,j0=`#ifdef USE_SKINNING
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
#endif`,Q0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,eg=`#ifdef USE_SKINNING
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
#endif`,tg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ng=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ig=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,rg=`#ifdef USE_TRANSMISSION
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
#endif`,ag=`#ifdef USE_TRANSMISSION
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
#endif`,og=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ug=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dg=`uniform sampler2D t2D;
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
}`,fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_g=`#include <common>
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
}`,xg=`#if DEPTH_PACKING == 3200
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
}`,vg=`#define DISTANCE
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
}`,yg=`#define DISTANCE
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
}`,Mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Sg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bg=`uniform float scale;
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
}`,wg=`uniform vec3 diffuse;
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
}`,Tg=`#include <common>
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
}`,Ag=`uniform vec3 diffuse;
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
}`,Eg=`#define LAMBERT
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
}`,Cg=`#define LAMBERT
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
}`,Rg=`#define MATCAP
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
}`,Pg=`#define MATCAP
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
}`,Ig=`#define NORMAL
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
}`,Lg=`#define NORMAL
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
}`,Dg=`#define PHONG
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
}`,Ng=`#define PHONG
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
}`,Ug=`#define STANDARD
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
}`,Fg=`#define STANDARD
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
}`,Og=`#define TOON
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
}`,Bg=`#define TOON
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
}`,kg=`uniform float size;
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
}`,zg=`uniform vec3 diffuse;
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
}`,Vg=`#include <common>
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
}`,Gg=`uniform vec3 color;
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
}`,Hg=`uniform float rotation;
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
}`,Wg=`uniform vec3 diffuse;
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
}`,ft={alphahash_fragment:um,alphahash_pars_fragment:dm,alphamap_fragment:fm,alphamap_pars_fragment:pm,alphatest_fragment:mm,alphatest_pars_fragment:gm,aomap_fragment:_m,aomap_pars_fragment:xm,batching_pars_vertex:vm,batching_vertex:ym,begin_vertex:Mm,beginnormal_vertex:Sm,bsdfs:bm,iridescence_fragment:wm,bumpmap_pars_fragment:Tm,clipping_planes_fragment:Am,clipping_planes_pars_fragment:Em,clipping_planes_pars_vertex:Cm,clipping_planes_vertex:Rm,color_fragment:Pm,color_pars_fragment:Im,color_pars_vertex:Lm,color_vertex:Dm,common:Nm,cube_uv_reflection_fragment:Um,defaultnormal_vertex:Fm,displacementmap_pars_vertex:Om,displacementmap_vertex:Bm,emissivemap_fragment:km,emissivemap_pars_fragment:zm,colorspace_fragment:Vm,colorspace_pars_fragment:Gm,envmap_fragment:Hm,envmap_common_pars_fragment:Wm,envmap_pars_fragment:Xm,envmap_pars_vertex:qm,envmap_physical_pars_fragment:i0,envmap_vertex:Ym,fog_vertex:Zm,fog_pars_vertex:$m,fog_fragment:Jm,fog_pars_fragment:Km,gradientmap_pars_fragment:jm,lightmap_pars_fragment:Qm,lights_lambert_fragment:e0,lights_lambert_pars_fragment:t0,lights_pars_begin:n0,lights_toon_fragment:s0,lights_toon_pars_fragment:r0,lights_phong_fragment:a0,lights_phong_pars_fragment:o0,lights_physical_fragment:l0,lights_physical_pars_fragment:c0,lights_fragment_begin:h0,lights_fragment_maps:u0,lights_fragment_end:d0,lightprobes_pars_fragment:f0,logdepthbuf_fragment:p0,logdepthbuf_pars_fragment:m0,logdepthbuf_pars_vertex:g0,logdepthbuf_vertex:_0,map_fragment:x0,map_pars_fragment:v0,map_particle_fragment:y0,map_particle_pars_fragment:M0,metalnessmap_fragment:S0,metalnessmap_pars_fragment:b0,morphinstance_vertex:w0,morphcolor_vertex:T0,morphnormal_vertex:A0,morphtarget_pars_vertex:E0,morphtarget_vertex:C0,normal_fragment_begin:R0,normal_fragment_maps:P0,normal_pars_fragment:I0,normal_pars_vertex:L0,normal_vertex:D0,normalmap_pars_fragment:N0,clearcoat_normal_fragment_begin:U0,clearcoat_normal_fragment_maps:F0,clearcoat_pars_fragment:O0,iridescence_pars_fragment:B0,opaque_fragment:k0,packing:z0,premultiplied_alpha_fragment:V0,project_vertex:G0,dithering_fragment:H0,dithering_pars_fragment:W0,roughnessmap_fragment:X0,roughnessmap_pars_fragment:q0,shadowmap_pars_fragment:Y0,shadowmap_pars_vertex:Z0,shadowmap_vertex:$0,shadowmask_pars_fragment:J0,skinbase_vertex:K0,skinning_pars_vertex:j0,skinning_vertex:Q0,skinnormal_vertex:eg,specularmap_fragment:tg,specularmap_pars_fragment:ng,tonemapping_fragment:ig,tonemapping_pars_fragment:sg,transmission_fragment:rg,transmission_pars_fragment:ag,uv_pars_fragment:og,uv_pars_vertex:lg,uv_vertex:cg,worldpos_vertex:hg,background_vert:ug,background_frag:dg,backgroundCube_vert:fg,backgroundCube_frag:pg,cube_vert:mg,cube_frag:gg,depth_vert:_g,depth_frag:xg,distance_vert:vg,distance_frag:yg,equirect_vert:Mg,equirect_frag:Sg,linedashed_vert:bg,linedashed_frag:wg,meshbasic_vert:Tg,meshbasic_frag:Ag,meshlambert_vert:Eg,meshlambert_frag:Cg,meshmatcap_vert:Rg,meshmatcap_frag:Pg,meshnormal_vert:Ig,meshnormal_frag:Lg,meshphong_vert:Dg,meshphong_frag:Ng,meshphysical_vert:Ug,meshphysical_frag:Fg,meshtoon_vert:Og,meshtoon_frag:Bg,points_vert:kg,points_frag:zg,shadow_vert:Vg,shadow_frag:Gg,sprite_vert:Hg,sprite_frag:Wg},De={common:{diffuse:{value:new je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ot},alphaMap:{value:null},alphaMapTransform:{value:new ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ot}},envmap:{envMap:{value:null},envMapRotation:{value:new ot},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ot},normalScale:{value:new Ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new N},probesMax:{value:new N},probesResolution:{value:new N}},points:{diffuse:{value:new je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ot},alphaTest:{value:0},uvTransform:{value:new ot}},sprite:{diffuse:{value:new je(16777215)},opacity:{value:1},center:{value:new Ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ot},alphaMap:{value:null},alphaMapTransform:{value:new ot},alphaTest:{value:0}}},zi={basic:{uniforms:Dn([De.common,De.specularmap,De.envmap,De.aomap,De.lightmap,De.fog]),vertexShader:ft.meshbasic_vert,fragmentShader:ft.meshbasic_frag},lambert:{uniforms:Dn([De.common,De.specularmap,De.envmap,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.fog,De.lights,{emissive:{value:new je(0)},envMapIntensity:{value:1}}]),vertexShader:ft.meshlambert_vert,fragmentShader:ft.meshlambert_frag},phong:{uniforms:Dn([De.common,De.specularmap,De.envmap,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.fog,De.lights,{emissive:{value:new je(0)},specular:{value:new je(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ft.meshphong_vert,fragmentShader:ft.meshphong_frag},standard:{uniforms:Dn([De.common,De.envmap,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.roughnessmap,De.metalnessmap,De.fog,De.lights,{emissive:{value:new je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag},toon:{uniforms:Dn([De.common,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.gradientmap,De.fog,De.lights,{emissive:{value:new je(0)}}]),vertexShader:ft.meshtoon_vert,fragmentShader:ft.meshtoon_frag},matcap:{uniforms:Dn([De.common,De.bumpmap,De.normalmap,De.displacementmap,De.fog,{matcap:{value:null}}]),vertexShader:ft.meshmatcap_vert,fragmentShader:ft.meshmatcap_frag},points:{uniforms:Dn([De.points,De.fog]),vertexShader:ft.points_vert,fragmentShader:ft.points_frag},dashed:{uniforms:Dn([De.common,De.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ft.linedashed_vert,fragmentShader:ft.linedashed_frag},depth:{uniforms:Dn([De.common,De.displacementmap]),vertexShader:ft.depth_vert,fragmentShader:ft.depth_frag},normal:{uniforms:Dn([De.common,De.bumpmap,De.normalmap,De.displacementmap,{opacity:{value:1}}]),vertexShader:ft.meshnormal_vert,fragmentShader:ft.meshnormal_frag},sprite:{uniforms:Dn([De.sprite,De.fog]),vertexShader:ft.sprite_vert,fragmentShader:ft.sprite_frag},background:{uniforms:{uvTransform:{value:new ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ft.background_vert,fragmentShader:ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ot}},vertexShader:ft.backgroundCube_vert,fragmentShader:ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ft.cube_vert,fragmentShader:ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ft.equirect_vert,fragmentShader:ft.equirect_frag},distance:{uniforms:Dn([De.common,De.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ft.distance_vert,fragmentShader:ft.distance_frag},shadow:{uniforms:Dn([De.lights,De.fog,{color:{value:new je(0)},opacity:{value:1}}]),vertexShader:ft.shadow_vert,fragmentShader:ft.shadow_frag}};zi.physical={uniforms:Dn([zi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ot},clearcoatNormalScale:{value:new Ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ot},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ot},sheen:{value:0},sheenColor:{value:new je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ot},transmissionSamplerSize:{value:new Ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ot},attenuationDistance:{value:0},attenuationColor:{value:new je(0)},specularColor:{value:new je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ot},anisotropyVector:{value:new Ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ot}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag};var ac={r:0,b:0,g:0},Xg=new Vt,gf=new ot;gf.set(-1,0,0,0,1,0,0,0,1);function qg(i,e,t,n,s,r){let a=new je(0),o=s===!0?0:1,c,h,d=null,_=0,u=null;function g(R){let D=R.isScene===!0?R.background:null;if(D&&D.isTexture){let E=R.backgroundBlurriness>0;D=e.get(D,E)}return D}function M(R){let D=!1,E=g(R);E===null?v(a,o):E&&E.isColor&&(v(E,1),D=!0);let I=i.xr.getEnvironmentBlendMode();I==="additive"?t.buffers.color.setClear(0,0,0,1,r):I==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||D)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function w(R,D){let E=g(D);E&&(E.isCubeTexture||E.mapping===Ea)?(h===void 0&&(h=new lt(new si(1,1,1),new pn({name:"BackgroundCubeMaterial",uniforms:ks(zi.backgroundCube.uniforms),vertexShader:zi.backgroundCube.vertexShader,fragmentShader:zi.backgroundCube.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(I,P,F){this.matrixWorld.copyPosition(F.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(h)),h.material.uniforms.envMap.value=E,h.material.uniforms.backgroundBlurriness.value=D.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=D.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Xg.makeRotationFromEuler(D.backgroundRotation)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(gf),h.material.toneMapped=yt.getTransfer(E.colorSpace)!==Ft,(d!==E||_!==E.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,d=E,_=E.version,u=i.toneMapping),h.layers.enableAll(),R.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new lt(new Oi(2,2),new pn({name:"BackgroundMaterial",uniforms:ks(zi.background.uniforms),vertexShader:zi.background.vertexShader,fragmentShader:zi.background.fragmentShader,side:vs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=D.backgroundIntensity,c.material.toneMapped=yt.getTransfer(E.colorSpace)!==Ft,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(d!==E||_!==E.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=E,_=E.version,u=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null))}function v(R,D){R.getRGB(ac,Lh(i)),t.buffers.color.setClear(ac.r,ac.g,ac.b,D,r)}function m(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(R,D=1){a.set(R),o=D,v(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(R){o=R,v(a,o)},render:M,addToRenderList:w,dispose:m}}function Yg(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(G,q,K,z,ne){let oe=!1,le=_(G,z,K,q);r!==le&&(r=le,h(r.object)),oe=g(G,z,K,ne),oe&&M(G,z,K,ne),ne!==null&&e.update(ne,i.ELEMENT_ARRAY_BUFFER),(oe||a)&&(a=!1,E(G,q,K,z),ne!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(ne).buffer))}function c(){return i.createVertexArray()}function h(G){return i.bindVertexArray(G)}function d(G){return i.deleteVertexArray(G)}function _(G,q,K,z){let ne=z.wireframe===!0,oe=n[q.id];oe===void 0&&(oe={},n[q.id]=oe);let le=G.isInstancedMesh===!0?G.id:0,Me=oe[le];Me===void 0&&(Me={},oe[le]=Me);let ce=Me[K.id];ce===void 0&&(ce={},Me[K.id]=ce);let xe=ce[ne];return xe===void 0&&(xe=u(c()),ce[ne]=xe),xe}function u(G){let q=[],K=[],z=[];for(let ne=0;ne<t;ne++)q[ne]=0,K[ne]=0,z[ne]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:q,enabledAttributes:K,attributeDivisors:z,object:G,attributes:{},index:null}}function g(G,q,K,z){let ne=r.attributes,oe=q.attributes,le=0,Me=K.getAttributes();for(let ce in Me)if(Me[ce].location>=0){let ve=ne[ce],fe=oe[ce];if(fe===void 0&&(ce==="instanceMatrix"&&G.instanceMatrix&&(fe=G.instanceMatrix),ce==="instanceColor"&&G.instanceColor&&(fe=G.instanceColor)),ve===void 0||ve.attribute!==fe||fe&&ve.data!==fe.data)return!0;le++}return r.attributesNum!==le||r.index!==z}function M(G,q,K,z){let ne={},oe=q.attributes,le=0,Me=K.getAttributes();for(let ce in Me)if(Me[ce].location>=0){let ve=oe[ce];ve===void 0&&(ce==="instanceMatrix"&&G.instanceMatrix&&(ve=G.instanceMatrix),ce==="instanceColor"&&G.instanceColor&&(ve=G.instanceColor));let fe={};fe.attribute=ve,ve&&ve.data&&(fe.data=ve.data),ne[ce]=fe,le++}r.attributes=ne,r.attributesNum=le,r.index=z}function w(){let G=r.newAttributes;for(let q=0,K=G.length;q<K;q++)G[q]=0}function v(G){m(G,0)}function m(G,q){let K=r.newAttributes,z=r.enabledAttributes,ne=r.attributeDivisors;K[G]=1,z[G]===0&&(i.enableVertexAttribArray(G),z[G]=1),ne[G]!==q&&(i.vertexAttribDivisor(G,q),ne[G]=q)}function R(){let G=r.newAttributes,q=r.enabledAttributes;for(let K=0,z=q.length;K<z;K++)q[K]!==G[K]&&(i.disableVertexAttribArray(K),q[K]=0)}function D(G,q,K,z,ne,oe,le){le===!0?i.vertexAttribIPointer(G,q,K,ne,oe):i.vertexAttribPointer(G,q,K,z,ne,oe)}function E(G,q,K,z){w();let ne=z.attributes,oe=K.getAttributes(),le=q.defaultAttributeValues;for(let Me in oe){let ce=oe[Me];if(ce.location>=0){let xe=ne[Me];if(xe===void 0&&(Me==="instanceMatrix"&&G.instanceMatrix&&(xe=G.instanceMatrix),Me==="instanceColor"&&G.instanceColor&&(xe=G.instanceColor)),xe!==void 0){let ve=xe.normalized,fe=xe.itemSize,Ge=e.get(xe);if(Ge===void 0)continue;let Tt=Ge.buffer,_t=Ge.type,At=Ge.bytesPerElement,he=_t===i.INT||_t===i.UNSIGNED_INT||xe.gpuType===Ml;if(xe.isInterleavedBufferAttribute){let ge=xe.data,Be=ge.stride,Ke=xe.offset;if(ge.isInstancedInterleavedBuffer){for(let Oe=0;Oe<ce.locationSize;Oe++)m(ce.location+Oe,ge.meshPerAttribute);G.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Oe=0;Oe<ce.locationSize;Oe++)v(ce.location+Oe);i.bindBuffer(i.ARRAY_BUFFER,Tt);for(let Oe=0;Oe<ce.locationSize;Oe++)D(ce.location+Oe,fe/ce.locationSize,_t,ve,Be*At,(Ke+fe/ce.locationSize*Oe)*At,he)}else{if(xe.isInstancedBufferAttribute){for(let ge=0;ge<ce.locationSize;ge++)m(ce.location+ge,xe.meshPerAttribute);G.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let ge=0;ge<ce.locationSize;ge++)v(ce.location+ge);i.bindBuffer(i.ARRAY_BUFFER,Tt);for(let ge=0;ge<ce.locationSize;ge++)D(ce.location+ge,fe/ce.locationSize,_t,ve,fe*At,fe/ce.locationSize*ge*At,he)}}else if(le!==void 0){let ve=le[Me];if(ve!==void 0)switch(ve.length){case 2:i.vertexAttrib2fv(ce.location,ve);break;case 3:i.vertexAttrib3fv(ce.location,ve);break;case 4:i.vertexAttrib4fv(ce.location,ve);break;default:i.vertexAttrib1fv(ce.location,ve)}}}}R()}function I(){C();for(let G in n){let q=n[G];for(let K in q){let z=q[K];for(let ne in z){let oe=z[ne];for(let le in oe)d(oe[le].object),delete oe[le];delete z[ne]}}delete n[G]}}function P(G){if(n[G.id]===void 0)return;let q=n[G.id];for(let K in q){let z=q[K];for(let ne in z){let oe=z[ne];for(let le in oe)d(oe[le].object),delete oe[le];delete z[ne]}}delete n[G.id]}function F(G){for(let q in n){let K=n[q];for(let z in K){let ne=K[z];if(ne[G.id]===void 0)continue;let oe=ne[G.id];for(let le in oe)d(oe[le].object),delete oe[le];delete ne[G.id]}}}function b(G){for(let q in n){let K=n[q],z=G.isInstancedMesh===!0?G.id:0,ne=K[z];if(ne!==void 0){for(let oe in ne){let le=ne[oe];for(let Me in le)d(le[Me].object),delete le[Me];delete ne[oe]}delete K[z],Object.keys(K).length===0&&delete n[q]}}}function C(){U(),a=!0,r!==s&&(r=s,h(r.object))}function U(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:U,dispose:I,releaseStatesOfGeometry:P,releaseStatesOfObject:b,releaseStatesOfProgram:F,initAttributes:w,enableAttribute:v,disableUnusedAttributes:R}}function Zg(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),t.update(h,n,d))}function o(c,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let u=0;for(let g=0;g<d;g++)u+=h[g];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function $g(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let F=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(F.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(F){return!(F!==pi&&n.convert(F)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(F){let b=F===Ei&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(F!==$n&&F!==Ai&&!b&&n.convert(F)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(F){if(F==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";F="mediump"}return F==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=t.precision!==void 0?t.precision:"highp",d=c(h);d!==h&&(Qe("WebGLRenderer:",h,"not supported, using",d,"instead."),h=d);let _=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&u===!1&&Qe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),w=i.getParameter(i.MAX_TEXTURE_SIZE),v=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),R=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),D=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=i.getParameter(i.MAX_SAMPLES),P=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:_,reversedDepthBuffer:u,maxTextures:g,maxVertexTextures:M,maxTextureSize:w,maxCubemapSize:v,maxAttributes:m,maxVertexUniforms:R,maxVaryings:D,maxFragmentUniforms:E,maxSamples:I,samples:P}}function Jg(i){let e=this,t=null,n=0,s=!1,r=!1,a=new vi,o=new ot,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(_,u){let g=_.length!==0||u||n!==0||s;return s=u,n=_.length,g},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(_,u){t=d(_,u,0)},this.setState=function(_,u,g){let M=_.clippingPlanes,w=_.clipIntersection,v=_.clipShadows,m=i.get(_);if(!s||M===null||M.length===0||r&&!v)r?d(null):h();else{let R=r?0:n,D=R*4,E=m.clippingState||null;c.value=E,E=d(M,u,D,g);for(let I=0;I!==D;++I)E[I]=t[I];m.clippingState=E,this.numIntersection=w?this.numPlanes:0,this.numPlanes+=R}};function h(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(_,u,g,M){let w=_!==null?_.length:0,v=null;if(w!==0){if(v=c.value,M!==!0||v===null){let m=g+w*4,R=u.matrixWorldInverse;o.getNormalMatrix(R),(v===null||v.length<m)&&(v=new Float32Array(m));for(let D=0,E=g;D!==w;++D,E+=4)a.copy(_[D]).applyMatrix4(R,o),a.normal.toArray(v,E),v[E+3]=a.constant}c.value=v,c.needsUpdate=!0}return e.numPlanes=w,e.numIntersection=0,v}}var Nr=4,Kg=6,jg=20,Qg=256,Ua=new Rr,Yd=new je,Vh=null,Gh=0,Hh=0,Wh=!1,e_=new N,zs=new N,lc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=e_}=r;Vh=this._renderer.getRenderTarget(),Gh=this._renderer.getActiveCubeFace(),Hh=this._renderer.getActiveMipmapLevel(),Wh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Jd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$d(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Vh,Gh,Hh),this._renderer.xr.enabled=Wh,e.scissorTest=!1,Dr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ms||e.mapping===Bs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Vh=this._renderer.getRenderTarget(),Gh=this._renderer.getActiveCubeFace(),Hh=this._renderer.getActiveMipmapLevel(),Wh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Tn,minFilter:Tn,generateMipmaps:!1,type:Ei,format:pi,colorSpace:ia,depthBuffer:!1},s=Zd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Zd(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=t_(r)),this._blurMaterial=i_(r,e,t),this._ggxMaterial=n_(r,e,t)}return s}_compileMaterial(e){let t=new lt(new It,e);this._renderer.compile(t,Ua)}_sceneToCubeUV(e,t,n,s,r){let c=new Pn(90,1,t,n),h=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],_=this._renderer,u=_.autoClear,g=_.toneMapping;_.getClearColor(Yd),_.toneMapping=wi,_.autoClear=!1,_.state.buffers.depth.getReversed()&&(_.setRenderTarget(s),_.clearDepth(),_.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new lt(new si,new rn({name:"PMREM.Background",side:wn,depthWrite:!1,depthTest:!1})));let w=this._backgroundBox,v=w.material,m=!1,R=e.background;R?R.isColor&&(v.color.copy(R),e.background=null,m=!0):(v.color.copy(Yd),m=!0);for(let D=0;D<6;D++){let E=D%3;E===0?(c.up.set(0,h[D],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+d[D],r.y,r.z)):E===1?(c.up.set(0,0,h[D]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+d[D],r.z)):(c.up.set(0,h[D],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+d[D]));let I=this._cubeSize;Dr(s,E*I,D>2?I:0,I,I),_.setRenderTarget(s),m&&_.render(w,c),_.render(e,c)}_.toneMapping=g,_.autoClear=u,e.background=R}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ms||e.mapping===Bs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Jd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=$d());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Dr(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Ua)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let c=a.uniforms,h=n/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),_=Math.sqrt(h*h-d*d),u=h*1.25,g=_*u,{_lodMax:M}=this,w=this._sizeLods[n],v=3*w*(n>M-Nr?n-M+Nr:0),m=4*(this._cubeSize-w);c.envMap.value=e.texture,c.roughness.value=g,c.mipInt.value=M-t,Dr(r,v,m,3*w,2*w),s.setRenderTarget(r),s.render(o,Ua),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=M-n,Dr(e,v,m,3*w,2*w),s.setRenderTarget(e),s.render(o,Ua)}_blur(e,t,n,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(e,r,t,n,a),this._blurPass(r,e,n,n,a)}_blurPass(e,t,n,s,r){let a=this._renderer,o=this._blurMaterial,c=this._lodMeshes[s];c.material=o;let h=o.uniforms;h.envMap.value=e.texture,h.sigma.value=r,h.mipInt.value=this._lodMax-n;let d=this._sizeLods[s],_=3*d*(s>this._lodMax-Nr?s-this._lodMax+Nr:0),u=4*(this._cubeSize-d);Dr(t,_,u,3*d,2*d),a.setRenderTarget(t),a.render(c,Ua)}};function t_(i){let e=[],t=[],n=i,s=i-Nr+1+Kg;for(let r=0;r<s;r++){let a=Math.pow(2,n);e.push(a);let o=1/(a-2),c=-o,h=1+o,d=[c,c,h,c,h,h,c,c,h,h,c,h],_=6,u=6,g=3,M=new Float32Array(g*u*_),w=new Float32Array(g*u*_);for(let m=0;m<_;m++){let R=m%3*2/3-1,D=m>2?0:-1,E=[R,D,0,R+2/3,D,0,R+2/3,D+1,0,R,D,0,R+2/3,D+1,0,R,D+1,0];M.set(E,g*u*m);for(let I=0;I<u;I++){let P=d[I*2]*2-1,F=d[I*2+1]*2-1;m===0?zs.set(1,F,P):m===1?zs.set(-P,1,-F):m===2?zs.set(-P,F,1):m===3?zs.set(-1,F,-P):m===4?zs.set(-P,-1,F):zs.set(P,F,-1),zs.toArray(w,(m*u+I)*g)}}let v=new It;v.setAttribute("position",new ni(M,g)),v.setAttribute("outputDirection",new ni(w,g)),t.push(new lt(v,null)),n>Nr&&n--}return{lodMeshes:t,sizeLods:e}}function Zd(i,e,t){let n=new qn(i,e,t);return n.texture.mapping=Ea,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Dr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function n_(i,e,t){return new pn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Qg,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:uc(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function i_(i,e,t){return new pn({name:"SphericalGaussianBlur",defines:{SAMPLES:jg,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:uc(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function $d(){return new pn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:uc(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function Jd(){return new pn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function uc(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var cc=class extends qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ua(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new si(5,5,5),r=new pn({name:"CubemapFromEquirect",uniforms:ks(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:wn,blending:Bi});r.uniforms.tEquirect.value=t;let a=new lt(s,r),o=t.minFilter;return t.minFilter===Ss&&(t.minFilter=Tn),new pl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}};function s_(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,g=!1){return u==null?null:g?a(u):r(u)}function r(u){if(u&&u.isTexture){let g=u.mapping;if(g===xl||g===vl)if(e.has(u)){let M=e.get(u).texture;return o(M,u.mapping)}else{let M=u.image;if(M&&M.height>0){let w=new cc(M.height);return w.fromEquirectangularTexture(i,u),e.set(u,w),u.addEventListener("dispose",h),o(w.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let g=u.mapping,M=g===xl||g===vl,w=g===Ms||g===Bs;if(M||w){let v=t.get(u),m=v!==void 0?v.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new lc(i)),v=M?n.fromEquirectangular(u,v):n.fromCubemap(u,v),v.texture.pmremVersion=u.pmremVersion,t.set(u,v),v.texture;if(v!==void 0)return v.texture;{let R=u.image;return M&&R&&R.height>0||w&&R&&c(R)?(n===null&&(n=new lc(i)),v=M?n.fromEquirectangular(u):n.fromCubemap(u),v.texture.pmremVersion=u.pmremVersion,t.set(u,v),u.addEventListener("dispose",d),v.texture):null}}}return u}function o(u,g){return g===xl?u.mapping=Ms:g===vl&&(u.mapping=Bs),u}function c(u){let g=0,M=6;for(let w=0;w<M;w++)u[w]!==void 0&&g++;return g===M}function h(u){let g=u.target;g.removeEventListener("dispose",h);let M=e.get(g);M!==void 0&&(e.delete(g),M.dispose())}function d(u){let g=u.target;g.removeEventListener("dispose",d);let M=t.get(g);M!==void 0&&(t.delete(g),M.dispose())}function _(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:_}}function r_(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Is("WebGLRenderer: "+n+" extension not supported."),s}}}function a_(i,e,t,n){let s={},r=new WeakMap;function a(_){let u=_.target;u.index!==null&&e.remove(u.index);for(let M in u.attributes)e.remove(u.attributes[M]);u.removeEventListener("dispose",a),delete s[u.id];let g=r.get(u);g&&(e.remove(g),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(_,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function c(_){let u=_.attributes;for(let g in u)e.update(u[g],i.ARRAY_BUFFER)}function h(_){let u=[],g=_.index,M=_.attributes.position,w=0;if(M===void 0)return;if(g!==null){let R=g.array;w=g.version;for(let D=0,E=R.length;D<E;D+=3){let I=R[D+0],P=R[D+1],F=R[D+2];u.push(I,P,P,F,F,I)}}else{let R=M.array;w=M.version;for(let D=0,E=R.length/3-1;D<E;D+=3){let I=D+0,P=D+1,F=D+2;u.push(I,P,P,F,F,I)}}let v=new(M.count>=65535?ca:la)(u,1);v.version=w;let m=r.get(_);m&&e.remove(m),r.set(_,v)}function d(_){let u=r.get(_);if(u){let g=_.index;g!==null&&u.version<g.version&&h(_)}else h(_);return r.get(_)}return{get:o,update:c,getWireframeAttribute:d}}function o_(i,e,t){let n;function s(_){n=_}let r,a;function o(_){r=_.type,a=_.bytesPerElement}function c(_,u){i.drawElements(n,u,r,_*a),t.update(u,n,1)}function h(_,u,g){g!==0&&(i.drawElementsInstanced(n,u,r,_*a,g),t.update(u,n,g))}function d(_,u,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,_,0,g);let w=0;for(let v=0;v<g;v++)w+=u[v];t.update(w,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=h,this.renderMultiDraw=d}function l_(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:it("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function c_(i,e,t){let n=new WeakMap,s=new jt;function r(a,o,c){let h=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,_=d!==void 0?d.length:0,u=n.get(o);if(u===void 0||u.count!==_){let C=function(){F.dispose(),n.delete(o),o.removeEventListener("dispose",C)};u!==void 0&&u.texture.dispose();let g=o.morphAttributes.position!==void 0,M=o.morphAttributes.normal!==void 0,w=o.morphAttributes.color!==void 0,v=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],R=o.morphAttributes.color||[],D=0;g===!0&&(D=1),M===!0&&(D=2),w===!0&&(D=3);let E=o.attributes.position.count*D,I=1;E>e.maxTextureSize&&(I=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);let P=new Float32Array(E*I*4*_),F=new aa(P,E,I,_);F.type=Ai,F.needsUpdate=!0;let b=D*4;for(let U=0;U<_;U++){let G=v[U],q=m[U],K=R[U],z=E*I*4*U;for(let ne=0;ne<G.count;ne++){let oe=ne*b;g===!0&&(s.fromBufferAttribute(G,ne),P[z+oe+0]=s.x,P[z+oe+1]=s.y,P[z+oe+2]=s.z,P[z+oe+3]=0),M===!0&&(s.fromBufferAttribute(q,ne),P[z+oe+4]=s.x,P[z+oe+5]=s.y,P[z+oe+6]=s.z,P[z+oe+7]=0),w===!0&&(s.fromBufferAttribute(K,ne),P[z+oe+8]=s.x,P[z+oe+9]=s.y,P[z+oe+10]=s.z,P[z+oe+11]=K.itemSize===4?s.w:1)}}u={count:_,texture:F,size:new Ve(E,I)},n.set(o,u),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let g=0;for(let w=0;w<h.length;w++)g+=h[w];let M=o.morphTargetsRelative?1:1-g;c.getUniforms().setValue(i,"morphTargetBaseInfluence",M),c.getUniforms().setValue(i,"morphTargetInfluences",h)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function h_(i,e,t,n,s){let r=new WeakMap;function a(h){let d=s.render.frame,_=h.geometry,u=e.get(h,_);if(r.get(u)!==d&&(e.update(u),r.set(u,d)),h.isInstancedMesh&&(h.hasEventListener("dispose",c)===!1&&h.addEventListener("dispose",c),r.get(h)!==d&&(t.update(h.instanceMatrix,i.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,i.ARRAY_BUFFER),r.set(h,d))),h.isSkinnedMesh){let g=h.skeleton;r.get(g)!==d&&(g.update(),r.set(g,d))}return u}function o(){r=new WeakMap}function c(h){let d=h.target;d.removeEventListener("dispose",c),n.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}var u_={[ph]:"LINEAR_TONE_MAPPING",[mh]:"REINHARD_TONE_MAPPING",[gh]:"CINEON_TONE_MAPPING",[_h]:"ACES_FILMIC_TONE_MAPPING",[vh]:"AGX_TONE_MAPPING",[yh]:"NEUTRAL_TONE_MAPPING",[xh]:"CUSTOM_TONE_MAPPING"};function d_(i,e,t,n,s,r){let a=new qn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,h=new It;h.setAttribute("position",new st([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new st([0,2,0,0,2,0],2));let d=new el({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),_=new lt(h,d),u=new Rr(-1,1,1,-1,0,1),g=null,M=null,w=!1,v,m=null,R=[],D=!1;this.setSize=function(E,I){a.setSize(E,I),o!==null&&o.setSize(E,I),c!==null&&c.setSize(E,I);for(let P=0;P<R.length;P++){let F=R[P];F.setSize&&F.setSize(E,I)}},this.setEffects=function(E){R=E,D=R.length>0&&R[0].isRenderPass===!0;let I=a.width,P=a.height;R.length>0&&o===null&&(o=new qn(I,P,{type:Ei,depthBuffer:!1,stencilBuffer:!1}),c=new qn(I,P,{type:Ei,depthBuffer:!1,stencilBuffer:!1}));for(let F=0;F<R.length;F++){let b=R[F];b.setSize&&b.setSize(I,P)}},this.begin=function(E,I){if(w||E.toneMapping===wi&&R.length===0)return!1;if(m=I,I!==null){let P=I.width,F=I.height;(a.width!==P||a.height!==F)&&this.setSize(P,F)}return D===!1&&E.setRenderTarget(a),v=E.toneMapping,E.toneMapping=wi,!0},this.hasRenderPass=function(){return D},this.end=function(E,I){E.toneMapping=v,w=!0;let P=a,F=o;for(let b=0;b<R.length;b++){let C=R[b];C.enabled!==!1&&(C.render(E,F,P,I),C.needsSwap!==!1&&(P=F,F=F===o?c:o))}if(g!==E.outputColorSpace||M!==E.toneMapping){g=E.outputColorSpace,M=E.toneMapping,d.defines={},yt.getTransfer(g)===Ft&&(d.defines.SRGB_TRANSFER="");let b=u_[M];b&&(d.defines[b]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=P.texture,E.setRenderTarget(m),E.render(_,u),m=null,w=!1},this.isCompositing=function(){return w},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var _f=new In,Yh=new ds(1,1),xf=new aa,vf=new Go,yf=new ua,Kd=[],jd=[],Qd=new Float32Array(16),ef=new Float32Array(9),tf=new Float32Array(4);function Fr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Kd[s];if(r===void 0&&(r=new Float32Array(s),Kd[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function vn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function yn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function dc(i,e){let t=jd[e];t===void 0&&(t=new Int32Array(e),jd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function f_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function p_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2fv(this.addr,e),yn(t,e)}}function m_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(vn(t,e))return;i.uniform3fv(this.addr,e),yn(t,e)}}function g_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4fv(this.addr,e),yn(t,e)}}function __(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),yn(t,e)}else{if(vn(t,n))return;tf.set(n),i.uniformMatrix2fv(this.addr,!1,tf),yn(t,n)}}function x_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),yn(t,e)}else{if(vn(t,n))return;ef.set(n),i.uniformMatrix3fv(this.addr,!1,ef),yn(t,n)}}function v_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),yn(t,e)}else{if(vn(t,n))return;Qd.set(n),i.uniformMatrix4fv(this.addr,!1,Qd),yn(t,n)}}function y_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function M_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2iv(this.addr,e),yn(t,e)}}function S_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;i.uniform3iv(this.addr,e),yn(t,e)}}function b_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4iv(this.addr,e),yn(t,e)}}function w_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function T_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2uiv(this.addr,e),yn(t,e)}}function A_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;i.uniform3uiv(this.addr,e),yn(t,e)}}function E_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4uiv(this.addr,e),yn(t,e)}}function C_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Yh.compareFunction=t.isReversedDepthBuffer()?rc:sc,r=Yh):r=_f,t.setTexture2D(e||r,s)}function R_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||vf,s)}function P_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||yf,s)}function I_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||xf,s)}function L_(i){switch(i){case 5126:return f_;case 35664:return p_;case 35665:return m_;case 35666:return g_;case 35674:return __;case 35675:return x_;case 35676:return v_;case 5124:case 35670:return y_;case 35667:case 35671:return M_;case 35668:case 35672:return S_;case 35669:case 35673:return b_;case 5125:return w_;case 36294:return T_;case 36295:return A_;case 36296:return E_;case 35678:case 36198:case 36298:case 36306:case 35682:return C_;case 35679:case 36299:case 36307:return R_;case 35680:case 36300:case 36308:case 36293:return P_;case 36289:case 36303:case 36311:case 36292:return I_}}function D_(i,e){i.uniform1fv(this.addr,e)}function N_(i,e){let t=Fr(e,this.size,2);i.uniform2fv(this.addr,t)}function U_(i,e){let t=Fr(e,this.size,3);i.uniform3fv(this.addr,t)}function F_(i,e){let t=Fr(e,this.size,4);i.uniform4fv(this.addr,t)}function O_(i,e){let t=Fr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function B_(i,e){let t=Fr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function k_(i,e){let t=Fr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function z_(i,e){i.uniform1iv(this.addr,e)}function V_(i,e){i.uniform2iv(this.addr,e)}function G_(i,e){i.uniform3iv(this.addr,e)}function H_(i,e){i.uniform4iv(this.addr,e)}function W_(i,e){i.uniform1uiv(this.addr,e)}function X_(i,e){i.uniform2uiv(this.addr,e)}function q_(i,e){i.uniform3uiv(this.addr,e)}function Y_(i,e){i.uniform4uiv(this.addr,e)}function Z_(i,e,t){let n=this.cache,s=e.length,r=dc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Yh:a=_f;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function $_(i,e,t){let n=this.cache,s=e.length,r=dc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||vf,r[a])}function J_(i,e,t){let n=this.cache,s=e.length,r=dc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||yf,r[a])}function K_(i,e,t){let n=this.cache,s=e.length,r=dc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||xf,r[a])}function j_(i){switch(i){case 5126:return D_;case 35664:return N_;case 35665:return U_;case 35666:return F_;case 35674:return O_;case 35675:return B_;case 35676:return k_;case 5124:case 35670:return z_;case 35667:case 35671:return V_;case 35668:case 35672:return G_;case 35669:case 35673:return H_;case 5125:return W_;case 36294:return X_;case 36295:return q_;case 36296:return Y_;case 35678:case 36198:case 36298:case 36306:case 35682:return Z_;case 35679:case 36299:case 36307:return $_;case 35680:case 36300:case 36308:case 36293:return J_;case 36289:case 36303:case 36311:case 36292:return K_}}var Zh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=L_(t.type)}},$h=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=j_(t.type)}},Jh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Xh=/(\w+)(\])?(\[|\.)?/g;function nf(i,e){i.seq.push(e),i.map[e.id]=e}function Q_(i,e,t){let n=i.name,s=n.length;for(Xh.lastIndex=0;;){let r=Xh.exec(n),a=Xh.lastIndex,o=r[1],c=r[2]==="]",h=r[3];if(c&&(o=o|0),h===void 0||h==="["&&a+2===s){nf(t,h===void 0?new Zh(o,i,e):new $h(o,i,e));break}else{let _=t.map[o];_===void 0&&(_=new Jh(o),nf(t,_)),t=_}}}var Ur=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Q_(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function sf(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var ex=37297,tx=0;function nx(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var rf=new ot;function ix(i){yt._getMatrix(rf,yt.workingColorSpace,i);let e=`mat3( ${rf.elements.map(t=>t.toFixed(4))} )`;switch(yt.getTransfer(i)){case sa:return[e,"LinearTransferOETF"];case Ft:return[e,"sRGBTransferOETF"];default:return Qe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function af(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+nx(i.getShaderSource(e),o)}else return r}function sx(i,e){let t=ix(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var rx={[ph]:"Linear",[mh]:"Reinhard",[gh]:"Cineon",[_h]:"ACESFilmic",[vh]:"AgX",[yh]:"Neutral",[xh]:"Custom"};function ax(i,e){let t=rx[e];return t===void 0?(Qe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var oc=new N;function ox(){yt.getLuminanceCoefficients(oc);let i=oc.x.toFixed(4),e=oc.y.toFixed(4),t=oc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function lx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Oa).join(`
`)}function cx(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function hx(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Oa(i){return i!==""}function of(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function lf(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var ux=/^[ \t]*#include +<([\w\d./]+)>/gm;function Kh(i){return i.replace(ux,fx)}var dx=new Map;function fx(i,e){let t=ft[e];if(t===void 0){let n=dx.get(e);if(n!==void 0)t=ft[n],Qe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Kh(t)}var px=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cf(i){return i.replace(px,mx)}function mx(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function hf(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var gx={[Aa]:"SHADOWMAP_TYPE_PCF",[Pr]:"SHADOWMAP_TYPE_VSM"};function _x(i){return gx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var xx={[Ms]:"ENVMAP_TYPE_CUBE",[Bs]:"ENVMAP_TYPE_CUBE",[Ea]:"ENVMAP_TYPE_CUBE_UV"};function vx(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":xx[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var yx={[Bs]:"ENVMAP_MODE_REFRACTION"};function Mx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":yx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Sx={[_l]:"ENVMAP_BLENDING_MULTIPLY",[Ad]:"ENVMAP_BLENDING_MIX",[Ed]:"ENVMAP_BLENDING_ADD"};function bx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Sx[i.combine]||"ENVMAP_BLENDING_NONE"}function wx(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Tx(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=_x(t),h=vx(t),d=Mx(t),_=bx(t),u=wx(t),g=lx(t),M=cx(r),w=s.createProgram(),v,m,R=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,M].filter(Oa).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,M].filter(Oa).join(`
`),m.length>0&&(m+=`
`)):(v=[hf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,M,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Oa).join(`
`),m=[hf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,M,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMap?"#define "+_:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==wi?"#define TONE_MAPPING":"",t.toneMapping!==wi?ft.tonemapping_pars_fragment:"",t.toneMapping!==wi?ax("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ft.colorspace_pars_fragment,sx("linearToOutputTexel",t.outputColorSpace),ox(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Oa).join(`
`)),a=Kh(a),a=of(a,t),a=lf(a,t),o=Kh(o),o=of(o,t),o=lf(o,t),a=cf(a),o=cf(o),t.isRawShaderMaterial!==!0&&(R=`#version 300 es
`,v=[g,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",t.glslVersion===Ph?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ph?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let D=R+v+a,E=R+m+o,I=sf(s,s.VERTEX_SHADER,D),P=sf(s,s.FRAGMENT_SHADER,E);s.attachShader(w,I),s.attachShader(w,P),t.index0AttributeName!==void 0?s.bindAttribLocation(w,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(w,0,"position"),s.linkProgram(w);function F(G){if(i.debug.checkShaderErrors){let q=s.getProgramInfoLog(w)||"",K=s.getShaderInfoLog(I)||"",z=s.getShaderInfoLog(P)||"",ne=q.trim(),oe=K.trim(),le=z.trim(),Me=!0,ce=!0;if(s.getProgramParameter(w,s.LINK_STATUS)===!1)if(Me=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,w,I,P);else{let xe=af(s,I,"vertex"),ve=af(s,P,"fragment");it("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(w,s.VALIDATE_STATUS)+`

Material Name: `+G.name+`
Material Type: `+G.type+`

Program Info Log: `+ne+`
`+xe+`
`+ve)}else ne!==""?Qe("WebGLProgram: Program Info Log:",ne):(oe===""||le==="")&&(ce=!1);ce&&(G.diagnostics={runnable:Me,programLog:ne,vertexShader:{log:oe,prefix:v},fragmentShader:{log:le,prefix:m}})}s.deleteShader(I),s.deleteShader(P),b=new Ur(s,w),C=hx(s,w)}let b;this.getUniforms=function(){return b===void 0&&F(this),b};let C;this.getAttributes=function(){return C===void 0&&F(this),C};let U=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=s.getProgramParameter(w,ex)),U},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(w),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=tx++,this.cacheKey=e,this.usedTimes=1,this.program=w,this.vertexShader=I,this.fragmentShader=P,this}var Ax=0,jh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Qh(e),t.set(e,n)),n}},Qh=class{constructor(e){this.id=Ax++,this.code=e,this.usedTimes=0}};function Ex(i){return i===ws||i===Da||i===Na}function Cx(i,e,t,n,s,r){let a=new Mr,o=new jh,c=new Set,h=[],d=new Map,_=n.logarithmicDepthBuffer,u=n.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(b){return c.add(b),b===0?"uv":`uv${b}`}function w(b,C,U,G,q,K){let z=G.fog,ne=q.geometry,oe=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?G.environment:null,le=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,Me=e.get(b.envMap||oe,le),ce=Me&&Me.mapping===Ea?Me.image.height:null,xe=g[b.type];b.precision!==null&&(u=n.getMaxPrecision(b.precision),u!==b.precision&&Qe("WebGLProgram.getParameters:",b.precision,"not supported, using",u,"instead."));let ve=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,fe=ve!==void 0?ve.length:0,Ge=0;ne.morphAttributes.position!==void 0&&(Ge=1),ne.morphAttributes.normal!==void 0&&(Ge=2),ne.morphAttributes.color!==void 0&&(Ge=3);let Tt,_t,At,he;if(xe){let Ot=zi[xe];Tt=Ot.vertexShader,_t=Ot.fragmentShader}else{Tt=b.vertexShader,_t=b.fragmentShader;let Ot=o.getVertexShaderStage(b),Rt=o.getFragmentShaderStage(b);o.update(b,Ot,Rt),At=Ot.id,he=Rt.id}let ge=i.getRenderTarget(),Be=i.state.buffers.depth.getReversed(),Ke=q.isInstancedMesh===!0,Oe=q.isBatchedMesh===!0,ct=!!b.map,rt=!!b.matcap,tt=!!Me,Mt=!!b.aoMap,Ct=!!b.lightMap,Ue=!!b.bumpMap&&b.wireframe===!1,Dt=!!b.normalMap,en=!!b.displacementMap,Nt=!!b.emissiveMap,Bt=!!b.metalnessMap,on=!!b.roughnessMap,H=b.anisotropy>0,mn=b.clearcoat>0,Et=b.dispersion>0,L=b.retroreflectivity>0,y=b.iridescence>0,Z=b.sheen>0,Q=b.transmission>0,ae=H&&!!b.anisotropyMap,be=mn&&!!b.clearcoatMap,Te=mn&&!!b.clearcoatNormalMap,re=mn&&!!b.clearcoatRoughnessMap,me=y&&!!b.iridescenceMap,Se=y&&!!b.iridescenceThicknessMap,qe=Z&&!!b.sheenColorMap,Re=Z&&!!b.sheenRoughnessMap,Ae=!!b.specularMap,Ye=!!b.specularColorMap,Ze=!!b.specularIntensityMap,nt=Q&&!!b.transmissionMap,V=Q&&!!b.thicknessMap,Ee=!!b.gradientMap,de=!!b.alphaMap,Ce=b.alphaTest>0,Ne=!!b.alphaHash,ye=!!b.extensions,$e=wi;b.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&($e=i.toneMapping);let We={shaderID:xe,shaderType:b.type,shaderName:b.name,vertexShader:Tt,fragmentShader:_t,defines:b.defines,customVertexShaderID:At,customFragmentShaderID:he,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:u,batching:Oe,batchingColor:Oe&&q._colorsTexture!==null,instancing:Ke,instancingColor:Ke&&q.instanceColor!==null,instancingMorph:Ke&&q.morphTexture!==null,outputColorSpace:ge===null?i.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:yt.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:ct,matcap:rt,envMap:tt,envMapMode:tt&&Me.mapping,envMapCubeUVHeight:ce,aoMap:Mt,lightMap:Ct,bumpMap:Ue,normalMap:Dt,displacementMap:en,emissiveMap:Nt,normalMapObjectSpace:Dt&&b.normalMapType===Pd,normalMapTangentSpace:Dt&&b.normalMapType===ic,packedNormalMap:Dt&&b.normalMapType===ic&&Ex(b.normalMap.format),metalnessMap:Bt,roughnessMap:on,anisotropy:H,anisotropyMap:ae,clearcoat:mn,clearcoatMap:be,clearcoatNormalMap:Te,clearcoatRoughnessMap:re,dispersion:Et,retroreflection:L,iridescence:y,iridescenceMap:me,iridescenceThicknessMap:Se,sheen:Z,sheenColorMap:qe,sheenRoughnessMap:Re,specularMap:Ae,specularColorMap:Ye,specularIntensityMap:Ze,transmission:Q,transmissionMap:nt,thicknessMap:V,gradientMap:Ee,opaque:b.transparent===!1&&b.blending===ys&&b.alphaToCoverage===!1,alphaMap:de,alphaTest:Ce,alphaHash:Ne,combine:b.combine,mapUv:ct&&M(b.map.channel),aoMapUv:Mt&&M(b.aoMap.channel),lightMapUv:Ct&&M(b.lightMap.channel),bumpMapUv:Ue&&M(b.bumpMap.channel),normalMapUv:Dt&&M(b.normalMap.channel),displacementMapUv:en&&M(b.displacementMap.channel),emissiveMapUv:Nt&&M(b.emissiveMap.channel),metalnessMapUv:Bt&&M(b.metalnessMap.channel),roughnessMapUv:on&&M(b.roughnessMap.channel),anisotropyMapUv:ae&&M(b.anisotropyMap.channel),clearcoatMapUv:be&&M(b.clearcoatMap.channel),clearcoatNormalMapUv:Te&&M(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:re&&M(b.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&M(b.iridescenceMap.channel),iridescenceThicknessMapUv:Se&&M(b.iridescenceThicknessMap.channel),sheenColorMapUv:qe&&M(b.sheenColorMap.channel),sheenRoughnessMapUv:Re&&M(b.sheenRoughnessMap.channel),specularMapUv:Ae&&M(b.specularMap.channel),specularColorMapUv:Ye&&M(b.specularColorMap.channel),specularIntensityMapUv:Ze&&M(b.specularIntensityMap.channel),transmissionMapUv:nt&&M(b.transmissionMap.channel),thicknessMapUv:V&&M(b.thicknessMap.channel),alphaMapUv:de&&M(b.alphaMap.channel),vertexTangents:!!ne.attributes.tangent&&(Dt||H),vertexNormals:!!ne.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!ne.attributes.uv&&(ct||de),fog:!!z,useFog:b.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||ne.attributes.normal===void 0&&Dt===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:_,reversedDepthBuffer:Be,skinning:q.isSkinnedMesh===!0,hasPositionAttribute:ne.attributes.position!==void 0,morphTargets:ne.morphAttributes.position!==void 0,morphNormals:ne.morphAttributes.normal!==void 0,morphColors:ne.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Ge,numSunLights:C.sun.length,numDirLights:C.directional.length,numPointLights:C.point.length,numSpotLights:C.spot.length,numSpotLightMaps:C.spotLightMap.length,numRectAreaLights:C.rectArea.length,numHemiLights:C.hemi.length,numSunLightShadows:C.sunShadowMap.length,numDirLightShadows:C.directionalShadowMap.length,numPointLightShadows:C.pointShadowMap.length,numSpotLightShadows:C.spotShadowMap.length,numSpotLightShadowsWithMaps:C.numSpotLightShadowsWithMaps,numLightProbes:C.numLightProbes,numLightProbeGrids:K.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:$e,decodeVideoTexture:ct&&b.map.isVideoTexture===!0&&yt.getTransfer(b.map.colorSpace)===Ft,decodeVideoTextureEmissive:Nt&&b.emissiveMap.isVideoTexture===!0&&yt.getTransfer(b.emissiveMap.colorSpace)===Ft,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Zn,flipSided:b.side===wn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:ye&&b.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ye&&b.extensions.multiDraw===!0||Oe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return We.vertexUv1s=c.has(1),We.vertexUv2s=c.has(2),We.vertexUv3s=c.has(3),c.clear(),We}function v(b){let C=[];if(b.shaderID?C.push(b.shaderID):(C.push(b.customVertexShaderID),C.push(b.customFragmentShaderID)),b.defines!==void 0)for(let U in b.defines)C.push(U),C.push(b.defines[U]);return b.isRawShaderMaterial===!1&&(m(C,b),R(C,b),C.push(i.outputColorSpace)),C.push(b.customProgramCacheKey),C.join()}function m(b,C){b.push(C.precision),b.push(C.outputColorSpace),b.push(C.envMapMode),b.push(C.envMapCubeUVHeight),b.push(C.mapUv),b.push(C.alphaMapUv),b.push(C.lightMapUv),b.push(C.aoMapUv),b.push(C.bumpMapUv),b.push(C.normalMapUv),b.push(C.displacementMapUv),b.push(C.emissiveMapUv),b.push(C.metalnessMapUv),b.push(C.roughnessMapUv),b.push(C.anisotropyMapUv),b.push(C.clearcoatMapUv),b.push(C.clearcoatNormalMapUv),b.push(C.clearcoatRoughnessMapUv),b.push(C.iridescenceMapUv),b.push(C.iridescenceThicknessMapUv),b.push(C.sheenColorMapUv),b.push(C.sheenRoughnessMapUv),b.push(C.specularMapUv),b.push(C.specularColorMapUv),b.push(C.specularIntensityMapUv),b.push(C.transmissionMapUv),b.push(C.thicknessMapUv),b.push(C.combine),b.push(C.fogExp2),b.push(C.sizeAttenuation),b.push(C.morphTargetsCount),b.push(C.morphAttributeCount),b.push(C.numSunLights),b.push(C.numDirLights),b.push(C.numPointLights),b.push(C.numSpotLights),b.push(C.numSpotLightMaps),b.push(C.numHemiLights),b.push(C.numRectAreaLights),b.push(C.numSunLightShadows),b.push(C.numDirLightShadows),b.push(C.numPointLightShadows),b.push(C.numSpotLightShadows),b.push(C.numSpotLightShadowsWithMaps),b.push(C.numLightProbes),b.push(C.shadowMapType),b.push(C.toneMapping),b.push(C.numClippingPlanes),b.push(C.numClipIntersection),b.push(C.depthPacking)}function R(b,C){a.disableAll(),C.instancing&&a.enable(0),C.instancingColor&&a.enable(1),C.instancingMorph&&a.enable(2),C.matcap&&a.enable(3),C.envMap&&a.enable(4),C.normalMapObjectSpace&&a.enable(5),C.normalMapTangentSpace&&a.enable(6),C.clearcoat&&a.enable(7),C.iridescence&&a.enable(8),C.alphaTest&&a.enable(9),C.vertexColors&&a.enable(10),C.vertexAlphas&&a.enable(11),C.vertexUv1s&&a.enable(12),C.vertexUv2s&&a.enable(13),C.vertexUv3s&&a.enable(14),C.vertexTangents&&a.enable(15),C.anisotropy&&a.enable(16),C.alphaHash&&a.enable(17),C.batching&&a.enable(18),C.dispersion&&a.enable(19),C.retroreflection&&a.enable(24),C.batchingColor&&a.enable(20),C.gradientMap&&a.enable(21),C.packedNormalMap&&a.enable(22),C.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),C.fog&&a.enable(0),C.useFog&&a.enable(1),C.flatShading&&a.enable(2),C.logarithmicDepthBuffer&&a.enable(3),C.reversedDepthBuffer&&a.enable(4),C.skinning&&a.enable(5),C.morphTargets&&a.enable(6),C.morphNormals&&a.enable(7),C.morphColors&&a.enable(8),C.premultipliedAlpha&&a.enable(9),C.shadowMapEnabled&&a.enable(10),C.doubleSided&&a.enable(11),C.flipSided&&a.enable(12),C.useDepthPacking&&a.enable(13),C.dithering&&a.enable(14),C.transmission&&a.enable(15),C.sheen&&a.enable(16),C.opaque&&a.enable(17),C.pointsUvs&&a.enable(18),C.decodeVideoTexture&&a.enable(19),C.decodeVideoTextureEmissive&&a.enable(20),C.alphaToCoverage&&a.enable(21),C.numLightProbeGrids>0&&a.enable(22),C.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function D(b){let C=g[b.type],U;if(C){let G=zi[C];U=Wd.clone(G.uniforms)}else U=b.uniforms;return U}function E(b,C){let U=d.get(C);return U!==void 0?++U.usedTimes:(U=new Tx(i,C,b,s),h.push(U),d.set(C,U)),U}function I(b){if(--b.usedTimes===0){let C=h.indexOf(b);h[C]=h[h.length-1],h.pop(),d.delete(b.cacheKey),b.destroy()}}function P(b){o.remove(b)}function F(){o.dispose()}return{getParameters:w,getProgramCacheKey:v,getUniforms:D,acquireProgram:E,releaseProgram:I,releaseShaderCache:P,programs:h,dispose:F}}function Rx(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Px(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function uf(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function df(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let g=0;return u.isInstancedMesh&&(g+=2),u.isSkinnedMesh&&(g+=1),g}function o(u,g,M,w,v,m){let R=i[e];return R===void 0?(R={id:u.id,object:u,geometry:g,material:M,materialVariant:a(u),groupOrder:w,renderOrder:u.renderOrder,z:v,group:m},i[e]=R):(R.id=u.id,R.object=u,R.geometry=g,R.material=M,R.materialVariant=a(u),R.groupOrder=w,R.renderOrder=u.renderOrder,R.z=v,R.group=m),e++,R}function c(u,g,M,w,v,m,R){R.reversedDepth===!0&&(v=-v);let D=o(u,g,M,w,v,m);M.transmission>0?n.push(D):M.transparent===!0?s.push(D):t.push(D)}function h(u,g,M,w,v,m){let R=o(u,g,M,w,v,m);M.transmission>0?n.unshift(R):M.transparent===!0?s.unshift(R):t.unshift(R)}function d(u,g){t.length>1&&t.sort(u||Px),n.length>1&&n.sort(g||uf),s.length>1&&s.sort(g||uf)}function _(){for(let u=e,g=i.length;u<g;u++){let M=i[u];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:h,finish:_,sort:d}}function Ix(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new df,i.set(n,[a])):s>=r.length?(a=new df,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Lx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new N,color:new je};break;case"SpotLight":t={position:new N,direction:new N,color:new je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new je,groundColor:new je};break;case"RectAreaLight":t={color:new je,position:new N,halfWidth:new N,halfHeight:new N};break}return i[e.id]=t,t}}}function Dx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Nx=0;function Ux(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Fx(i){let e=new Lx,t=Dx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new N);let s=new N,r=new Vt,a=new Vt;function o(h){let d=0,_=0,u=0;for(let q=0;q<9;q++)n.probe[q].set(0,0,0);let g=0,M=0,w=0,v=0,m=0,R=0,D=0,E=0,I=0,P=0,F=0,b=0,C=0,U=0;h.sort(Ux);for(let q=0,K=h.length;q<K;q++){let z=h[q],ne=z.color,oe=z.intensity,le=z.distance,Me=null;if(z.shadow&&z.shadow.map&&(z.shadow.map.texture.format===ws?Me=z.shadow.map.texture:Me=z.shadow.map.depthTexture||z.shadow.map.texture),z.isAmbientLight)d+=ne.r*oe,_+=ne.g*oe,u+=ne.b*oe;else if(z.isLightProbe){for(let ce=0;ce<9;ce++)n.probe[ce].addScaledVector(z.sh.coefficients[ce],oe);U++}else if(z.isSunLight){let ce=e.get(z);if(ce.color.copy(z.color).multiplyScalar(z.intensity),z.castShadow){let xe=z.shadow,ve=t.get(z);ve.shadowIntensity=xe.intensity,ve.shadowBias=xe.bias,ve.shadowNormalBias=xe.normalBias,ve.shadowRadius=xe.radius,ve.shadowMapSize.copy(xe.mapSize).multiply(xe.getFrameExtents()),n.sunShadow[M]=ve,n.sunShadowMap[M]=Me;let fe=xe.getViewportCount();for(let Ge=0;Ge<fe;Ge++)n.sunShadowMatrix[w+Ge]=xe.getMatrix(Ge),n.sunShadowCascade[w+Ge]=xe._cascadeData[Ge];w+=fe,M++}n.sun[g]=ce,g++}else if(z.isDirectionalLight){let ce=e.get(z);if(ce.color.copy(z.color).multiplyScalar(z.intensity),z.castShadow){let xe=z.shadow,ve=t.get(z);ve.shadowIntensity=xe.intensity,ve.shadowBias=xe.bias,ve.shadowNormalBias=xe.normalBias,ve.shadowRadius=xe.radius,ve.shadowMapSize=xe.mapSize,n.directionalShadow[v]=ve,n.directionalShadowMap[v]=Me,n.directionalShadowMatrix[v]=z.shadow.matrix,I++}n.directional[v]=ce,v++}else if(z.isSpotLight){let ce=e.get(z);ce.position.setFromMatrixPosition(z.matrixWorld),ce.color.copy(ne).multiplyScalar(oe),ce.distance=le,ce.coneCos=Math.cos(z.angle),ce.penumbraCos=Math.cos(z.angle*(1-z.penumbra)),ce.decay=z.decay,n.spot[R]=ce;let xe=z.shadow;if(z.map&&(n.spotLightMap[b]=z.map,b++,xe.updateMatrices(z),z.castShadow&&C++),n.spotLightMatrix[R]=xe.matrix,z.castShadow){let ve=t.get(z);ve.shadowIntensity=xe.intensity,ve.shadowBias=xe.bias,ve.shadowNormalBias=xe.normalBias,ve.shadowRadius=xe.radius,ve.shadowMapSize=xe.mapSize,n.spotShadow[R]=ve,n.spotShadowMap[R]=Me,F++}R++}else if(z.isRectAreaLight){let ce=e.get(z);ce.color.copy(ne).multiplyScalar(oe),ce.halfWidth.set(z.width*.5,0,0),ce.halfHeight.set(0,z.height*.5,0),n.rectArea[D]=ce,D++}else if(z.isPointLight){let ce=e.get(z);if(ce.color.copy(z.color).multiplyScalar(z.intensity),ce.distance=z.distance,ce.decay=z.decay,z.castShadow){let xe=z.shadow,ve=t.get(z);ve.shadowIntensity=xe.intensity,ve.shadowBias=xe.bias,ve.shadowNormalBias=xe.normalBias,ve.shadowRadius=xe.radius,ve.shadowMapSize=xe.mapSize,ve.shadowCameraNear=xe.camera.near,ve.shadowCameraFar=xe.camera.far,n.pointShadow[m]=ve,n.pointShadowMap[m]=Me,n.pointShadowMatrix[m]=z.shadow.matrix,P++}n.point[m]=ce,m++}else if(z.isHemisphereLight){let ce=e.get(z);ce.skyColor.copy(z.color).multiplyScalar(oe),ce.groundColor.copy(z.groundColor).multiplyScalar(oe),n.hemi[E]=ce,E++}}D>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=De.LTC_FLOAT_1,n.rectAreaLTC2=De.LTC_FLOAT_2):(n.rectAreaLTC1=De.LTC_HALF_1,n.rectAreaLTC2=De.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=_,n.ambient[2]=u;let G=n.hash;(G.sunLength!==g||G.directionalLength!==v||G.pointLength!==m||G.spotLength!==R||G.rectAreaLength!==D||G.hemiLength!==E||G.numSunShadows!==M||G.numDirectionalShadows!==I||G.numPointShadows!==P||G.numSpotShadows!==F||G.numSpotMaps!==b||G.numLightProbes!==U)&&(n.sun.length=g,n.directional.length=v,n.spot.length=R,n.rectArea.length=D,n.point.length=m,n.hemi.length=E,n.sunShadow.length=M,n.sunShadowMap.length=M,n.sunShadowMatrix.length=w,n.sunShadowCascade.length=w,n.directionalShadow.length=I,n.directionalShadowMap.length=I,n.directionalShadowMatrix.length=I,n.pointShadow.length=P,n.pointShadowMap.length=P,n.pointShadowMatrix.length=P,n.spotShadow.length=F,n.spotShadowMap.length=F,n.spotLightMatrix.length=F+b-C,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=U,G.sunLength=g,G.directionalLength=v,G.pointLength=m,G.spotLength=R,G.rectAreaLength=D,G.hemiLength=E,G.numSunShadows=M,G.numDirectionalShadows=I,G.numPointShadows=P,G.numSpotShadows=F,G.numSpotMaps=b,G.numLightProbes=U,n.version=Nx++)}function c(h,d){let _=0,u=0,g=0,M=0,w=0,v=0,m=d.matrixWorldInverse;for(let R=0,D=h.length;R<D;R++){let E=h[R];if(E.isSunLight){let I=n.sun[_];I.direction.setFromMatrixPosition(E.matrixWorld),I.direction.transformDirection(m),_++}else if(E.isDirectionalLight){let I=n.directional[u];I.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(m),u++}else if(E.isSpotLight){let I=n.spot[M];I.position.setFromMatrixPosition(E.matrixWorld),I.position.applyMatrix4(m),I.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(m),M++}else if(E.isRectAreaLight){let I=n.rectArea[w];I.position.setFromMatrixPosition(E.matrixWorld),I.position.applyMatrix4(m),a.identity(),r.copy(E.matrixWorld),r.premultiply(m),a.extractRotation(r),I.halfWidth.set(E.width*.5,0,0),I.halfHeight.set(0,E.height*.5,0),I.halfWidth.applyMatrix4(a),I.halfHeight.applyMatrix4(a),w++}else if(E.isPointLight){let I=n.point[g];I.position.setFromMatrixPosition(E.matrixWorld),I.position.applyMatrix4(m),g++}else if(E.isHemisphereLight){let I=n.hemi[v];I.direction.setFromMatrixPosition(E.matrixWorld),I.direction.transformDirection(m),v++}}}return{setup:o,setupView:c,state:n}}function ff(i){let e=new Fx(i),t=[],n=[],s=[];function r(u){_.camera=u,t.length=0,n.length=0,s.length=0}function a(u){t.push(u)}function o(u){n.push(u)}function c(u){s.push(u)}function h(){e.setup(t)}function d(u){e.setupView(t,u)}let _={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:_,setupLights:h,setupLightsView:d,pushLight:a,pushShadow:o,pushLightProbeGrid:c}}function Ox(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new ff(i),e.set(s,[o])):r>=a.length?(o=new ff(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Bx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,kx=`uniform sampler2D shadow_pass;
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
}`,zx=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],Vx=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],pf=new Vt,Fa=new N,qh=new N;function Gx(i,e,t){let n=new br,s=new Ve,r=new Ve,a=new jt,o=new tl,c=new nl,h={},d=t.maxTextureSize,_={[vs]:wn,[wn]:vs,[Zn]:Zn},u=new pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ve},radius:{value:4}},vertexShader:Bx,fragmentShader:kx}),g=u.clone();g.defines.HORIZONTAL_PASS=1;let M=new It;M.setAttribute("position",new ni(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let w=new lt(M,u),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Aa;let m=this.type;this.render=function(P,F,b){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||P.length===0)return;this.type===od&&(Qe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Aa);let C=i.getRenderTarget(),U=i.getActiveCubeFace(),G=i.getActiveMipmapLevel(),q=i.state;q.setBlending(Bi),q.buffers.depth.getReversed()===!0?q.buffers.color.setClear(0,0,0,0):q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let K=m!==this.type;K&&F.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(ne=>ne.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,ne=P.length;z<ne;z++){let oe=P[z],le=oe.shadow;if(le===void 0){Qe("WebGLShadowMap:",oe,"has no shadow.");continue}if(le.autoUpdate===!1&&le.needsUpdate===!1)continue;s.copy(le.mapSize);let Me=le.getFrameExtents();s.multiply(Me),r.copy(le.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/Me.x),s.x=r.x*Me.x,le.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/Me.y),s.y=r.y*Me.y,le.mapSize.y=r.y));let ce=i.state.buffers.depth.getReversed();if(le.camera._reversedDepth=ce,le.map===null||K===!0){if(le.map!==null&&(le.map.depthTexture!==null&&(le.map.depthTexture.dispose(),le.map.depthTexture=null),le.map.dispose()),this.type===Pr){if(oe.isPointLight){Qe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}le.map=new qn(s.x,s.y,{format:ws,type:Ei,minFilter:Tn,magFilter:Tn,generateMipmaps:!1}),le.map.texture.name=oe.name+".shadowMap",le.map.depthTexture=new ds(s.x,s.y,Ai),le.map.depthTexture.name=oe.name+".shadowMapDepth",le.map.depthTexture.format=Ni,le.map.depthTexture.compareFunction=null,le.map.depthTexture.minFilter=bn,le.map.depthTexture.magFilter=bn}else oe.isPointLight?(le.map=new cc(s.x),le.map.depthTexture=new Yo(s.x,Ti)):(le.map=new qn(s.x,s.y),le.map.depthTexture=new ds(s.x,s.y,Ti)),le.map.depthTexture.name=oe.name+".shadowMap",le.map.depthTexture.format=Ni,this.type===Aa?(le.map.depthTexture.compareFunction=ce?rc:sc,le.map.depthTexture.minFilter=Tn,le.map.depthTexture.magFilter=Tn):(le.map.depthTexture.compareFunction=null,le.map.depthTexture.minFilter=bn,le.map.depthTexture.magFilter=bn);le.camera.updateProjectionMatrix()}le.map.isWebGLCubeRenderTarget!==!0&&(le.map.width!==s.x||le.map.height!==s.y)&&le.map.setSize(s.x,s.y);let xe=le.map.isWebGLCubeRenderTarget?6:le.getViewportCount();oe.isPointLight!==!0&&le.updateMatrices(oe,b);for(let ve=0;ve<xe;ve++){let fe=le.getCamera(ve);if(oe.isPointLight){let Ge=le.camera,Tt=le.matrix,_t=oe.distance||Ge.far;_t!==Ge.far&&(Ge.far=_t,Ge.updateProjectionMatrix()),Fa.setFromMatrixPosition(oe.matrixWorld),Ge.position.copy(Fa),qh.copy(Ge.position),qh.add(zx[ve]),Ge.up.copy(Vx[ve]),Ge.lookAt(qh),Ge.updateMatrixWorld(),Tt.makeTranslation(-Fa.x,-Fa.y,-Fa.z),pf.multiplyMatrices(Ge.projectionMatrix,Ge.matrixWorldInverse),le._frustum.setFromProjectionMatrix(pf,Ge.coordinateSystem,Ge.reversedDepth)}if(le.map.isWebGLCubeRenderTarget)i.setRenderTarget(le.map,ve),i.clear();else{ve===0&&(i.setRenderTarget(le.map),i.clear());let Ge=le.getViewport(ve);a.set(r.x*Ge.x,r.y*Ge.y,r.x*Ge.z,r.y*Ge.w),q.viewport(a)}n=le.getFrustum(ve),E(F,b,fe,oe,this.type)}le.isPointLightShadow!==!0&&this.type===Pr&&R(le,b),le.needsUpdate=!1}m=this.type,v.needsUpdate=!1,i.setRenderTarget(C,U,G)};function R(P,F){let b=e.update(w);u.defines.VSM_SAMPLES!==P.blurSamples&&(u.defines.VSM_SAMPLES=P.blurSamples,g.defines.VSM_SAMPLES=P.blurSamples,u.needsUpdate=!0,g.needsUpdate=!0),P.mapPass===null?P.mapPass=new qn(s.x,s.y,{format:ws,type:Ei}):(P.mapPass.width!==P.map.width||P.mapPass.height!==P.map.height)&&P.mapPass.setSize(P.map.width,P.map.height),u.uniforms.shadow_pass.value=P.map.depthTexture,u.uniforms.resolution.value.set(P.map.width,P.map.height),u.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(F,null,b,u,w,null),g.uniforms.shadow_pass.value=P.mapPass.texture,g.uniforms.resolution.value.set(P.map.width,P.map.height),g.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(F,null,b,g,w,null)}function D(P,F,b,C){let U=null,G=b.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(G!==void 0)U=G;else if(U=b.isPointLight===!0?c:o,i.localClippingEnabled&&F.clipShadows===!0&&Array.isArray(F.clippingPlanes)&&F.clippingPlanes.length!==0||F.displacementMap&&F.displacementScale!==0||F.alphaMap&&F.alphaTest>0||F.map&&F.alphaTest>0||F.alphaToCoverage===!0){let q=U.uuid,K=F.uuid,z=h[q];z===void 0&&(z={},h[q]=z);let ne=z[K];ne===void 0&&(ne=U.clone(),z[K]=ne,F.addEventListener("dispose",I)),U=ne}if(U.visible=F.visible,U.wireframe=F.wireframe,C===Pr?U.side=F.shadowSide!==null?F.shadowSide:F.side:U.side=F.shadowSide!==null?F.shadowSide:_[F.side],U.alphaMap=F.alphaMap,U.alphaTest=F.alphaToCoverage===!0?.5:F.alphaTest,U.map=F.map,U.clipShadows=F.clipShadows,U.clippingPlanes=F.clippingPlanes,U.clipIntersection=F.clipIntersection,U.displacementMap=F.displacementMap,U.displacementScale=F.displacementScale,U.displacementBias=F.displacementBias,U.wireframeLinewidth=F.wireframeLinewidth,U.linewidth=F.linewidth,b.isPointLight===!0&&U.isMeshDistanceMaterial===!0){let q=i.properties.get(U);q.light=b}return U}function E(P,F,b,C,U){if(P.visible===!1)return;if(P.layers.test(F.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&U===Pr)&&(!P.frustumCulled||P.intersectsFrustum(n))){P.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,P.matrixWorld);let K=e.update(P),z=P.material;if(Array.isArray(z)){let ne=K.groups;for(let oe=0,le=ne.length;oe<le;oe++){let Me=ne[oe],ce=z[Me.materialIndex];if(ce&&ce.visible){let xe=D(P,ce,C,U);P.onBeforeShadow(i,P,F,b,K,xe,Me),i.renderBufferDirect(b,null,K,xe,P,Me),P.onAfterShadow(i,P,F,b,K,xe,Me)}}}else if(z.visible){let ne=D(P,z,C,U);P.onBeforeShadow(i,P,F,b,K,ne,null),i.renderBufferDirect(b,null,K,ne,P,null),P.onAfterShadow(i,P,F,b,K,ne,null)}}let q=P.children;for(let K=0,z=q.length;K<z;K++)E(q[K],F,b,C,U)}function I(P){P.target.removeEventListener("dispose",I);for(let b in h){let C=h[b],U=P.target.uuid;U in C&&(C[U].dispose(),delete C[U])}}}function Hx(i,e){function t(){let V=!1,Ee=new jt,de=null,Ce=new jt(0,0,0,0);return{setMask:function(Ne){de!==Ne&&!V&&(i.colorMask(Ne,Ne,Ne,Ne),de=Ne)},setLocked:function(Ne){V=Ne},setClear:function(Ne,ye,$e,We,Ot){Ot===!0&&(Ne*=We,ye*=We,$e*=We),Ee.set(Ne,ye,$e,We),Ce.equals(Ee)===!1&&(i.clearColor(Ne,ye,$e,We),Ce.copy(Ee))},reset:function(){V=!1,de=null,Ce.set(-1,0,0,0)}}}function n(){let V=!1,Ee=!1,de=null,Ce=null,Ne=null;return{setReversed:function(ye){if(Ee!==ye){let $e=e.get("EXT_clip_control");ye?$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.ZERO_TO_ONE_EXT):$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.NEGATIVE_ONE_TO_ONE_EXT),Ee=ye;let We=Ne;Ne=null,this.setClear(We)}},getReversed:function(){return Ee},setTest:function(ye){ye?ge(i.DEPTH_TEST):Be(i.DEPTH_TEST)},setMask:function(ye){de!==ye&&!V&&(i.depthMask(ye),de=ye)},setFunc:function(ye){if(Ee&&(ye=Vd[ye]),Ce!==ye){switch(ye){case Ro:i.depthFunc(i.NEVER);break;case Po:i.depthFunc(i.ALWAYS);break;case Io:i.depthFunc(i.LESS);break;case gr:i.depthFunc(i.LEQUAL);break;case Lo:i.depthFunc(i.EQUAL);break;case Do:i.depthFunc(i.GEQUAL);break;case No:i.depthFunc(i.GREATER);break;case Uo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ce=ye}},setLocked:function(ye){V=ye},setClear:function(ye){Ne!==ye&&(Ne=ye,Ee&&(ye=1-ye),i.clearDepth(ye))},reset:function(){V=!1,de=null,Ce=null,Ne=null,Ee=!1}}}function s(){let V=!1,Ee=null,de=null,Ce=null,Ne=null,ye=null,$e=null,We=null,Ot=null;return{setTest:function(Rt){V||(Rt?ge(i.STENCIL_TEST):Be(i.STENCIL_TEST))},setMask:function(Rt){Ee!==Rt&&!V&&(i.stencilMask(Rt),Ee=Rt)},setFunc:function(Rt,zn,Kn){(de!==Rt||Ce!==zn||Ne!==Kn)&&(i.stencilFunc(Rt,zn,Kn),de=Rt,Ce=zn,Ne=Kn)},setOp:function(Rt,zn,Kn){(ye!==Rt||$e!==zn||We!==Kn)&&(i.stencilOp(Rt,zn,Kn),ye=Rt,$e=zn,We=Kn)},setLocked:function(Rt){V=Rt},setClear:function(Rt){Ot!==Rt&&(i.clearStencil(Rt),Ot=Rt)},reset:function(){V=!1,Ee=null,de=null,Ce=null,Ne=null,ye=null,$e=null,We=null,Ot=null}}}let r=new t,a=new n,o=new s,c=new WeakMap,h=new WeakMap,d={},_={},u={},g=new WeakMap,M=[],w=null,v=!1,m=null,R=null,D=null,E=null,I=null,P=null,F=null,b=new je(0,0,0),C=0,U=!1,G=null,q=null,K=null,z=null,ne=null,oe=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),le=!1,Me=0,ce=i.getParameter(i.VERSION);ce.indexOf("WebGL")!==-1?(Me=parseFloat(/^WebGL (\d)/.exec(ce)[1]),le=Me>=1):ce.indexOf("OpenGL ES")!==-1&&(Me=parseFloat(/^OpenGL ES (\d)/.exec(ce)[1]),le=Me>=2);let xe=null,ve={},fe=i.getParameter(i.SCISSOR_BOX),Ge=i.getParameter(i.VIEWPORT),Tt=new jt().fromArray(fe),_t=new jt().fromArray(Ge);function At(V,Ee,de,Ce){let Ne=new Uint8Array(4),ye=i.createTexture();i.bindTexture(V,ye),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let $e=0;$e<de;$e++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(Ee,0,i.RGBA,1,1,Ce,0,i.RGBA,i.UNSIGNED_BYTE,Ne):i.texImage2D(Ee+$e,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ne);return ye}let he={};he[i.TEXTURE_2D]=At(i.TEXTURE_2D,i.TEXTURE_2D,1),he[i.TEXTURE_CUBE_MAP]=At(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),he[i.TEXTURE_2D_ARRAY]=At(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),he[i.TEXTURE_3D]=At(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(i.DEPTH_TEST),a.setFunc(gr),Ue(!1),Dt(ch),ge(i.CULL_FACE),Mt(Bi);function ge(V){d[V]!==!0&&(i.enable(V),d[V]=!0)}function Be(V){d[V]!==!1&&(i.disable(V),d[V]=!1)}function Ke(V,Ee){return u[V]!==Ee?(i.bindFramebuffer(V,Ee),u[V]=Ee,V===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Ee),V===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Ee),!0):!1}function Oe(V,Ee){let de=M,Ce=!1;if(V){de=g.get(Ee),de===void 0&&(de=[],g.set(Ee,de));let Ne=V.textures;if(de.length!==Ne.length||de[0]!==i.COLOR_ATTACHMENT0){for(let ye=0,$e=Ne.length;ye<$e;ye++)de[ye]=i.COLOR_ATTACHMENT0+ye;de.length=Ne.length,Ce=!0}}else de[0]!==i.BACK&&(de[0]=i.BACK,Ce=!0);Ce&&i.drawBuffers(de)}function ct(V){return w!==V?(i.useProgram(V),w=V,!0):!1}let rt={[Os]:i.FUNC_ADD,[cd]:i.FUNC_SUBTRACT,[hd]:i.FUNC_REVERSE_SUBTRACT};rt[ud]=i.MIN,rt[dd]=i.MAX;let tt={[fd]:i.ZERO,[pd]:i.ONE,[md]:i.SRC_COLOR,[dh]:i.SRC_ALPHA,[Md]:i.SRC_ALPHA_SATURATE,[vd]:i.DST_COLOR,[_d]:i.DST_ALPHA,[gd]:i.ONE_MINUS_SRC_COLOR,[fh]:i.ONE_MINUS_SRC_ALPHA,[yd]:i.ONE_MINUS_DST_COLOR,[xd]:i.ONE_MINUS_DST_ALPHA,[Sd]:i.CONSTANT_COLOR,[bd]:i.ONE_MINUS_CONSTANT_COLOR,[wd]:i.CONSTANT_ALPHA,[Td]:i.ONE_MINUS_CONSTANT_ALPHA};function Mt(V,Ee,de,Ce,Ne,ye,$e,We,Ot,Rt){if(V===Bi){v===!0&&(Be(i.BLEND),v=!1);return}if(v===!1&&(ge(i.BLEND),v=!0),V!==ld){if(V!==m||Rt!==U){if((R!==Os||I!==Os)&&(i.blendEquation(i.FUNC_ADD),R=Os,I=Os),Rt)switch(V){case ys:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Kt:i.blendFunc(i.ONE,i.ONE);break;case hh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case uh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:it("WebGLState: Invalid blending: ",V);break}else switch(V){case ys:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Kt:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case hh:it("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case uh:it("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:it("WebGLState: Invalid blending: ",V);break}D=null,E=null,P=null,F=null,b.set(0,0,0),C=0,m=V,U=Rt}return}Ne=Ne||Ee,ye=ye||de,$e=$e||Ce,(Ee!==R||Ne!==I)&&(i.blendEquationSeparate(rt[Ee],rt[Ne]),R=Ee,I=Ne),(de!==D||Ce!==E||ye!==P||$e!==F)&&(i.blendFuncSeparate(tt[de],tt[Ce],tt[ye],tt[$e]),D=de,E=Ce,P=ye,F=$e),(We.equals(b)===!1||Ot!==C)&&(i.blendColor(We.r,We.g,We.b,Ot),b.copy(We),C=Ot),m=V,U=!1}function Ct(V,Ee){V.side===Zn?Be(i.CULL_FACE):ge(i.CULL_FACE);let de=V.side===wn;Ee&&(de=!de),Ue(de),V.blending===ys&&V.transparent===!1?Mt(Bi):Mt(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);let Ce=V.stencilWrite;o.setTest(Ce),Ce&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),Nt(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):Be(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ue(V){G!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),G=V)}function Dt(V){V!==rd?(ge(i.CULL_FACE),V!==q&&(V===ch?i.cullFace(i.BACK):V===ad?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Be(i.CULL_FACE),q=V}function en(V){V!==K&&(le&&i.lineWidth(V),K=V)}function Nt(V,Ee,de){V?(ge(i.POLYGON_OFFSET_FILL),(z!==Ee||ne!==de)&&(z=Ee,ne=de,a.getReversed()&&(Ee=-Ee),i.polygonOffset(Ee,de))):Be(i.POLYGON_OFFSET_FILL)}function Bt(V){V?ge(i.SCISSOR_TEST):Be(i.SCISSOR_TEST)}function on(V){V===void 0&&(V=i.TEXTURE0+oe-1),xe!==V&&(i.activeTexture(V),xe=V)}function H(V,Ee,de){de===void 0&&(xe===null?de=i.TEXTURE0+oe-1:de=xe);let Ce=ve[de];Ce===void 0&&(Ce={type:void 0,texture:void 0},ve[de]=Ce),(Ce.type!==V||Ce.texture!==Ee)&&(xe!==de&&(i.activeTexture(de),xe=de),i.bindTexture(V,Ee||he[V]),Ce.type=V,Ce.texture=Ee)}function mn(){let V=ve[xe];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function Et(){try{i.compressedTexImage2D(...arguments)}catch(V){it("WebGLState:",V)}}function L(){try{i.compressedTexImage3D(...arguments)}catch(V){it("WebGLState:",V)}}function y(){try{i.texSubImage2D(...arguments)}catch(V){it("WebGLState:",V)}}function Z(){try{i.texSubImage3D(...arguments)}catch(V){it("WebGLState:",V)}}function Q(){try{i.compressedTexSubImage2D(...arguments)}catch(V){it("WebGLState:",V)}}function ae(){try{i.compressedTexSubImage3D(...arguments)}catch(V){it("WebGLState:",V)}}function be(){try{i.texStorage2D(...arguments)}catch(V){it("WebGLState:",V)}}function Te(){try{i.texStorage3D(...arguments)}catch(V){it("WebGLState:",V)}}function re(){try{i.texImage2D(...arguments)}catch(V){it("WebGLState:",V)}}function me(){try{i.texImage3D(...arguments)}catch(V){it("WebGLState:",V)}}function Se(V){return _[V]!==void 0?_[V]:i.getParameter(V)}function qe(V,Ee){_[V]!==Ee&&(i.pixelStorei(V,Ee),_[V]=Ee)}function Re(V){Tt.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),Tt.copy(V))}function Ae(V){_t.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),_t.copy(V))}function Ye(V,Ee){let de=h.get(Ee);de===void 0&&(de=new WeakMap,h.set(Ee,de));let Ce=de.get(V);Ce===void 0&&(Ce=i.getUniformBlockIndex(Ee,V.name),de.set(V,Ce))}function Ze(V,Ee){let Ce=h.get(Ee).get(V);c.get(Ee)!==Ce&&(i.uniformBlockBinding(Ee,Ce,V.__bindingPointIndex),c.set(Ee,Ce))}function nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),d={},_={},xe=null,ve={},u={},g=new WeakMap,M=[],w=null,v=!1,m=null,R=null,D=null,E=null,I=null,P=null,F=null,b=new je(0,0,0),C=0,U=!1,G=null,q=null,K=null,z=null,ne=null,Tt.set(0,0,i.canvas.width,i.canvas.height),_t.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ge,disable:Be,bindFramebuffer:Ke,drawBuffers:Oe,useProgram:ct,setBlending:Mt,setMaterial:Ct,setFlipSided:Ue,setCullFace:Dt,setLineWidth:en,setPolygonOffset:Nt,setScissorTest:Bt,activeTexture:on,bindTexture:H,unbindTexture:mn,compressedTexImage2D:Et,compressedTexImage3D:L,texImage2D:re,texImage3D:me,pixelStorei:qe,getParameter:Se,updateUBOMapping:Ye,uniformBlockBinding:Ze,texStorage2D:be,texStorage3D:Te,texSubImage2D:y,texSubImage3D:Z,compressedTexSubImage2D:Q,compressedTexSubImage3D:ae,scissor:Re,viewport:Ae,reset:nt}}function Wx(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new Ve,d=new WeakMap,_=new Set,u,g=new WeakMap,M=!1;try{M=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function w(L,y){return M?new OffscreenCanvas(L,y):xr("canvas")}function v(L,y,Z){let Q=1,ae=Et(L);if((ae.width>Z||ae.height>Z)&&(Q=Z/Math.max(ae.width,ae.height)),Q<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let be=Math.floor(Q*ae.width),Te=Math.floor(Q*ae.height);u===void 0&&(u=w(be,Te));let re=y?w(be,Te):u;return re.width=be,re.height=Te,re.getContext("2d").drawImage(L,0,0,be,Te),Qe("WebGLRenderer: Texture has been resized from ("+ae.width+"x"+ae.height+") to ("+be+"x"+Te+")."),re}else return"data"in L&&Qe("WebGLRenderer: Image in DataTexture is too big ("+ae.width+"x"+ae.height+")."),L;return L}function m(L){return L.generateMipmaps}function R(L){i.generateMipmap(L)}function D(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(L,y,Z,Q,ae,be=!1){if(L!==null){if(i[L]!==void 0)return i[L];Qe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Te;Q&&(Te=e.get("EXT_texture_norm16"),Te||Qe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let re=y;if(y===i.RED&&(Z===i.FLOAT&&(re=i.R32F),Z===i.HALF_FLOAT&&(re=i.R16F),Z===i.UNSIGNED_BYTE&&(re=i.R8),Z===i.UNSIGNED_SHORT&&Te&&(re=Te.R16_EXT),Z===i.SHORT&&Te&&(re=Te.R16_SNORM_EXT)),y===i.RED_INTEGER&&(Z===i.UNSIGNED_BYTE&&(re=i.R8UI),Z===i.UNSIGNED_SHORT&&(re=i.R16UI),Z===i.UNSIGNED_INT&&(re=i.R32UI),Z===i.BYTE&&(re=i.R8I),Z===i.SHORT&&(re=i.R16I),Z===i.INT&&(re=i.R32I)),y===i.RG&&(Z===i.FLOAT&&(re=i.RG32F),Z===i.HALF_FLOAT&&(re=i.RG16F),Z===i.UNSIGNED_BYTE&&(re=i.RG8),Z===i.UNSIGNED_SHORT&&Te&&(re=Te.RG16_EXT),Z===i.SHORT&&Te&&(re=Te.RG16_SNORM_EXT)),y===i.RG_INTEGER&&(Z===i.UNSIGNED_BYTE&&(re=i.RG8UI),Z===i.UNSIGNED_SHORT&&(re=i.RG16UI),Z===i.UNSIGNED_INT&&(re=i.RG32UI),Z===i.BYTE&&(re=i.RG8I),Z===i.SHORT&&(re=i.RG16I),Z===i.INT&&(re=i.RG32I)),y===i.RGB_INTEGER&&(Z===i.UNSIGNED_BYTE&&(re=i.RGB8UI),Z===i.UNSIGNED_SHORT&&(re=i.RGB16UI),Z===i.UNSIGNED_INT&&(re=i.RGB32UI),Z===i.BYTE&&(re=i.RGB8I),Z===i.SHORT&&(re=i.RGB16I),Z===i.INT&&(re=i.RGB32I)),y===i.RGBA_INTEGER&&(Z===i.UNSIGNED_BYTE&&(re=i.RGBA8UI),Z===i.UNSIGNED_SHORT&&(re=i.RGBA16UI),Z===i.UNSIGNED_INT&&(re=i.RGBA32UI),Z===i.BYTE&&(re=i.RGBA8I),Z===i.SHORT&&(re=i.RGBA16I),Z===i.INT&&(re=i.RGBA32I)),y===i.RGB&&(Z===i.UNSIGNED_SHORT&&Te&&(re=Te.RGB16_EXT),Z===i.SHORT&&Te&&(re=Te.RGB16_SNORM_EXT),Z===i.UNSIGNED_INT_5_9_9_9_REV&&(re=i.RGB9_E5),Z===i.UNSIGNED_INT_10F_11F_11F_REV&&(re=i.R11F_G11F_B10F)),y===i.RGBA){let me=be?sa:yt.getTransfer(ae);Z===i.FLOAT&&(re=i.RGBA32F),Z===i.HALF_FLOAT&&(re=i.RGBA16F),Z===i.UNSIGNED_BYTE&&(re=me===Ft?i.SRGB8_ALPHA8:i.RGBA8),Z===i.UNSIGNED_SHORT&&Te&&(re=Te.RGBA16_EXT),Z===i.SHORT&&Te&&(re=Te.RGBA16_SNORM_EXT),Z===i.UNSIGNED_SHORT_4_4_4_4&&(re=i.RGBA4),Z===i.UNSIGNED_SHORT_5_5_5_1&&(re=i.RGB5_A1)}return(re===i.R16F||re===i.R32F||re===i.RG16F||re===i.RG32F||re===i.RGBA16F||re===i.RGBA32F)&&e.get("EXT_color_buffer_float"),re}function I(L,y){let Z;return L?y===null||y===Ti||y===Lr?Z=i.DEPTH24_STENCIL8:y===Ai?Z=i.DEPTH32F_STENCIL8:y===Ir&&(Z=i.DEPTH24_STENCIL8,Qe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Ti||y===Lr?Z=i.DEPTH_COMPONENT24:y===Ai?Z=i.DEPTH_COMPONENT32F:y===Ir&&(Z=i.DEPTH_COMPONENT16),Z}function P(L,y){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==bn&&L.minFilter!==Tn?Math.log2(Math.max(y.width,y.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?y.mipmaps.length:1}function F(L){let y=L.target;y.removeEventListener("dispose",F),C(y),y.isVideoTexture&&d.delete(y),y.isHTMLTexture&&_.delete(y)}function b(L){let y=L.target;y.removeEventListener("dispose",b),G(y)}function C(L){let y=n.get(L);if(y.__webglInit===void 0)return;let Z=L.source,Q=g.get(Z);if(Q){let ae=Q[y.__cacheKey];ae.usedTimes--,ae.usedTimes===0&&U(L),Object.keys(Q).length===0&&g.delete(Z)}n.remove(L)}function U(L){let y=n.get(L);i.deleteTexture(y.__webglTexture);let Z=L.source,Q=g.get(Z);delete Q[y.__cacheKey],a.memory.textures--}function G(L){let y=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(y.__webglFramebuffer[Q]))for(let ae=0;ae<y.__webglFramebuffer[Q].length;ae++)i.deleteFramebuffer(y.__webglFramebuffer[Q][ae]);else i.deleteFramebuffer(y.__webglFramebuffer[Q]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[Q])}else{if(Array.isArray(y.__webglFramebuffer))for(let Q=0;Q<y.__webglFramebuffer.length;Q++)i.deleteFramebuffer(y.__webglFramebuffer[Q]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Q=0;Q<y.__webglColorRenderbuffer.length;Q++)y.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[Q]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let Z=L.textures;for(let Q=0,ae=Z.length;Q<ae;Q++){let be=n.get(Z[Q]);be.__webglTexture&&(i.deleteTexture(be.__webglTexture),a.memory.textures--),n.remove(Z[Q])}n.remove(L)}let q=0;function K(){q=0}function z(){return q}function ne(L){q=L}function oe(){let L=q;return L>=s.maxTextures&&Qe("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,L}function le(L){let y=[];return y.push(L.wrapS),y.push(L.wrapT),y.push(L.wrapR||0),y.push(L.magFilter),y.push(L.minFilter),y.push(L.anisotropy),y.push(L.internalFormat),y.push(L.format),y.push(L.type),y.push(L.generateMipmaps),y.push(L.premultiplyAlpha),y.push(L.flipY),y.push(L.unpackAlignment),y.push(L.colorSpace),y.join()}function Me(L,y){let Z=n.get(L);if(L.isVideoTexture&&H(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&Z.__version!==L.version){let Q=L.image;if(Q===null)Qe("WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)Qe("WebGLRenderer: Texture marked for update but image is incomplete");else{Be(Z,L,y);return}}else L.isExternalTexture&&(Z.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,Z.__webglTexture,i.TEXTURE0+y)}function ce(L,y){let Z=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Z.__version!==L.version){Be(Z,L,y);return}else L.isExternalTexture&&(Z.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,Z.__webglTexture,i.TEXTURE0+y)}function xe(L,y){let Z=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Z.__version!==L.version){Be(Z,L,y);return}t.bindTexture(i.TEXTURE_3D,Z.__webglTexture,i.TEXTURE0+y)}function ve(L,y){let Z=n.get(L);if(L.isCubeDepthTexture!==!0&&L.version>0&&Z.__version!==L.version){Ke(Z,L,y);return}t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture,i.TEXTURE0+y)}let fe={[Fo]:i.REPEAT,[Di]:i.CLAMP_TO_EDGE,[Oo]:i.MIRRORED_REPEAT},Ge={[bn]:i.NEAREST,[Cd]:i.NEAREST_MIPMAP_NEAREST,[Ca]:i.NEAREST_MIPMAP_LINEAR,[Tn]:i.LINEAR,[yl]:i.LINEAR_MIPMAP_NEAREST,[Ss]:i.LINEAR_MIPMAP_LINEAR},Tt={[Ld]:i.NEVER,[Od]:i.ALWAYS,[Dd]:i.LESS,[sc]:i.LEQUAL,[Nd]:i.EQUAL,[rc]:i.GEQUAL,[Ud]:i.GREATER,[Fd]:i.NOTEQUAL};function _t(L,y){if(y.type===Ai&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===Tn||y.magFilter===yl||y.magFilter===Ca||y.magFilter===Ss||y.minFilter===Tn||y.minFilter===yl||y.minFilter===Ca||y.minFilter===Ss)&&Qe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,fe[y.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,fe[y.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,fe[y.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,Ge[y.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,Ge[y.minFilter]),y.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,Tt[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===bn||y.minFilter!==Ca&&y.minFilter!==Ss||y.type===Ai&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let Z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(L,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function At(L,y){let Z=!1;L.__webglInit===void 0&&(L.__webglInit=!0,y.addEventListener("dispose",F));let Q=y.source,ae=g.get(Q);ae===void 0&&(ae={},g.set(Q,ae));let be=le(y);if(be!==L.__cacheKey){ae[be]===void 0&&(ae[be]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,Z=!0),ae[be].usedTimes++;let Te=ae[L.__cacheKey];Te!==void 0&&(ae[L.__cacheKey].usedTimes--,Te.usedTimes===0&&U(y)),L.__cacheKey=be,L.__webglTexture=ae[be].texture}return Z}function he(L,y,Z){return Math.floor(Math.floor(L/Z)/y)}function ge(L,y,Z,Q){let be=L.updateRanges;if(be.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,Z,Q,y.data);else{be.sort((qe,Re)=>qe.start-Re.start);let Te=0;for(let qe=1;qe<be.length;qe++){let Re=be[Te],Ae=be[qe],Ye=Re.start+Re.count,Ze=he(Ae.start,y.width,4),nt=he(Re.start,y.width,4);Ae.start<=Ye+1&&Ze===nt&&he(Ae.start+Ae.count-1,y.width,4)===Ze?Re.count=Math.max(Re.count,Ae.start+Ae.count-Re.start):(++Te,be[Te]=Ae)}be.length=Te+1;let re=t.getParameter(i.UNPACK_ROW_LENGTH),me=t.getParameter(i.UNPACK_SKIP_PIXELS),Se=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let qe=0,Re=be.length;qe<Re;qe++){let Ae=be[qe],Ye=Math.floor(Ae.start/4),Ze=Math.ceil(Ae.count/4),nt=Ye%y.width,V=Math.floor(Ye/y.width),Ee=Ze,de=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,nt),t.pixelStorei(i.UNPACK_SKIP_ROWS,V),t.texSubImage2D(i.TEXTURE_2D,0,nt,V,Ee,de,Z,Q,y.data)}L.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,re),t.pixelStorei(i.UNPACK_SKIP_PIXELS,me),t.pixelStorei(i.UNPACK_SKIP_ROWS,Se)}}function Be(L,y,Z){let Q=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Q=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Q=i.TEXTURE_3D);let ae=At(L,y),be=y.source;t.bindTexture(Q,L.__webglTexture,i.TEXTURE0+Z);let Te=n.get(be);if(be.version!==Te.__version||ae===!0){if(t.activeTexture(i.TEXTURE0+Z),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let de=yt.getPrimaries(yt.workingColorSpace),Ce=y.colorSpace===Ki?null:yt.getPrimaries(y.colorSpace),Ne=y.colorSpace===Ki||de===Ce?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ne)}t.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment);let me=v(y.image,!1,s.maxTextureSize);me=mn(y,me);let Se=r.convert(y.format,y.colorSpace),qe=r.convert(y.type),Re=E(y.internalFormat,Se,qe,y.normalized,y.colorSpace,y.isVideoTexture);_t(Q,y);let Ae,Ye=y.mipmaps,Ze=y.isVideoTexture!==!0,nt=Te.__version===void 0||ae===!0,V=be.dataReady,Ee=P(y,me);if(y.isDepthTexture)Re=I(y.format===bs,y.type),nt&&(Ze?t.texStorage2D(i.TEXTURE_2D,1,Re,me.width,me.height):t.texImage2D(i.TEXTURE_2D,0,Re,me.width,me.height,0,Se,qe,null));else if(y.isDataTexture)if(Ye.length>0){Ze&&nt&&t.texStorage2D(i.TEXTURE_2D,Ee,Re,Ye[0].width,Ye[0].height);for(let de=0,Ce=Ye.length;de<Ce;de++)Ae=Ye[de],Ze?V&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ae.width,Ae.height,Se,qe,Ae.data):t.texImage2D(i.TEXTURE_2D,de,Re,Ae.width,Ae.height,0,Se,qe,Ae.data);y.generateMipmaps=!1}else Ze?(nt&&t.texStorage2D(i.TEXTURE_2D,Ee,Re,me.width,me.height),V&&ge(y,me,Se,qe)):t.texImage2D(i.TEXTURE_2D,0,Re,me.width,me.height,0,Se,qe,me.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Ze&&nt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ee,Re,Ye[0].width,Ye[0].height,me.depth);for(let de=0,Ce=Ye.length;de<Ce;de++)if(Ae=Ye[de],y.format!==pi)if(Se!==null)if(Ze){if(V)if(y.layerUpdates.size>0){let Ne=Uh(Ae.width,Ae.height,y.format,y.type);for(let ye of y.layerUpdates){let $e=Ae.data.subarray(ye*Ne/Ae.data.BYTES_PER_ELEMENT,(ye+1)*Ne/Ae.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,ye,Ae.width,Ae.height,1,Se,$e)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,Ae.width,Ae.height,me.depth,Se,Ae.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,de,Re,Ae.width,Ae.height,me.depth,0,Ae.data,0,0);else Qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ze?V&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,Ae.width,Ae.height,me.depth,Se,qe,Ae.data):t.texImage3D(i.TEXTURE_2D_ARRAY,de,Re,Ae.width,Ae.height,me.depth,0,Se,qe,Ae.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{Ze&&nt&&t.texStorage2D(i.TEXTURE_2D,Ee,Re,Ye[0].width,Ye[0].height);for(let de=0,Ce=Ye.length;de<Ce;de++)Ae=Ye[de],y.format!==pi?Se!==null?Ze?V&&t.compressedTexSubImage2D(i.TEXTURE_2D,de,0,0,Ae.width,Ae.height,Se,Ae.data):t.compressedTexImage2D(i.TEXTURE_2D,de,Re,Ae.width,Ae.height,0,Ae.data):Qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ze?V&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ae.width,Ae.height,Se,qe,Ae.data):t.texImage2D(i.TEXTURE_2D,de,Re,Ae.width,Ae.height,0,Se,qe,Ae.data)}else if(y.isDataArrayTexture)if(Ze){if(nt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ee,Re,me.width,me.height,me.depth),V)if(y.layerUpdates.size>0){let de=Uh(me.width,me.height,y.format,y.type);for(let Ce of y.layerUpdates){let Ne=me.data.subarray(Ce*de/me.data.BYTES_PER_ELEMENT,(Ce+1)*de/me.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ce,me.width,me.height,1,Se,qe,Ne)}y.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,me.width,me.height,me.depth,Se,qe,me.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Re,me.width,me.height,me.depth,0,Se,qe,me.data);else if(y.isData3DTexture)Ze?(nt&&t.texStorage3D(i.TEXTURE_3D,Ee,Re,me.width,me.height,me.depth),V&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,me.width,me.height,me.depth,Se,qe,me.data)):t.texImage3D(i.TEXTURE_3D,0,Re,me.width,me.height,me.depth,0,Se,qe,me.data);else if(y.isFramebufferTexture){if(nt)if(Ze)t.texStorage2D(i.TEXTURE_2D,Ee,Re,me.width,me.height);else{let de=me.width,Ce=me.height;for(let Ne=0;Ne<Ee;Ne++)t.texImage2D(i.TEXTURE_2D,Ne,Re,de,Ce,0,Se,qe,null),de>>=1,Ce>>=1}}else if(y.isHTMLTexture){if("texElementImage2D"in i){let de=i.canvas;if(de.hasAttribute("layoutsubtree")||de.setAttribute("layoutsubtree","true"),me.parentNode!==de){de.appendChild(me),_.add(y),de.onpaint=Ce=>{let Ne=Ce.changedElements;for(let ye of _)Ne.includes(ye.image)&&(ye.needsUpdate=!0)},de.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,me);else{let Ne=i.RGBA,ye=i.RGBA,$e=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ne,ye,$e,me)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Ye.length>0){if(Ze&&nt){let de=Et(Ye[0]);t.texStorage2D(i.TEXTURE_2D,Ee,Re,de.width,de.height)}for(let de=0,Ce=Ye.length;de<Ce;de++)Ae=Ye[de],Ze?V&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Se,qe,Ae):t.texImage2D(i.TEXTURE_2D,de,Re,Se,qe,Ae);y.generateMipmaps=!1}else if(Ze){if(nt){let de=Et(me);t.texStorage2D(i.TEXTURE_2D,Ee,Re,de.width,de.height)}V&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Se,qe,me)}else t.texImage2D(i.TEXTURE_2D,0,Re,Se,qe,me);m(y)&&R(Q),Te.__version=be.version,y.onUpdate&&y.onUpdate(y)}L.__version=y.version}function Ke(L,y,Z){if(y.image.length!==6)return;let Q=At(L,y),ae=y.source;t.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+Z);let be=n.get(ae);if(ae.version!==be.__version||Q===!0){t.activeTexture(i.TEXTURE0+Z);let Te=yt.getPrimaries(yt.workingColorSpace),re=y.colorSpace===Ki?null:yt.getPrimaries(y.colorSpace),me=y.colorSpace===Ki||Te===re?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);let Se=y.isCompressedTexture||y.image[0].isCompressedTexture,qe=y.image[0]&&y.image[0].isDataTexture,Re=[];for(let ye=0;ye<6;ye++)!Se&&!qe?Re[ye]=v(y.image[ye],!0,s.maxCubemapSize):Re[ye]=qe?y.image[ye].image:y.image[ye],Re[ye]=mn(y,Re[ye]);let Ae=Re[0],Ye=r.convert(y.format,y.colorSpace),Ze=r.convert(y.type),nt=E(y.internalFormat,Ye,Ze,y.normalized,y.colorSpace),V=y.isVideoTexture!==!0,Ee=be.__version===void 0||Q===!0,de=ae.dataReady,Ce=P(y,Ae);_t(i.TEXTURE_CUBE_MAP,y);let Ne;if(Se){V&&Ee&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ce,nt,Ae.width,Ae.height);for(let ye=0;ye<6;ye++){Ne=Re[ye].mipmaps;for(let $e=0;$e<Ne.length;$e++){let We=Ne[$e];y.format!==pi?Ye!==null?V?de&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e,0,0,We.width,We.height,Ye,We.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e,nt,We.width,We.height,0,We.data):Qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e,0,0,We.width,We.height,Ye,Ze,We.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e,nt,We.width,We.height,0,Ye,Ze,We.data)}}}else{if(Ne=y.mipmaps,V&&Ee){Ne.length>0&&Ce++;let ye=Et(Re[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ce,nt,ye.width,ye.height)}for(let ye=0;ye<6;ye++)if(qe){V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,Re[ye].width,Re[ye].height,Ye,Ze,Re[ye].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,nt,Re[ye].width,Re[ye].height,0,Ye,Ze,Re[ye].data);for(let $e=0;$e<Ne.length;$e++){let Ot=Ne[$e].image[ye].image;V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e+1,0,0,Ot.width,Ot.height,Ye,Ze,Ot.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e+1,nt,Ot.width,Ot.height,0,Ye,Ze,Ot.data)}}else{V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,Ye,Ze,Re[ye]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,nt,Ye,Ze,Re[ye]);for(let $e=0;$e<Ne.length;$e++){let We=Ne[$e];V?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e+1,0,0,Ye,Ze,We.image[ye]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,$e+1,nt,Ye,Ze,We.image[ye])}}}m(y)&&R(i.TEXTURE_CUBE_MAP),be.__version=ae.version,y.onUpdate&&y.onUpdate(y)}L.__version=y.version}function Oe(L,y,Z,Q,ae,be){let Te=r.convert(Z.format,Z.colorSpace),re=r.convert(Z.type),me=E(Z.internalFormat,Te,re,Z.normalized,Z.colorSpace),Se=n.get(y),qe=n.get(Z);if(qe.__renderTarget=y,!Se.__hasExternalTextures){let Re=Math.max(1,y.width>>be),Ae=Math.max(1,y.height>>be);ae===i.TEXTURE_3D||ae===i.TEXTURE_2D_ARRAY?t.texImage3D(ae,be,me,Re,Ae,y.depth,0,Te,re,null):t.texImage2D(ae,be,me,Re,Ae,0,Te,re,null)}t.bindFramebuffer(i.FRAMEBUFFER,L),on(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Q,ae,qe.__webglTexture,0,Bt(y)):(ae===i.TEXTURE_2D||ae>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ae<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Q,ae,qe.__webglTexture,be),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ct(L,y,Z){if(i.bindRenderbuffer(i.RENDERBUFFER,L),y.depthBuffer){let Q=y.depthTexture,ae=Q&&Q.isDepthTexture?Q.type:null,be=I(y.stencilBuffer,ae),Te=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;on(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Bt(y),be,y.width,y.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt(y),be,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,be,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Te,i.RENDERBUFFER,L)}else{let Q=y.textures;for(let ae=0;ae<Q.length;ae++){let be=Q[ae],Te=r.convert(be.format,be.colorSpace),re=r.convert(be.type),me=E(be.internalFormat,Te,re,be.normalized,be.colorSpace);on(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Bt(y),me,y.width,y.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt(y),me,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,me,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function rt(L,y,Z){let Q=y.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,L),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ae=n.get(y.depthTexture);if(ae.__renderTarget=y,(!ae.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),Q){if(ae.__webglInit===void 0&&(ae.__webglInit=!0,y.depthTexture.addEventListener("dispose",F)),ae.__webglTexture===void 0){ae.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,ae.__webglTexture),_t(i.TEXTURE_CUBE_MAP,y.depthTexture);let Se=r.convert(y.depthTexture.format),qe=r.convert(y.depthTexture.type),Re;y.depthTexture.format===Ni?Re=i.DEPTH_COMPONENT24:y.depthTexture.format===bs&&(Re=i.DEPTH24_STENCIL8);for(let Ae=0;Ae<6;Ae++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,Re,y.width,y.height,0,Se,qe,null)}}else Me(y.depthTexture,0);let be=ae.__webglTexture,Te=Bt(y),re=Q?i.TEXTURE_CUBE_MAP_POSITIVE_X+Z:i.TEXTURE_2D,me=y.depthTexture.format===bs?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(y.depthTexture.format===Ni)on(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,re,be,0,Te):i.framebufferTexture2D(i.FRAMEBUFFER,me,re,be,0);else if(y.depthTexture.format===bs)on(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,re,be,0,Te):i.framebufferTexture2D(i.FRAMEBUFFER,me,re,be,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function tt(L){let y=n.get(L),Z=L.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==L.depthTexture){let Q=L.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),Q){let ae=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,Q.removeEventListener("dispose",ae)};Q.addEventListener("dispose",ae),y.__depthDisposeCallback=ae}y.__boundDepthTexture=Q}if(L.depthTexture&&!y.__autoAllocateDepthBuffer)if(Z)for(let Q=0;Q<6;Q++)rt(y.__webglFramebuffer[Q],L,Q);else{let Q=L.texture.mipmaps;Q&&Q.length>0?rt(y.__webglFramebuffer[0],L,0):rt(y.__webglFramebuffer,L,0)}else if(Z){y.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[Q]),y.__webglDepthbuffer[Q]===void 0)y.__webglDepthbuffer[Q]=i.createRenderbuffer(),ct(y.__webglDepthbuffer[Q],L,!1);else{let ae=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=y.__webglDepthbuffer[Q];i.bindRenderbuffer(i.RENDERBUFFER,be),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,be)}}else{let Q=L.texture.mipmaps;if(Q&&Q.length>0?t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),ct(y.__webglDepthbuffer,L,!1);else{let ae=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,be),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,be)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Mt(L,y,Z){let Q=n.get(L);y!==void 0&&Oe(Q.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Z!==void 0&&tt(L)}function Ct(L){let y=L.texture,Z=n.get(L),Q=n.get(y);L.addEventListener("dispose",b);let ae=L.textures,be=L.isWebGLCubeRenderTarget===!0,Te=ae.length>1;if(Te||(Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture()),Q.__version=y.version,a.memory.textures++),be){Z.__webglFramebuffer=[];for(let re=0;re<6;re++)if(y.mipmaps&&y.mipmaps.length>0){Z.__webglFramebuffer[re]=[];for(let me=0;me<y.mipmaps.length;me++)Z.__webglFramebuffer[re][me]=i.createFramebuffer()}else Z.__webglFramebuffer[re]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){Z.__webglFramebuffer=[];for(let re=0;re<y.mipmaps.length;re++)Z.__webglFramebuffer[re]=i.createFramebuffer()}else Z.__webglFramebuffer=i.createFramebuffer();if(Te)for(let re=0,me=ae.length;re<me;re++){let Se=n.get(ae[re]);Se.__webglTexture===void 0&&(Se.__webglTexture=i.createTexture(),a.memory.textures++)}if(L.samples>0&&on(L)===!1){Z.__webglMultisampledFramebuffer=i.createFramebuffer(),Z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let re=0;re<ae.length;re++){let me=ae[re];Z.__webglColorRenderbuffer[re]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Z.__webglColorRenderbuffer[re]);let Se=r.convert(me.format,me.colorSpace),qe=r.convert(me.type),Re=E(me.internalFormat,Se,qe,me.normalized,me.colorSpace,L.isXRRenderTarget===!0),Ae=Bt(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ae,Re,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,Z.__webglColorRenderbuffer[re])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(Z.__webglDepthRenderbuffer=i.createRenderbuffer(),ct(Z.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(be){t.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),_t(i.TEXTURE_CUBE_MAP,y);for(let re=0;re<6;re++)if(y.mipmaps&&y.mipmaps.length>0)for(let me=0;me<y.mipmaps.length;me++)Oe(Z.__webglFramebuffer[re][me],L,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,me);else Oe(Z.__webglFramebuffer[re],L,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);m(y)&&R(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Te){for(let re=0,me=ae.length;re<me;re++){let Se=ae[re],qe=n.get(Se),Re=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(Re=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Re,qe.__webglTexture),_t(Re,Se),Oe(Z.__webglFramebuffer,L,Se,i.COLOR_ATTACHMENT0+re,Re,0),m(Se)&&R(Re)}t.unbindTexture()}else{let re=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(re=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(re,Q.__webglTexture),_t(re,y),y.mipmaps&&y.mipmaps.length>0)for(let me=0;me<y.mipmaps.length;me++)Oe(Z.__webglFramebuffer[me],L,y,i.COLOR_ATTACHMENT0,re,me);else Oe(Z.__webglFramebuffer,L,y,i.COLOR_ATTACHMENT0,re,0);m(y)&&R(re),t.unbindTexture()}L.depthBuffer&&tt(L)}function Ue(L){let y=L.textures;for(let Z=0,Q=y.length;Z<Q;Z++){let ae=y[Z];if(m(ae)){let be=D(L),Te=n.get(ae).__webglTexture;t.bindTexture(be,Te),R(be),t.unbindTexture()}}}let Dt=[],en=[];function Nt(L){if(L.samples>0){if(on(L)===!1){let y=L.textures,Z=L.width,Q=L.height,ae=i.COLOR_BUFFER_BIT,be=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Te=n.get(L),re=y.length>1;if(re)for(let Se=0;Se<y.length;Se++)t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer);let me=L.texture.mipmaps;me&&me.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let Se=0;Se<y.length;Se++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(ae|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(ae|=i.STENCIL_BUFFER_BIT)),re){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Te.__webglColorRenderbuffer[Se]);let qe=n.get(y[Se]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,qe,0)}i.blitFramebuffer(0,0,Z,Q,0,0,Z,Q,ae,i.NEAREST),c===!0&&(Dt.length=0,en.length=0,Dt.push(i.COLOR_ATTACHMENT0+Se),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&(Dt.push(be),en.push(be),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,en)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Dt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),re)for(let Se=0;Se<y.length;Se++){t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,Te.__webglColorRenderbuffer[Se]);let qe=n.get(y[Se]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,qe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&c){let y=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Bt(L){return Math.min(s.maxSamples,L.samples)}function on(L){let y=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function H(L){let y=a.render.frame;d.get(L)!==y&&(d.set(L,y),L.update())}function mn(L,y){let Z=L.colorSpace,Q=L.format,ae=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||Z!==ia&&Z!==Ki&&(yt.getTransfer(Z)===Ft?(Q!==pi||ae!==$n)&&Qe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):it("WebGLTextures: Unsupported texture color space:",Z)),y}function Et(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(h.width=L.naturalWidth||L.width,h.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(h.width=L.displayWidth,h.height=L.displayHeight):(h.width=L.width,h.height=L.height),h}this.allocateTextureUnit=oe,this.resetTextureUnits=K,this.getTextureUnits=z,this.setTextureUnits=ne,this.setTexture2D=Me,this.setTexture2DArray=ce,this.setTexture3D=xe,this.setTextureCube=ve,this.rebindTextures=Mt,this.setupRenderTarget=Ct,this.updateRenderTargetMipmap=Ue,this.updateMultisampleRenderTarget=Nt,this.setupDepthRenderbuffer=tt,this.setupFrameBufferTexture=Oe,this.useMultisampledRTT=on,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Xx(i,e){function t(n,s=Ki){let r,a=yt.getTransfer(s);if(n===$n)return i.UNSIGNED_BYTE;if(n===Sl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===bl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===wh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Th)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Sh)return i.BYTE;if(n===bh)return i.SHORT;if(n===Ir)return i.UNSIGNED_SHORT;if(n===Ml)return i.INT;if(n===Ti)return i.UNSIGNED_INT;if(n===Ai)return i.FLOAT;if(n===Ei)return i.HALF_FLOAT;if(n===Ah)return i.ALPHA;if(n===Eh)return i.RGB;if(n===pi)return i.RGBA;if(n===Ni)return i.DEPTH_COMPONENT;if(n===bs)return i.DEPTH_STENCIL;if(n===Ch)return i.RED;if(n===wl)return i.RED_INTEGER;if(n===ws)return i.RG;if(n===Tl)return i.RG_INTEGER;if(n===Al)return i.RGBA_INTEGER;if(n===Ra||n===Pa||n===Ia||n===La)if(a===Ft)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ra)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ra)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===El||n===Cl||n===Rl||n===Pl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===El)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Cl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Rl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Pl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Il||n===Ll||n===Dl||n===Nl||n===Ul||n===Da||n===Fl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Il||n===Ll)return a===Ft?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Dl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Nl)return r.COMPRESSED_R11_EAC;if(n===Ul)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Da)return r.COMPRESSED_RG11_EAC;if(n===Fl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ol||n===Bl||n===kl||n===zl||n===Vl||n===Gl||n===Hl||n===Wl||n===Xl||n===ql||n===Yl||n===Zl||n===$l||n===Jl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ol)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Bl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===kl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===zl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Gl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Hl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ql)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Yl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$l)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Jl)return a===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Kl||n===jl||n===Ql)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Kl)return a===Ft?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===jl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ql)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ec||n===tc||n===Na||n===nc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ec)return r.COMPRESSED_RED_RGTC1_EXT;if(n===tc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Na)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===nc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Lr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var qx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yx=`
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

}`,eu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new da(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new pn({vertexShader:qx,fragmentShader:Yx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new lt(new Oi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},tu=class extends Ui{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,h=null,d=null,_=null,u=null,g=null,M=null,w=typeof XRWebGLBinding<"u",v=new eu,m={},R=t.getContextAttributes(),D=null,E=null,I=[],P=[],F=new Ve,b=null,C=null,U=new Pn;U.viewport=new jt;let G=new Pn;G.viewport=new jt;let q=[U,G],K=new ml,z=null,ne=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(he){let ge=I[he];return ge===void 0&&(ge=new Sr,I[he]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(he){let ge=I[he];return ge===void 0&&(ge=new Sr,I[he]=ge),ge.getGripSpace()},this.getHand=function(he){let ge=I[he];return ge===void 0&&(ge=new Sr,I[he]=ge),ge.getHandSpace()};function oe(he){let ge=P.indexOf(he.inputSource);if(ge===-1)return;let Be=I[ge];Be!==void 0&&(Be.update(he.inputSource,he.frame,h||a),Be.dispatchEvent({type:he.type,data:he.inputSource}))}function le(){s.removeEventListener("select",oe),s.removeEventListener("selectstart",oe),s.removeEventListener("selectend",oe),s.removeEventListener("squeeze",oe),s.removeEventListener("squeezestart",oe),s.removeEventListener("squeezeend",oe),s.removeEventListener("end",le),s.removeEventListener("inputsourceschange",Me);for(let he=0;he<I.length;he++){let ge=P[he];ge!==null&&(P[he]=null,I[he].disconnect(ge))}z=null,ne=null,v.reset();for(let he in m)delete m[he];if(e.setRenderTarget(D),g=null,u=null,_=null,s=null,E=null,At.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(F.width,F.height,!1),C!==null){let he=C.camera;he.fov=C.fov,he.zoom=C.zoom,he.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(he){r=he,n.isPresenting===!0&&Qe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(he){o=he,n.isPresenting===!0&&Qe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function(he){h=he},this.getBaseLayer=function(){return u!==null?u:g},this.getBinding=function(){return _===null&&w&&(_=new XRWebGLBinding(s,t)),_},this.getFrame=function(){return M},this.getSession=function(){return s},this.setSession=async function(he){if(s=he,s!==null){if(D=e.getRenderTarget(),s.addEventListener("select",oe),s.addEventListener("selectstart",oe),s.addEventListener("selectend",oe),s.addEventListener("squeeze",oe),s.addEventListener("squeezestart",oe),s.addEventListener("squeezeend",oe),s.addEventListener("end",le),s.addEventListener("inputsourceschange",Me),R.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(F),w&&"createProjectionLayer"in XRWebGLBinding.prototype){let Be=null,Ke=null,Oe=null;R.depth&&(Oe=R.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Be=R.stencil?bs:Ni,Ke=R.stencil?Lr:Ti);let ct={colorFormat:t.RGBA8,depthFormat:Oe,scaleFactor:r};_=this.getBinding(),u=_.createProjectionLayer(ct),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),E=new qn(u.textureWidth,u.textureHeight,{format:pi,type:$n,depthTexture:new ds(u.textureWidth,u.textureHeight,Ke,void 0,void 0,void 0,void 0,void 0,void 0,Be),stencilBuffer:R.stencil,colorSpace:e.outputColorSpace,samples:R.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Be={antialias:R.antialias,alpha:!0,depth:R.depth,stencil:R.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,Be),s.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),E=new qn(g.framebufferWidth,g.framebufferHeight,{format:pi,type:$n,colorSpace:e.outputColorSpace,stencilBuffer:R.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(c),h=null,a=await s.requestReferenceSpace(o),At.setContext(s),At.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Me(he){for(let ge=0;ge<he.removed.length;ge++){let Be=he.removed[ge],Ke=P.indexOf(Be);Ke>=0&&(P[Ke]=null,I[Ke].disconnect(Be))}for(let ge=0;ge<he.added.length;ge++){let Be=he.added[ge],Ke=P.indexOf(Be);if(Ke===-1){for(let ct=0;ct<I.length;ct++)if(ct>=P.length){P.push(Be),Ke=ct;break}else if(P[ct]===null){P[ct]=Be,Ke=ct;break}if(Ke===-1)break}let Oe=I[Ke];Oe&&Oe.connect(Be)}}let ce=new N,xe=new N;function ve(he,ge,Be){ce.setFromMatrixPosition(ge.matrixWorld),xe.setFromMatrixPosition(Be.matrixWorld);let Ke=ce.distanceTo(xe),Oe=ge.projectionMatrix.elements,ct=Be.projectionMatrix.elements,rt=Oe[14]/(Oe[10]-1),tt=Oe[14]/(Oe[10]+1),Mt=(Oe[9]+1)/Oe[5],Ct=(Oe[9]-1)/Oe[5],Ue=(Oe[8]-1)/Oe[0],Dt=(ct[8]+1)/ct[0],en=rt*Ue,Nt=rt*Dt,Bt=Ke/(-Ue+Dt),on=Bt*-Ue;if(ge.matrixWorld.decompose(he.position,he.quaternion,he.scale),he.translateX(on),he.translateZ(Bt),he.matrixWorld.compose(he.position,he.quaternion,he.scale),he.matrixWorldInverse.copy(he.matrixWorld).invert(),Oe[10]===-1)he.projectionMatrix.copy(ge.projectionMatrix),he.projectionMatrixInverse.copy(ge.projectionMatrixInverse);else{let H=rt+Bt,mn=tt+Bt,Et=en-on,L=Nt+(Ke-on),y=Mt*tt/mn*H,Z=Ct*tt/mn*H;he.projectionMatrix.makePerspective(Et,L,y,Z,H,mn),he.projectionMatrixInverse.copy(he.projectionMatrix).invert()}}function fe(he,ge){ge===null?he.matrixWorld.copy(he.matrix):he.matrixWorld.multiplyMatrices(ge.matrixWorld,he.matrix),he.matrixWorldInverse.copy(he.matrixWorld).invert()}this.updateCamera=function(he){if(s===null)return;let ge=he.near,Be=he.far;v.texture!==null&&(v.depthNear>0&&(ge=v.depthNear),v.depthFar>0&&(Be=v.depthFar)),K.near=G.near=U.near=ge,K.far=G.far=U.far=Be,(z!==K.near||ne!==K.far)&&(s.updateRenderState({depthNear:K.near,depthFar:K.far}),z=K.near,ne=K.far),K.layers.mask=he.layers.mask|6,U.layers.mask=K.layers.mask&-5,G.layers.mask=K.layers.mask&-3;let Ke=he.parent,Oe=K.cameras;fe(K,Ke);for(let ct=0;ct<Oe.length;ct++)fe(Oe[ct],Ke);Oe.length===2?ve(K,U,G):K.projectionMatrix.copy(U.projectionMatrix),C===null&&he.isPerspectiveCamera&&(C={camera:he,fov:he.fov,zoom:he.zoom}),Ge(he,K,Ke)};function Ge(he,ge,Be){Be===null?he.matrix.copy(ge.matrixWorld):(he.matrix.copy(Be.matrixWorld),he.matrix.invert(),he.matrix.multiply(ge.matrixWorld)),he.matrix.decompose(he.position,he.quaternion,he.scale),he.updateMatrixWorld(!0),he.projectionMatrix.copy(ge.projectionMatrix),he.projectionMatrixInverse.copy(ge.projectionMatrixInverse),he.isPerspectiveCamera&&(he.fov=ko*2*Math.atan(1/he.projectionMatrix.elements[5]),he.zoom=1)}this.getCamera=function(){return K},this.getFoveation=function(){if(!(u===null&&g===null))return c},this.setFoveation=function(he){c=he,u!==null&&(u.fixedFoveation=he),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=he)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(K)},this.getCameraTexture=function(he){return m[he]};let Tt=null;function _t(he,ge){if(d=ge.getViewerPose(h||a),M=ge,d!==null){let Be=d.views;g!==null&&(e.setRenderTargetFramebuffer(E,g.framebuffer),e.setRenderTarget(E));let Ke=!1;Be.length!==K.cameras.length&&(K.cameras.length=0,Ke=!0);for(let tt=0;tt<Be.length;tt++){let Mt=Be[tt],Ct=null;if(g!==null)Ct=g.getViewport(Mt);else{let Dt=_.getViewSubImage(u,Mt);Ct=Dt.viewport,tt===0&&(e.setRenderTargetTextures(E,Dt.colorTexture,Dt.depthStencilTexture),e.setRenderTarget(E))}let Ue=q[tt];Ue===void 0&&(Ue=new Pn,Ue.layers.enable(tt),Ue.viewport=new jt,q[tt]=Ue),Ue.matrix.fromArray(Mt.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(Mt.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(Ct.x,Ct.y,Ct.width,Ct.height),tt===0&&(K.matrix.copy(Ue.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale)),Ke===!0&&K.cameras.push(Ue)}let Oe=s.enabledFeatures;if(Oe&&Oe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&w){_=n.getBinding();let tt=_.getDepthInformation(Be[0]);tt&&tt.isValid&&tt.texture&&v.init(tt,s.renderState)}if(Oe&&Oe.includes("camera-access")&&w){e.state.unbindTexture(),_=n.getBinding();for(let tt=0;tt<Be.length;tt++){let Mt=Be[tt].camera;if(Mt){let Ct=m[Mt];Ct||(Ct=new da,m[Mt]=Ct);let Ue=_.getCameraImage(Mt);Ct.sourceTexture=Ue}}}}for(let Be=0;Be<I.length;Be++){let Ke=P[Be],Oe=I[Be];Ke!==null&&Oe!==void 0&&Oe.update(Ke,ge,h||a)}Tt&&Tt(he,ge),ge.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ge}),M=null}let At=new mf;At.setAnimationLoop(_t),this.setAnimationLoop=function(he){Tt=he},this.dispose=function(){}}},Zx=new Vt,Mf=new ot;Mf.set(-1,0,0,0,1,0,0,0,1);function $x(i,e){function t(v,m){v.matrixAutoUpdate===!0&&v.updateMatrix(),m.value.copy(v.matrix)}function n(v,m){m.color.getRGB(v.fogColor.value,Lh(i)),m.isFog?(v.fogNear.value=m.near,v.fogFar.value=m.far):m.isFogExp2&&(v.fogDensity.value=m.density)}function s(v,m,R,D,E){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(v,m):m.isMeshLambertMaterial?(r(v,m),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(v,m),_(v,m)):m.isMeshPhongMaterial?(r(v,m),d(v,m),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(v,m),u(v,m),m.isMeshPhysicalMaterial&&g(v,m,E)):m.isMeshMatcapMaterial?(r(v,m),M(v,m)):m.isMeshDepthMaterial?r(v,m):m.isMeshDistanceMaterial?(r(v,m),w(v,m)):m.isMeshNormalMaterial?r(v,m):m.isLineBasicMaterial?(a(v,m),m.isLineDashedMaterial&&o(v,m)):m.isPointsMaterial?c(v,m,R,D):m.isSpriteMaterial?h(v,m):m.isShadowMaterial?(v.color.value.copy(m.color),v.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(v,m){v.opacity.value=m.opacity,m.color&&v.diffuse.value.copy(m.color),m.emissive&&v.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(v.map.value=m.map,t(m.map,v.mapTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,t(m.alphaMap,v.alphaMapTransform)),m.bumpMap&&(v.bumpMap.value=m.bumpMap,t(m.bumpMap,v.bumpMapTransform),v.bumpScale.value=m.bumpScale,m.side===wn&&(v.bumpScale.value*=-1)),m.normalMap&&(v.normalMap.value=m.normalMap,t(m.normalMap,v.normalMapTransform),v.normalScale.value.copy(m.normalScale),m.side===wn&&v.normalScale.value.negate()),m.displacementMap&&(v.displacementMap.value=m.displacementMap,t(m.displacementMap,v.displacementMapTransform),v.displacementScale.value=m.displacementScale,v.displacementBias.value=m.displacementBias),m.emissiveMap&&(v.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,v.emissiveMapTransform)),m.specularMap&&(v.specularMap.value=m.specularMap,t(m.specularMap,v.specularMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest);let R=e.get(m),D=R.envMap,E=R.envMapRotation;D&&(v.envMap.value=D,v.envMapRotation.value.setFromMatrix4(Zx.makeRotationFromEuler(E)).transpose(),D.isCubeTexture&&D.isRenderTargetTexture===!1&&v.envMapRotation.value.premultiply(Mf),v.reflectivity.value=m.reflectivity,v.ior.value=m.ior,v.refractionRatio.value=m.refractionRatio),m.lightMap&&(v.lightMap.value=m.lightMap,v.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,v.lightMapTransform)),m.aoMap&&(v.aoMap.value=m.aoMap,v.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,v.aoMapTransform))}function a(v,m){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,m.map&&(v.map.value=m.map,t(m.map,v.mapTransform))}function o(v,m){v.dashSize.value=m.dashSize,v.totalSize.value=m.dashSize+m.gapSize,v.scale.value=m.scale}function c(v,m,R,D){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,v.size.value=m.size*R,v.scale.value=D*.5,m.map&&(v.map.value=m.map,t(m.map,v.uvTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,t(m.alphaMap,v.alphaMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest)}function h(v,m){v.diffuse.value.copy(m.color),v.opacity.value=m.opacity,v.rotation.value=m.rotation,m.map&&(v.map.value=m.map,t(m.map,v.mapTransform)),m.alphaMap&&(v.alphaMap.value=m.alphaMap,t(m.alphaMap,v.alphaMapTransform)),m.alphaTest>0&&(v.alphaTest.value=m.alphaTest)}function d(v,m){v.specular.value.copy(m.specular),v.shininess.value=Math.max(m.shininess,1e-4)}function _(v,m){m.gradientMap&&(v.gradientMap.value=m.gradientMap)}function u(v,m){v.metalness.value=m.metalness,m.metalnessMap&&(v.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,v.metalnessMapTransform)),v.roughness.value=m.roughness,m.roughnessMap&&(v.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,v.roughnessMapTransform)),m.envMap&&(v.envMapIntensity.value=m.envMapIntensity)}function g(v,m,R){v.ior.value=m.ior,m.sheen>0&&(v.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),v.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(v.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,v.sheenColorMapTransform)),m.sheenRoughnessMap&&(v.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,v.sheenRoughnessMapTransform))),m.clearcoat>0&&(v.clearcoat.value=m.clearcoat,v.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(v.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,v.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(v.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,v.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(v.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,v.clearcoatNormalMapTransform),v.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===wn&&v.clearcoatNormalScale.value.negate())),m.dispersion>0&&(v.dispersion.value=m.dispersion),m.retroreflectivity>0&&(v.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(v.iridescence.value=m.iridescence,v.iridescenceIOR.value=m.iridescenceIOR,v.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],v.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(v.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,v.iridescenceMapTransform)),m.iridescenceThicknessMap&&(v.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,v.iridescenceThicknessMapTransform))),m.transmission>0&&(v.transmission.value=m.transmission,v.transmissionSamplerMap.value=R.texture,v.transmissionSamplerSize.value.set(R.width,R.height),m.transmissionMap&&(v.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,v.transmissionMapTransform)),v.thickness.value=m.thickness,m.thicknessMap&&(v.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,v.thicknessMapTransform)),v.attenuationDistance.value=m.attenuationDistance,v.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(v.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(v.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,v.anisotropyMapTransform))),v.specularIntensity.value=m.specularIntensity,v.specularColor.value.copy(m.specularColor),m.specularColorMap&&(v.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,v.specularColorMapTransform)),m.specularIntensityMap&&(v.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,v.specularIntensityMapTransform))}function M(v,m){m.matcap&&(v.matcap.value=m.matcap)}function w(v,m){let R=e.get(m).light;v.referencePosition.value.setFromMatrixPosition(R.matrixWorld),v.nearDistance.value=R.shadow.camera.near,v.farDistance.value=R.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Jx(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(E,I){let P=I.program;n.uniformBlockBinding(E,P)}function h(E,I){let P=s[E.id];P===void 0&&(v(E),P=d(E),s[E.id]=P,E.addEventListener("dispose",R));let F=I.program;n.updateUBOMapping(E,F);let b=e.render.frame;r[E.id]!==b&&(u(E),r[E.id]=b)}function d(E){let I=_();E.__bindingPointIndex=I;let P=i.createBuffer(),F=E.__size,b=E.usage;return i.bindBuffer(i.UNIFORM_BUFFER,P),i.bufferData(i.UNIFORM_BUFFER,F,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,I,P),P}function _(){for(let E=0;E<o;E++)if(a.indexOf(E)===-1)return a.push(E),E;return it("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(E){let I=s[E.id],P=E.uniforms,F=E.__cache;i.bindBuffer(i.UNIFORM_BUFFER,I);for(let b=0,C=P.length;b<C;b++){let U=P[b];if(Array.isArray(U))for(let G=0,q=U.length;G<q;G++)g(U[G],b,G,F);else g(U,b,0,F)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function g(E,I,P,F){if(w(E,I,P,F)===!0){let b=E.__offset,C=E.value;if(Array.isArray(C)){let U=0;for(let G=0;G<C.length;G++){let q=C[G],K=m(q);M(q,E.__data,U),typeof q!="number"&&typeof q!="boolean"&&!q.isMatrix3&&!ArrayBuffer.isView(q)&&(U+=K.storage/Float32Array.BYTES_PER_ELEMENT)}}else M(C,E.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,E.__data)}}function M(E,I,P){typeof E=="number"||typeof E=="boolean"?I[0]=E:E.isMatrix3?(I[0]=E.elements[0],I[1]=E.elements[1],I[2]=E.elements[2],I[3]=0,I[4]=E.elements[3],I[5]=E.elements[4],I[6]=E.elements[5],I[7]=0,I[8]=E.elements[6],I[9]=E.elements[7],I[10]=E.elements[8],I[11]=0):ArrayBuffer.isView(E)?I.set(new E.constructor(E.buffer,E.byteOffset,I.length)):E.toArray(I,P)}function w(E,I,P,F){let b=E.value,C=I+"_"+P;if(F[C]===void 0)return typeof b=="number"||typeof b=="boolean"?F[C]=b:ArrayBuffer.isView(b)?F[C]=b.slice():F[C]=b.clone(),!0;{let U=F[C];if(typeof b=="number"||typeof b=="boolean"){if(U!==b)return F[C]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(U.equals(b)===!1)return U.copy(b),!0}}return!1}function v(E){let I=E.uniforms,P=0,F=16;for(let C=0,U=I.length;C<U;C++){let G=Array.isArray(I[C])?I[C]:[I[C]];for(let q=0,K=G.length;q<K;q++){let z=G[q],ne=Array.isArray(z.value)?z.value:[z.value];for(let oe=0,le=ne.length;oe<le;oe++){let Me=ne[oe],ce=m(Me),xe=P%F,ve=xe%ce.boundary,fe=xe+ve;P+=ve,fe!==0&&F-fe<ce.storage&&(P+=F-fe),z.__data=new Float32Array(ce.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=P,P+=ce.storage}}}let b=P%F;return b>0&&(P+=F-b),E.__size=P,E.__cache={},this}function m(E){let I={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(I.boundary=4,I.storage=4):E.isVector2?(I.boundary=8,I.storage=8):E.isVector3||E.isColor?(I.boundary=16,I.storage=12):E.isVector4?(I.boundary=16,I.storage=16):E.isMatrix3?(I.boundary=48,I.storage=48):E.isMatrix4?(I.boundary=64,I.storage=64):E.isTexture?Qe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(I.boundary=16,I.storage=E.byteLength):Qe("WebGLRenderer: Unsupported uniform value type.",E),I}function R(E){let I=E.target;I.removeEventListener("dispose",R);let P=a.indexOf(I.__bindingPointIndex);a.splice(P,1),i.deleteBuffer(s[I.id]),delete s[I.id],delete r[I.id]}function D(){for(let E in s)i.deleteBuffer(s[E]);a=[],s={},r={}}return{bind:c,update:h,dispose:D}}var Kx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ki=null;function jx(){return ki===null&&(ki=new Wo(Kx,16,16,ws,Ei),ki.name="DFG_LUT",ki.minFilter=Tn,ki.magFilter=Tn,ki.wrapS=Di,ki.wrapT=Di,ki.generateMipmaps=!1,ki.needsUpdate=!0),ki}var hc=class{constructor(e={}){let{canvas:t=Bd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:_=!1,reversedDepthBuffer:u=!1,outputBufferType:g=$n}=e;this.isWebGLRenderer=!0;let M;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=n.getContextAttributes().alpha}else M=a;let w=g,v=new Set([Al,Tl,wl]),m=new Set([$n,Ti,Ir,Lr,Sl,bl]),R=new Uint32Array(4),D=new Int32Array(4),E=new N,I=null,P=null,F=[],b=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=wi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let U=this,G=!1,q=null,K=null,z=null,ne=null;this._outputColorSpace=_n;let oe=0,le=0,Me=null,ce=-1,xe=null,ve=new jt,fe=new jt,Ge=null,Tt=new je(0),_t=0,At=t.width,he=t.height,ge=1,Be=null,Ke=null,Oe=new jt(0,0,At,he),ct=new jt(0,0,At,he),rt=!1,tt=new br,Mt=!1,Ct=!1,Ue=new Vt,Dt=new N,en=new jt,Nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Bt=!1;function on(){return Me===null?ge:1}let H=n;function mn(A,B){return t.getContext(A,B)}let Et,L,y,Z,Q,ae,be,Te,re,me,Se,qe,Re,Ae,Ye,Ze,nt,V,Ee,de,Ce,Ne,ye;try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:d,failIfMajorPerformanceCaveat:_};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",Ot,!1),t.addEventListener("webglcontextrestored",Rt,!1),t.addEventListener("webglcontextcreationerror",zn,!1),H===null){let B="webgl2";if(H=mn(B,A),H===null)throw mn(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}$e()}catch(A){throw t.removeEventListener("webglcontextlost",Ot,!1),t.removeEventListener("webglcontextrestored",Rt,!1),t.removeEventListener("webglcontextcreationerror",zn,!1),it("WebGLRenderer: "+A.message),A}function $e(){Et=new r_(H),Et.init(),Ce=new Xx(H,Et),L=new $g(H,Et,e,Ce),y=new Hx(H,Et),L.reversedDepthBuffer&&u&&y.buffers.depth.setReversed(!0),K=H.createFramebuffer(),z=H.createFramebuffer(),ne=H.createFramebuffer(),Z=new l_(H),Q=new Rx,ae=new Wx(H,Et,y,Q,L,Ce,Z),be=new s_(U),Te=new hm(H),Ne=new Yg(H,Te),re=new a_(H,Te,Z,Ne),me=new h_(H,re,Te,Ne,Z),V=new c_(H,L,ae),Ye=new Jg(Q),Se=new Cx(U,be,Et,L,Ne,Ye),qe=new $x(U,Q),Re=new Ix,Ae=new Ox(Et),nt=new qg(U,be,y,me,M,c),Ze=new Gx(U,me,L),ye=new Jx(H,Z,L,y),Ee=new Zg(H,Et,Z),de=new o_(H,Et,Z),Z.programs=Se.programs,U.capabilities=L,U.extensions=Et,U.properties=Q,U.renderLists=Re,U.shadowMap=Ze,U.state=y,U.info=Z}w!==$n&&(C=new d_(w,t.width,t.height,o,s,r));let We=new tu(U,H);this.xr=We,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let A=Et.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Et.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(A){A!==void 0&&(ge=A,this.setSize(At,he,!1))},this.getSize=function(A){return A.set(At,he)},this.setSize=function(A,B,ee=!0){if(We.isPresenting){Qe("WebGLRenderer: Can't change size while VR device is presenting.");return}At=A,he=B,t.width=Math.floor(A*ge),t.height=Math.floor(B*ge),ee===!0&&(t.style.width=A+"px",t.style.height=B+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,A,B)},this.getDrawingBufferSize=function(A){return A.set(At*ge,he*ge).floor()},this.setDrawingBufferSize=function(A,B,ee){At=A,he=B,ge=ee,t.width=Math.floor(A*ee),t.height=Math.floor(B*ee),this.setViewport(0,0,A,B)},this.setEffects=function(A){if(w===$n){it("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let B=0;B<A.length;B++)if(A[B].isOutputPass===!0){Qe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ve)},this.getViewport=function(A){return A.copy(Oe)},this.setViewport=function(A,B,ee,$){A.isVector4?Oe.set(A.x,A.y,A.z,A.w):Oe.set(A,B,ee,$),y.viewport(ve.copy(Oe).multiplyScalar(ge).round())},this.getScissor=function(A){return A.copy(ct)},this.setScissor=function(A,B,ee,$){A.isVector4?ct.set(A.x,A.y,A.z,A.w):ct.set(A,B,ee,$),y.scissor(fe.copy(ct).multiplyScalar(ge).round())},this.getScissorTest=function(){return rt},this.setScissorTest=function(A){y.setScissorTest(rt=A)},this.setOpaqueSort=function(A){Be=A},this.setTransparentSort=function(A){Ke=A},this.getClearColor=function(A){return A.copy(nt.getClearColor())},this.setClearColor=function(){nt.setClearColor(...arguments)},this.getClearAlpha=function(){return nt.getClearAlpha()},this.setClearAlpha=function(){nt.setClearAlpha(...arguments)},this.clear=function(A=!0,B=!0,ee=!0){let $=0;if(A){let j=!1;if(Me!==null){let Le=Me.texture.format;j=v.has(Le)}if(j){let Le=Me.texture.type,ke=m.has(Le),Ie=nt.getClearColor(),ze=nt.getClearAlpha(),Xe=Ie.r,at=Ie.g,dt=Ie.b;ke?(R[0]=Xe,R[1]=at,R[2]=dt,R[3]=ze,H.clearBufferuiv(H.COLOR,0,R)):(D[0]=Xe,D[1]=at,D[2]=dt,D[3]=ze,H.clearBufferiv(H.COLOR,0,D))}else $|=H.COLOR_BUFFER_BIT}B&&($|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ee&&($|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&H.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),q=A},this.dispose=function(){t.removeEventListener("webglcontextlost",Ot,!1),t.removeEventListener("webglcontextrestored",Rt,!1),t.removeEventListener("webglcontextcreationerror",zn,!1),nt.dispose(),Re.dispose(),Ae.dispose(),Q.dispose(),be.dispose(),me.dispose(),Ne.dispose(),ye.dispose(),Se.dispose(),We.dispose(),We.removeEventListener("sessionstart",Or),We.removeEventListener("sessionend",za),Pe.stop()};function Ot(A){A.preventDefault(),ra("WebGLRenderer: Context Lost."),G=!0}function Rt(){ra("WebGLRenderer: Context Restored."),G=!1;let A=Z.autoReset,B=Ze.enabled,ee=Ze.autoUpdate,$=Ze.needsUpdate,j=Ze.type;$e(),Z.autoReset=A,Ze.enabled=B,Ze.autoUpdate=ee,Ze.needsUpdate=$,Ze.type=j}function zn(A){it("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Kn(A){let B=A.target;B.removeEventListener("dispose",Kn),fc(B)}function fc(A){pc(A),Q.remove(A)}function pc(A){let B=Q.get(A).programs;B!==void 0&&(B.forEach(function(ee){Se.releaseProgram(ee)}),A.isShaderMaterial&&Se.releaseShaderCache(A))}this.renderBufferDirect=function(A,B,ee,$,j,Le){B===null&&(B=Nt);let ke=j.isMesh&&j.matrixWorld.determinantAffine()<0,Ie=oi(A,B,ee,$,j);y.setMaterial($,ke);let ze=ee.index,Xe=1;if($.wireframe===!0){if(ze=re.getWireframeAttribute(ee),ze===void 0)return;Xe=2}let at=ee.drawRange,dt=ee.attributes.position,ie=at.start*Xe,St=(at.start+at.count)*Xe;Le!==null&&(ie=Math.max(ie,Le.start*Xe),St=Math.min(St,(Le.start+Le.count)*Xe)),ze!==null?(ie=Math.max(ie,0),St=Math.min(St,ze.count)):dt!=null&&(ie=Math.max(ie,0),St=Math.min(St,dt.count));let qt=St-ie;if(qt<0||qt===1/0)return;Ne.setup(j,$,Ie,ee,ze);let kt,Ut=Ee;if(ze!==null&&(kt=Te.get(ze),Ut=de,Ut.setIndex(kt)),j.isMesh)$.wireframe===!0?(y.setLineWidth($.wireframeLinewidth*on()),Ut.setMode(H.LINES)):Ut.setMode(H.TRIANGLES);else if(j.isLine){let Wt=$.linewidth;Wt===void 0&&(Wt=1),y.setLineWidth(Wt*on()),j.isLineSegments?Ut.setMode(H.LINES):j.isLineLoop?Ut.setMode(H.LINE_LOOP):Ut.setMode(H.LINE_STRIP)}else j.isPoints?Ut.setMode(H.POINTS):j.isSprite&&Ut.setMode(H.TRIANGLES);if(j.isBatchedMesh)if(Et.get("WEBGL_multi_draw"))Ut.renderMultiDraw(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount);else{let Wt=j._multiDrawStarts,Fe=j._multiDrawCounts,Mn=j._multiDrawCount,pt=ze?Te.get(ze).bytesPerElement:1,Un=Q.get($).currentProgram.getUniforms();for(let Fn=0;Fn<Mn;Fn++)Un.setValue(H,"_gl_DrawID",Fn),Ut.render(Wt[Fn]/pt,Fe[Fn])}else if(j.isInstancedMesh)Ut.renderInstances(ie,qt,j.count);else if(ee.isInstancedBufferGeometry){let Wt=ee._maxInstanceCount!==void 0?ee._maxInstanceCount:1/0,Fe=Math.min(ee.instanceCount,Wt);Ut.renderInstances(ie,qt,Fe)}else Ut.render(ie,qt)};function ji(A,B,ee,$){q!==null&&A.isNodeMaterial&&q.setObject($,A),Mt===!0&&Ye.setState(A,ee,!1),A.transparent===!0&&A.side===Zn&&A.forceSinglePass===!1?(A.side=wn,A.needsUpdate=!0,_e(A,B,$),A.side=vs,A.needsUpdate=!0,_e(A,B,$),A.side=Zn):_e(A,B,$)}this.compile=function(A,B,ee=null){ee===null&&(ee=A),q!==null&&q.renderStart(A,B,ee),P=Ae.get(ee),P.init(B),b.push(P),ee.traverseVisible(function(j){j.isLight&&j.layers.test(B.layers)&&(P.pushLight(j),j.castShadow&&P.pushShadow(j))}),A!==ee&&A.traverseVisible(function(j){j.isLight&&j.layers.test(B.layers)&&(P.pushLight(j),j.castShadow&&P.pushShadow(j))}),P.setupLights(),q!==null&&q.updateLights(P.state.lightsArray),Ct=this.localClippingEnabled,Mt=Ye.init(this.clippingPlanes,Ct),Mt===!0&&Ye.setGlobalState(this.clippingPlanes,B),q!==null&&Ze.render(P.state.shadowsArray,ee,B);let $=new Set;return A.traverse(function(j){if(!(j.isMesh||j.isPoints||j.isLine||j.isSprite))return;let Le=j.material;if(Le)if(Array.isArray(Le))for(let ke=0;ke<Le.length;ke++){let Ie=Le[ke];ji(Ie,ee,B,j),$.add(Ie)}else ji(Le,ee,B,j),$.add(Le)}),P=b.pop(),q!==null&&q.renderEnd(),$},this.compileAsync=function(A,B,ee=null){let $=this.compile(A,B,ee);return new Promise(j=>{function Le(){if($.forEach(function(ke){let ze=Q.get(ke).currentProgram;(ze===void 0||ze.isReady())&&$.delete(ke)}),$.size===0){j(A);return}setTimeout(Le,10)}Et.get("KHR_parallel_shader_compile")!==null?Le():setTimeout(Le,10)})};let Ts=null;function Vs(A){Ts&&Ts(A)}function Or(){Pe.stop()}function za(){Pe.start()}let Pe=new mf;Pe.setAnimationLoop(Vs),typeof self<"u"&&Pe.setContext(self),this.setAnimationLoop=function(A){Ts=A,We.setAnimationLoop(A),A===null?Pe.stop():Pe.start()},We.addEventListener("sessionstart",Or),We.addEventListener("sessionend",za),this.render=function(A,B){if(B!==void 0&&B.isCamera!==!0){it("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(G===!0)return;q!==null&&q.renderStart(A,B);let ee=We.enabled===!0&&We.isPresenting===!0,$=C!==null&&(Me===null||ee)&&C.begin(U,Me);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),We.enabled===!0&&We.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(We.cameraAutoUpdate===!0&&We.updateCamera(B),B=We.getCamera()),A.isScene===!0&&A.onBeforeRender(U,A,B,Me),P=Ae.get(A,b.length),P.init(B),P.state.textureUnits=ae.getTextureUnits(),b.push(P),Ue.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),tt.setFromProjectionMatrix(Ue,yi,B.reversedDepth),Ct=this.localClippingEnabled,Mt=Ye.init(this.clippingPlanes,Ct),I=Re.get(A,F.length),I.init(),F.push(I),We.enabled===!0&&We.isPresenting===!0){let ke=U.xr.getDepthSensingMesh();ke!==null&&Gs(ke,B,-1/0,U.sortObjects)}Gs(A,B,0,U.sortObjects),I.finish(),q!==null&&q.updateLights(P.state.lightsArray),U.sortObjects===!0&&I.sort(Be,Ke),Bt=We.enabled===!1||We.isPresenting===!1||We.hasDepthSensing()===!1,Bt&&nt.addToRenderList(I,A),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Mt===!0&&Ye.beginShadows();let j=P.state.shadowsArray;if(Ze.render(j,A,B),Mt===!0&&Ye.endShadows(),($&&C.hasRenderPass())===!1){let ke=I.opaque,Ie=I.transmissive;if(P.setupLights(),B.isArrayCamera){let ze=B.cameras;if(Ie.length>0)for(let Xe=0,at=ze.length;Xe<at;Xe++){let dt=ze[Xe];Va(ke,Ie,A,dt)}Bt&&nt.render(A);for(let Xe=0,at=ze.length;Xe<at;Xe++){let dt=ze[Xe];Br(I,A,dt,dt.viewport)}}else Ie.length>0&&Va(ke,Ie,A,B),Bt&&nt.render(A),Br(I,A,B)}Me!==null&&le===0&&(ae.updateMultisampleRenderTarget(Me),ae.updateRenderTargetMipmap(Me)),$&&C.end(U),A.isScene===!0&&A.onAfterRender(U,A,B),Ne.resetDefaultState(),ce=-1,xe=null,b.pop(),b.length>0?(P=b[b.length-1],ae.setTextureUnits(P.state.textureUnits),Mt===!0&&Ye.setGlobalState(U.clippingPlanes,P.state.camera)):P=null,F.pop(),F.length>0?I=F[F.length-1]:I=null,q!==null&&q.renderEnd()};function Gs(A,B,ee,$){if(A.visible===!1)return;if(A.layers.test(B.layers)){if(A.isGroup)ee=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(B);else if(A.isLightProbeGrid)P.pushLightProbeGrid(A);else if(A.isLight)P.pushLight(A),A.castShadow&&P.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||A.intersectsFrustum(tt)){$&&en.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Ue);let ke=me.update(A),Ie=A.material;Ie.visible&&I.push(A,ke,Ie,ee,en.z,null,B)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||A.intersectsFrustum(tt))){let ke=me.update(A),Ie=A.material;if($&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),en.copy(A.boundingSphere.center)):(ke.boundingSphere===null&&ke.computeBoundingSphere(),en.copy(ke.boundingSphere.center)),en.applyMatrix4(A.matrixWorld).applyMatrix4(Ue)),Array.isArray(Ie)){let ze=ke.groups;for(let Xe=0,at=ze.length;Xe<at;Xe++){let dt=ze[Xe],ie=Ie[dt.materialIndex];ie&&ie.visible&&I.push(A,ke,ie,ee,en.z,dt,B)}}else Ie.visible&&I.push(A,ke,Ie,ee,en.z,null,B)}}let Le=A.children;for(let ke=0,Ie=Le.length;ke<Ie;ke++)Gs(Le[ke],B,ee,$)}function Br(A,B,ee,$){let{opaque:j,transmissive:Le,transparent:ke}=A;P.setupLightsView(ee),Mt===!0&&Ye.setGlobalState(U.clippingPlanes,ee),$&&y.viewport(ve.copy($)),j.length>0&&Hs(j,B,ee),Le.length>0&&Hs(Le,B,ee),ke.length>0&&Hs(ke,B,ee),y.buffers.depth.setTest(!0),y.buffers.depth.setMask(!0),y.buffers.color.setMask(!0),y.setPolygonOffset(!1)}function Va(A,B,ee,$){if((ee.isScene===!0?ee.overrideMaterial:null)!==null)return;if(P.state.transmissionRenderTarget[$.id]===void 0){let ie=Et.has("EXT_color_buffer_half_float")||Et.has("EXT_color_buffer_float");P.state.transmissionRenderTarget[$.id]=new qn(1,1,{generateMipmaps:!0,type:ie?Ei:$n,minFilter:Ss,samples:Math.max(4,L.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:yt.workingColorSpace})}let Le=P.state.transmissionRenderTarget[$.id],ke=$.viewport||ve;Le.setSize(ke.z*U.transmissionResolutionScale,ke.w*U.transmissionResolutionScale);let Ie=U.getRenderTarget(),ze=U.getActiveCubeFace(),Xe=U.getActiveMipmapLevel();U.setRenderTarget(Le),U.getClearColor(Tt),_t=U.getClearAlpha(),_t<1&&U.setClearColor(16777215,.5),U.clear(),Bt&&nt.render(ee);let at=U.toneMapping;U.toneMapping=wi;let dt=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),P.setupLightsView($),Mt===!0&&Ye.setGlobalState(U.clippingPlanes,$),Hs(A,ee,$),ae.updateMultisampleRenderTarget(Le),ae.updateRenderTargetMipmap(Le),Et.has("WEBGL_multisampled_render_to_texture")===!1){let ie=!1;for(let St=0,qt=B.length;St<qt;St++){let kt=B[St],{object:Ut,geometry:Wt,material:Fe,group:Mn}=kt;if(Fe.side===Zn&&Ut.layers.test($.layers)){let pt=Fe.side;Fe.side=wn,Fe.needsUpdate=!0,Ga(Ut,ee,$,Wt,Fe,Mn),Fe.side=pt,Fe.needsUpdate=!0,ie=!0}}ie===!0&&(ae.updateMultisampleRenderTarget(Le),ae.updateRenderTargetMipmap(Le))}U.setRenderTarget(Ie,ze,Xe),U.setClearColor(Tt,_t),dt!==void 0&&($.viewport=dt),U.toneMapping=at}function Hs(A,B,ee){let $=B.isScene===!0?B.overrideMaterial:null;for(let j=0,Le=A.length;j<Le;j++){let ke=A[j],{object:Ie,geometry:ze,group:Xe}=ke,at=ke.material;at.allowOverride===!0&&$!==null&&(at=$),Ie.layers.test(ee.layers)&&Ga(Ie,B,ee,ze,at,Xe)}}function Ga(A,B,ee,$,j,Le){q!==null&&j.isNodeMaterial&&q.setObject(A,j),A.onBeforeRender(U,B,ee,$,j,Le),A.modelViewMatrix.multiplyMatrices(ee.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),j.onBeforeRender(U,B,ee,$,A,Le),j.transparent===!0&&j.side===Zn&&j.forceSinglePass===!1?(j.side=wn,j.needsUpdate=!0,U.renderBufferDirect(ee,B,$,j,A,Le),j.side=vs,j.needsUpdate=!0,U.renderBufferDirect(ee,B,$,j,A,Le),j.side=Zn):U.renderBufferDirect(ee,B,$,j,A,Le),A.onAfterRender(U,B,ee,$,j,Le)}function _e(A,B,ee){B.isScene!==!0&&(B=Nt);let $=Q.get(A),j=P.state.lights,Le=P.state.shadowsArray,ke=j.state.version,Ie=Se.getParameters(A,j.state,Le,B,ee,P.state.lightProbeGridArray),ze=Se.getProgramCacheKey(Ie),Xe=$.programs;$.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?B.environment:null,$.fog=B.fog;let at=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;$.envMap=be.get(A.envMap||$.environment,at),$.envMapRotation=$.environment!==null&&A.envMap===null?B.environmentRotation:A.envMapRotation,Xe===void 0&&(A.addEventListener("dispose",Kn),Xe=new Map,$.programs=Xe);let dt=Xe.get(ze);if(dt!==void 0){if($.currentProgram===dt&&$.lightsStateVersion===ke)return Ws(A,Ie),dt}else Ie.uniforms=Se.getUniforms(A),q!==null&&A.isNodeMaterial&&q.build(A,ee,Ie),A.onBeforeCompile(Ie,U),dt=Se.acquireProgram(Ie,ze),Xe.set(ze,dt),$.uniforms=Ie.uniforms;let ie=$.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(ie.clippingPlanes=Ye.uniform),Ws(A,Ie),$.needsLights=gc(A),$.lightsStateVersion=ke,$.needsLights&&(ie.ambientLightColor.value=j.state.ambient,ie.lightProbe.value=j.state.probe,ie.sunLights.value=j.state.sun,ie.sunLightShadows.value=j.state.sunShadow,ie.directionalLights.value=j.state.directional,ie.directionalLightShadows.value=j.state.directionalShadow,ie.spotLights.value=j.state.spot,ie.spotLightShadows.value=j.state.spotShadow,ie.rectAreaLights.value=j.state.rectArea,ie.ltc_1.value=j.state.rectAreaLTC1,ie.ltc_2.value=j.state.rectAreaLTC2,ie.pointLights.value=j.state.point,ie.pointLightShadows.value=j.state.pointShadow,ie.hemisphereLights.value=j.state.hemi,ie.sunShadowMatrix.value=j.state.sunShadowMatrix,ie.sunShadowCascade.value=j.state.sunShadowCascade,ie.directionalShadowMatrix.value=j.state.directionalShadowMatrix,ie.spotLightMatrix.value=j.state.spotLightMatrix,ie.spotLightMap.value=j.state.spotLightMap,ie.pointShadowMatrix.value=j.state.pointShadowMatrix),$.lightProbeGrid=P.state.lightProbeGridArray.length>0,$.currentProgram=dt,$.uniformsList=null,dt}function kr(A){if(A.uniformsList===null){let B=A.currentProgram.getUniforms();A.uniformsList=Ur.seqWithValue(B.seq,A.uniforms)}return A.uniformsList}function Ws(A,B){let ee=Q.get(A);ee.outputColorSpace=B.outputColorSpace,ee.batching=B.batching,ee.batchingColor=B.batchingColor,ee.instancing=B.instancing,ee.instancingColor=B.instancingColor,ee.instancingMorph=B.instancingMorph,ee.skinning=B.skinning,ee.morphTargets=B.morphTargets,ee.morphNormals=B.morphNormals,ee.morphColors=B.morphColors,ee.morphTargetsCount=B.morphTargetsCount,ee.numClippingPlanes=B.numClippingPlanes,ee.numIntersection=B.numClipIntersection,ee.vertexAlphas=B.vertexAlphas,ee.vertexTangents=B.vertexTangents,ee.toneMapping=B.toneMapping}function mc(A,B){if(A.length===0)return null;if(A.length===1)return A[0].texture!==null?A[0]:null;E.setFromMatrixPosition(B.matrixWorld);for(let ee=0,$=A.length;ee<$;ee++){let j=A[ee];if(j.texture!==null&&j.boundingBox.containsPoint(E))return j}return null}function oi(A,B,ee,$,j){B.isScene!==!0&&(B=Nt),ae.resetTextureUnits();let Le=B.fog,ke=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?B.environment:null,Ie=Me===null?U.outputColorSpace:Me.isXRRenderTarget===!0?Me.texture.colorSpace:yt.workingColorSpace,ze=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,Xe=be.get($.envMap||ke,ze),at=$.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,dt=!!ee.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),ie=!!ee.morphAttributes.position,St=!!ee.morphAttributes.normal,qt=!!ee.morphAttributes.color,kt=wi;$.toneMapped&&(Me===null||Me.isXRRenderTarget===!0)&&(kt=U.toneMapping);let Ut=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,Wt=Ut!==void 0?Ut.length:0,Fe=Q.get($),Mn=P.state.lights;if(Mt===!0&&(Ct===!0||A!==xe)){let gt=A===xe&&$.id===ce;Ye.setState($,A,gt)}let pt=!1;$.version===Fe.__version?(Fe.needsLights&&Fe.lightsStateVersion!==Mn.state.version||Fe.outputColorSpace!==Ie||j.isBatchedMesh&&Fe.batching===!1||!j.isBatchedMesh&&Fe.batching===!0||j.isBatchedMesh&&Fe.batchingColor===!0&&j._colorsTexture===null||j.isBatchedMesh&&Fe.batchingColor===!1&&j._colorsTexture!==null||j.isInstancedMesh&&Fe.instancing===!1||!j.isInstancedMesh&&Fe.instancing===!0||j.isSkinnedMesh&&Fe.skinning===!1||!j.isSkinnedMesh&&Fe.skinning===!0||j.isInstancedMesh&&Fe.instancingColor===!0&&j.instanceColor===null||j.isInstancedMesh&&Fe.instancingColor===!1&&j.instanceColor!==null||j.isInstancedMesh&&Fe.instancingMorph===!0&&j.morphTexture===null||j.isInstancedMesh&&Fe.instancingMorph===!1&&j.morphTexture!==null||Fe.envMap!==Xe||$.fog===!0&&Fe.fog!==Le||Fe.numClippingPlanes!==void 0&&(Fe.numClippingPlanes!==Ye.numPlanes||Fe.numIntersection!==Ye.numIntersection)||Fe.vertexAlphas!==at||Fe.vertexTangents!==dt||Fe.morphTargets!==ie||Fe.morphNormals!==St||Fe.morphColors!==qt||Fe.toneMapping!==kt||Fe.morphTargetsCount!==Wt||!!Fe.lightProbeGrid!=P.state.lightProbeGridArray.length>0)&&(pt=!0):(pt=!0,Fe.__version=$.version);let Un=Fe.currentProgram;pt===!0&&(Un=_e($,B,j),q&&$.isNodeMaterial&&q.onUpdateProgram($,Un,Fe));let Fn=!1,li=!1,Ri=!1,Pt=Un.getUniforms(),Yt=Fe.uniforms;if(y.useProgram(Un.program)&&(Fn=!0,li=!0,Ri=!0),$.id!==ce&&(ce=$.id,li=!0),Fe.needsLights){let gt=mc(P.state.lightProbeGridArray,j);Fe.lightProbeGrid!==gt&&(Fe.lightProbeGrid=gt,li=!0)}if(Fn||xe!==A){y.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Pt.setValue(H,"projectionMatrix",A.projectionMatrix),Pt.setValue(H,"viewMatrix",A.matrixWorldInverse);let ci=Pt.map.cameraPosition;ci!==void 0&&ci.setValue(H,Dt.setFromMatrixPosition(A.matrixWorld)),L.logarithmicDepthBuffer&&Pt.setValue(H,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&Pt.setValue(H,"isOrthographic",A.isOrthographicCamera===!0),xe!==A&&(xe=A,li=!0,Ri=!0)}if(Fe.needsLights&&(Mn.state.sunShadowMap.length>0&&Pt.setValue(H,"sunShadowMap",Mn.state.sunShadowMap,ae),Mn.state.directionalShadowMap.length>0&&Pt.setValue(H,"directionalShadowMap",Mn.state.directionalShadowMap,ae),Mn.state.spotShadowMap.length>0&&Pt.setValue(H,"spotShadowMap",Mn.state.spotShadowMap,ae),Mn.state.pointShadowMap.length>0&&Pt.setValue(H,"pointShadowMap",Mn.state.pointShadowMap,ae)),j.isSkinnedMesh){Pt.setOptional(H,j,"bindMatrix"),Pt.setOptional(H,j,"bindMatrixInverse");let gt=j.skeleton;gt&&(gt.boneTexture===null&&gt.computeBoneTexture(),Pt.setValue(H,"boneTexture",gt.boneTexture,ae))}j.isBatchedMesh&&(Pt.setOptional(H,j,"batchingTexture"),Pt.setValue(H,"batchingTexture",j._matricesTexture,ae),Pt.setOptional(H,j,"batchingIdTexture"),Pt.setValue(H,"batchingIdTexture",j._indirectTexture,ae),Pt.setOptional(H,j,"batchingColorTexture"),j._colorsTexture!==null&&Pt.setValue(H,"batchingColorTexture",j._colorsTexture,ae));let pe=ee.morphAttributes;if((pe.position!==void 0||pe.normal!==void 0||pe.color!==void 0)&&V.update(j,ee,Un),(li||Fe.receiveShadow!==j.receiveShadow)&&(Fe.receiveShadow=j.receiveShadow,Pt.setValue(H,"receiveShadow",j.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&B.environment!==null&&(Yt.envMapIntensity.value=B.environmentIntensity),Yt.dfgLUT!==void 0&&(Yt.dfgLUT.value=jx()),li){if(Pt.setValue(H,"toneMappingExposure",U.toneMappingExposure),Fe.needsLights&&Ha(Yt,Ri),Le&&$.fog===!0&&qe.refreshFogUniforms(Yt,Le),qe.refreshMaterialUniforms(Yt,$,ge,he,P.state.transmissionRenderTarget[A.id]),Fe.needsLights&&Fe.lightProbeGrid){let gt=Fe.lightProbeGrid;Yt.probesSH.value=gt.texture,Yt.probesMin.value.copy(gt.boundingBox.min),Yt.probesMax.value.copy(gt.boundingBox.max),Yt.probesResolution.value.copy(gt.resolution)}Ur.upload(H,kr(Fe),Yt,ae)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(Ur.upload(H,kr(Fe),Yt,ae),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&Pt.setValue(H,"center",j.center),Pt.setValue(H,"modelViewMatrix",j.modelViewMatrix),Pt.setValue(H,"normalMatrix",j.normalMatrix),Pt.setValue(H,"modelMatrix",j.matrixWorld),$.uniformsGroups!==void 0){let gt=$.uniformsGroups;for(let ci=0,Pi=gt.length;ci<Pi;ci++){let zr=gt[ci];ye.update(zr,Un),ye.bind(zr,Un)}}return Un}function Ha(A,B){A.ambientLightColor.needsUpdate=B,A.lightProbe.needsUpdate=B,A.sunLights.needsUpdate=B,A.sunLightShadows.needsUpdate=B,A.directionalLights.needsUpdate=B,A.directionalLightShadows.needsUpdate=B,A.pointLights.needsUpdate=B,A.pointLightShadows.needsUpdate=B,A.spotLights.needsUpdate=B,A.spotLightShadows.needsUpdate=B,A.rectAreaLights.needsUpdate=B,A.hemisphereLights.needsUpdate=B}function gc(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return le},this.getRenderTarget=function(){return Me},this.setRenderTargetTextures=function(A,B,ee){let $=Q.get(A);$.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),Q.get(A.texture).__webglTexture=B,Q.get(A.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:ee,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,B){let ee=Q.get(A);ee.__webglFramebuffer=B,ee.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(A,B=0,ee=0){Me=A,oe=B,le=ee;let $=null,j=!1,Le=!1;if(A){let Ie=Q.get(A);if(Ie.__useDefaultFramebuffer!==void 0){y.bindFramebuffer(H.FRAMEBUFFER,Ie.__webglFramebuffer),ve.copy(A.viewport),fe.copy(A.scissor),Ge=A.scissorTest,y.viewport(ve),y.scissor(fe),y.setScissorTest(Ge),ce=-1;return}else if(Ie.__webglFramebuffer===void 0)ae.setupRenderTarget(A);else if(Ie.__hasExternalTextures)ae.rebindTextures(A,Q.get(A.texture).__webglTexture,Q.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let at=A.depthTexture;if(Ie.__boundDepthTexture!==at){if(at!==null&&Q.has(at)&&(A.width!==at.image.width||A.height!==at.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ae.setupDepthRenderbuffer(A)}}let ze=A.texture;(ze.isData3DTexture||ze.isDataArrayTexture||ze.isCompressedArrayTexture)&&(Le=!0);let Xe=Q.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Xe[B])?$=Xe[B][ee]:$=Xe[B],j=!0):A.samples>0&&ae.useMultisampledRTT(A)===!1?$=Q.get(A).__webglMultisampledFramebuffer:Array.isArray(Xe)?$=Xe[ee]:$=Xe,ve.copy(A.viewport),fe.copy(A.scissor),Ge=A.scissorTest}else ve.copy(Oe).multiplyScalar(ge).floor(),fe.copy(ct).multiplyScalar(ge).floor(),Ge=rt;if(ee!==0&&($=K),y.bindFramebuffer(H.FRAMEBUFFER,$)&&y.drawBuffers(A,$),y.viewport(ve),y.scissor(fe),y.setScissorTest(Ge),j){let Ie=Q.get(A.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ie.__webglTexture,ee)}else if(Le){let Ie=B;for(let ze=0;ze<A.textures.length;ze++){let Xe=Q.get(A.textures[ze]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+ze,Xe.__webglTexture,ee,Ie)}}else if(A!==null&&ee!==0){let Ie=Q.get(A.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Ie.__webglTexture,ee)}ce=-1};function Wa(A){let B=Q.get(A);return(B.__readFormat!==A.format||B.__readType!==A.type)&&(B.__readFormat=A.format,B.__readType=A.type,B.__formatReadable=L.textureFormatReadable(A.format),B.__typeReadable=L.textureTypeReadable(A.type)),B}this.readRenderTargetPixels=function(A,B,ee,$,j,Le,ke,Ie=0){if(!(A&&A.isWebGLRenderTarget)){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ze=Q.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ke!==void 0&&(ze=ze[ke]),ze){y.bindFramebuffer(H.FRAMEBUFFER,ze);try{let Xe=A.textures[Ie],at=Xe.format,dt=Xe.type;A.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Ie);let ie=Wa(Xe);if(ie.__formatReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ie.__typeReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=A.width-$&&ee>=0&&ee<=A.height-j&&H.readPixels(B,ee,$,j,Ce.convert(at),Ce.convert(dt),Le)}finally{let Xe=Me!==null?Q.get(Me).__webglFramebuffer:null;y.bindFramebuffer(H.FRAMEBUFFER,Xe)}}},this.readRenderTargetPixelsAsync=async function(A,B,ee,$,j,Le,ke,Ie=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ze=Q.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ke!==void 0&&(ze=ze[ke]),ze)if(B>=0&&B<=A.width-$&&ee>=0&&ee<=A.height-j){y.bindFramebuffer(H.FRAMEBUFFER,ze);let Xe=A.textures[Ie],at=Xe.format,dt=Xe.type;A.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Ie);let ie=Wa(Xe);if(ie.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ie.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let St=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,St),H.bufferData(H.PIXEL_PACK_BUFFER,Le.byteLength,H.STREAM_READ),H.readPixels(B,ee,$,j,Ce.convert(at),Ce.convert(dt),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let qt=Me!==null?Q.get(Me).__webglFramebuffer:null;y.bindFramebuffer(H.FRAMEBUFFER,qt);let kt=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await zd(H,kt,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,St),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,Le),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(St),H.deleteSync(kt),Le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,B=null,ee=0){let $=Math.pow(2,-ee),j=Math.floor(A.image.width*$),Le=Math.floor(A.image.height*$),ke=B!==null?B.x:0,Ie=B!==null?B.y:0;ae.setTexture2D(A,0),H.copyTexSubImage2D(H.TEXTURE_2D,ee,0,0,ke,Ie,j,Le),y.unbindTexture()},this.copyTextureToTexture=function(A,B,ee=null,$=null,j=0,Le=0){let ke,Ie,ze,Xe,at,dt,ie,St,qt,kt=A.isCompressedTexture?A.mipmaps[Le]:A.image;if(ee!==null)ke=ee.max.x-ee.min.x,Ie=ee.max.y-ee.min.y,ze=ee.isBox3?ee.max.z-ee.min.z:1,Xe=ee.min.x,at=ee.min.y,dt=ee.isBox3?ee.min.z:0;else{let Yt=Math.pow(2,-j);ke=Math.floor(kt.width*Yt),Ie=Math.floor(kt.height*Yt),A.isDataArrayTexture?ze=kt.depth:A.isData3DTexture?ze=Math.floor(kt.depth*Yt):ze=1,Xe=0,at=0,dt=0}$!==null?(ie=$.x,St=$.y,qt=$.z):(ie=0,St=0,qt=0);let Ut=Ce.convert(B.format),Wt=Ce.convert(B.type),Fe;B.isData3DTexture?(ae.setTexture3D(B,0),Fe=H.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(ae.setTexture2DArray(B,0),Fe=H.TEXTURE_2D_ARRAY):(ae.setTexture2D(B,0),Fe=H.TEXTURE_2D),y.activeTexture(H.TEXTURE0),y.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,B.flipY),y.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),y.pixelStorei(H.UNPACK_ALIGNMENT,B.unpackAlignment);let Mn=y.getParameter(H.UNPACK_ROW_LENGTH),pt=y.getParameter(H.UNPACK_IMAGE_HEIGHT),Un=y.getParameter(H.UNPACK_SKIP_PIXELS),Fn=y.getParameter(H.UNPACK_SKIP_ROWS),li=y.getParameter(H.UNPACK_SKIP_IMAGES);y.pixelStorei(H.UNPACK_ROW_LENGTH,kt.width),y.pixelStorei(H.UNPACK_IMAGE_HEIGHT,kt.height),y.pixelStorei(H.UNPACK_SKIP_PIXELS,Xe),y.pixelStorei(H.UNPACK_SKIP_ROWS,at),y.pixelStorei(H.UNPACK_SKIP_IMAGES,dt);let Ri=A.isDataArrayTexture||A.isData3DTexture,Pt=B.isDataArrayTexture||B.isData3DTexture;if(A.isDepthTexture){let Yt=Q.get(A),pe=Q.get(B),gt=Q.get(Yt.__renderTarget),ci=Q.get(pe.__renderTarget);y.bindFramebuffer(H.READ_FRAMEBUFFER,gt.__webglFramebuffer),y.bindFramebuffer(H.DRAW_FRAMEBUFFER,ci.__webglFramebuffer);for(let Pi=0;Pi<ze;Pi++)Ri&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Q.get(A).__webglTexture,j,dt+Pi),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Q.get(B).__webglTexture,Le,qt+Pi)),H.blitFramebuffer(Xe,at,ke,Ie,ie,St,ke,Ie,H.DEPTH_BUFFER_BIT,H.NEAREST);y.bindFramebuffer(H.READ_FRAMEBUFFER,null),y.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(j!==0||A.isRenderTargetTexture||Q.has(A)){let Yt=Q.get(A),pe=Q.get(B);y.bindFramebuffer(H.READ_FRAMEBUFFER,z),y.bindFramebuffer(H.DRAW_FRAMEBUFFER,ne);for(let gt=0;gt<ze;gt++)Ri?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Yt.__webglTexture,j,dt+gt):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Yt.__webglTexture,j),Pt?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,pe.__webglTexture,Le,qt+gt):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,pe.__webglTexture,Le),j!==0?H.blitFramebuffer(Xe,at,ke,Ie,ie,St,ke,Ie,H.COLOR_BUFFER_BIT,H.NEAREST):Pt?H.copyTexSubImage3D(Fe,Le,ie,St,qt+gt,Xe,at,ke,Ie):H.copyTexSubImage2D(Fe,Le,ie,St,Xe,at,ke,Ie);y.bindFramebuffer(H.READ_FRAMEBUFFER,null),y.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Pt?A.isDataTexture||A.isData3DTexture?H.texSubImage3D(Fe,Le,ie,St,qt,ke,Ie,ze,Ut,Wt,kt.data):B.isCompressedArrayTexture?H.compressedTexSubImage3D(Fe,Le,ie,St,qt,ke,Ie,ze,Ut,kt.data):H.texSubImage3D(Fe,Le,ie,St,qt,ke,Ie,ze,Ut,Wt,kt):A.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,Le,ie,St,ke,Ie,Ut,Wt,kt.data):A.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,Le,ie,St,kt.width,kt.height,Ut,kt.data):H.texSubImage2D(H.TEXTURE_2D,Le,ie,St,ke,Ie,Ut,Wt,kt);y.pixelStorei(H.UNPACK_ROW_LENGTH,Mn),y.pixelStorei(H.UNPACK_IMAGE_HEIGHT,pt),y.pixelStorei(H.UNPACK_SKIP_PIXELS,Un),y.pixelStorei(H.UNPACK_SKIP_ROWS,Fn),y.pixelStorei(H.UNPACK_SKIP_IMAGES,li),Le===0&&B.generateMipmaps&&H.generateMipmap(Fe),y.unbindTexture()},this.initRenderTarget=function(A){Q.get(A).__webglFramebuffer===void 0&&ae.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?ae.setTextureCube(A,0):A.isData3DTexture?ae.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?ae.setTexture2DArray(A,0):ae.setTexture2D(A,0),y.unbindTexture()},this.resetState=function(){oe=0,le=0,Me=null,y.reset(),Ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return yi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=yt._getDrawingBufferColorSpace(e),t.unpackColorSpace=yt._getUnpackColorSpace()}};var Sf={idle:0,listening:1,thinking:2,speaking:3,working:4};var bf=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,wf=`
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
}`;var Xt='"Sora", "Manrope", system-ui, sans-serif',cn='"Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',Gt="#F4F6FA",an="#A7B0C0",An="#5EEAD4",Ba="#FBBF24",Qx={listening:"Listening",thinking:"Thinking"},nu=1;async function ev(){if(typeof FontFace>"u"||!document.fonts)return;let i=[new FontFace("Sora","url(../fonts/sora.woff2)",{weight:"300 800"}),new FontFace("Manrope","url(../fonts/manrope.woff2)",{weight:"400 700"})],e=Promise.all(i.map(async t=>{await t.load(),document.fonts.add(t)}));await Promise.race([e,new Promise(t=>setTimeout(t,2500))]).catch(()=>{})}var Ef=`
float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}`,tv=`
uniform float uTime; uniform float uEnergy;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${Ef}
void main() {
  vec3 p = position;
  float d = noise3(p * 22.0 + vec3(0.0, uTime * 0.9, uTime * 0.6));
  p += normal * (d - 0.5) * (0.004 + uEnergy * 0.016);
  vP = p * 11.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`,nv=`
uniform float uTime; uniform float uEnergy; uniform float uThink;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uGlow;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${Ef}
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
}`;function Qt(i,e,t=2400){let n=document.createElement("canvas");n.width=Math.max(8,Math.round(i*t)),n.height=Math.max(8,Math.round(e*t));let s=n.getContext("2d"),r=new Us(n);r.colorSpace=_n,r.anisotropy=nu;let a=new rn({map:r,transparent:!0,depthWrite:!1}),o=new lt(new Oi(i,e),a);return{canvas:n,ctx:s,tex:r,mesh:o,w:n.width,h:n.height,update(){r.needsUpdate=!0}}}function Jn(i,e,t,n,s,r){r=Math.min(r,n/2,s/2),i.beginPath(),i.moveTo(e+r,t),i.arcTo(e+n,t,e+n,t+s,r),i.arcTo(e+n,t+s,e,t+s,r),i.arcTo(e,t+s,e,t,r),i.arcTo(e,t,e+n,t,r),i.closePath()}function Nn(i,e,t,n,s={}){i.clearRect(0,0,e,t);let r=3,a=r;Jn(i,a,a,e-a*2,t-a*2,n);let o=i.createLinearGradient(0,0,0,t);if(o.addColorStop(0,s.fill0||"rgba(24, 27, 36, 0.94)"),o.addColorStop(1,s.fill1||"rgba(13, 15, 21, 0.95)"),i.fillStyle=o,i.fill(),i.lineWidth=s.hot?r*1.6:r,i.strokeStyle=s.hot?"rgba(94, 234, 212, 0.9)":"rgba(255, 255, 255, 0.13)",i.stroke(),!s.hot){let c=i.createLinearGradient(a+n,0,e-a-n,0);c.addColorStop(0,"rgba(255,255,255,0)"),c.addColorStop(.5,"rgba(255,255,255,0.34)"),c.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=c,i.fillRect(a+n,a-r/2,e-2*(a+n),r)}}function mt(i,e,t,n,s,r,a=500,o="left",c=cn,h="0px"){i.font=`${a} ${s}px ${c}`,i.fillStyle=r,i.textAlign=o,i.textBaseline="alphabetic","letterSpacing"in i&&(i.letterSpacing=h),i.fillText(e,t,n),"letterSpacing"in i&&(i.letterSpacing="0px")}function En(i,e,t){if(e=String(e||""),i.measureText(e).width<=t)return e;for(;e&&i.measureText(e+"\u2026").width>t;)e=e.slice(0,-1);return e+"\u2026"}function Tf(){let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,0.9)"),t.addColorStop(.35,"rgba(255,255,255,0.32)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128);let n=new Us(i);return n.colorSpace=_n,n}var iv={mic(i){i.beginPath(),Jn(i,39,16,22,42,11),i.stroke(),i.beginPath(),i.arc(50,48,22,.12*Math.PI,.88*Math.PI),i.stroke(),i.beginPath(),i.moveTo(50,70),i.lineTo(50,84),i.stroke()},done(i){i.beginPath(),i.moveTo(27,52),i.lineTo(43,68),i.lineTo(74,35),i.stroke()},quiet(i){i.beginPath(),Jn(i,32,32,36,36,7),i.stroke()},end(i){i.beginPath(),i.moveTo(20,60),i.quadraticCurveTo(50,32,80,60),i.lineTo(72,69),i.lineTo(61,61),i.lineTo(61,53),i.quadraticCurveTo(50,48,39,53),i.lineTo(39,61),i.lineTo(28,69),i.closePath(),i.stroke()},eye(i){i.beginPath(),i.moveTo(14,50),i.quadraticCurveTo(50,16,86,50),i.quadraticCurveTo(50,84,14,50),i.stroke(),i.beginPath(),i.arc(50,50,11,0,Math.PI*2),i.stroke()},pc(i){i.beginPath(),Jn(i,16,22,68,44,6),i.stroke(),i.beginPath(),i.moveTo(36,82),i.lineTo(64,82),i.moveTo(50,66),i.lineTo(50,82),i.stroke()},pin(i){i.beginPath(),i.moveTo(50,86),i.lineTo(50,62),i.stroke(),i.beginPath(),i.moveTo(31,62),i.lineTo(69,62),i.lineTo(62,46),i.lineTo(62,20),i.lineTo(38,20),i.lineTo(38,46),i.closePath(),i.stroke()},leave(i){i.beginPath(),i.moveTo(32,32),i.lineTo(68,68),i.moveTo(68,32),i.lineTo(32,68),i.stroke()},think(i){for(let e=0;e<3;e++)i.beginPath(),i.arc(30+e*20,50,4.5,0,Math.PI*2),i.stroke()},photos(i){i.beginPath(),Jn(i,16,24,68,52,8),i.stroke(),i.beginPath(),i.moveTo(23,69),i.lineTo(42,49),i.lineTo(56,62),i.lineTo(65,54),i.lineTo(78,69),i.stroke(),i.beginPath(),i.arc(64,38,5,0,Math.PI*2),i.stroke()},style(i){let e=(t,n,s)=>{i.beginPath(),i.moveTo(t,n-s),i.quadraticCurveTo(t,n,t+s,n),i.quadraticCurveTo(t,n,t,n+s),i.quadraticCurveTo(t,n,t-s,n),i.quadraticCurveTo(t,n,t,n-s),i.stroke()};e(44,56,26),e(74,28,12)},folder(i){i.beginPath(),i.moveTo(14,30),i.lineTo(40,30),i.lineTo(48,38),i.lineTo(86,38),i.lineTo(86,78),i.lineTo(14,78),i.closePath(),i.stroke()},doc(i){i.beginPath(),i.moveTo(28,14),i.lineTo(60,14),i.lineTo(76,30),i.lineTo(76,86),i.lineTo(28,86),i.closePath(),i.stroke(),i.beginPath(),i.moveTo(38,50),i.lineTo(66,50),i.moveTo(38,62),i.lineTo(66,62),i.moveTo(38,74),i.lineTo(56,74),i.stroke()},close(i){i.beginPath(),i.moveTo(34,34),i.lineTo(66,66),i.moveTo(66,34),i.lineTo(34,66),i.stroke()},back(i){i.beginPath(),i.moveTo(58,30),i.lineTo(38,50),i.lineTo(58,70),i.stroke()},next(i){i.beginPath(),i.moveTo(42,30),i.lineTo(62,50),i.lineTo(42,70),i.stroke()},up(i){i.beginPath(),i.moveTo(30,56),i.lineTo(50,36),i.lineTo(70,56),i.moveTo(50,36),i.lineTo(50,74),i.stroke()},search(i){i.beginPath(),i.arc(44,44,20,0,Math.PI*2),i.stroke(),i.beginPath(),i.moveTo(59,59),i.lineTo(76,76),i.stroke()},pause(i){i.beginPath(),i.moveTo(40,32),i.lineTo(40,68),i.moveTo(60,32),i.lineTo(60,68),i.stroke()},holo(i){i.beginPath(),i.moveTo(50,22),i.lineTo(76,36),i.lineTo(76,64),i.lineTo(50,78),i.lineTo(24,64),i.lineTo(24,36),i.closePath(),i.stroke(),i.beginPath(),i.moveTo(24,36),i.lineTo(50,50),i.lineTo(76,36),i.moveTo(50,50),i.lineTo(50,78),i.stroke()}};function Af(i,e){let{ctx:t,w:n,h:s}=i;t.clearRect(0,0,n,s),t.beginPath(),t.arc(n/2,s/2,n/2-4,0,Math.PI*2),t.fillStyle="rgba(20, 23, 31, 0.95)",t.fill(),t.lineWidth=3,t.strokeStyle="rgba(255,255,255,0.18)",t.stroke(),Ci(t,e,n/2,s/2,n*.62,Gt,7),i.update()}function Ci(i,e,t,n,s,r=Gt,a=6){i.save();let o=s/100;i.translate(t-50*o,n-50*o),i.scale(o,o),i.strokeStyle=r,i.fillStyle=r,i.lineWidth=a,i.lineCap="round",i.lineJoin="round",iv[e]?.(i),i.restore()}async function hS({mode:i,session:e,api:t,tint:n}){let s=i==="flat",r=i==="immersive-ar",a=t.util;await ev();let o=new hc({antialias:!0,alpha:!0,powerPreference:"high-performance"});o.setClearColor(0,0),o.outputColorSpace=_n,o.setPixelRatio(s?Math.min(2,window.devicePixelRatio||1):1),nu=Math.max(1,o.capabilities.getMaxAnisotropy?.()||1),o.setSize(window.innerWidth,window.innerHeight);let c=o.domElement;Object.assign(c.style,{position:"fixed",inset:"0",width:"100vw",height:"100vh",zIndex:"2147483000",touchAction:"none",display:s?"block":"none"}),document.body.appendChild(c);let h=new oa,d=new Pn(70,window.innerWidth/window.innerHeight,.01,100);d.position.set(0,1.6,0),h.add(d);let _=[],u=l=>(_.push(l),l),g=[],M=0,w=(()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}})(),v=l=>1-Math.pow(1-Math.min(1,Math.max(0,l)),4),m=!1,R={a:new je,b:new je,c:new je},D=null,E=0,I=8246268,P=!1;try{E=Math.max(0,ka.findIndex(l=>l.name===localStorage.getItem("izuki.vr.theme")))}catch{}function F(l){let p=ka[l];if(R.a.setRGB(...p.orb[0]),R.b.setRGB(...p.orb[1]),R.c.setRGB(...p.orb[2]),l===0&&n){let S=parseInt(n.slice(1),16),f=new je((S>>16&255)/255,(S>>8&255)/255,(S&255)/255);R.a.lerp(f,.6),R.b.lerp(f,.35),R.c.lerp(f,.45)}I=p.halo,D&&(D.uniforms.uA.value.copy(R.a),D.uniforms.uB.value.copy(R.b),D.uniforms.uC.value.copy(R.c)),Ae?.set(p);let x=!!p.light&&!!Ae;if(x!==P){P=x;for(let S of Be)S.draw()}}function b(){E=(E+1)%ka.length,F(E);try{localStorage.setItem("izuki.vr.theme",ka[E].name)}catch{}return"This is "+ka[E].name+(r?".":", with its own sky.")+" Say \u201Cchange your look\u201D again for the next one."}let C=new Jt;C.visible=!1,h.add(C);let U=u(new pn({uniforms:{uTime:{value:0},uEnergy:{value:0},uThink:{value:0},uA:{value:R.a},uB:{value:R.b},uC:{value:R.c},uGlow:{value:new je(.82,.95,1)}},vertexShader:tv,fragmentShader:nv,transparent:!0})),G=new lt(u(new Ln(.085,64,48)),U);G.renderOrder=2;let q=u(new fi({map:u(Tf()),color:6220500,transparent:!0,blending:Kt,depthWrite:!1,opacity:.3})),K=new Si(q);K.scale.setScalar(.42),K.renderOrder=1;let z=u(new rn({color:6220500,transparent:!0,opacity:0,blending:Kt,depthWrite:!1})),ne=new lt(u(new bi(.118,.003,8,120,Math.PI*1.4)),z),oe=u(new rn({color:6220500,transparent:!0,opacity:0,blending:Kt,depthWrite:!1})),le=new lt(u(new bi(.112,.0022,8,128)),oe);le.visible=!1,le.renderOrder=2;let Me=u(new rn({color:6220500,transparent:!0,opacity:0,blending:Kt,depthWrite:!1})),ce=new lt(u(new bi(.1,.0016,8,160)),Me);ce.visible=!1,C.add(K,G,ne,le,ce),D=u(new pn({uniforms:{uTime:{value:0},uEnergy:{value:0},uPulse:{value:0},uState:{value:0},uAspect:{value:1.6},uOpacity:{value:.55},uA:{value:R.a.clone()},uB:{value:R.b.clone()},uC:{value:R.c.clone()}},vertexShader:bf,fragmentShader:wf,transparent:!0,depthWrite:!1,blending:Kt}));let xe=new lt(u(new Oi(.86,.54)),D);xe.position.set(0,.01,-.14),xe.renderOrder=0,C.add(xe);let ve=Qt(.56,.19);ve.mesh.position.set(0,-.2,.01),C.add(ve.mesh),u(ve.tex),u(ve.mesh.material),u(ve.mesh.geometry),g.push(ve.mesh.material);let fe={state:"",you:"",reply:"",stage:"",mic:0,energy:0,think:0,hovered:!1,hint:s?"Click the orb to talk. Drag to look around.":"Point at the orb and pull the trigger (or pinch) to talk."};function Ge(){let{ctx:l,w:p,h:x}=ve;Nn(l,p,x,52);let S=56,f=30,T=Qx[fe.state]||fe.stage||"";T?(l.beginPath(),l.arc(S+9,f+34,9,0,Math.PI*2),l.fillStyle=An,l.fill(),l.font=`600 30px ${Xt}`,mt(l,En(l,T,p-S*2-40),S+34,f+45,30,An,600,"left",Xt,"0.02em"),f+=62):f+=14,fe.you&&(l.font=`500 34px ${cn}`,mt(l,En(l,fe.you,p-S*2),S,f+=40,34,an,500),f+=10);let k=fe.reply||(fe.you?"":fe.hint),O=(X,te)=>(l.font=`500 ${te}px ${cn}`,l.measureText(X).width),Y=fe.notice?a.fitLines(fe.notice,p-S*2,2,30,26,O):null,W=Y?Y.lines.length*Y.size*1.3+22:0;if(k){let X=x-f-36-W,te=Math.max(1,Math.floor(X/(32*1.32))),se=a.fitLines(k,p-S*2,Math.min(te,5),50,32,O),we=se.size*1.32;f+=6;for(let ue of se.lines)mt(l,ue,S,f+=we,se.size,fe.reply?Gt:an,500)}if(At(fe.notice||fe.reply),Y){let X=x-32-(Y.lines.length-1)*Y.size*1.3;for(let te of Y.lines)mt(l,te,S,X,Y.size,fe.noticeWarn?Ba:an,500),X+=Y.size*1.3}ve.update()}let Tt=null,_t=!1,At=l=>{_t&&Tt&&l&&Tt.textContent!==l&&(Tt.textContent=l)},he=0;function ge(l,p=12e3,x=!1){fe.notice=String(l||""),fe.noticeWarn=!!x,clearTimeout(he),he=setTimeout(()=>{fe.notice="",Ge()},p),Ge()}let Be=[];function Ke(l,p,x){let S=Qt(.088,.112,2400);u(S.tex),u(S.mesh.material),u(S.mesh.geometry),g.push(S.mesh.material);let f={c:S,icon:l,label:p,hot:!1,on:!1,shown:!0};return f.draw=()=>{let{ctx:T,w:k,h:O}=S;T.clearRect(0,0,k,O);let Y=k*.38,W=k/2,X=Y+10;T.beginPath(),T.arc(W,X,Y,0,Math.PI*2);let te=T.createLinearGradient(0,X-Y,0,X+Y);te.addColorStop(0,f.hot?"rgba(44, 50, 64, 0.97)":"rgba(26, 29, 38, 0.95)"),te.addColorStop(1,f.hot?"rgba(26, 30, 40, 0.97)":"rgba(14, 16, 22, 0.95)"),T.fillStyle=te,T.fill(),T.lineWidth=f.hot||f.on?5:3,T.strokeStyle=f.on?An:f.hot?"rgba(255,255,255,0.55)":"rgba(255,255,255,0.16)",T.stroke(),Ci(T,f.icon,W,X,Y*1.05,f.on?An:Gt,6.5);let se=P?{on:"#0F766E",hot:"#11151C",rest:"#2A303B"}:{on:An,hot:Gt,rest:an};mt(T,f.label,W,O-12,30,f.on?se.on:f.hot?se.hot:se.rest,600,"center",Xt,"0.01em"),S.update()},f.set=(T,k)=>{T===f.icon&&k===f.label||(f.icon=T,f.label=k,f.draw())},f.setOn=T=>{!!T!==f.on&&(f.on=!!T,f.draw())},f.draw(),rt(S.mesh,{tap:x,hover:T=>{f.hot=T,f.draw(),S.mesh.position.z=T?.026:.02}}),C.add(S.mesh),Be.push(f),f}function Oe(){let l=Be.filter(x=>x.shown),p=l.length>6?.088:.1;l.forEach((x,S)=>{x.c.mesh.visible=!0,x.c.mesh.position.set((S-(l.length-1)/2)*p,-.375,.02)});for(let x of Be)x.shown||(x.c.mesh.visible=!1)}let ct=[];function rt(l,p){return l.userData.ui=p,ct.push(l),l}function tt(l){let p=ct.indexOf(l);p>=0&&ct.splice(p,1)}let Mt=l=>{for(let p=l;p;p=p.parent)if(!p.visible)return!1;return!0},Ct=new Ta;Ct.far=10;let Ue=new N,Dt=new N,en=new di,Nt=0,Bt=[],on=u(new Fs(.006,20)),H=u(new It().setAttribute("position",new st([0,0,0,0,0,-1],3)));function mn(l,p){let x={kind:l,ctrl:p,source:null,hit:null,hover:null,press:null,origin:new N,dir:new N,buttons:[],scrollAt:0};return x.dot=new lt(on,u(new rn({color:16777215,transparent:!0,opacity:.9,depthTest:!1}))),x.dot.renderOrder=999,x.dot.visible=!1,h.add(x.dot),p&&(x.line=new Fi(H,u(new ii({color:10482666,transparent:!0,opacity:.5}))),x.line.visible=!1,p.add(x.line)),Bt.push(x),x}let Et=(l,p=.25,x=16)=>{try{l.source?.gamepad?.hapticActuators?.[0]?.pulse?.(p,x)}catch{}};function L(l,p=!1){if(!l.hit)return;let x=l.hit.object.userData.ui,S=x.drag?x.drag():null;if(l.press={u:x,obj:l.hit.object,hit:l.hit,drag:S,grabOnly:p,dist:l.hit.distance,start:l.hit.point.clone(),offset:S?S.position.clone().sub(l.hit.point):null,moved:!1,t0:performance.now()},!S&&x.turn&&(l.press.turn=hu(x.turn())),Et(l,.35,20),!p)try{x.down?.(l)}catch(f){console.warn("vr down",f)}}let y=new N,Z=new N,Q=new N;function ae(l,p){let x=l.source?.hand?o.xr.getHand(l.index):null,S=x?.joints?.["index-finger-tip"],f=x?.joints?.["thumb-tip"];return S&&f?(S.getWorldPosition(p),f.getWorldPosition(Z),p.add(Z).multiplyScalar(.5)):l.ctrl.getWorldPosition(p)}function be(l){if(s||!l.source)return!1;ae(l,y);let p=null,x=1/0;for(let f of ct){let T=f.userData.ui;if(!(T.drag||T.grab||T.turn)||!Mt(f))continue;let k=f.geometry;k.boundingBox||k.computeBoundingBox(),f.updateWorldMatrix(!0,!1),Q.copy(y),f.worldToLocal(Q);let O=k.boundingBox,Y=f.getWorldScale(Z),W=(f===G?.07:.03)/Math.max(.001,Y.x),X=Math.max(O.min.x-Q.x,0,Q.x-O.max.x),te=Math.max(O.min.y-Q.y,0,Q.y-O.max.y),se=Math.max(O.min.z-Q.z,0,Q.z-O.max.z);if(X>W||te>W||se>W+.05/Math.max(.001,Y.x))continue;let we=Math.hypot(X,te,se);we<x&&(x=we,p={m:f,u:T})}if(!p)return!1;if(!(p.u.drag||p.u.grab)&&p.u.turn)return l.press={u:p.u,obj:p.m,hit:null,drag:null,turn:hu(p.u.turn()),direct:!0,grabOnly:!1,start:y.clone(),moved:!1,t0:performance.now()},Et(l,.5,28),!0;let S=(p.u.drag||p.u.grab)();return S?(l.press={u:p.u,obj:p.m,hit:null,drag:S,direct:!0,grabOnly:!1,offset:S.position.clone().sub(y),start:y.clone(),moved:!1,t0:performance.now()},Et(l,.5,28),!0):!1}function Te(l,p=!0){let x=l.press;if(l.press=null,!!x){if(!x.grabOnly)try{x.u.up?.(performance.now()-x.t0,p&&!x.moved)}catch(S){console.warn("vr up",S)}if(x.moved&&x.turn){J.view.spin=Math.max(-4,Math.min(4,x.turn.vel));return}if(x.moved){x.u.dropped?.();return}if(x.direct){if(!p)return;let S=null,f=x.obj.geometry?.parameters;if(f?.width&&f?.height){ae(l,y);let T=x.obj.worldToLocal(y.clone());S={uv:{x:Math.max(0,Math.min(1,T.x/f.width+.5)),y:Math.max(0,Math.min(1,T.y/f.height+.5))},point:y.clone()}}try{x.u.tap?.(S,l)}catch(T){console.warn("vr tap",T)}return}if(!(x.grabOnly||!p)&&!(!l.hit||l.hit.object!==x.obj))try{x.u.tap?.(l.hit,l)}catch(S){console.warn("vr tap",S)}}}function re(l){l.lookAt(Ue.x,l.position.y,Ue.z)}let me=[],Se=(l,p,x,S)=>{l.addEventListener(p,x,S),me.push(()=>l.removeEventListener(p,x,S))},qe=null;if(!s){for(let l=0;l<2;l++){let p=o.xr.getController(l);h.add(p);let x=mn("xr",p);x.index=l,Se(p,"connected",S=>{x.source=S.data,x.line.visible=!0}),Se(p,"disconnected",()=>{x.source=null,x.line.visible=!1,x.dot.visible=!1,x.press=null}),Se(p,"selectstart",()=>{x.selected=!1,!be(x)&&(de(x),L(x))}),Se(p,"select",()=>{x.selected=!0}),Se(p,"selectend",()=>{de(x),Te(x,x.selected),x.selected=!1}),Se(p,"squeezestart",()=>{be(x)||(de(x),L(x,!0))}),Se(p,"squeezeend",()=>Te(x,!1))}for(let l=0;l<2;l++)h.add(o.xr.getHand(l));if(!r){let l=u(new Ln(.006,8,6)),p=u(new rn({color:13496317,transparent:!0,opacity:.85}));qe={jointGeo:l,jointMat:p}}}let Re=0;if(!s)try{o.xr.enabled=!0;let l=e.enabledFeatures,p=!l||l.includes("local-floor")?"local-floor":"local";p==="local"&&(Re=-1.6),o.xr.setReferenceSpaceType(p);try{o.xr.setFramebufferScaleFactor(1.25)}catch{}await o.xr.setSession(e);try{o.xr.setFoveation(.2)}catch{}let x=[...e.inputSources||[]].filter(S=>!Bt.some(f=>f.source===S));if(x.length){let S=new Event("inputsourceschange");Object.assign(S,{session:e,added:x,removed:[]}),e.dispatchEvent(S)}}catch(l){for(let p of me)try{p()}catch{}c.remove(),o.dispose();try{await e.end()}catch{}throw l}let Ae=r?null:sv(h,Re);F(E);let Ye=new Ve,Ze=s?mn("mouse",null):null,nt=null,V=-.2,Ee=0;if(s){Ze.source={};let l=p=>{Ye.set(p.clientX/window.innerWidth*2-1,-(p.clientY/window.innerHeight)*2+1)};Se(c,"pointermove",p=>{l(p),nt&&(Ee-=(p.clientX-nt.x)*.004,V-=(p.clientY-nt.y)*.004,V=Math.max(-1.2,Math.min(1.2,V)),nt={x:p.clientX,y:p.clientY})}),Se(c,"pointerdown",p=>{l(p),de(Ze),Ze.hit?L(Ze):nt={x:p.clientX,y:p.clientY},c.setPointerCapture?.(p.pointerId)}),Se(c,"pointerup",p=>{l(p),nt=null,de(Ze),Te(Ze)}),Se(c,"pointercancel",()=>{nt=null,Ze.press=null}),Se(c,"wheel",p=>{let x=Ze.hit?.object.userData.ui;x?.scroll&&(p.preventDefault(),x.scroll(Math.sign(p.deltaY)*Math.min(5,Math.ceil(Math.abs(p.deltaY)/60))))},{passive:!1}),Se(window,"keydown",p=>{p.key==="Escape"?Xr():p.key===" "&&p.target===document.body&&(p.preventDefault(),t.tapOrb())}),Se(window,"resize",()=>{d.aspect=window.innerWidth/window.innerHeight,d.updateProjectionMatrix(),o.setSize(window.innerWidth,window.innerHeight)})}function de(l){if(l.kind==="mouse")Ct.setFromCamera(Ye,d),l.origin.copy(Ct.ray.origin),l.dir.copy(Ct.ray.direction);else{if(!l.source)return!1;l.ctrl.getWorldPosition(l.origin),l.ctrl.getWorldQuaternion(en),l.dir.set(0,0,-1).applyQuaternion(en)}Ct.set(l.origin,l.dir);let p=Ct.intersectObjects(ct,!1);return l.hit=p.find(x=>Mt(x.object))||null,!0}function Ce(l){l.holdAt=performance.now(),l.holdListening=fe.state==="listening",l.holdListening||t.tapOrb()}function Ne(l,p){let x=l.holdListening;l.holdListening=!1,(x||p>600)&&t.tapOrb()}rt(G,{tap:()=>t.tapOrb(),drag:()=>C,dropped:()=>{C.userData.placed=!0},hover:l=>{fe.hovered=l}}),rt(ve.mesh,{drag:()=>C,dropped:()=>{C.userData.placed=!0}});let ye=Ke("mic","Talk",null);Object.assign(ye.c.mesh.userData.ui,{tap:null,down:()=>Ce(ye),up:(l,p)=>{p&&Ne(ye,l)}});let $e=Ke("pause","Pause",()=>t.hangUp()),We=Ke("eye","Look",()=>{Hs(),t.look()}),Ot=()=>{_e.open?B():A().then(l=>{l&&t.speak(l)})},Rt=()=>{let l=t.lastReply();l?mu(l):t.speak("There's nothing to pin yet. Ask me something first.")},zn=()=>{if(ie.open)return Fn();if(!t.pc.current())return ge("Your photos are on your PC: pair this headset with it once (leave the room, Remote, Pair).",12e3,!0);Un("Pictures").then(l=>{l&&ge(l,12e3,!0)})},Kn=()=>ge(b(),5e3),fc=Ke("photos","Photos",zn),pc=Ke("pc","My PC",Ot);Ke("pin","Pin",Rt),Ke("style","Style",Kn),Ke("leave","Leave",()=>Xr()),$e.shown=!1,We.shown=!1,Oe();let ji=[];function Ts(l,p,x){let S=Qt(.205,.054,2400);u(S.tex),u(S.mesh.material),u(S.mesh.geometry),m||g.push(S.mesh.material);let f={c:S,hot:!1};return f.draw=()=>{let{ctx:T,w:k,h:O}=S;Nn(T,k,O,(O-6)/2,{hot:f.hot}),Ci(T,l,58,O/2,50,An,7),T.font=`500 37px ${cn}`,mt(T,En(T,p,k-124),98,O/2+13,37,Gt,500),S.update()},f.draw(),rt(S.mesh,{tap:()=>{Or(),t.ask(x)},hover:T=>{f.hot=T,f.draw()}}),C.add(S.mesh),ji.push(f),f}let Vs=!1;try{Vs=localStorage.getItem("izuki.vr.tried")!=="1"}catch{}function Or(){Vs=!1;for(let l of ji)l.c.mesh.visible=!1;try{localStorage.setItem("izuki.vr.tried","1")}catch{}}function za(){ji.forEach((l,p)=>{l.c.mesh.position.set((p-(ji.length-1)/2)*.218,.17,.01)}),bc()}t.hasCamera().then(l=>{We.shown=!!l,Oe(),Ts(l?"eye":"mic",l?"\u201CWhat's this?\u201D":"\u201CWhat can you do?\u201D",l?"What's this?":"What can you do?"),Ts("photos","\u201CShow my photos\u201D","Show my photos"),Ts("style","\u201CChange your look\u201D","Change your look"),za()});let Pe={group:new Jt,photo:null,text:Qt(.5,.15),img:null,url:"",want:"",closed:"",seq:0,marks:[],say:"",t0:0,anim:!1,close:Qt(.05,.05)};Pe.group.visible=!1,h.add(Pe.group),rt(Pe.text.mesh,{drag:()=>Pe.group}),u(Pe.text.tex),u(Pe.close.tex),Pe.group.add(Pe.text.mesh,Pe.close.mesh),Af(Pe.close,"close"),rt(Pe.close.mesh,{tap:()=>{Pe.seq++,Pe.closed=Pe.want,Pe.group.visible=!1}});function Gs(){let{ctx:l,w:p,h:x}=Pe.text;Nn(l,p,x,44);let S=(k,O)=>(l.font=`500 ${O}px ${cn}`,l.measureText(k).width),f=a.fitLines(Pe.say,p-96,4,38,26,S),T=22;for(let k of f.lines)mt(l,k,48,T+=f.size*1.32,f.size,Gt,500);Pe.text.update(),At(Pe.say)}function Br(l){let p=Pe.photo;if(!p||!Pe.img)return;let{ctx:x,w:S,h:f}=p;x.clearRect(0,0,S,f),x.save(),Jn(x,0,0,S,f,28),x.clip(),x.drawImage(Pe.img,0,0,S,f),x.restore();let T=Pe.marks.length,k=S*(Pe.steps?.03:.065),O=Y=>({x:Y.x/1e3*S,y:Y.y/1e3*f});Pe.marks.forEach((Y,W)=>{let X=Math.max(0,Math.min(1,l*T-W));if(X<=0)return;let{x:te,y:se}=O(Y);if(Pe.steps&&W>0&&Va(x,O(Pe.marks[W-1]),{x:te,y:se},k,Math.min(1,X*2)),x.save(),x.shadowColor="rgba(0,0,0,0.55)",x.shadowBlur=10,x.shadowOffsetY=3,x.strokeStyle=An,x.lineWidth=6,x.lineCap="round",x.beginPath(),x.arc(te,se,k,-Math.PI/2,-Math.PI/2+Math.PI*2*X),x.stroke(),x.restore(),Pe.steps&&T>1&&X>.3){let we=Math.min(S-26,Math.max(26,te-k*.75)),ue=Math.min(f-26,Math.max(26,se-k*.75));x.save(),x.shadowColor="rgba(0,0,0,0.5)",x.shadowBlur=8,x.fillStyle=An,x.beginPath(),x.arc(we,ue,22,0,Math.PI*2),x.fill(),x.restore(),x.font=`700 26px ${cn}`;let Je=String(W+1);mt(x,Je,we-x.measureText(Je).width/2,ue+9,26,"#0b1016",700)}if(X>.85&&Y.label){x.font=`600 28px ${cn}`;let we=x.measureText(Y.label).width,ue=Math.min(S-we-40,Math.max(10,te-we/2-16)),Je=se+k+12>f-50?se-k-56:se+k+12;Pe.steps&&(ue=te+k+16+we+32<=S-10?te+k+16:Math.max(10,te-k-16-we-32),Je=Math.min(f-54,Math.max(10,se-22))),Jn(x,ue,Je,we+32,44,22),x.fillStyle="rgba(14,16,22,0.88)",x.fill(),mt(x,Y.label,ue+16,Je+31,28,Gt,600)}}),p.update()}function Va(l,p,x,S,f){let T=x.x-p.x,k=x.y-p.y,O=Math.hypot(T,k);if(O<=2*S+12)return;let Y=T/O,W=k/O,X=p.x+Y*(S+6),te=p.y+W*(S+6),se=(O-2*S-12)*f,we=X+Y*se,ue=te+W*se;if(l.save(),l.shadowColor="rgba(0,0,0,0.5)",l.shadowBlur=8,l.strokeStyle=An,l.lineWidth=5,l.lineCap="round",l.setLineDash([16,12]),l.beginPath(),l.moveTo(X,te),l.lineTo(we,ue),l.stroke(),l.setLineDash([]),f>=1){let et=-W,ht=Y;l.fillStyle=An,l.beginPath(),l.moveTo(we+Y*4,ue+W*4),l.lineTo(we-Y*18+et*18*.6,ue-W*18+ht*18*.6),l.lineTo(we-Y*18-et*18*.6,ue-W*18-ht*18*.6),l.closePath(),l.fill()}l.restore()}function Hs(){Pe.group.visible&&(Pe.say="Looking\u2026",Gs())}async function Ga({url:l,w:p,h:x,marks:S,say:f,picked:T,steps:k}){if(T)Pe.closed="";else if(l===Pe.closed)return;let O=++Pe.seq;if(Pe.want=l,l!==Pe.url){let Y=new Image;Y.src=l;try{await Y.decode()}catch{return}if(O!==Pe.seq)return;Pe.img=Y,Pe.url=l;let W=x/Math.max(1,p),X=Math.min(.42,.5*W),te=X/W;Pe.photo&&(tt(Pe.photo.mesh),Pe.group.remove(Pe.photo.mesh),Pe.photo.tex.dispose(),Pe.photo.mesh.geometry.dispose(),Pe.photo.mesh.material.dispose()),Pe.photo=Qt(te,X,2048),Pe.group.add(Pe.photo.mesh),rt(Pe.photo.mesh,{drag:()=>Pe.group}),Pe.photo.mesh.position.set(0,.1,0),Pe.text.mesh.position.set(0,.1-X/2-.09,0),Pe.close.mesh.position.set(te/2-.01,.1+X/2-.01,.005)}if(Pe.marks=Array.isArray(S)?S:[],Pe.steps=!!k,Pe.say=String(f||""),Pe.t0=performance.now(),Pe.anim=Pe.marks.length>0,!Pe.group.visible){let Y=Nt-.6,W=.85;Pe.group.position.set(Ue.x-Math.sin(Y)*W,Ue.y-.08,Ue.z-Math.cos(Y)*W),re(Pe.group)}Pe.group.visible=!0,Br(Pe.anim?0:1),Gs()}let _e={group:new Jt,open:!1,live:!1,gen:0,target:null,err:"",clicks:Promise.resolve(),doing:"",busy:!1,screen:null,bar:Qt(1.6,.09),handle:Qt(.32,.035),aspect:9/16};_e.group.visible=!1,h.add(_e.group),u(_e.bar.tex),u(_e.handle.tex);function kr(l,p){_e.screen&&(tt(_e.screen.mesh),_e.group.remove(_e.screen.mesh),_e.screen.tex.dispose(),_e.screen.mesh.geometry.dispose(),_e.screen.mesh.material.dispose());let x=p/l,S=Math.min(1.6,1.1/x),f=Qt(S,S*x,l/S);f.mesh.material.transparent=!1,f.mesh.material.depthWrite=!0,_e.screen=f,_e.aspect=x,_e.group.add(f.mesh);let T=S*x/2;return _e.bar.mesh.position.set(0,-T-.06,0),_e.handle.mesh.position.set(0,T+.04,0),rt(f.mesh,{tap:k=>{if(!k?.uv||!_e.live)return;let{nx:O,ny:Y}=a.pcPoint(k.uv.x,k.uv.y),W=_e.gen;Le(k.point);let X=()=>_e.open&&W===_e.gen&&_e.live;_e.clicks=_e.clicks.then(async()=>{if(!X())return;let te=await t.pc.send({op:"point",nx:O,ny:Y},_e.target);if(te?.ok===!1){W===_e.gen&&(_e.err=te.error||"",oi());return}if(!X())return;let se=await t.pc.send({op:"click",button:"left"},_e.target);X()&&(_e.err=se?.ok===!0?"":se?.error||"The click wasn't confirmed. Check the PC before trying again.",oi())}).catch(te=>{X()&&(_e.err=String(te?.message||"The click wasn't confirmed. Check the PC before trying again."),oi())})},scroll:k=>{_e.live&&t.pc.send({op:"scroll",dy:k},_e.target)}}),f}kr(1280,720),_e.group.add(_e.bar.mesh,_e.handle.mesh);{let{ctx:l,w:p,h:x}=_e.handle;l.clearRect(0,0,p,x),Jn(l,4,4,p-8,x-8,(x-8)/2),l.fillStyle="rgba(255,255,255,0.34)",l.fill(),_e.handle.update()}rt(_e.handle.mesh,{drag:()=>_e.group});function Ws(l){_e.live=!1;let p=_e.screen,{ctx:x,w:S,h:f}=p;Nn(x,S,f,24),x.font=`500 ${Math.round(f*.05)}px ${cn}`;let T=a.wrapLines(l,S*.7,k=>x.measureText(k).width);T.forEach((k,O)=>mt(x,k,S/2,f/2+(O-(T.length-1)/2)*f*.075,Math.round(f*.05),an,500,"center")),p.update()}function mc(l){(Math.abs(l.height/l.width-_e.aspect)>.01||_e.screen.w!==l.width)&&kr(l.width,l.height);let p=_e.screen;p.ctx.drawImage(l,0,0,p.w,p.h),p.update(),_e.live=!0}function oi(){let{ctx:l,w:p,h:x}=_e.bar;Nn(l,p,x,48),l.beginPath(),l.arc(72,x/2,13,0,Math.PI*2),l.fillStyle=_e.err?Ba:An,l.fill();let S=_e.err||(_e.doing?"Izuki: "+_e.doing:(_e.target?.name||t.pc.name())+" \xB7 point and click, thumbstick to scroll");l.font=`500 60px ${cn}`,mt(l,En(l,S,p-800),116,x/2+21,60,_e.err?Ba:Gt,500);let f=(T,k,O)=>{Jn(l,T,30,280,x-60,(x-60)/2),l.fillStyle=O?"rgba(220, 38, 38, 0.82)":"rgba(255, 255, 255, 0.07)",l.fill(),O||(l.lineWidth=3,l.strokeStyle="rgba(255,255,255,0.16)",l.stroke()),mt(l,k,T+140,x/2+19,52,Gt,600,"center",Xt,"0.02em")};_e.busy&&f(p-620,"Stop",!0),f(p-310,"Close",!1),_e.bar.update()}rt(_e.bar.mesh,{tap:l=>{let p=(l?.uv?.x??0)*_e.bar.w;if(p>_e.bar.w-320)B();else if(_e.busy&&p>_e.bar.w-630){let x=_e.gen;t.pc.send({op:"stop"},_e.target).then(S=>{!_e.open||x!==_e.gen||(S?.ok===!1?_e.err=S.error||"Your PC didn't confirm it stopped.":(_e.busy=!1,_e.err=""),oi())})}},drag:()=>_e.group});let Ha=l=>new Promise(p=>setTimeout(p,l));async function gc(l){for(;_e.open&&l===_e.gen;){let p=performance.now(),x=await t.pc.shot(1280,_e.target);if(!_e.open||l!==_e.gen)break;if(x.blob){let S=()=>_e.open&&l===_e.gen,f=null;try{f=await createImageBitmap(x.blob),S()&&(mc(f),_e.err&&(_e.err="",oi()))}catch{S()&&(_e.err="A picture from your PC didn't come through.",Ws(_e.err),oi())}finally{f?.close?.()}}else _e.err=x.error||"Your PC didn't answer.",Ws(_e.err),oi();await Ha(x.blob?Math.max(120,320-(performance.now()-p)):3e3)}}async function Wa(l){for(;_e.open&&l===_e.gen;){let p=await t.pc.status(_e.target);if(!_e.open||l!==_e.gen)break;p.error||(_e.doing=p.doing,_e.busy=p.busy,oi()),await Ha(3e3)}}async function A(){if(!t.pc.current())return"This headset isn't paired with your PC yet. Leave VR, open Remote in Izuki and pair your PC once.";let l=1.55;_e.group.position.set(Ue.x-Math.sin(Nt)*l,Ue.y-.02,Ue.z-Math.cos(Nt)*l),re(_e.group),_e.group.visible=!0,_e.open=!0,_e.err="",_e.target=t.pc.current(),ee("pc");let p=++_e.gen;return Ws("Connecting to "+(_e.target?.name||t.pc.name())+"\u2026"),oi(),gc(p),Wa(p),""}function B(){_e.open=!1,_e.gen++,_e.group.visible=!1,C.userData.placed==="pc"&&(ie?.open?C.userData.placed="files":pe?.open?C.userData.placed="web":J?.open?C.userData.placed="holo":$s())}function ee(l){if(C.userData.placed!==!0){if(!C.userData.placed){let p=Nt+.7;Qn={x:Ue.x-Math.sin(p)*.7,y:Ue.y-.17,z:Ue.z-Math.cos(p)*.7}}C.userData.placed=l}}let $=[],j=u(new ms(.012,.018,32));function Le(l){let p=new lt(j,new rn({color:6220500,transparent:!0,opacity:.9,depthTest:!1}));p.position.copy(l),p.lookAt(Ue),p.renderOrder=998,h.add(p),$.push({m:p,t0:performance.now()})}let ke=1,Ie=.74,ze=4,Xe=3,at=ze*Xe,dt=.12,ie={group:new Jt,card:Qt(ke,Ie),handle:Qt(.3,.035),open:!1,gen:0,path:"",up:"",items:[],page:0,title:"",err:"",loading:!1,thumbs:new Map,pending:new Set,btns:[]};ie.group.visible=!1,h.add(ie.group),ie.group.add(ie.card.mesh,ie.handle.mesh),ie.handle.mesh.position.set(0,Ie/2+.035,0),u(ie.card.tex),u(ie.handle.tex);{let{ctx:l,w:p,h:x}=ie.handle;Jn(l,4,4,p-8,x-8,(x-8)/2),l.fillStyle="rgba(255,255,255,0.34)",l.fill(),ie.handle.update()}rt(ie.handle.mesh,{drag:()=>ie.group});let St=()=>ie.items.slice(ie.page*at,ie.page*at+at),qt=()=>Math.max(1,Math.ceil(ie.items.length/at)),kt=l=>ie.path+"|"+l.name;function Ut(l){let{w:p,h:x}=ie.card,S=x*dt,f=p*.018,T=(p-f*(ze+1))/ze,k=(x-S-f*(Xe+1))/Xe;return{x:f+l%ze*(T+f),y:S+f+Math.floor(l/ze)*(k+f),w:T,h:k}}function Wt(){let{ctx:l,w:p,h:x}=ie.card;Nn(l,p,x,56);let S=x*dt;ie.btns=[];let f=S*.62,T=S*.56,k=p-44,O=(W,X)=>{let te=k-f/2;l.beginPath(),l.arc(te,T,f/2,0,Math.PI*2),l.fillStyle="rgba(255,255,255,0.06)",l.fill(),l.lineWidth=3,l.strokeStyle="rgba(255,255,255,0.16)",l.stroke(),Ci(l,W,te,T,f*.62,Gt,7),ie.btns.push({x0:k-f,x1:k,act:X}),k-=f+20};O("close",()=>Fn()),ie.page+1<qt()&&O("next",()=>{ie.page++,Wt(),Fe(ie.gen)}),ie.page>0&&O("back",()=>{ie.page--,Wt(),Fe(ie.gen)}),ie.path&&O("up",()=>{pt(ie.up,"")}),l.font=`600 50px ${Xt}`;let Y=En(l,ie.title||"Your folders",k-220);if(mt(l,Y,56,T+18,50,Gt,600,"left",Xt,"-0.01em"),qt()>1){l.font=`600 50px ${Xt}`;let W=l.measureText(Y).width;mt(l,`${ie.page+1} / ${qt()}`,56+W+28,T+16,34,an,500)}if(ie.loading||ie.err||!ie.items.length){let W=ie.loading?"Opening\u2026":ie.err||"This folder is empty.";l.font=`500 46px ${cn}`;let X=a.wrapLines(W,p*.7,te=>l.measureText(te).width);X.forEach((te,se)=>mt(l,te,p/2,x*.55+(se-(X.length-1)/2)*64,46,ie.err?Ba:an,500,"center")),ie.card.update();return}St().forEach((W,X)=>{let te=Ut(X);l.save(),Jn(l,te.x,te.y,te.w,te.h,26),l.fillStyle="rgba(255,255,255,0.045)",l.fill(),l.clip();let se=ie.thumbs.get(kt(W));if(se){let ue=Math.max(te.w/se.width,te.h/se.height);l.drawImage(se,te.x+(te.w-se.width*ue)/2,te.y+(te.h-se.height*ue)/2,se.width*ue,se.height*ue)}else Ci(l,W.dir?"folder":t.isPicture(W.name)?"photos":"doc",te.x+te.w/2,te.y+te.h*.42,Math.min(te.w,te.h)*.4,W.dir?Gt:an,4);let we=l.createLinearGradient(0,te.y+te.h-92,0,te.y+te.h);we.addColorStop(0,"rgba(10,12,18,0)"),we.addColorStop(1,"rgba(10,12,18,0.86)"),l.fillStyle=we,l.fillRect(te.x,te.y+te.h-92,te.w,92),l.font=`500 30px ${cn}`,mt(l,En(l,W.name,te.w-36),te.x+18,te.y+te.h-20,30,Gt,500),l.restore()}),ie.card.update()}async function Fe(l){for(let p of St()){if(l!==ie.gen||!ie.open)return;let x=kt(p);if(p.dir||!t.isPicture(p.name)||ie.thumbs.has(x)||ie.pending.has(x))continue;ie.pending.add(x);let S=null;try{S=await t.thumb(ie.path,p)}finally{l===ie.gen&&ie.pending.delete(x)}if(l!==ie.gen||!ie.open){S?.close?.();return}if(ie.thumbs.has(x)){S?.close?.();continue}ie.thumbs.set(x,S||null),S&&Wt()}}function Mn(){for(let l of ie.thumbs.values())l?.close?.();ie.thumbs.clear(),ie.pending.clear()}async function pt(l,p){let x=++ie.gen;Mn(),Object.assign(ie,{loading:!0,err:"",items:[],page:0,title:p||ie.title}),Wt();let S;if(l)S=await t.pc.list(l);else{let f=await t.pc.roots();S=f.error?f:{path:"",up:"",items:f.roots.map(T=>({name:T.name,dir:!0,at:T.path}))}}return x!==ie.gen||!ie.open?"":(ie.loading=!1,S.error?(ie.err=S.error,Wt(),S.error):(Object.assign(ie,{path:S.path,up:S.up,items:S.items}),p||(ie.title=S.path?String(S.path).split(/[\\/]/).filter(Boolean).slice(-2).join(" \u203A "):"Your folders"),Wt(),Fe(x),""))}rt(ie.card.mesh,{tap:l=>{if(!l?.uv)return;let{w:p,h:x}=ie.card,S=l.uv.x*p,f=(1-l.uv.y)*x;if(f<x*dt){ie.btns.find(O=>S>=O.x0&&S<=O.x1)?.act();return}if(ie.loading)return;let T=St().findIndex((O,Y)=>{let W=Ut(Y);return S>=W.x&&S<=W.x+W.w&&f>=W.y&&f<=W.y+W.h}),k=St()[T];k&&(k.dir?pt(k.at||t.joinPath(ie.path,k.name),k.name):t.openPhoto(ie.path,k).then(O=>{O&&ge(O,12e3,!0)}))},scroll:l=>{let p=Math.max(0,Math.min(qt()-1,ie.page+Math.sign(l)));p!==ie.page&&(ie.page=p,Wt(),Fe(ie.gen))}});async function Un(l){if(!ie.open){let f=Nt-(_e.open?.85:.05),T=1.15;ie.group.position.set(Ue.x-Math.sin(f)*T,Ue.y-.04,Ue.z-Math.cos(f)*T),re(ie.group),ee("files")}if(ie.open=!0,ie.group.visible=!0,!l)return pt("","Your folders");let p=++ie.gen;Object.assign(ie,{loading:!0,err:""}),Wt();let x=await t.pc.roots();if(!ie.open||p!==ie.gen)return"";if(x.error)return ie.loading=!1,ie.err=x.error,Wt(),x.error;let S=x.roots.find(f=>String(f.name).toLowerCase()===l.toLowerCase());return S?pt(S.path,S.name):(await pt("","Your folders"),"I couldn't find a "+l+" folder on your PC, so here are all your folders.")}function Fn(){ie.open=!1,ie.gen++,ie.group.visible=!1,Mn(),C.userData.placed==="files"&&(_e.open?C.userData.placed="pc":pe.open?C.userData.placed="web":J.open?C.userData.placed="holo":$s())}let li=1,Ri=.1,Pt=.62,Yt=5,pe={group:new Jt,head:Qt(li,Ri),body:Qt(li,Pt),handle:Qt(.3,.035),open:!1,gen:0,q:"",typed:"",mode:"",results:[],page:null,title:"",paras:[],first:0,line:0,next:null,history:[],more:!1,err:"",btns:[],rows:[]},gt=null;pe.group.visible=!1,h.add(pe.group),pe.group.add(pe.head.mesh,pe.body.mesh,pe.handle.mesh),pe.head.mesh.position.set(0,Pt/2+.008+Ri/2,0),pe.handle.mesh.position.set(0,Pt/2+.016+Ri+.02,0),u(pe.head.tex),u(pe.body.tex),u(pe.handle.tex);{let{ctx:l,w:p,h:x}=pe.handle;Jn(l,4,4,p-8,x-8,(x-8)/2),l.fillStyle="rgba(255,255,255,0.34)",l.fill(),pe.handle.update()}rt(pe.handle.mesh,{drag:()=>pe.group});let ci=()=>pe.mode==="reading"||pe.mode==="page-loading"||pe.mode==="page-error";function Pi(){let{ctx:l,w:p,h:x}=pe.head;Nn(l,p,x,48);let S=x/2,f=x*.6;pe.btns=[];let T=p-36,k=(we,ue)=>{let Je=T-f/2;l.beginPath(),l.arc(Je,S,f/2,0,Math.PI*2),l.fillStyle="rgba(255,255,255,0.06)",l.fill(),l.lineWidth=3,l.strokeStyle="rgba(255,255,255,0.16)",l.stroke(),Ci(l,we,Je,S,f*.62,Gt,7),pe.btns.push({x0:T-f,x1:T,act:ue}),T-=f+18};k("close",()=>qa()),ci()&&k("back",iu);let O=30,Y=T-12-O,W=x*.66;Jn(l,O,S-W/2,Y,W,W/2),l.fillStyle="rgba(255,255,255,0.06)",l.fill(),l.lineWidth=3,l.strokeStyle=pe.mode==="typing"||pe.mode==="searching"?"rgba(94,234,212,0.75)":"rgba(255,255,255,0.16)",l.stroke(),Ci(l,"search",O+W*.58,S,W*.6,an,7);let X=ci()?pe.page?.site||"":pe.typed;l.font=`500 40px ${cn}`;let te=En(l,X||"Search Google",Y-W*1.4-24),se=O+W*1.1;mt(l,te,se,S+14,40,X?Gt:an,500),pe.mode==="typing"&&(l.font=`500 40px ${cn}`,l.fillStyle=An,l.fillRect(se+(X?l.measureText(te).width:0)+6,S-22,4,44)),pe.head.update()}function zr(){let{ctx:l,w:p,h:x}=pe.body;Nn(l,p,x,48),pe.rows=[];let S=56,f=(k,O=an)=>{l.font=`500 44px ${cn}`;let Y=a.wrapLines(k,p*.76,W=>l.measureText(W).width);Y.forEach((W,X)=>mt(l,W,p/2,x*.5+(X-(Y.length-1)/2)*62,44,O,500,"center"))},T=pe.mode;if(T==="")f("Say \u201Csearch the web for\u2026\u201D and anything you want to know. I'll look it up right here.");else if(T==="typing")f("");else if(T==="searching")f("Searching Google\u2026");else if(T==="error"||T==="page-error")f(pe.err,Ba);else if(T==="page-loading")f("Reading "+(pe.page?.site||"the page")+"\u2026");else if(T==="results"){pe.results.length||f("Google didn't return any pages for that. Try other words.");let k=(x-40)/Yt;pe.results.slice(0,Yt).forEach((O,Y)=>{let W=20+Y*k;Y&&(l.fillStyle="rgba(255,255,255,0.08)",l.fillRect(S,W,p-S*2,2)),l.font=`600 40px ${Xt}`,mt(l,En(l,O.site,p-S*2),S,W+66,40,An,600,"left",Xt),l.font=`500 34px ${cn}`;let X=a.wrapLines(O.snippet||"Tap to read this page.",p-S*2,te=>l.measureText(te).width).slice(0,2);X.length===2&&(O.snippet||"").length>0&&a.wrapLines(O.snippet,p-S*2,se=>l.measureText(se).width).length>2&&(X[1]=En(l,X[1]+" \u2026",p-S*2)),X.forEach((te,se)=>mt(l,te,S,W+122+se*46,34,an,500)),pe.rows.push({y0:W,y1:W+k,r:O})})}else if(T==="reading"){l.font=`600 46px ${Xt}`;let k=a.wrapLines(pe.title,p-S*2,X=>l.measureText(X).width).slice(0,2),O=30;for(let X of k)mt(l,X,S,O+=60,46,Gt,600,"left",Xt);O+=30,l.font=`500 36px ${cn}`;let Y=x-70;pe.more=!1,pe.next=null;e:for(let X=pe.first;X<pe.paras.length;X++){let te=a.wrapLines(pe.paras[X],p-S*2,se=>l.measureText(se).width);if(O+te.length*50>Y&&X>pe.first){pe.next={first:X,line:0};break}for(let se=X===pe.first?pe.line:0;se<te.length;se++){if(O+50>Y){pe.next={first:X,line:se};break e}mt(l,te[se],S,O+=50,36,Gt,500)}O+=20}pe.more=!!pe.next;let W=`${pe.first+1} / ${pe.paras.length}`+(pe.more?"  \xB7  thumbstick or tap for more":"");mt(l,W,p-S,x-28,26,an,500,"right")}pe.body.update(),_c()}function Qi(){Pi(),zr()}function iu(){pe.gen++,pe.mode="results",Qi()}function As(l,p){let x=document.createElement("button");return x.type="button",x.textContent=l,Object.assign(x.style,{font:`600 14px ${cn}`,color:Gt,background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.12)",borderRadius:"999px",padding:"8px 14px",cursor:"pointer",whiteSpace:"normal"}),x.onclick=p,x}function _c(){if(!gt)return;let l=document.activeElement,p=gt.contains(l)?l.dataset.webAction:null;if(gt.replaceChildren(),gt.hidden=!pe.open,!pe.open)return;let x=(f,T,k,O=!1)=>{let Y=As(T,k);return Y.dataset.webAction=f,Y.disabled=O,gt.append(Y),Y};ci()&&x("back","Back to results",iu),pe.mode==="results"&&pe.results.slice(0,Yt).forEach((f,T)=>x("result-"+T,f.site||"Read result "+(T+1),()=>{su(f)})),pe.mode==="reading"&&(x("previous","Previous page",()=>Xa(-1),!pe.history.length),x("next","Next page",()=>Xa(1),!pe.more));let S=x("close","Close web",qa);p&&([...gt.children].find(f=>f.dataset.webAction===p&&!f.disabled)||S).focus()}rt(pe.head.mesh,{tap:l=>{if(!l?.uv)return;let p=l.uv.x*pe.head.w;pe.btns.find(x=>p>=x.x0&&p<=x.x1)?.act()},grab:()=>pe.group}),rt(pe.body.mesh,{tap:l=>{if(!l?.uv)return;let p=(1-l.uv.y)*pe.body.h;if(pe.mode==="results"){let x=pe.rows.find(S=>p>=S.y0&&p<S.y1);x&&su(x.r)}else pe.mode==="reading"&&Xa(1)},scroll:l=>Xa(l),grab:()=>pe.group});function Xa(l){if(pe.mode!=="reading"||!l)return;let p=l>0?pe.next:pe.history.pop();p&&(l>0&&pe.history.push({first:pe.first,line:pe.line}),Object.assign(pe,p),zr())}let Vr=new N;function Cf(){C.userData.placed!==!0&&(pe.group.updateWorldMatrix(!0,!1),Vr.set(-li/2-.36,Pt/2-.02,.06),pe.group.localToWorld(Vr),Qn={x:Vr.x,y:Vr.y,z:Vr.z},C.userData.placed="web")}function Rf(){if(!pe.open){let l=Nt-(_e.open||ie.open?.85:.08),p=1.2;pe.group.position.set(Ue.x-Math.sin(l)*p,Ue.y-.02,Ue.z-Math.cos(l)*p),re(pe.group)}pe.open=!0,pe.group.visible=!0}function Pf(l,p){return w?(pe.typed=l,Pi(),Promise.resolve()):new Promise(x=>{let S=0,f=()=>{if(p!==pe.gen||!pe.open)return x();if(S=Math.min(l.length,S+(l.length>36?2:1)),pe.typed=l.slice(0,S),Pi(),S>=l.length)return setTimeout(x,220);setTimeout(f,45+Math.random()*35)};f()})}async function If(l){l=String(l||"").trim(),Rf();let p=++pe.gen;if(Object.assign(pe,{q:l,typed:"",results:[],page:null,err:"",mode:l?"typing":""}),Qi(),!l)return"What should I search for? Say search the web for, and what you want to know.";if(Cf(),await Pf(l,p),p!==pe.gen||!pe.open)return"";pe.mode="searching",Qi();let x;try{x=await t.search(l)}catch(S){x={error:String(S?.message||S)}}return p!==pe.gen||!pe.open?"":!x||x.error?(Object.assign(pe,{mode:"error",err:x?.error||"The search didn't work."}),Qi(),pe.err):(Object.assign(pe,{mode:"results",results:Array.isArray(x.results)?x.results:[]}),Qi(),x.answer||(pe.results.length?"Here's what Google found. Point at one and I'll read it to you.":"Google didn't find anything for that."))}async function su(l){let p=++pe.gen;Object.assign(pe,{mode:"page-loading",page:l,paras:[],first:0,line:0,next:null,history:[],title:"",err:""}),Qi();let x;try{x=await t.read(l,pe.q)}catch(S){x={error:String(S?.message||S)}}if(!(p!==pe.gen||!pe.open)){if(!x||x.error){Object.assign(pe,{mode:"page-error",err:x?.error||"I couldn't read that page."}),Qi();return}Object.assign(pe,{mode:"reading",title:x.title||l.site,paras:Array.isArray(x.paras)&&x.paras.length?x.paras:["That page gave me nothing to read."]}),Qi(),t.speak?.(pe.paras[0])}}function qa(){pe.open=!1,pe.gen++,pe.group.visible=!1,_c(),C.userData.placed==="web"&&(_e.open?(C.userData.placed=!1,ee("pc")):J.open?(C.userData.placed=!1,ee("holo")):$s())}let hn={teal:6220500,sky:8246268,violet:12891645,rose:16622767,amber:16569165,lime:12513892,white:15331063},Lf=l=>"#"+(hn[l]??hn.teal).toString(16).padStart(6,"0"),J={group:new Jt,stage:new Jt,open:!1,spec:null,nodes:[],links:[],bar:Qt(.86,.1),t0:0,focus:null,step:-1,building:null,btns:[],view:null},ru=()=>({spin:0,spinT:0,size:1,sizeT:1,turnT:null,ex:0,exT:0});J.view=ru(),J.group.visible=!1,J.group.add(J.stage,J.bar.mesh),J.bar.mesh.position.set(0,-.42,.02),h.add(J.group),u(J.bar.tex);let Xs=u(Tf()),au=u(new Ln(1,32,24)),Df=u(new si(1,1,1)),Nf={sphere:au,box:u(new si(2,2,2)),cylinder:u(new Yn(1,1,2,24)),cone:u(new $i(1,2,24)),ring:u(new bi(.82,.16,10,64)),capsule:u(new wr(.55,.9,4,16)),wing:u(new wr(.35,1.4,4,16)),wheel:u(new bi(.82,.16,10,64)),plate:u(new Yn(1,1,.16,32))},Uf=u(new si(1.64,.1,.1)),Ff=(()=>{let l=new ps(1,1),p=u(new Er(l));return l.dispose(),p})(),ou={value:0};function qs(l){return new pn({uniforms:{color:{value:new je(l)},opacity:{value:.82},time:ou},vertexShader:`varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
  vY = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * mv; }`,fragmentShader:`uniform vec3 color; uniform float opacity; uniform float time; varying vec3 vN; varying vec3 vV; varying float vY;
void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
  float lines = 0.8 + 0.2 * step(0.5, fract(vY * 150.0 - time * 0.9));
  gl_FragColor = vec4(color * (0.5 + rim * 1.5) * lines, opacity * (0.45 + rim * 0.55));
  #include <colorspace_fragment>
}`,transparent:!0,depthWrite:!1})}let bt={group:new Jt,rings:[],beam:null,dots:null,scan:null,scanT0:-1,speed:[]};{let l=S=>new rn({color:hn.teal,transparent:!0,opacity:S,blending:Kt,depthWrite:!1,side:Zn});for(let[S,f,T,k,O]of[[.985,1,.32,96,.25],[.7,.71,.24,96,-.4],[.4,.44,.14,6,.6]]){let Y=new lt(u(new ms(S,f,k)),u(l(T)));Y.rotation.x=-Math.PI/2,bt.group.add(Y),bt.rings.push(Y),bt.speed.push(O)}bt.beam=new lt(u(new Yn(.85,1,1,48,1,!0)),u(new pn({uniforms:{color:{value:new je(hn.teal)},strength:{value:.14}},vertexShader:"varying float vY; void main(){ vY = position.y + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 color; uniform float strength; varying float vY;
void main(){ float a = strength * pow(1.0 - vY, 2.2); gl_FragColor = vec4(color * a, a);
  #include <colorspace_fragment>
}`,transparent:!0,blending:Kt,depthWrite:!1,side:Zn}))),bt.beam.position.y=.5,bt.group.add(bt.beam);let p=70,x=new Float32Array(p*3);bt.rise=[];for(let S=0;S<p;S++){let f=Math.random()*Math.PI*2,T=Math.sqrt(Math.random())*.88;x.set([Math.cos(f)*T,Math.random(),Math.sin(f)*T],S*3),bt.rise.push(.05+Math.random()*.1)}bt.dots=new Ns(u(new It().setAttribute("position",new st(x,3))),u(new us({color:hn.teal,size:.006,transparent:!0,opacity:.75,blending:Kt,depthWrite:!1}))),bt.group.add(bt.dots),bt.scan=new lt(u(new ms(.95,1,96)),u(l(0))),bt.scan.rotation.x=-Math.PI/2,bt.group.add(bt.scan),bt.group.visible=!1,J.group.add(bt.group)}function Gr(l,p){let x=Math.max(.24,Math.min(.7,l));bt.group.scale.set(x,.68,x),bt.group.position.set(0,-.34,0),bt.group.visible=!0,bt.scanT0=p&&!w?performance.now():-1,bt.scan.material.opacity=0}function Of(l,p){if(!bt.group.visible||w)return;bt.rings.forEach((S,f)=>{S.rotation.z+=l*bt.speed[f]});let x=bt.dots.geometry.attributes.position;for(let S=0;S<x.count;S++){let f=x.getY(S)+l*bt.rise[S];f>1&&(f-=1),x.setY(S,f)}if(x.needsUpdate=!0,bt.scanT0>=0){let S=(p-bt.scanT0)/1100;S>=1?(bt.scanT0=-1,bt.scan.material.opacity=0):(bt.scan.position.y=S,bt.scan.material.opacity=.9*Math.sin(Math.PI*S))}}function Hr(){Vn.gen++;for(let l of J.nodes){for(let p of[l.mat,l.glow.material,l.label.mesh.material])p.dispose();l.label.tex.dispose(),l.label.mesh.geometry.dispose(),l.ring?.geometry.dispose(),l.ring?.material.dispose(),l.shell?.material.dispose(),tt(l.body),tt(l.label.mesh)}for(let l of J.links)l.line.geometry.dispose(),l.line.material.dispose(),l.pulse?.material.dispose();J.building&&(J.building.geometry.dispose(),J.building.material.dispose()),Gf(),qf(),Jf(),J.stage.clear(),J.nodes=[],J.links=[],J.building=null,J.view=ru(),J.stage.rotation.set(0,0,0),J.stage.scale.setScalar(1),J.stage.position.set(0,0,0)}function Ya(){let l=Nt-(_e.open?.9:0),p=1.35;J.group.position.set(Ue.x-Math.sin(l)*p,Ue.y+.02,Ue.z-Math.cos(l)*p),re(J.group)}function Ys(l){let{ctx:p,w:x,h:S}=J.bar;Nn(p,x,S,48);let f=S/2,T=S*.6;J.btns=[];let k=x-36,O=(te,se)=>{let we=k-T/2;p.beginPath(),p.arc(we,f,T/2,0,Math.PI*2),p.fillStyle="rgba(255,255,255,0.06)",p.fill(),p.lineWidth=3,p.strokeStyle="rgba(255,255,255,0.16)",p.stroke(),Ci(p,te,we,f,T*.62,Gt,7),J.btns.push({x0:k-T,x1:k,act:se}),k-=T+18};O("close",()=>xc());let Y=J.spec,W=Y?.steps?.length||0;Y&&W&&(J.step<W-1&&O("next",()=>t.holoStep?.(1)),J.step>0&&O("back",()=>t.holoStep?.(-1))),Ci(p,"holo",30+T/2,f,T*.7,An,6);let X=30+T+16;if(p.font=`600 38px ${Xt}`,p.font=`600 44px ${Xt}`,mt(p,En(p,l||Y?.title||"",k-X-190),X,f+15,44,Gt,600,"left",Xt),Y&&W){let te=J.step<0?`${W} steps \xB7 say next`:`Step ${J.step+1} of ${W}`;mt(p,te,k-8,f+12,32,an,500,"right")}J.bar.update()}rt(J.bar.mesh,{tap:l=>{if(!l?.uv)return;let p=l.uv.x*J.bar.w;J.btns.find(x=>p>=x.x0&&p<=x.x1)?.act()},drag:()=>J.group});function Bf(l){Hr(),J.spec=null,J.step=-1,J.focus=null,J.open||Ya(),J.open=!0,J.group.visible=!0;let p=new lt(new bi(.16,.0025,8,96),new rn({color:hn.teal,transparent:!0,opacity:.7,depthWrite:!1}));J.stage.add(p),J.building=p,Gr(.3,!1),Ys("Building "+(l?"\u201C"+String(l).slice(0,48)+"\u201D":"a hologram")+"\u2026"),ee("holo")}function kf(l,p,x,S){let f=hn[l.color]??hn.teal,T=new Jt,k=x==="chart"?new rn({color:f,transparent:!0,opacity:.82,depthWrite:!0}):qs(f),O,Y;if(x==="chart")O=new lt(Df,k),Y=.04;else{Y=x==="model"?.022+l.size*.016:x==="map"&&p===0?.055:.03;let et=l.shape||"sphere";if(O=new lt(Nf[et]||au,k),O.scale.setScalar(Y),et==="wing"&&(O.rotation.z=Math.PI/2),et==="plate"&&(O.rotation.x=Math.PI/2),et==="wheel")for(let ht of[0,Math.PI/2,Math.PI/4,-Math.PI/4]){let wt=new lt(Uf,k);wt.rotation.z=ht,O.add(wt)}}let W=new Si(new fi({map:Xs,color:f,transparent:!0,opacity:.5,blending:Kt,depthWrite:!1}));W.scale.setScalar(Y*(x==="chart"?3:5.5));let X=x==="steps"||x==="map"&&p===0,te=x==="model",se=Qt(te?.15:X?.26:.24,te?.05:X?.13:.085);{let{ctx:et,w:ht,h:wt}=se;Nn(et,ht,wt,30,{fill0:"rgba(16,19,27,0.82)",fill1:"rgba(10,12,18,0.86)"});let sn=te?-2:16,He=te?"":x==="timeline"&&l.when?l.when:x==="steps"?String(p+1):x==="chart"&&Number.isFinite(l.value)?String(l.value)+(S.unit?" "+S.unit:""):"";if(He&&(mt(et,He,26,sn+=34,30,Lf(l.color),700,"left",Xt),sn+=4),et.font=`600 36px ${Xt}`,mt(et,En(et,l.label,ht-52),26,sn+=40,36,Gt,600,"left",Xt),l.note&&!te){et.font=`500 26px ${cn}`;let ut=a.wrapLines(l.note,ht-52,Ht=>et.measureText(Ht).width).slice(0,X?3:1);for(let Ht of ut)mt(et,Ht,26,sn+=34,26,an,500)}se.update()}se.mesh.material.opacity=1,T.add(O,W,se.mesh);let we=null;x!=="chart"&&(we=new Ds(Ff,new ii({color:f,transparent:!0,opacity:.3,blending:Kt,depthWrite:!1})),we.scale.setScalar(Y*(l.shape&&l.shape!=="sphere"?1.8:1.45)),we.rotation.set(p*.7,p*1.3,0),T.add(we));let ue={it:l,i:p,g:T,body:O,mat:k,glow:W,label:se,shell:we,r:Y,kind:x,base:new N,angle:0,speed:0,orbitR:0,parent:null,shown:0,emph:1},Je=()=>t.ask?.(`Tell me more about ${l.label}`+(S.title?`, in ${S.title}`:"")+".");return rt(O,{tap:Je,hover:et=>{ue.hot=et},turn:()=>J.stage}),rt(se.mesh,{tap:Je,hover:et=>{ue.hot=et}}),ue}function zf(l,p){let x=p.length,S=(T,k)=>x>1?(T/(x-1)-.5)*k:0;if(l.kind==="model"){let T=p.filter(O=>O.it.orbit<0);T.forEach((O,Y)=>{O.base.set(T.length>1?(Y/(T.length-1)-.5)*Math.min(.95,.32*T.length):0,.02,0)});let k=new Map;for(let O of p)if(O.it.orbit>=0){let Y=p[O.it.orbit],W=k.get(Y)||0;k.set(Y,W+1),O.parent=Y,O.orbitR=Y.r+O.r+.07+W*.075,O.angle=W*2.1+.6,O.speed=.45/(1+W*.55);let X=[];for(let te=0;te<=64;te++){let se=te/64*Math.PI*2;X.push(Math.cos(se)*O.orbitR,Math.sin(se)*O.orbitR*.22,Math.sin(se)*O.orbitR*.85)}O.ring=new Fi(new It().setAttribute("position",new st(X,3)),new ii({color:hn[Y.it.color]??hn.teal,transparent:!0,opacity:.28,depthWrite:!1})),J.stage.add(O.ring)}for(let O of p)O.label.mesh.position.set(0,-(O.r+.06),.01)}else if(l.kind==="map"){p[0].base.set(0,.02,0),p[0].label.mesh.position.set(0,-.14,.01);let T=p.slice(1);T.forEach((k,O)=>{let Y=-Math.PI/2+(O+.5)/T.length*Math.PI*2;k.base.set(Math.cos(Y)*.46,Math.sin(Y)*.27+.02,.03+O%2*.05),k.label.mesh.position.set(0,-.075,.01)})}else if(l.kind==="steps")p.forEach((T,k)=>{let O=S(k,Math.min(1.1,.28*x));T.base.set(O,.13,.16*(1-(O/.6)**2)),T.label.mesh.position.set(0,-.12,.01)});else if(l.kind==="timeline"){p.forEach((O,Y)=>{O.base.set(S(Y,Math.min(1.15,.27*x)),0,0),O.label.mesh.position.set(0,Y%2?-.1:.1,.01)});let T=[-.62,0,0,.62,0,0],k=new Fi(new It().setAttribute("position",new st(T,3)),new ii({color:hn.white,transparent:!0,opacity:.35,depthWrite:!1}));J.stage.add(k),J.links.push({line:k,a:null,b:null})}else if(l.kind==="chart"){let T=Math.max(...p.map(W=>Math.abs(W.it.value)||0),1e-9),k=p.some(W=>W.it.value<0),O=k?-.02:-.26,Y=k?.24:.46;p.forEach((W,X)=>{let te=Number.isFinite(W.it.value)?W.it.value:0,se=Math.max(.01,Y*Math.abs(te)/T),we=te<0;W.body.scale.set(.075,se,.075),W.base.set(S(X,Math.min(1.05,.22*x)),O+(we?-se/2:se/2),0),W.glow.position.set(0,we?-se/2:se/2,0),W.label.mesh.position.set(0,we?se/2+.06:-se/2-.06,.05)})}let f=[];for(let T of p)for(let k of T.it.link)p[k]&&k!==T.i&&f.push([T,p[k]]);if(l.kind==="map"&&!f.length)for(let T of p.slice(1))f.push([p[0],T]);if(l.kind==="steps")for(let T=1;T<x;T++)f.push([p[T-1],p[T]]);for(let[T,k]of f){let O=new Fi(new It().setAttribute("position",new st([0,0,0,0,0,0],3)),new ii({color:hn.teal,transparent:!0,opacity:0,depthWrite:!1}));J.stage.add(O);let Y=new Si(new fi({map:Xs,color:hn[k.it.color]??hn.teal,transparent:!0,opacity:0,blending:Kt,depthWrite:!1}));Y.scale.setScalar(.05),J.stage.add(Y),J.links.push({line:O,a:T,b:k,pulse:Y,off:J.links.length*.37})}}function Vf(l){if(Hr(),Wr(),J.spec=l,J.step=-1,J.focus=null,J.t0=performance.now(),J.open||Ya(),J.open=!0,J.group.visible=!0,l.kind==="sketch"){Gr(Hf(l)+.06,!0),Ys(),ee("holo");return}J.nodes=l.items.map((x,S)=>kf(x,S,l.kind,l));for(let x of J.nodes)J.stage.add(x.g);zf(l,J.nodes);for(let x of J.nodes)x.g.position.copy(x.base),x.g.scale.setScalar(w?1:.001);let p=Math.max(.2,...J.nodes.map(x=>Math.abs(x.base.x)+x.r+(x.parent?x.orbitR+Math.abs(x.parent.base.x):0)));J.reach=p,Gr(p+.06,!0),Ys(),ee("holo")}let ln=.32,On={parts:[],made:[],turnables:[]};function Gf(){for(let l of On.parts)l.label&&tt(l.label.mesh);for(let l of On.made)try{l.dispose()}catch{}for(let l of On.turnables)tt(l);On.parts=[],On.made=[],On.turnables=[]}function Hf(l){let p=T=>(On.made.push(T),T),x=T=>new N(T[0]*ln,T[1]*ln+.04,T[2]*ln),S=(T,k)=>{k==="x"?T.rotation.z=-Math.PI/2:k==="z"&&(T.rotation.x=Math.PI/2)},f=.2;return l.shapes.forEach((T,k)=>{let O=hn[T.color]??hn.teal,Y=new Jt,W=p(new rn({color:O,transparent:!0,opacity:.95,blending:Kt,depthWrite:!1})),X=null,te=null,se=null,we=(He,ut=!1)=>{let Ht=p(new xa(He,96,.0045,6,ut));te=new lt(Ht,W),Y.add(te),X=He},ue=x(T.center),Je=(He,ut,Ht,xt=48)=>{let dn=[];for(let Lt=0;Lt<xt;Lt++){let mi=Lt/xt*Math.PI*2,Wn=Math.cos(mi)*ut,Xn=Math.sin(mi)*ut;dn.push(Ht==="y"?new N(He.x+Wn,He.y,He.z+Xn):Ht==="x"?new N(He.x,He.y+Wn,He.z+Xn):new N(He.x+Wn,He.y+Xn,He.z))}return new fs(dn,!0)};if(T.type==="line"||T.type==="arrow"){let He=new ga;for(let ut=1;ut<T.points.length;ut++)He.add(new Ar(x(T.points[ut-1]),x(T.points[ut])));if(we(He),T.type==="arrow"){let ut=x(T.points[T.points.length-1]),Ht=x(T.points[T.points.length-2]),xt=new lt(p(new $i(.016,.04,10)),W);xt.position.copy(ut),xt.quaternion.setFromUnitVectors(new N(0,1,0),ut.clone().sub(Ht).normalize()),Y.add(xt)}}else if(T.type==="curve")we(new fs(T.points.map(x)));else if(T.type==="circle")we(Je(ue,T.radius*ln,T.axis),!0);else if(T.type==="spiral"||T.type==="wave"){let He=[];for(let Ht=0;Ht<=120;Ht++){let xt=Ht/120;if(T.type==="spiral"){let dn=xt*T.turns*Math.PI*2,Lt=(xt-.5)*T.height*ln,mi=Math.cos(dn)*T.radius*ln,Wn=Math.sin(dn)*T.radius*ln;He.push(T.axis==="x"?new N(ue.x+Lt,ue.y+mi,ue.z+Wn):T.axis==="z"?new N(ue.x+mi,ue.y+Wn,ue.z+Lt):new N(ue.x+mi,ue.y+Lt,ue.z+Wn))}else{let dn=(xt-.5)*2*T.radius*ln*2,Lt=Math.sin(xt*Math.PI*2*T.turns)*T.height*ln*.25;He.push(new N(ue.x+dn,ue.y+Lt,ue.z))}}we(new fs(He))}else{let He;T.type==="sphere"?He=new Ln(T.radius*ln,20,14):T.type==="cone"?He=new $i(T.radius*ln,T.height*ln,20,1,!0):T.type==="cylinder"?He=new Yn(T.radius*ln,T.radius*ln,T.height*ln,20,1,!0):He=new si(T.size[0]*ln,T.size[1]*ln,T.size[2]*ln),p(He);let ut=new lt(He,p(qs(O)));ut.material.uniforms.opacity.value=.35;let Ht=new Ds(p(new Er(He)),p(new ii({color:O,transparent:!0,opacity:.55,blending:Kt,depthWrite:!1}))),xt=new Jt;xt.add(ut,Ht),se={body:ut.material,wire:Ht.material},S(xt,T.axis),xt.position.copy(ue),Y.add(xt),T.flow&&(X=Je(ue,(T.type==="box"?Math.max(T.size[0],T.size[2])/2:T.radius)*ln*1.08,T.axis==="y"?"y":T.axis==="x"?"x":"z"))}let et=[];if(T.flow&&X)for(let He=0;He<6;He++){let ut=new Si(p(new fi({map:Xs,color:O,transparent:!0,opacity:0,blending:Kt,depthWrite:!1})));ut.scale.setScalar(.04),Y.add(ut),et.push({sp:ut,off:He/6})}let ht=null;if(T.label){ht=Qt(.16,.045),p(ht.tex),p(ht.mesh.geometry),p(ht.mesh.material);let{ctx:He,w:ut,h:Ht}=ht;Nn(He,ut,Ht,26,{fill0:"rgba(16,19,27,0.82)",fill1:"rgba(10,12,18,0.86)"}),He.font=`600 34px ${Xt}`,mt(He,En(He,T.label,ut-40),20,Ht/2+12,34,Gt,600,"left",Xt),ht.update();let xt=X&&(T.type==="line"||T.type==="curve"||T.type==="arrow"||T.type==="spiral"||T.type==="wave")?X.getPointAt(.55,new N):ue.clone().add(new N((T.type==="box"?T.size[0]/2:T.radius)*ln*.7,0,0)),dn=k%2?-1:1;ht.mesh.position.set(xt.x+dn*.1,xt.y,xt.z+.03),Y.add(ht.mesh),rt(ht.mesh,{tap:()=>t.ask?.(`Tell me more about the ${T.label}`+(l.title?`, in ${l.title}`:"")+".")})}Y.visible=w,J.stage.add(Y);let wt=te?te.geometry.index.count:0;te&&!w&&te.geometry.setDrawRange(0,0),On.parts.push({s:T,i:k,g:Y,tube:te,count:wt,path:X,flows:et,label:ht,lineMat:W,solid:se,emph:1});for(let He of[te,se&&Y.children.find(ut=>ut.isGroup)?.children[0]])He&&(rt(He,{turn:()=>J.stage}),On.turnables.push(He));let sn=T.points.length?T.points:[T.center];for(let He of sn)f=Math.max(f,Math.abs(He[0]*ln)+(T.type==="line"||T.type==="curve"||T.type==="arrow"?0:T.radius*ln))}),f}let lu=new N;function Wf(l,p){let x=p-J.t0,S=On.parts.length;On.parts.forEach(f=>{let T=w?1:Math.max(0,Math.min(1,(x-250-f.i*(1600/Math.max(1,S)))/700));T>0&&(f.g.visible=!0),f.tube&&f.count&&f.tube.geometry.setDrawRange(0,Math.floor(f.count*T/3)*3),f.tube||f.g.scale.setScalar(Math.max(.001,1-(1-T)**3));let k=J.focus?J.focus.has(f.i)?1.15:.25:1;f.emph+=(k-f.emph)*Math.min(1,l*6);let O=f.s.pulse&&!w?.75+.25*Math.sin(p/380+f.i):1;if(f.lineMat.opacity=.95*Math.min(1,f.emph)*O,f.solid&&(f.solid.body.uniforms.opacity.value=.35*Math.min(1,f.emph)*O,f.solid.wire.opacity=.55*Math.min(1,f.emph)*O),f.label&&(f.label.mesh.material.opacity=Math.max(.3,Math.min(1,f.emph))),f.s.spin&&!w&&(f.g.rotation.y+=l*.35),f.path&&f.flows.length)for(let Y of f.flows){let W=w?Y.off:(p/2400+Y.off)%1;f.path.getPointAt(W,lu),Y.sp.position.copy(lu),Y.sp.material.opacity=T>=1?.9*Math.min(1,f.emph)*(w?.6:Math.sin(Math.PI*W)*.6+.4):0}})}let Vn={card:null,gen:0};function Wr(){Vn.gen++,Vn.card&&(tt(Vn.card.mesh),J.group.remove(Vn.card.mesh),Vn.card.tex.dispose(),Vn.card.mesh.geometry.dispose(),Vn.card.mesh.material.dispose(),Vn.card=null)}async function Xf({url:l,title:p,note:x}){if(!J.open)return;let S=++Vn.gen,f=new Image;f.crossOrigin="anonymous",f.src=l;try{await f.decode()}catch{return}if(!J.open||S!==Vn.gen)return;Wr();let T=Qt(.34,.3,1024),{ctx:k,w:O,h:Y}=T;Nn(k,O,Y,36);let W=O-40,X=Y-150,te=f.width/f.height,se=W/X,we=te>se?f.height*se:f.width,ue=te>se?f.height:f.width/se;k.save(),Jn(k,20,20,W,X,22),k.clip(),k.drawImage(f,(f.width-we)/2,(f.height-ue)/2,we,ue,20,20,W,X),k.restore(),k.font=`600 40px ${Xt}`,mt(k,En(k,p,O-60),30,Y-82,40,Gt,600,"left",Xt),k.font=`500 26px ${cn}`,mt(k,En(k,(x?x+" \xB7 ":"")+"Photo: Wikipedia",O-60),30,Y-36,26,an,500),T.update(),T.mesh.position.set(Math.max(.62,(J.reach||.4)+.26),.06,.04),T.mesh.rotation.y=-.35,J.group.add(T.mesh),Vn.card=T,rt(T.mesh,{tap:()=>t.ask?.(`Tell me more about ${p}.`),drag:()=>J.group})}let un={mesh:null,mark:null,made:[],credit:null};function qf(){for(let l of un.made)try{l.dispose()}catch{}un.credit&&tt(un.credit.mesh),un.turnable&&tt(un.turnable),Object.assign(un,{mesh:null,mark:null,made:[],credit:null,turnable:null})}function Yf({title:l,map:p,rings:x,glow:S}){Hr(),Wr(),J.spec={title:l,kind:"globe",steps:[],items:[]},J.step=-1,J.focus=null,J.t0=performance.now(),J.open||Ya(),J.open=!0,J.group.visible=!0;let f=X=>(un.made.push(X),X),T=f(new ya().setCrossOrigin("anonymous").load(p));T.colorSpace=_n,T.anisotropy=4;let k=.2,O=new lt(f(new Ln(k,64,40)),f(new rn({map:T})));O.position.set(0,.12,0),O.rotation.x=.41,J.stage.add(O);let Y=new Si(f(new fi({map:Xs,color:S?16757575:10475775,transparent:!0,opacity:S?.9:.35,blending:Kt,depthWrite:!1})));if(Y.scale.setScalar(k*(S?4.2:2.7)),Y.position.copy(O.position),J.stage.add(Y),x){let X=new lt(f(new ms(k*1.25,k*2.1,96)),f(new rn({color:14272416,transparent:!0,opacity:.55,side:Zn,depthWrite:!1})));X.rotation.x=-Math.PI/2+.45,X.position.copy(O.position),J.stage.add(X)}let W=Qt(.26,.04);f(W.tex),f(W.mesh.geometry),f(W.mesh.material);{let{ctx:X,w:te,h:se}=W;Nn(X,te,se,22,{fill0:"rgba(16,19,27,0.7)",fill1:"rgba(10,12,18,0.75)"}),mt(X,"Map: Solar System Scope \xB7 CC BY 4.0",20,se/2+9,26,an,500),W.update()}W.mesh.position.set(0,-.15,.05),J.stage.add(W.mesh),un.mesh=O,un.credit=W,rt(O,{turn:()=>J.stage,tap:()=>t.ask?.("Tell me something amazing about "+l+".")}),un.turnable=O,J.reach=k*(x?2.1:1.3),Gr(J.reach+.06,!0),Ys(),ee("holo")}function Zf(l,p){if(!un.mesh)return;let x=.2*1.01,S=(Number(p)+180)/360*Math.PI*2,f=(90-Number(l))/180*Math.PI;if(!un.mark){let T=new Si(new fi({map:Xs,color:16734810,transparent:!0,opacity:1,blending:Kt,depthWrite:!1}));un.made.push(T.material),T.scale.setScalar(.08),un.mesh.add(T),un.mark=T}un.mark.position.set(-x*Math.cos(S)*Math.sin(f),x*Math.cos(f),x*Math.sin(S)*Math.sin(f))}function $f(l,p){un.mesh&&(w||(un.mesh.rotation.y+=l*.12),un.mark&&!w&&un.mark.scale.setScalar(.07+.03*Math.abs(Math.sin(p/300))))}let Gn=-.22,es=.36,Hn=.34,tn={spec:null,made:[],st:null,card:null,readAt:0,parts:null};function Jf(){for(let l of tn.made)try{l.dispose()}catch{}tn.card&&tt(tn.card.mesh),Object.assign(tn,{spec:null,made:[],st:null,card:null,readAt:0,parts:null})}let gn=l=>(tn.made.push(l),l);function ts(l,p){let x=new Jt,S=new lt(gn(new Ln(p,20,14)),gn(qs(l)));S.material.uniforms.opacity.value=.95;let f=new Si(gn(new fi({map:Xs,color:l,transparent:!0,opacity:.8,blending:Kt,depthWrite:!1})));return f.scale.setScalar(p*5),x.add(S,f),x}function hi(l,p,x=.9){let S=gn(new It().setAttribute("position",new st(new Float32Array(l*3),3))),f=S.attributes.position.array;S.setDrawRange(0,0);let T=new Fi(S,gn(new ii({color:p,transparent:!0,opacity:x,blending:Kt,depthWrite:!1})));return T.frustumCulled=!1,{line:T,pos:f,geo:S,n:l,used:0,set(k,O,Y,W=0){f[k*3]=O,f[k*3+1]=Y,f[k*3+2]=W},draw(k){this.used=k,S.setDrawRange(0,k),S.attributes.position.needsUpdate=!0},push(k,O,Y=0){this.used>=l&&(f.copyWithin(0,3),this.used=l-1),this.set(this.used,k,O,Y),this.draw(this.used+1)},clear(){this.draw(0)}}}function Za(l){let p=hi(2,hn.white,.35);if(p.set(0,-Hn,Gn),p.set(1,Hn,Gn),p.draw(2),J.stage.add(p.line),!l)return;let x=Qt(.16,.036);gn(x.tex),gn(x.mesh.geometry),gn(x.mesh.material),mt(x.ctx,l,x.w-8,x.h/2+10,30,an,500,"right"),x.update(),x.mesh.position.set(Hn-.08,Gn-.025,.01),J.stage.add(x.mesh)}let nn=(l,p)=>Number.isFinite(l)?(Math.abs(l)>=100?Math.round(l):Math.abs(l)>=10?l.toFixed(1):l.toFixed(2))+(p?" "+p:""):"\u2014";function cu(l){let p=tn.card;if(!p)return;let{ctx:x,w:S,h:f}=p;Nn(x,S,f,30,{fill0:"rgba(16,19,27,0.86)",fill1:"rgba(10,12,18,0.9)"}),mt(x,En(x,l[0],S-60),30,58,40,An,600,"left",Xt),x.font=`500 34px ${cn}`,mt(x,En(x,l[1]||"",S-60),30,112,34,Gt,500),p.update()}function Kf(l,p){Hr(),Wr(),J.spec={title:l.title,kind:"sim",steps:[],items:[]},J.step=-1,J.focus=null,J.t0=performance.now(),J.open||Ya(),J.open=!0,J.group.visible=!0,tn.spec=l;let x=Qt(.6,.06);gn(x.tex),gn(x.mesh.geometry),gn(x.mesh.material),x.mesh.position.set(0,Gn-.085,.04),J.stage.add(x.mesh),tn.card=x,rt(x.mesh,{tap:()=>t.ask?.("Explain why the "+l.type+" moves like that, simply.")});let S=l.g,f=hn.teal,T=hn.amber,k=hn.sky,O=hn.white,Y={};if(l.type==="pendulum"){let W=new N(0,es,0),X=es-Gn-.08,te=new lt(gn(new Yn(.0032,.0032,1,8)),gn(new rn({color:O,transparent:!0,opacity:.85,blending:Kt,depthWrite:!1}))),se=hi(90,f,.55),we=hi(49,O,.18),ue=l.angle*Math.PI/180;for(let ht=0;ht<=48;ht++){let wt=-ue+2*ue*ht/48;we.set(ht,Math.sin(wt)*X,es-Math.cos(wt)*X)}we.draw(49);let Je=ts(f,.026),et=ts(O,.008);et.position.copy(W),J.stage.add(te,se.line,we.line,Je,et),Object.assign(Y,{pivot:W,Ld:X,bar:te,trail:se,bob:Je}),tn.st={th:ue,w:0,t:0,lastCross:-1,period:NaN,dir:0},Za("")}else if(l.type==="projectile"){let W=l.angle*Math.PI/180,X=l.speed,te=S>0?X*X*Math.sin(2*W)/S:X*3,se=S>0?X*X*Math.sin(W)**2/(2*S):X*3*Math.sin(W),we=0,ue=0;if(p?.type==="projectile"&&p.g>0){let xt=p.angle*Math.PI/180;we=p.speed**2*Math.sin(2*xt)/p.g,ue=p.speed**2*Math.sin(xt)**2/(2*p.g)}let Je=Math.min((2*Hn-.04)/Math.max(te,we,.5),(es-Gn-.04)/Math.max(se,ue,.25)),et=-Hn+.02,ht=(xt,dn,Lt)=>{let mi=xt.g>0?2*xt.speed*Math.sin(xt.angle*Math.PI/180)/xt.g:3;for(let Wn=0;Wn<Lt;Wn++){let Xn=mi*Wn/(Lt-1),Js=xt.angle*Math.PI/180;dn.set(Wn,et+xt.speed*Math.cos(Js)*Xn*Je,Gn+(xt.speed*Math.sin(Js)*Xn-xt.g*Xn*Xn/2)*Je)}dn.draw(Lt)},wt=hi(64,O,.16);if(ht(l,wt,64),J.stage.add(wt.line),we){let xt=hi(64,k,.28);ht(p,xt,64),J.stage.add(xt.line)}let sn=ts(T,.016),He=hi(200,T,.85),ut=hi(2,f,.9),Ht=ts(f,.009);Ht.visible=!1,J.stage.add(sn,He.line,ut.line,Ht),Object.assign(Y,{scale:Je,x0:et,th:W,v:X,ball:sn,trail:He,arrow:ut,mark:Ht,R:te}),tn.st={t:0,rest:0},Za(nn(2*Hn/Je,"m"))}else if(l.type==="drop"){let W=(es-Gn-.04)/l.length,X=Gn+l.length*W,te=ts(T,.02);te.position.set(l.feather?-.09:0,X,0),J.stage.add(te);let se=null;if(l.feather){se=new Jt;let ue=new lt(gn(new Ln(1,16,10)),gn(qs(O)));ue.scale.set(.011,.034,.004),se.add(ue),se.position.set(.09,X,0),J.stage.add(se)}let we=hi(2,O,.25);we.set(0,-Hn+.03,Gn),we.set(1,-Hn+.03,X),we.draw(2),J.stage.add(we.line),Object.assign(Y,{scale:W,top:X,hammer:te,feather:se}),tn.st={t:0,y:l.length,v:0,fy:l.length,fv:0,landed:-1,fLanded:-1,rest:0},Za(nn(l.length,"m")+" drop")}else if(l.type==="orbit"){let W=new lt(gn(new Ln(.05,32,20)),gn(qs(k)));W.position.set(0,.07,0);let X=.13,te=6,se=2*Math.PI*X/te,we=se*se*X,ue=ts(O,.014),Je=hi(420,f,.6);J.stage.add(W,ue,Je.line),Object.assign(Y,{planet:W,moon:ue,trail:Je,GM:we,r0:X}),tn.st={x:X,y:0,vx:0,vy:se*l.rate,t:0,rest:0}}else if(l.type==="spring"){let W=es,X=.06,te=hi(160,f,.85),se=hi(2,O,.6);se.set(0,-.06,W),se.set(1,.06,W),se.draw(2);let we=new lt(gn(new si(.06,.05,.06)),gn(qs(T)));J.stage.add(te.line,se.line,we);let ue=20,Je=Math.sqrt(ue/l.mass);Object.assign(Y,{top:W,rest:X,coil:te,box:we,omega:Je}),tn.st={t:0},Za("")}else if(l.type==="wave"){let X=hi(96,f,.9),te=[];for(let we=0;we<16;we++){let ue=ts(we===7?T:O,we===7?.011:.006);te.push(ue),J.stage.add(ue)}let se=ts(f,.012);J.stage.add(X.line,se),Object.assign(Y,{n:96,line:X,beads:te,crest:se,perM:2*Hn/2}),tn.st={t:0}}tn.parts=Y,J.reach=Hn,Gr(Hn+.06,!0),Ys(),ee("holo"),cu([l.title,"\u2026"])}function jf(l,p){let x=tn.spec,S=tn.parts,f=tn.st;if(!x||!S||!f)return;l=Math.min(l,.05);let T=x.g,k=null;if(x.type==="pendulum"){let O=x.length;for(let X=0;X<4;X++){let te=l/4,se=f.th;f.w+=-(T/O)*Math.sin(f.th)*te,f.th+=f.w*te,f.t+=te,se<0&&f.th>=0&&(f.lastCross>=0&&(f.period=f.t-f.lastCross),f.lastCross=f.t)}let Y=Math.sin(f.th)*S.Ld,W=es-Math.cos(f.th)*S.Ld;S.bob.position.set(Y,W,0),S.bar.position.set(Y/2,(es+W)/2,0),S.bar.scale.set(1,S.Ld,1),S.bar.rotation.z=f.th,S.trail.push(Y,W),S.trail.used>40&&(S.trail.pos.copyWithin(0,3),S.trail.draw(40)),k=()=>[T>0?"T = 2\u03C0\u221A(L/g) \u2248 "+nn(2*Math.PI*Math.sqrt(O/T),"s"):"No gravity: no swing","angle "+Math.round(f.th*180/Math.PI)+"\xB0   speed "+nn(Math.abs(f.w)*O,"m/s")+"   measured swing "+(Number.isFinite(f.period)?nn(f.period,"s"):"\u2026")]}else if(x.type==="projectile"){if(f.rest>0)f.rest-=l,f.rest<=0&&(f.t=0,S.trail.clear(),S.mark.visible=!1);else{f.t+=l;let O=S.v*Math.cos(S.th)*f.t,Y=S.v*Math.sin(S.th)*f.t-T*f.t*f.t/2,W=T>0?2*S.v*Math.sin(S.th)/T:3;f.t>=W&&(f.t=W,O=S.v*Math.cos(S.th)*W,Y=T>0?0:Y,f.rest=1.6,S.mark.visible=T>0,S.mark.position.set(S.x0+O*S.scale,Gn,0)),S.ball.position.set(S.x0+O*S.scale,Gn+Math.max(0,Y)*S.scale,0),S.trail.push(S.ball.position.x,S.ball.position.y);let X=S.v*Math.cos(S.th),te=S.v*Math.sin(S.th)-T*f.t,se=.06/Math.max(1,S.v);S.arrow.set(0,S.ball.position.x,S.ball.position.y),S.arrow.set(1,S.ball.position.x+X*se,S.ball.position.y+te*se),S.arrow.draw(2),f.x=O,f.y=Math.max(0,Y),f.sp=Math.hypot(X,te)}k=()=>["range = v\xB2\xB7sin 2\u03B8 / g = "+nn(S.R,"m"),"time "+nn(f.t,"s")+"   height "+nn(f.y??0,"m")+"   distance "+nn(f.x??0,"m")+"   speed "+nn(f.sp??x.speed,"m/s")]}else if(x.type==="drop")f.rest>0?(f.rest-=l,f.rest<=0&&Object.assign(f,{t:0,y:x.length,v:0,fy:x.length,fv:0,landed:-1,fLanded:-1})):T>0&&(f.t+=l,f.landed<0&&(f.v+=T*l,f.y-=f.v*l,f.y<=0&&(f.y=0,f.landed=f.t)),S.feather&&f.fLanded<0&&(f.fv+=(x.air?T*(1-f.fv*f.fv/(.5*.5)):T)*l,f.fy-=f.fv*l,f.fy<=0&&(f.fy=0,f.fLanded=f.t)),f.landed>=0&&(!S.feather||f.fLanded>=0||f.t-f.landed>6)&&(f.rest=2)),S.hammer.position.y=Gn+f.y*S.scale+.02,S.feather&&(S.feather.position.y=Gn+f.fy*S.scale+.02,S.feather.position.x=.09+(x.air&&f.fLanded<0?Math.sin(f.t*3)*.02:0),S.feather.rotation.z=x.air&&f.fLanded<0?Math.sin(f.t*3)*.5:0),k=()=>[T>0?"t = \u221A(2h/g) = "+nn(Math.sqrt(2*x.length/T),"s"):"No gravity: nothing falls","time "+nn(f.landed>=0?f.landed:f.t,"s")+"   fallen "+nn(x.length-f.y,"m")+"   speed "+nn(f.landed>=0?Math.sqrt(2*T*x.length):f.v,"m/s")+(S.feather?"   feather "+(f.fLanded>=0?"landed at "+nn(f.fLanded,"s"):nn(x.length-f.fy,"m")+" down"):"")];else if(x.type==="orbit"){if(f.rest>0)f.rest-=l,f.rest<=0&&(Object.assign(f,{x:S.r0,y:0,vx:0,vy:Math.sqrt(S.GM/S.r0)*x.rate,t:0}),S.trail.clear(),S.moon.visible=!0);else{for(let Y=0;Y<8;Y++){let W=l/8,X=Math.hypot(f.x,f.y),te=-S.GM/(X*X*X);f.vx+=.5*te*f.x*W,f.vy+=.5*te*f.y*W,f.x+=f.vx*W,f.y+=f.vy*W;let se=Math.hypot(f.x,f.y),we=-S.GM/(se*se*se);f.vx+=.5*we*f.x*W,f.vy+=.5*we*f.y*W}f.t+=l;let O=Math.hypot(f.x,f.y);(O<.055||O>.9)&&(f.rest=1.2,S.moon.visible=!1),S.moon.position.set(f.x,.07+f.y,0),S.trail.push(f.x,.07+f.y)}k=()=>{let O=Math.hypot(f.x,f.y),Y=Math.hypot(f.vx,f.vy),W=Math.sqrt(2*S.GM/Math.max(O,.001));return["gravity pulls in \xB7 speed carries it round","speed "+nn(x.rate,"\xD7")+" a circle's   "+(Y>=W?"escaping":x.rate>1.02||x.rate<.98?"an ellipse":"a circle")+"   distance "+nn(O/S.r0,"\xD7")]}}else if(x.type==="spring"){f.t+=l;let O=.07,Y=S.top-.2,W=Y+O*Math.cos(S.omega*f.t);S.box.position.set(0,W-.025,0);let X=S.coil.n,te=12;for(let se=0;se<X;se++){let we=se/(X-1),ue=we*te*Math.PI*2,Je=S.top+(W-S.top)*we,et=we<.04||we>.96?0:1;S.coil.set(se,Math.cos(ue)*.025*et,Je,Math.sin(ue)*.025*et)}S.coil.draw(X),k=()=>["T = 2\u03C0\u221A(m/k) = "+nn(2*Math.PI/S.omega,"s"),"mass "+nn(x.mass,"kg")+"   spring 20 N/m   speed "+nn(Math.abs(O*S.omega*Math.sin(S.omega*f.t))*1,"m/s")+"   gravity doesn't change the pace"]}else if(x.type==="wave"){f.t+=l;let O=x.rate,Y=1/O,W=2*Math.PI/Y,X=2*Math.PI*O,te=.06,se=.07;for(let ue=0;ue<S.n;ue++){let Je=ue/(S.n-1)*2;S.line.set(ue,-Hn+Je*S.perM,se+te*Math.sin(W*Je-X*f.t))}S.line.draw(S.n),S.beads.forEach((ue,Je)=>{let et=Je/15*2;ue.position.set(-Hn+et*S.perM,se+te*Math.sin(W*et-X*f.t),0)});let we=((X*f.t/W+Y/4)%2+2)%2;S.crest.position.set(-Hn+we*S.perM,se+te+.02,0),k=()=>["speed = frequency \xD7 wavelength = 1 m/s","frequency "+nn(O,"Hz")+"   wavelength "+nn(Y,"m")+"   the gold bead only moves up and down"]}k&&p-tn.readAt>160&&(tn.readAt=p,cu(k()))}function hu(l){return{obj:l,yaw0:l.rotation.y,vel:0,lastYaw:l.rotation.y,lastT:performance.now()}}let uu=new N;function Qf(l,p,x){let S=l.turn;uu.set(1,0,0).applyQuaternion(J.group.quaternion);let f=S.yaw0+p.clone().sub(l.start).dot(uu)*7,T=Math.max(1,x-S.lastT)/1e3;S.vel=S.vel*.6+(f-S.lastYaw)/T*.4,S.lastYaw=f,S.lastT=x,S.obj.rotation.y=f,J.view.spin=0,J.view.turnT=null}function ep(l){let p=J.view,x=J.stage;if(p.size+=(p.sizeT-p.size)*Math.min(1,l*5),x.scale.setScalar(p.size),x.position.y=(p.size-1)*.12,p.spin+=(p.spinT-p.spin)*Math.min(1,l*1.2),Math.abs(p.spin)>.001&&(x.rotation.y+=l*p.spin),p.turnT!=null){let S=p.turnT-x.rotation.y;x.rotation.y+=S*Math.min(1,l*3.5),Math.abs(S)<.003&&(x.rotation.y=p.turnT,p.turnT=null)}p.ex+=(p.exT-p.ex)*Math.min(1,l*(w?20:3)),Vn.card&&(Vn.card.mesh.position.x=Math.max(.62,((J.reach||.4)+p.ex*.2)*p.size+.26))}function tp(){let l=(S,f)=>{let T=S.clone();return T.length()<.02&&T.set(Math.cos(f*2.4),.35,Math.sin(f*2.4)),T.normalize().add(new N(0,.3*Math.sin(f*2.4+1),.55*Math.cos(f*2.4))),T.y=Math.max(-.2,T.y),T.normalize()};if(J.spec?.kind==="sketch"){if(On.parts.length<2)return!1;let S=new N,f=On.parts.map(T=>new N(...T.s.points.length?T.s.points.reduce((k,O)=>[k[0]+O[0]/T.s.points.length,k[1]+O[1]/T.s.points.length,k[2]+O[2]/T.s.points.length],[0,0,0]):T.s.center));return f.forEach(T=>S.add(T)),S.multiplyScalar(1/f.length),On.parts.forEach((T,k)=>{T.exDir=l(f[k].sub(S),k)}),!0}let p=J.nodes.filter(S=>!S.parent);if(p.length<2||!["model","map"].includes(J.spec?.kind))return!1;let x=new N;return p.forEach(S=>x.add(S.base)),x.multiplyScalar(1/p.length),p.forEach(S=>{S.exDir=l(S.base.clone().sub(x),S.i)}),!0}function np(l){if(!J.open||!J.spec)return"";let p=J.view;return l==="spin"?(p.spinT=.7,p.turnT=null,"spin"):l==="still"?(p.spinT=0,p.spin=0,"still"):l==="around"?(p.spinT=0,p.spin=0,p.turnT=J.stage.rotation.y+Math.PI,"around"):l==="bigger"?(p.sizeT=Math.min(2.4,p.sizeT*1.4),p.sizeT>=2.4?"biggest":"bigger"):l==="smaller"?(p.sizeT=Math.max(.45,p.sizeT/1.4),p.sizeT<=.45?"smallest":"smaller"):l==="apart"?tp()?(p.exT=1,"apart"):"no-parts":l==="together"?(p.exT=0,"together"):""}function ip(l,p){J.step=p??J.step,J.focus=Array.isArray(l)&&l.length?new Set(l):null,Ys()}function xc(){Hr(),Wr(),bt.group.visible=!1,J.open=!1,J.spec=null,J.group.visible=!1,t.holoClosed?.(),C.userData.placed==="holo"&&(_e.open?(C.userData.placed=!1,ee("pc")):$s())}let Bn={group:null,sky:null,parts:null,dots:null,kind:"none",made:[],t0:0,spec:null};function vc(){if(!Bn.group)return!1;h.remove(Bn.group);for(let l of Bn.made)try{l.dispose()}catch{}return Object.assign(Bn,{group:null,sky:null,parts:null,dots:null,made:[],spec:null}),!0}function sp(l){vc();let p=ue=>(Bn.made.push(ue),ue),x=ue=>new je(ue),S=new Jt;S.position.set(Ue.x,Re,Ue.z),S.rotation.y=Nt;let f=new lt(p(new Ln(36,48,24)),p(new pn({side:wn,transparent:!0,depthWrite:!0,uniforms:{top:{value:x(l.sky.top)},mid:{value:x(l.sky.horizon)},low:{value:x(l.sky.bottom)},fade:{value:w?1:0}},vertexShader:"varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform float fade; varying vec3 vW;
void main(){ float h = vW.y; vec3 c = h < 0.0 ? mix(mid, low, clamp(-h * 3.0, 0.0, 1.0)) : mix(mid, top, clamp(pow(h, 0.7) * 1.3, 0.0, 1.0));
  gl_FragColor = vec4(c, fade);
  #include <colorspace_fragment>
}`})));f.renderOrder=-9,S.add(f);let T=new Sa(x(l.sky.top),x(l.ground.color),1.1),k=new wa(x(l.light),1.4);k.position.set(6,10,4),S.add(T,k);let O=l.ground.kind;if(O!=="none"){let ue;if(O==="dunes"||O==="rock"||O==="snow"){ue=new Oi(68,68,64,64);let ht=ue.attributes.position;for(let wt=0;wt<ht.count;wt++){let sn=ht.getX(wt),He=ht.getY(wt),ut=Math.hypot(sn,He),Ht=O==="dunes"?.55:O==="rock"?.35:.2;ht.setZ(wt,ut<3?0:Ht*Math.min(1,(ut-3)/6)*(Math.sin(sn*.45)*Math.cos(He*.38)+.5*Math.sin((sn+He)*.9)))}ue.computeVertexNormals()}else ue=new Fs(34,72);p(ue);let Je=p(O==="water"?new Ji({color:x(l.ground.color),transparent:!0,opacity:.92,emissive:x(l.ground.color),emissiveIntensity:.25}):O==="clouds"?new Ji({color:x(l.ground.color),transparent:!0,opacity:.85}):new Ji({color:x(l.ground.color),flatShading:O!=="grass"&&O!=="grid"})),et=new lt(ue,Je);if(et.rotation.x=-Math.PI/2,et.position.y=O==="clouds"?-.4:.002,et.renderOrder=-8,S.add(et),O==="grid"){let ht=[];for(let wt=-30;wt<=30;wt+=1.5)ht.push(wt,.01,-30,wt,.01,30,-30,.01,wt,30,.01,wt);S.add(new Ds(p(new It().setAttribute("position",new st(ht,3))),p(new ii({color:x(l.light),transparent:!0,opacity:.55}))))}}let Y=new Jt,W={},X=(ue,Je)=>W[ue]||(W[ue]=p(Je())),te={near:[4,9],mid:[9,17],far:[18,30]};for(let ue of l.shapes){let Je=p(new Ji({color:x(ue.color),flatShading:!0})),et=p(new rn({color:x(ue.color)})),ht=p(new Ji({color:x(ue.color).multiplyScalar(.35),flatShading:!0})),wt=ue.kind==="mountain"?te.far:ue.kind==="planet"||ue.kind==="moon"?[22,30]:te[ue.spread];for(let sn=0;sn<ue.count;sn++){let He=sn/ue.count*Math.PI*2+Math.random()*.9,ut=wt[0]+Math.random()*(wt[1]-wt[0]);Math.abs(Math.atan2(Math.sin(He),Math.cos(He)))<.65&&ut<12&&ue.kind!=="lantern"&&(ut+=7);let xt=ue.size*(.75+Math.random()*.5),dn=new Jt,Lt=(Xn,Js,wc=0,xp=1,vp=1,yp=1)=>{let ja=new lt(Xn,Js);return ja.position.y=wc,ja.scale.set(xp,vp,yp),dn.add(ja),ja};if(ue.kind==="tree")Lt(X("trunk",()=>new Yn(.06,.09,.7,6)),ht,.35),Lt(X("blob",()=>new ps(.45,0)),Je,.95);else if(ue.kind==="pine")Lt(X("trunk",()=>new Yn(.06,.09,.7,6)),ht,.3),Lt(X("cone",()=>new $i(.42,1.3,7)),Je,1.05);else if(ue.kind==="palm")Lt(X("stem",()=>new Yn(.04,.07,1.9,6)),ht,.95),Lt(X("blob",()=>new ps(.45,0)),Je,1.95,1.4,.35,1.4);else if(ue.kind==="rock")Lt(X("rock",()=>new fa(.4,0)),Je,.15,1,.6,1);else if(ue.kind==="crystal")Lt(X("crystal",()=>new _a(.3,0)),et,.7,.8,2.3,.8);else if(ue.kind==="pillar")Lt(X("pillar",()=>new Yn(.25,.3,3,10)),Je,1.5);else if(ue.kind==="tower")Lt(X("tower",()=>new si(1,6,1)),Je,3);else if(ue.kind==="mountain")Lt(X("mountain",()=>new $i(6,8,7)),Je,4);else if(ue.kind==="arch")Lt(X("arch",()=>new bi(1.2,.15,8,24,Math.PI)),Je,0);else if(ue.kind==="lantern")Lt(X("lantern",()=>new Ln(.12,12,8)),et,1.3);else if(ue.kind==="cloud"){let Xn=X("puff",()=>new ps(.7,1));Lt(Xn,Je,0,1.4,.8,1);let Js=Lt(Xn,Je,.15,1,.7,1);Js.position.x=.9;let wc=Lt(Xn,Je,.1,1.1,.75,1);wc.position.x=-.9}else(ue.kind==="planet"||ue.kind==="moon")&&Lt(X(ue.kind,()=>new Ln(ue.kind==="planet"?3:1.5,32,20)),ue.kind==="moon"?et:Je,0);dn.scale.setScalar(xt);let mi=ue.kind==="planet"||ue.kind==="moon"?10+Math.random()*10:ue.kind==="cloud"?6+Math.random()*5:0,Wn=ue.float&&mi===0?.8+Math.random()*2.5:0;dn.position.set(Math.sin(He)*ut,mi+Wn,-Math.cos(He)*ut),dn.rotation.y=Math.random()*Math.PI*2,dn.userData={bob:ue.float||ue.kind==="cloud"||ue.kind==="lantern"?Math.random()*6:-1,y:dn.position.y},Y.add(dn)}}w||Y.scale.setScalar(.001),S.add(Y);let se=l.particles.kind,we=null;if(se!=="none"){let ue=Math.round(se==="stars"?500+700*l.particles.amount:150+900*l.particles.amount),Je=new Float32Array(ue*3),et=new Float32Array(ue);for(let wt=0;wt<ue;wt++){if(se==="stars"){let sn=Math.random()*Math.PI*2,He=Math.random()*.9+.08,ut=33;Je.set([Math.cos(sn)*Math.sqrt(1-He*He)*ut,He*ut,Math.sin(sn)*Math.sqrt(1-He*He)*ut],wt*3)}else{let sn=Math.random()*Math.PI*2,He=1.2+Math.sqrt(Math.random())*13;Je.set([Math.cos(sn)*He,Math.random()*9,Math.sin(sn)*He],wt*3)}et[wt]=Math.random()*100}let ht={stars:.09,snow:.05,rain:.03,fireflies:.07,embers:.05,bubbles:.08,petals:.06,dust:.03}[se];we=new Ns(p(new It().setAttribute("position",new st(Je,3))),p(new us({color:x(l.particles.color),size:ht,transparent:!0,opacity:se==="dust"?.5:.9,depthWrite:!1,blending:se==="fireflies"||se==="embers"||se==="stars"?Kt:ys}))),we.userData.seed=et,S.add(we)}h.add(S),Object.assign(Bn,{group:S,sky:f,parts:Y,dots:we,kind:se,t0:performance.now(),spec:l}),ge(l.title,5e3)}function rp(l,p){if(!Bn.group)return;let x=(p-Bn.t0)/1e3;if(!w){Bn.sky.material.uniforms.fade.value=Math.min(1,x/1.2);let W=Math.max(0,Math.min(1,(x-.5)/1.4));Bn.parts.scale.setScalar(Math.max(.001,1-(1-W)**3));for(let X of Bn.parts.children)X.userData.bob>=0&&(X.position.y=X.userData.y+Math.sin(p/1600+X.userData.bob)*.15)}let S=Bn.dots;if(!S||w||Bn.kind==="stars")return;let f=S.geometry.attributes.position,T=S.userData.seed,k=Bn.kind,O=p/1e3,Y={snow:-.5,rain:-7,fireflies:0,embers:.7,bubbles:.45,petals:-.35,dust:.03}[k]??0;for(let W=0;W<f.count;W++){let X=f.getY(W)+Y*l*(.7+T[W]%1*.6);if(X<0?X+=9:X>9&&(X-=9),f.setY(W,X),k!=="rain"){let te=T[W];f.setX(W,f.getX(W)+Math.sin(O*.6+te)*l*(k==="fireflies"?.35:.12)),f.setZ(W,f.getZ(W)+Math.cos(O*.5+te*1.3)*l*(k==="fireflies"?.35:.12))}}f.needsUpdate=!0,k==="fireflies"&&(S.material.opacity=.6+.35*Math.sin(O*2.1))}let Zt={card:Qt(.2,.09),until:0,total:0,words:"",shown:"",doneAt:0};Zt.card.mesh.visible=!1,Zt.card.mesh.position.set(.36,.1,.01),C.add(Zt.card.mesh),u(Zt.card.tex);function yc(l){let{ctx:p,w:x,h:S}=Zt.card,f=l<=0;Nn(p,x,S,40,f?{hot:!0}:{});let T=Math.max(0,Math.ceil(l/1e3)),k=Math.floor(T/3600),O=Math.floor(T%3600/60),Y=T%60,W=f?"Time's up":(k?k+":"+String(O).padStart(2,"0"):String(O))+":"+String(Y).padStart(2,"0");mt(p,"Timer \xB7 "+Zt.words,34,56,26,an,600,"left",Xt,"0.02em"),mt(p,W,34,S-40,f?56:72,f?An:Gt,600,"left",Xt);let X=Zt.total?Math.max(0,Math.min(1,l/Zt.total)):0;p.fillStyle="rgba(255,255,255,0.1)",p.fillRect(34,S-22,x-68,4),p.fillStyle=An,p.fillRect(34,S-22,(x-68)*X,4),Ci(p,"close",x-52,52,40,an,7),Zt.card.update()}function ap(l,p){Object.assign(Zt,{until:performance.now()+l,total:l,words:p||"",shown:"",doneAt:0}),Zt.card.mesh.visible=!0,yc(l)}function Mc(){let l=Zt.until>0;return Zt.until=0,Zt.doneAt=0,Zt.card.mesh.visible=!1,l}rt(Zt.card.mesh,{tap:()=>Mc(),drag:()=>C,dropped:()=>{C.userData.placed=!0}});function op(l){if(!Zt.until)return;let p=Zt.until-l;if(p>0){let x=String(Math.ceil(p/1e3));x!==Zt.shown&&(Zt.shown=x,yc(p));return}Zt.doneAt?l-Zt.doneAt>15e3&&Mc():(Zt.doneAt=l,yc(0),ge("Time's up: your "+Zt.words+" timer.",12e3),t.speak?.("Time's up! Your "+Zt.words+" timer is done."))}let $a=[["Breathe in\u2026",4e3],["Hold\u2026",4e3],["Breathe out\u2026",6e3]],jn={on:!1,t0:0,rounds:0,phase:-1,grow:0};function lp(l=4){Object.assign(jn,{on:!0,t0:performance.now(),rounds:l,phase:-1})}function du(l){jn.on&&(jn.on=!1,fe.reply=l||"",Ge())}function cp(l){if(!jn.on){jn.grow+=(0-jn.grow)*.08;return}let p=14e3,x=l-jn.t0,S=Math.floor(x/p);if(S>=jn.rounds){du("Nicely done. How do you feel?"),t.speak?.("Nicely done. How do you feel?");return}let f=x%p,T=0;for(;f>$a[T][1];)f-=$a[T][1],T++;let k=f/$a[T][1],O=W=>.5-Math.cos(Math.PI*W)/2;jn.grow=T===0?O(k):T===1?1:1-O(k);let Y=S*3+T;Y!==jn.phase&&(jn.phase=Y,fe.reply=$a[T][0]+"  "+(S+1)+" of "+jn.rounds,fe.stage="",Ge())}let fu=new N;function hp(l,p){if(!J.open)return;if(Of(l,p),ou.value=p/1e3,J.building){J.building.rotation.y+=l*1.4,J.building.rotation.x=.5;return}if(ep(l),J.spec?.kind==="sketch"){Wf(l,p);let f=J.view.ex;for(let T of On.parts)T.exDir&&T.g.position.copy(T.exDir).multiplyScalar(f*.17);return}if(J.spec?.kind==="globe"){$f(l,p);return}if(J.spec?.kind==="sim"){jf(l,p);return}let x=p-J.t0;for(let f of J.nodes){let T=w?1:Math.max(0,Math.min(1,(x-f.i*110)/520));f.shown=w?1:1-(1-T)**3,f.parent?(w||(f.angle+=l*f.speed),fu.set(Math.cos(f.angle)*f.orbitR,Math.sin(f.angle)*f.orbitR*.22,Math.sin(f.angle)*f.orbitR*.85),f.g.position.copy(f.parent.g.position).add(fu),f.ring.position.copy(f.parent.g.position)):(f.g.position.set(f.base.x,f.base.y+(w?0:Math.sin(p/1400+f.i)*.004),f.base.z),f.exDir&&J.view.ex>.001&&f.g.position.addScaledVector(f.exDir,J.view.ex*.2));let k=J.focus?J.focus.has(f.i)?1.18:.32:f.hot?1.1:1;f.emph+=(k-f.emph)*Math.min(1,l*6);let O=Math.min(1,f.emph);f.g.scale.setScalar(Math.max(.001,f.shown*(f.emph>1?f.emph:1))),f.mat.uniforms?f.mat.uniforms.opacity.value=.82*O:f.mat.opacity=.82*O,f.shell&&(f.shell.material.opacity=.3*O*(f.hot?1.6:1),w||(f.shell.rotation.y+=l*.5,f.shell.rotation.x+=l*.17)),f.glow.material.opacity=.5*O*(f.hot?1.4:1),f.label.mesh.material.opacity=Math.max(.25,O)}let S=w?1:Math.max(0,Math.min(1,(x-J.nodes.length*110)/500));for(let f of J.links){if(!f.a)continue;let T=f.line.geometry.attributes.position;T.setXYZ(0,f.a.g.position.x,f.a.g.position.y,f.a.g.position.z),T.setXYZ(1,f.b.g.position.x,f.b.g.position.y,f.b.g.position.z),T.needsUpdate=!0;let k=J.focus?J.focus.has(f.a.i)&&J.focus.has(f.b.i)?.7:.12:.45;if(f.line.material.opacity=k*S,f.pulse){let O=w?.5:(p/1200+f.off)%1;f.pulse.position.lerpVectors(f.a.g.position,f.b.g.position,O);let Y=J.focus?k>.5?1:.1:.55;f.pulse.material.opacity=(w?.4:Math.sin(Math.PI*O))*Y*S,f.pulse.scale.setScalar(J.focus&&k>.5?.075:.05)}}}function up(){if(!_e.open||!_e.live)return null;let l=_e.screen,p=Math.min(1,1600/Math.max(l.w,l.h)),x=document.createElement("canvas");x.width=Math.max(1,Math.round(l.w*p)),x.height=Math.max(1,Math.round(l.h*p)),x.getContext("2d").drawImage(l.canvas,0,0,x.width,x.height);let S=x.toDataURL("image/jpeg",.85);return{b64:S.slice(S.indexOf(",")+1),url:S,w:x.width,h:x.height}}let Zs=[];function pu(l){tt(l.c.mesh),tt(l.x.mesh),h.remove(l.group);for(let x of[l.c,l.x])x.tex.dispose(),x.mesh.geometry.dispose(),x.mesh.material.dispose();let p=Zs.indexOf(l);p>=0&&Zs.splice(p,1)}function mu(l,p,x=!1,S=""){if(!x){let X=t.notes.add(l,S);p=X[X.length-1]?.at??Date.now();let te=new Set(X.map(se=>se.at));for(let se of[...Zs])te.has(se.at)||pu(se)}let f=new Jt,T=Qt(.3,.19),k=Qt(.04,.04);{let{ctx:X,w:te,h:se}=T;Nn(X,te,se,44),Ci(X,"pin",62,66,34,an,7),X.font=`600 28px ${Xt}`,mt(X,S?En(X,"Pinned \xB7 "+S,te-140):"Pinned",88,76,28,an,600,"left",Xt,"0.02em");let we=(et,ht)=>(X.font=`500 ${ht}px ${cn}`,X.measureText(et).width),ue=a.fitLines(l,te-96,6,34,22,we),Je=92;for(let et of ue.lines)mt(X,et,48,Je+=ue.size*1.32,ue.size,Gt,500);T.update(),Af(k,"close")}k.mesh.position.set(.135,.08,.004),f.add(T.mesh,k.mesh),h.add(f);let O=new Set(Zs.map(X=>X.slot)),Y=0;for(;O.has(Y);)Y++;let W={group:f,c:T,x:k,at:p,text:l,slot:Y};Zs.push(W),rt(T.mesh,{tap:()=>t.resume?t.resume({text:l,ask:S}):t.speak(l),drag:()=>f}),rt(k.mesh,{tap:()=>{pu(W),t.notes.remove(p)}}),Ja?gu(W):f.visible=!1}function gu(l){let p=l.slot,x=Nt-1.1-p%4*.42,S=.95,f=Math.floor(p/4);l.group.position.set(Ue.x-Math.sin(x)*S,Ue.y-.05+f*.24-p%2*.05,Ue.z-Math.cos(x)*S),re(l.group),l.group.visible=!0}let Ja=!1;function dp(){let l=s?d:o.xr.getCamera();Ue.setFromMatrixPosition(l.matrixWorld),en.setFromRotationMatrix(l.matrixWorld),Dt.set(0,0,-1).applyQuaternion(en),Math.hypot(Dt.x,Dt.z)>.15&&(Nt=Math.atan2(-Dt.x,-Dt.z))}function fp(){C.position.set(Ue.x-Math.sin(Nt)*.75,Ue.y-.1,Ue.z-Math.cos(Nt)*.75),re(C),C.visible=!0,Ja=!0,M=performance.now(),Zs.forEach(gu)}function pp(l){if(!M||m)return;let p=w?1:v((l-M)/1100),x=w?1:v((l-M-350)/600);G.scale.multiplyScalar(.3+.7*p),q.opacity+=(1-p)*.45;let S=w?1:Math.min(1,(l-M)/1500);ce.visible=S<1,S<1&&(Me.opacity=.8*(1-S)*(1-S),ce.scale.setScalar(.9+v(S)*1.6));for(let f of g)f.opacity=x;p>=1&&x>=1&&S>=1&&(m=!0)}let Qn=null;function mp(l){if(Bt.some(p=>p.press?.drag===C)){Qn=null;return}if(!C.userData.placed){let p=a.followTarget({x:Ue.x,y:Ue.y,z:Ue.z,yaw:Nt},C.position);p&&(Qn=p)}if(Qn){let p=1-Math.exp(-l*2.6);C.position.x+=(Qn.x-C.position.x)*p,C.position.y+=(Qn.y-C.position.y)*p,C.position.z+=(Qn.z-C.position.z)*p,Math.hypot(Qn.x-C.position.x,Qn.y-C.position.y,Qn.z-C.position.z)<.02&&(Qn=null)}re(C)}function $s(){C.userData.placed=!1,Qn={x:Ue.x-Math.sin(Nt)*.75,y:Ue.y-.1,z:Ue.z-Math.cos(Nt)*.75}}let Sc={listening:6220500,thinking:10980346,speaking:16020150};function gp(l,p){let x=.06+Math.sin(p*1.4)*.02;fe.state==="listening"?x=Math.max(.12,fe.mic):fe.state==="thinking"?x=.28:fe.state==="speaking"&&(x=.34+.36*Math.abs(Math.sin(p*7.3)*Math.sin(p*3.1+1))),fe.energy+=(x-fe.energy)*Math.min(1,l*8),fe.think+=((fe.state==="thinking"?1:0)-fe.think)*Math.min(1,l*3),U.uniforms.uTime.value=p,U.uniforms.uEnergy.value=fe.energy,U.uniforms.uThink.value=fe.think,D.uniforms.uTime.value=w?.6:p,D.uniforms.uEnergy.value=fe.energy,D.uniforms.uState.value=Sf[fe.state]??0,D.uniforms.uPulse.value=fe.state==="thinking"?.22+fe.energy*.3:0;let S=(1+Math.sin(p*1.7)*.012+fe.energy*.1)*(fe.hovered?1.06:1)*(1+jn.grow*.45);G.scale.setScalar(S),q.opacity=.1+fe.energy*.36,q.color.setHex(Sc[fe.state]||I),K.scale.setScalar(.4+fe.energy*.12);let f=fe.state==="listening"||fe.state==="thinking";z.opacity+=((f?.6:0)-z.opacity)*Math.min(1,l*6),z.color.setHex(Sc[fe.state]||6220500),ne.rotation.z-=l*(fe.state==="thinking"?4:.8),ne.scale.setScalar(1+(fe.state==="listening"?fe.mic*.25:0));let T=fe.state==="listening";(T||oe.opacity>.004)&&(le.visible=!0,T&&oe.color.setHex(Sc.listening),oe.opacity+=((T?.58+fe.mic*.22:0)-oe.opacity)*Math.min(1,l*7),le.scale.setScalar(1+(w?0:Math.sin(p*2.2)*.008+fe.mic*.16)),!T&&oe.opacity<=.004&&(oe.opacity=0,le.visible=!1)),_p(l,p)}let Ka=(()=>{let l=u(new Oi(.008,1)),p=u(new rn({color:6220500,transparent:!0,opacity:0,depthWrite:!1,blending:Kt})),x=[];for(let S of[-1,1])for(let f=0;f<4;f++){let T=new lt(l,p);T.position.set(S*(.142+f*.016),0,.01),T.userData={k:f,phase:Math.random()*6,h:.004},T.scale.y=.004,C.add(T),x.push(T)}return{bars:x,mat:p}})();function _p(l,p){let x=fe.state==="listening";if(Ka.mat.opacity+=((x?.9:0)-Ka.mat.opacity)*Math.min(1,l*8),!(Ka.mat.opacity<.01))for(let S of Ka.bars){let{k:f,phase:T}=S.userData,k=w?.6:.55+.45*Math.abs(Math.sin(p*(7+f*1.7)+T)),O=x?.006+fe.mic*.07*(1-f*.18)*k:.004;S.userData.h+=(O-S.userData.h)*Math.min(1,l*14),S.scale.y=Math.max(.004,S.userData.h)}}function bc(){let l=fe.state;l==="listening"?ye.set("done","Done"):l==="speaking"?ye.set("quiet","Quiet"):l==="thinking"?ye.set("think","Working"):ye.set("mic","Talk");let p=!!t.calling?.();p!==$e.shown&&($e.shown=p,Oe()),fc.setOn(ie.open),pc.setOn(_e.open);let x=Vs&&(l===""||l==="listening")&&!!t.ready?.();for(let S of ji)S.c.mesh.visible=x}let _u=performance.now(),xu=0,vu=0,yu=!1,Mu=0,Su=new Map;o.setAnimationLoop(()=>{let l=performance.now(),p=Math.min(.05,(l-_u)/1e3);_u=l,xu+=p,vu++,s&&(d.rotation.set(V,Ee,0,"YXZ"),d.updateMatrixWorld()),dp(),!Ja&&vu>3&&fp(),Ja&&mp(p),gp(p,xu),pp(l),hp(p,l),rp(p,l),op(l),cp(l);for(let x of Bt){if(!de(x))continue;let S=x.hit,f=S?.object.userData.ui||null;f!==x.hover&&(x.hover?.hover?.(!1),f?.hover?.(!0),f&&Et(x,.12,10),x.hover=f),x.dot.visible=!!S,S&&(x.dot.position.copy(S.point).addScaledVector(x.dir,-.003),x.dot.lookAt(x.origin)),x.line&&(x.line.scale.z=S?S.distance:1.2);let T=x.press;if(T?.turn){let O=T.direct?ae(x,y):x.origin.clone().addScaledVector(x.dir,T.dist);!T.moved&&O.distanceTo(T.start)>(T.direct?.012:.03)&&(T.moved=!0),T.moved&&Qf(T,O,l)}else if(T?.direct)ae(x,y),!T.moved&&y.distanceTo(T.start)>.012&&(T.moved=!0),T.moved&&(T.drag.position.copy(y).add(T.offset),re(T.drag));else if(T?.drag){let O=x.origin.clone().addScaledVector(x.dir,T.dist);!T.moved&&O.distanceTo(T.start)>.03&&(T.moved=!0),T.moved&&(T.drag.position.copy(O).add(T.offset),re(T.drag))}let k=x.source?.gamepad;if(k){let O=k.axes[3]??0;Math.abs(O)>.45&&f?.scroll&&l-x.scrollAt>140&&(f.scroll(Math.sign(O)*(Math.abs(O)>.85?3:1)),x.scrollAt=l);let Y=Su.get(x)||[],W=!!k.buttons[4]?.pressed,X=!!k.buttons[5]?.pressed;W&&!Y[0]&&Ce(x),!W&&Y[0]&&Ne(x,l-(x.holdAt||l)),X&&!Y[1]&&$s(),Su.set(x,[W,X])}}if(qe)for(let x=0;x<2;x++){let S=o.xr.getHand(x);for(let f of Object.values(S.joints||{}))if(!f.userData.dot){let T=new lt(qe.jointGeo,qe.jointMat);f.add(T),f.userData.dot=T}}if(Pe.anim){let x=(l-Pe.t0)/(650*Math.max(1,Pe.marks.length));Br(Math.min(1,x)),x>=1&&(Pe.anim=!1)}for(let x=$.length-1;x>=0;x--){let S=$[x],f=(l-S.t0)/350;S.m.scale.setScalar(1+f*1.6),S.m.material.opacity=Math.max(0,.9*(1-f)),f>=1&&(h.remove(S.m),S.m.material.dispose(),$.splice(x,1))}l-Mu>200&&(Mu=l,bc()),o.render(h,d)});let ns=null;if(s){_t=!0,ns=document.createElement("div"),ns.setAttribute("role","status"),Object.assign(ns.style,{position:"fixed",top:"max(12px, env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",zIndex:"2147483001",display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"8px 10px",alignItems:"center",padding:"8px 8px 8px 16px",borderRadius:"24px",background:"rgba(18,20,27,.9)",color:Gt,font:`500 14px ${cn}`,border:"1px solid rgba(255,255,255,.14)",width:"max-content",maxWidth:"calc(100vw - 32px)",boxSizing:"border-box"});let l=document.createElement("span");l.textContent="3D preview \xB7 click the orb to talk, drag to look",Object.assign(l.style,{color:an,textAlign:"center",flex:"1 1 auto"}),ns.append(l,As("Talk",()=>t.tapOrb()),As("Photos",zn),As("My PC",Ot),As("Pin",Rt),As("Style",Kn),As("Leave",()=>Xr())),gt=document.createElement("div"),gt.setAttribute("role","group"),gt.setAttribute("aria-label","Web browser"),Object.assign(gt.style,{flexBasis:"100%",maxHeight:"40vh",overflowY:"auto"}),ns.append(gt),_c(),Tt=document.createElement("span"),Tt.setAttribute("aria-live","polite"),Object.assign(Tt.style,{position:"absolute",width:"1px",height:"1px",overflow:"hidden",clip:"rect(0 0 0 0)",whiteSpace:"nowrap"}),ns.append(Tt),document.body.appendChild(ns)}else Se(e,"end",()=>Xr(!1));function Xr(l=!0){if(!yu){if(yu=!0,B(),Fn(),qa(),xc(),vc(),clearTimeout(he),o.setAnimationLoop(null),!s&&l)try{Promise.resolve(e.end()).catch(()=>{})}catch{}for(let p of me)try{p()}catch{}ns?.remove(),c.remove(),h.traverse(p=>{p.geometry?.dispose?.();let x=p.material;if(x)for(let S of Array.isArray(x)?x:[x])S.map?.dispose?.(),S.dispose?.()});for(let p of _)try{p.dispose?.()}catch{}o.dispose(),t.exited()}}return Ge(),oi(),{orb(l){let p=l||"";p!==fe.state&&(fe.state=p,p==="listening"&&(fe.hint="",fe.stage=""),p===""&&(fe.stage=""),Ge(),bc())},heard(l){let p=String(l||"");p!==fe.you&&(fe.you=p,p&&p!=="\u2026"&&(fe.reply=""),fe.hint="",Ge())},said(l){let p=String(l||"");!p||p===fe.reply||(fe.reply=p,fe.stage="",Ge())},line(l,p,x){let S=String(p||"");S&&(l==="me"?(fe.you=S,fe.reply="",fe.hint="",Vs&&Or()):l==="izuki"&&(x?.thinking?fe.stage=S:(fe.reply=S,fe.stage="")),Ge())},level(l){fe.mic=Math.max(0,Math.min(1,Number(l)||0))},showLook:Ga,lookShown:()=>Pe.group.visible,pin:mu,comeHere:$s,pcOpen:A,pcTarget:()=>_e.open?_e.target:null,pcClose:B,pcShown:()=>_e.open,pcFrame:up,filesOpen:Un,filesClose:Fn,webSearch:If,webClose:qa,webShown:()=>pe.open,holoBuilding:Bf,holoShow:Vf,holoFocus:ip,holoClose:xc,holoShown:()=>J.open,holoPhoto:Xf,globeShow:Yf,globeMark:Zf,simShow:Kf,holoView:np,holoViewNow:()=>({...J.view,yaw:J.stage.rotation.y}),simShown:()=>J.open&&J.spec?.kind==="sim",simProbe:()=>tn.st?{...tn.st,type:tn.spec?.type}:null,dreamShow:sp,dreamClose:vc,dreamShown:()=>!!Bn.group,timerStart:ap,timerStop:Mc,breathe:lp,breatheStop:()=>du(""),nextTheme:b,notice:ge,stop:Xr}}function sv(i,e){let t={uLow:{value:new je},uMid:{value:new je},uTop:{value:new je},uBand:{value:new je},uBandAmt:{value:0}},n=new lt(new Ln(40,48,24),new pn({side:wn,depthWrite:!1,uniforms:t,vertexShader:"varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec3 vW;
      uniform vec3 uLow; uniform vec3 uMid; uniform vec3 uTop; uniform vec3 uBand; uniform float uBandAmt;
      void main(){
        float h = vW.y;
        vec3 c = h < 0.0 ? mix(uMid, uLow, clamp(-h * 2.5, 0.0, 1.0)) : mix(uMid, uTop, clamp(h * 1.6, 0.0, 1.0));
        // The horizon glow: brightest at eye level, fading up and down.
        c += uBand * exp(-abs(h) * 7.0) * uBandAmt;
        gl_FragColor = vec4(c, 1.0);
      }`}));n.renderOrder=-10,i.add(n);let s=320,r=new Float32Array(s*3);for(let M=0;M<s;M++){let w=Math.random()*Math.PI*2,v=Math.random()*.85+.12,m=30;r[M*3]=Math.cos(w)*Math.sqrt(1-v*v)*m,r[M*3+1]=v*m,r[M*3+2]=Math.sin(w)*Math.sqrt(1-v*v)*m}let a=new Ns(new It().setAttribute("position",new st(r,3)),new us({color:14674165,size:.05,transparent:!0,opacity:.5,depthWrite:!1}));i.add(a);let o=document.createElement("canvas");o.width=o.height=2048;let c=o.getContext("2d"),h=1024,d=1024/3.2,_=c.createRadialGradient(h,h,0,h,h,1024);_.addColorStop(0,"rgba(255,255,255,0.10)"),_.addColorStop(.5,"rgba(255,255,255,0.03)"),_.addColorStop(1,"rgba(255,255,255,0)"),c.fillStyle=_,c.fillRect(0,0,2048,2048);for(let M=.4;M<=3.2+1e-6;M+=.4){let w=M/3.2;c.beginPath(),c.arc(h,h,M*d,0,Math.PI*2),c.lineWidth=2.2-w,c.strokeStyle=`rgba(255,255,255,${(.34*(1-w)+.04).toFixed(3)})`,c.stroke()}let u=new Us(o);u.colorSpace=_n,u.anisotropy=nu;let g=new lt(new Fs(3.2,128),new rn({map:u,transparent:!0,depthWrite:!1}));return g.rotation.x=-Math.PI/2,g.position.y=e,i.add(g),{set(M){t.uLow.value.setRGB(...M.low),t.uMid.value.setRGB(...M.mid),t.uTop.value.setRGB(...M.top),t.uBand.value.setRGB(...M.band),t.uBandAmt.value=M.bandAmt,a.material.opacity=M.stars,a.visible=M.stars>.02,g.material.color.setRGB(...M.floor)}}}var ka=[{name:"Nova",orb:[[.18,.83,.75],[.55,.36,.96],[.96,.45,.71]],halo:8246268,low:[.008,.01,.014],mid:[.03,.036,.05],top:[.012,.014,.022],band:[.08,.2,.2],bandAmt:.55,stars:.5,floor:[.6,1,.95]},{name:"Midnight",orb:[[.25,.5,1],[.4,.75,1],[.75,.85,1]],halo:9684477,low:[.006,.01,.02],mid:[.02,.04,.08],top:[.008,.014,.03],band:[.1,.16,.32],bandAmt:.6,stars:.6,floor:[.7,.82,1]},{name:"Aurora",orb:[[.25,.92,.6],[.2,.75,.9],[.55,.45,.95]],halo:7268279,low:[.006,.012,.012],mid:[.02,.045,.045],top:[.01,.018,.022],band:[.08,.3,.18],bandAmt:.7,stars:.5,floor:[.6,1,.8]},{name:"Dawn",orb:[[1,.7,.52],[.92,.55,.62],[1,.86,.66]],halo:16701354,low:[.012,.009,.01],mid:[.06,.04,.045],top:[.02,.016,.026],band:[.32,.16,.1],bandAmt:.55,stars:.2,floor:[1,.85,.75]},{name:"Pearl",light:!0,orb:[[.86,.88,.96],[.7,.76,.92],[.94,.88,.92]],halo:14870768,low:[.42,.44,.48],mid:[.66,.68,.73],top:[.8,.81,.85],band:[.06,.06,.07],bandAmt:.4,stars:0,floor:[.2,.22,.28]}];export{hS as start};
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
