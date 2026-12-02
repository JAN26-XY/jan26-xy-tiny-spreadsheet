import{readFileSync as rf,writeFileSync as wf,mkdirSync as md,readdirSync as rd}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c});
const V=E('#VALUE!'),D=E('#DIV/0!'),R=E('#REF!'),A=E('#N/A'),U=E('#NUM!'),M=E('#NAME?'),CI=E('#CIRC!');
const th=c=>{throw c};
const fin=x=>isFinite(x)?x:th(U);
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let RF;
function parse(s){
RF=[];
const t=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))t.push(m);
let i=0;const op=v=>t[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a};
const prim=()=>{
const x=t[i++];
if(x[1]||x[2])return['l',x[1]?+x[1]:x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]){const[p,q=p]=x[3].replaceAll('$','').split(':').map(at),a=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];RF.push(a);return['g',a,p===q]}
if(x[4]){const w=x[4].toUpperCase(),a=[];
if(op('(')){for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m',w]}
const e=cmp();i++;return e;
};
const un=()=>op('-')||op('+')?['n',t[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const pow=bin(pct,'^'),prod=bin(pow,'*/'),sum=bin(prod,'+-'),cat=bin(sum,'&'),cmp=bin(cat,'<=<>>=');
return cmp();
}
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function wb(text){
const C=[],F=[];
for(const l of text.split('\n')){
if(!l)continue;
const[ref,s]=l.split('\t'),[c,r]=at(ref),x={c,r,f:ref};
if(s[0]=='='){x.a=parse(s.slice(1));x.q=RF;F.push(x)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C[r*32+c]=x;
}
for(const f of F){
const s=new Set();
for(const q of f.q)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const g=C[r*32+c];g&&g.a&&s.add(g)}
f.d=s;
}
for(const f of F){
const seen=new Set([f]),st=[...f.d];
while(st.length){const w=st.pop();if(w===f){f.ci=1;break}if(!seen.has(w)){seen.add(w);st.push(...w.d)}}
}
const get=(c,r)=>{
const x=C[r*32+c];
if(!x)return null;
if(!x.a)return x.v;
if(x.ci)return CI;
if(x.v===undefined)try{x.v=ev(x.a)}catch(e){x.v=e}
return x.v??0;
};
const gv=(c,r)=>{const v=get(c,r);if(v&&v.e)th(v);return v};
const toN=v=>typeof v=='number'?v:v===null?0:typeof v=='boolean'?(v?1:0):(m=>m?m[2]?+m[1]/100:+m[1]:th(V))(v.match(NT));
const toT=v=>typeof v=='string'?v:v===null?'':(v&&v.e)?th(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const toB=v=>typeof v=='boolean'?v:v===null?false:typeof v=='number'?v!==0:(u=>u=='TRUE'?true:u=='FALSE'?false:th(V))(v.toUpperCase());
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const cm=(a,b)=>{
if(a===null)a=bl(b);
if(b===null)b=bl(a);
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;
return a<b?-1:a>b?1:0;
};
const rc=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{
const o=[];
for(const n of a){
const q=rc(n);
if(q){for(const v of all(q)){if(v&&v.e)th(v);if(typeof v=='number')o.push(v)}}
else o.push(toN(ev(n)));
}
return o;
};
const look=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||(x&&x.e)||rk(x)!==rk(v))continue;
const o=cm(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const W=a=>Math.trunc(toN(ev(a)));
const sum=x=>x.reduce((s,y)=>s+y,0);
const Q=(a,i,l,h)=>{if(a.length<l||a.length>h)th(V);const q=rc(a[i]);if(!q)th(V);return q};
const part=(a,k)=>{
if(a.length!=1)th(V);
const n=W(a[0]);
if(n<61||n>2958465)th(U);
const t=new Date((n-25569)*864e5);
return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];
};
const side=(a,l)=>{
if(a.length<1||a.length>2)th(V);
const t=toT(ev(a[0]));
const n=a.length==2?W(a[1]):1;
if(n<0)th(V);
return l?t.slice(0,n):n?t.slice(-n):'';
};
const FN={
SUM:a=>fin(sum(nums(a))),
AVERAGE:a=>{const x=nums(a);if(!x.length)th(D);return fin(sum(x)/x.length)},
MIN:a=>{const x=nums(a);return x.length?Math.min(...x):0},
MAX:a=>{const x=nums(a);return x.length?Math.max(...x):0},
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of all(q))if(typeof v=='number')n++}else{try{const v=ev(x);if(typeof v!='object'){toN(v);n++}}catch(e){}}}return n},
IF:a=>{if(a.length<2||a.length>3)th(V);return toB(ev(a[0]))?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{
const v=ev(a[0]);if(v===null)th(A);
const q=Q(a,1,3,4);
const c=W(a[2]);
const p=a.length==4?toB(ev(a[3])):true;
if(c<1)th(V);
if(c>q[2]-q[0]+1)th(R);
const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);
if(k<0)th(A);
return gv(q[0]+c-1,q[1]+k);
},
INDEX:a=>{
const q=Q(a,0,2,3);
let r=W(a[1]);
let c=1;
if(a.length==3)c=W(a[2]);
else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}
if(r<1||c<1)th(V);
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)th(R);
return gv(q[0]+c-1,q[1]+r-1);
},
MATCH:a=>{
const v=ev(a[0]);if(v===null)th(A);
const q=Q(a,1,2,3);
let t=1;
if(a.length==3)t=Math.sign(W(a[2]));
if(q[1]!=q[3]&&q[0]!=q[2])th(A);
const k=look(v,all(q),t);
if(k<0)th(A);
return k+1;
},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?all(q):[ev(n)])s+=toT(v)}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!=1)th(V);return toT(ev(a[0])).length},
DATE:a=>{
if(a.length!=3)th(V);
const y=W(a[0]),m=W(a[1]),d=W(a[2]);
if(y<1900||y>9999)th(U);
const s=Date.UTC(y,m-1,1)/864e5+25569+d-1;
if(s<61||s>2958465)th(U);
return s;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){
switch(n[0]){
case 'l':return n[1];
case 'm':th(M);
case 'g':if(!n[2])th(V);return gv(n[1][0],n[1][1]);
case 'n':{const v=ev(n[2]);if(n[1]=='+')return v;const x=toN(v);return x==0?0:-x}
case 'p':return toN(ev(n[1]))/100;
case 'f':{const f=FN[n[1]];if(!f)th(M);return f(n[2])}
case 'b':{
const op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op=='&')return toT(a)+toT(b);
if(op=='='||op=='<>'||op=='<'||op=='>'||op=='<='||op=='>='){
const o=cm(a,b);
return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0;
}
const x=toN(a),y=toN(b);
if(op=='+')return fin(x+y);
if(op=='-')return fin(x-y);
if(op=='*')return fin(x*y);
if(op=='/'){if(!y)th(D);return fin(x/y)}
if(x==0&&y==0)th(U);
if(x==0&&y<0)th(D);
const p=x**y;
if(Number.isNaN(p))th(U);
return fin(p);
}
}
}
const fmt=v=>(v&&v.e)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):String(v||0);
return F.map(x=>x.f+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of rd(I).sort()){
md(O+'/'+id,{recursive:true});
wf(O+'/'+id+'/values.txt',wb(rf(I+'/'+id+'/workbook.txt','utf8')));
}
