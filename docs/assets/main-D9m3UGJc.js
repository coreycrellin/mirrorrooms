import{C as e,D as t,E as n,O as r,S as i,T as a,_ as o,a as s,b as c,c as l,d as u,f as d,g as f,h as p,i as m,k as h,l as g,m as _,n as v,o as y,p as b,r as x,s as ee,t as S,u as te,v as ne,w as C,x as re,y as w}from"./rooms-3c85c_sO.js";var ie=class{constructor(e,t=Math.random()*2**31|0){this.n=e,this.seed=t,this.overrides=new Map,this.perm=Array.from({length:e},(e,t)=>t);let n=t>>>0,r=()=>((n=(Math.imul(n^n>>>15,0x85ebca77)^Math.imul(n^n>>>13,0xc2b2ae3d))>>>0)>>>8)/16777216;for(let t=e-1;t>1;t--){let e=1+Math.floor(r()*t);[this.perm[t],this.perm[e]]=[this.perm[e],this.perm[t]]}}key(e){return`${e[0]},${e[1]},${e[2]}`}hash(e,t,n){let r=e*374761393+t*668265263+n*0x7fffffff|0;return((r=Math.imul(r^r>>>13,0x4bf19f61))^r>>>16)>>>0}roomIndex(e){let t=this.key(e);if(this.overrides.has(t))return this.overrides.get(t);let[n,r,i]=e;if(n===0&&r===0&&i===0)return 0;let a=this.n,o=this.hash(Math.floor(n/4)+this.seed,Math.floor(r/4),Math.floor(i/4))%a,s=((n*7+r*11+i*13+o)%a+a)%a;return this.perm[s]}setRoom(e,t){this.overrides.set(this.key(e),t)}},T=null,E=null;function D(e=`white`,t=4){let n=T.sampleRate*t,r=T.createBuffer(1,n,T.sampleRate),i=r.getChannelData(0),a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let t=0;t<n;t++){let n=Math.random()*2-1;e===`white`?i[t]=n:e===`pink`?(a=.99886*a+n*.0555179,o=.99332*o+n*.0750759,s=.969*s+n*.153852,c=.8665*c+n*.3104856,l=.55*l+n*.5329522,u=-.7616*u-n*.016898,i[t]=(a+o+s+c+l+u+d+n*.5362)*.11,d=n*.115926):(f=(f+.02*n)/1.02,i[t]=f*3.5)}return r}var O={};function k(e){O[e]||(O[e]=D(e));let t=T.createBufferSource();return t.buffer=O[e],t.loop=!0,t.start(),t}function A(e){let t=T.createGain();return t.gain.value=e,t}function j(e,t,n=1){let r=T.createBiquadFilter();return r.type=e,r.frequency.value=t,r.Q.value=n,r}function M(e,t,n,r=`sine`){let i=T.createOscillator();i.type=r,i.frequency.value=e;let a=T.createGain();return a.gain.value=t,i.connect(a),a.connect(n),i.start(),i}function N(e,t){let n=T.createOscillator();return n.type=e,n.frequency.value=t,n.start(),n}function P(...e){for(let t=0;t<e.length-1;t++)e[t].connect(e[t+1]);return e[e.length-1]}var F={silence(){return{out:A(0),stop(){}}},wind(){let e=A(1),t=k(`pink`),n=j(`bandpass`,400,.7),r=A(.5);return P(t,n,r,e),M(.07,250,n.frequency),M(.11,.25,r.gain),M(.023,150,n.frequency,`triangle`),{out:e,stop(){t.stop()}}},snow(){let e=A(1),t=k(`pink`),n=j(`bandpass`,300,.5),r=A(.25);return P(t,n,r,e),M(.05,120,n.frequency),M(.08,.12,r.gain),{out:e,stop(){t.stop()}}},water(){let e=A(1),t=k(`white`),n=j(`lowpass`,900,.5),r=j(`bandpass`,1500,1.5),i=A(.35);P(t,n,r,i,e),M(.3,500,r.frequency),M(.17,400,n.frequency),M(.4,.12,i.gain);let a=k(`pink`),o=j(`highpass`,2500,1),s=A(.08);P(a,o,s,e),M(.9,.05,s.gain);let c=setInterval(()=>{let t=N(`sine`,600+Math.random()*1400),n=A(0);t.connect(n),n.connect(e);let r=T.currentTime;t.frequency.exponentialRampToValueAtTime(t.frequency.value*2.2,r+.08),n.gain.setValueAtTime(1e-4,r),n.gain.exponentialRampToValueAtTime(.08,r+.01),n.gain.exponentialRampToValueAtTime(1e-4,r+.12),t.stop(r+.15)},350+Math.random()*400);return{out:e,stop(){t.stop(),a.stop(),clearInterval(c)}}},ocean(){let e=A(1),t=k(`pink`),n=j(`lowpass`,600,.6),r=A(.5);P(t,n,r,e),M(.09,450,n.frequency),M(.09,.35,r.gain);let i=k(`white`),a=j(`highpass`,3e3,.5),o=A(.04);return P(i,a,o,e),M(.09,.03,o.gain),{out:e,stop(){t.stop(),i.stop()}}},rain(){let e=A(1),t=k(`white`),n=j(`highpass`,1800,.5),r=j(`lowpass`,9e3),i=A(.22);P(t,n,r,i,e),M(.2,.05,i.gain);let a=setInterval(()=>{let t=k(`white`),n=A(0),r=j(`bandpass`,3e3+Math.random()*4e3,6);t.connect(r),r.connect(n),n.connect(e);let i=T.currentTime;n.gain.setValueAtTime(.12,i),n.gain.exponentialRampToValueAtTime(1e-4,i+.03),t.stop(i+.05)},60);return{out:e,stop(){t.stop(),clearInterval(a)}}},fire(){let e=A(1),t=k(`brown`),n=j(`lowpass`,300),r=A(.6);P(t,n,r,e),M(.5,.15,r.gain),M(1.7,.1,r.gain);let i=setInterval(()=>{if(Math.random()<.45)return;let t=k(`white`),n=A(0),r=j(`bandpass`,1500+Math.random()*3500,3);t.connect(r),r.connect(n),n.connect(e);let i=T.currentTime;n.gain.setValueAtTime(.25*Math.random()+.05,i),n.gain.exponentialRampToValueAtTime(1e-4,i+.02+Math.random()*.05),t.stop(i+.1)},45);return{out:e,stop(){t.stop(),clearInterval(i)}}},fan(){let e=A(1),t=N(`sawtooth`,52);P(t,j(`lowpass`,180,2),A(.12),e);let n=N(`sine`,104);P(n,A(.05),e);let r=k(`pink`),i=j(`bandpass`,700,.8),a=A(.3);return P(r,i,a,e),M(3.2,.18,a.gain),{out:e,stop(){t.stop(),n.stop(),r.stop()}}},hum(){let e=A(1),t=N(`sine`,60),n=N(`sine`,120.4),r=N(`triangle`,180),i=A(.08),a=A(.05),o=A(.02);P(t,i,e),P(n,a,e),P(r,o,e),M(.3,.02,i.gain);let s=k(`white`);return P(s,j(`highpass`,6e3),A(.01),e),{out:e,stop(){t.stop(),n.stop(),r.stop(),s.stop()}}},clock(){let e=A(1),t=0,n=setInterval(()=>{let n=k(`white`),r=A(0),i=j(`bandpass`,t%2?2200:3e3,8);n.connect(i),i.connect(r),r.connect(e);let a=T.currentTime;r.gain.setValueAtTime(.5,a),r.gain.exponentialRampToValueAtTime(1e-4,a+.05),n.stop(a+.08),t++},1e3),r=k(`pink`);return P(r,j(`lowpass`,200),A(.06),e),{out:e,stop(){clearInterval(n),r.stop()}}},crickets(){let e=A(1),t=[];for(let n=0;n<3;n++){let r=N(`sine`,4200+n*300),i=A(0);A(0),r.connect(i),i.connect(e);let a=N(`square`,28+n*4),o=A(.5);a.connect(o),o.connect(i.gain);let s=N(`square`,.45+n*.11),c=A(.5);s.connect(c),c.connect(i.gain),i.gain.value=0,t.push(r,a,s);let l=A(.04);i.disconnect(),i.connect(l),l.connect(e)}let n=k(`pink`);return P(n,j(`lowpass`,250),A(.08),e),{out:e,stop(){t.forEach(e=>e.stop()),n.stop()}}},birds(){let e=A(1),t=setInterval(()=>{if(Math.random()<.5)return;let t=1800+Math.random()*2500,n=2+Math.floor(Math.random()*4);for(let r=0;r<n;r++){let n=N(`sine`,t*(1+(Math.random()-.5)*.3)),i=A(0);n.connect(i),i.connect(e);let a=T.currentTime+r*.12;n.frequency.setValueAtTime(n.frequency.value,a),n.frequency.exponentialRampToValueAtTime(n.frequency.value*(1.2+Math.random()*.5),a+.06),i.gain.setValueAtTime(1e-4,a),i.gain.exponentialRampToValueAtTime(.06,a+.015),i.gain.exponentialRampToValueAtTime(1e-4,a+.1),n.stop(a+.12)}},900),n=k(`pink`),r=j(`bandpass`,500,.5);return P(n,r,A(.12),e),M(.05,150,r.frequency),{out:e,stop(){clearInterval(t),n.stop()}}},chimes(){let e=A(1),t=[523,587,659,784,880,1047,1175],n=setInterval(()=>{if(Math.random()<.55)return;let n=t[Math.floor(Math.random()*t.length)]*(Math.random()<.3?2:1),r=N(`sine`,n),i=N(`sine`,n*2.76),a=A(0),o=A(0);r.connect(a),i.connect(o),a.connect(e),o.connect(e);let s=T.currentTime;a.gain.setValueAtTime(.1,s),a.gain.exponentialRampToValueAtTime(1e-4,s+3),o.gain.setValueAtTime(.03,s),o.gain.exponentialRampToValueAtTime(1e-4,s+.6),r.stop(s+3.1),i.stop(s+.7)},400),r=k(`pink`),i=j(`bandpass`,350,.6);return P(r,i,A(.15),e),M(.07,120,i.frequency),{out:e,stop(){clearInterval(n),r.stop()}}},drone(){let e=A(1),t=[];for(let[n,r]of[[55,.08],[55.3,.06],[110,.04],[164.8,.02],[220.5,.015]]){let i=N(`sine`,n),a=A(r);P(i,a,e),t.push(i),M(.05+Math.random()*.1,r*.5,a.gain)}return{out:e,stop(){t.forEach(e=>e.stop())}}},purr(){let e=A(1),t=k(`brown`),n=j(`lowpass`,220),r=A(0),i=A(.9);P(t,n,r,i,e);let a=N(`sine`,26),o=A(.5);return a.connect(o),o.connect(r.gain),r.gain.value=.5,M(.45,.35,i.gain),{out:e,stop(){t.stop(),a.stop()}}},heartbeat(){let e=A(1),t=setInterval(()=>{for(let[t,n]of[[0,.5],[.18,.35]]){let r=N(`sine`,55),i=A(0);r.connect(i),i.connect(e);let a=T.currentTime+t;i.gain.setValueAtTime(1e-4,a),i.gain.exponentialRampToValueAtTime(n,a+.02),i.gain.exponentialRampToValueAtTime(1e-4,a+.15),r.stop(a+.2)}},1e3);return{out:e,stop(){clearInterval(t)}}},static(){let e=A(1),t=k(`white`),n=j(`bandpass`,2e3,.3),r=A(.08);return P(t,n,r,e),M(.6,600,n.frequency,`square`),M(2.3,.03,r.gain),{out:e,stop(){t.stop()}}},bees(){let e=A(1),t=[];for(let n=0;n<6;n++){let n=N(`sawtooth`,190+Math.random()*60);P(n,j(`lowpass`,900),A(.02),e),M(.5+Math.random(),15,n.frequency),t.push(n)}return{out:e,stop(){t.forEach(e=>e.stop())}}},cave(){let e=A(1),t=k(`brown`),n=j(`lowpass`,150),r=A(.5);P(t,n,r,e),M(.04,.2,r.gain);let i=setInterval(()=>{if(Math.random()<.6)return;let t=N(`sine`,1200+Math.random()*800),n=A(0),r=T.createDelay(1);r.delayTime.value=.25;let i=A(.5);t.connect(n),n.connect(e),n.connect(r),r.connect(i),i.connect(r),r.connect(e);let a=T.currentTime;n.gain.setValueAtTime(.08,a),n.gain.exponentialRampToValueAtTime(1e-4,a+.08),t.stop(a+.1),setTimeout(()=>{i.disconnect(),r.disconnect()},3e3)},1500);return{out:e,stop(){t.stop(),clearInterval(i)}}},rustle(){let e=A(1),t=k(`white`),n=j(`bandpass`,2500,.8),r=A(.06);P(t,n,r,e),M(.3,.05,r.gain),M(1.3,.03,r.gain);let i=k(`pink`),a=j(`bandpass`,350,.6);return P(i,a,A(.2),e),M(.06,150,a.frequency),{out:e,stop(){t.stop(),i.stop()}}},music_box(){let e=A(1),t=[659,587,523,587,659,659,659,587,587,587,659,784,784],n=0,r=setInterval(()=>{let r=t[n++%t.length],i=N(`sine`,r*2),a=N(`sine`,r*6.1),o=A(0),s=A(0);i.connect(o),a.connect(s),o.connect(e),s.connect(e);let c=T.currentTime;o.gain.setValueAtTime(.09,c),o.gain.exponentialRampToValueAtTime(1e-4,c+1.2),s.gain.setValueAtTime(.02,c),s.gain.exponentialRampToValueAtTime(1e-4,c+.2),i.stop(c+1.3),a.stop(c+.3)},420);return{out:e,stop(){clearInterval(r)}}},film(e=`/video/his_girl_friday.mp4`){let t=A(1),n=m(e);n.node||=T.createMediaElementSource(n.el),n.el.muted=!1;let r=A(.9);n.node.connect(r),r.connect(t);let i=F.projector(),a=A(.35);return i.out.connect(a),a.connect(t),{out:t,stop(){try{r.disconnect(),a.disconnect()}catch{}i.stop()}}},projector(){let e=A(1),t=k(`white`),n=j(`bandpass`,1200,2),r=A(0);P(t,n,r,A(.25),e);let i=N(`square`,24),a=A(.5);i.connect(a),a.connect(r.gain),r.gain.value=.5;let o=N(`sawtooth`,48);return P(o,j(`lowpass`,150),A(.06),e),{out:e,stop(){t.stop(),i.stop(),o.stop()}}},seagulls(){let e=A(1),t=F.ocean();t.out.connect(e);let n=setInterval(()=>{if(Math.random()<.6)return;let t=N(`sawtooth`,900+Math.random()*400),n=j(`lowpass`,2500),r=A(0);P(t,n,r,e);let i=T.currentTime;t.frequency.setValueAtTime(t.frequency.value,i),t.frequency.exponentialRampToValueAtTime(t.frequency.value*.7,i+.35),r.gain.setValueAtTime(1e-4,i),r.gain.exponentialRampToValueAtTime(.05,i+.05),r.gain.exponentialRampToValueAtTime(1e-4,i+.4),t.stop(i+.45)},1800);return{out:e,stop(){t.stop(),clearInterval(n)}}}},ae=class{constructor(){this.voices=new Map,this.enabled=!0,this.volume=.6,this.started=!1}start(){if(this.started)return;T=new(window.AudioContext||window.webkitAudioContext),E=A(this.volume);let e=T.createDynamicsCompressor();E.connect(e),e.connect(T.destination),this.started=!0}setVolume(e){this.volume=e,E&&E.gain.setTargetAtTime(this.enabled?e:0,T.currentTime,.1)}setEnabled(e){this.enabled=e,this.setVolume(this.volume)}update(e){if(this.started){for(let[t,{recipe:n,level:r}]of e){let e=this.voices.get(t);if(!e){let r=(F[n]||F.silence)(),i=A(0);r.out.connect(i),i.connect(E),e={r,g:i,recipe:n},this.voices.set(t,e)}e.g.gain.setTargetAtTime(r,T.currentTime,.15),e.keep=!0}for(let[e,t]of this.voices)t.keep||(t.g.gain.setTargetAtTime(0,T.currentTime,.2),t.r.stop&&setTimeout(()=>{try{t.r.stop(),t.g.disconnect()}catch{}},800),this.voices.delete(e)),t.keep=!1}}};Object.keys(F);var oe=class{constructor(){this.entries=[],this.meshes=[],this.room=null,this.def=null,this.gen=0}async set(e){let t=++this.gen;this.def=e;let n=[];if(e&&e.parts){let t=e.scale??1;for(let i of e.parts){let a,o;try{if(i.glb){let e=await y(i.glb,i.clip||`Idle`,i.fps||12);a=e.parts,o=e.bbox}else if(i.model){let e=await ee(i.model);a=e.parts,o=e.bbox}else{let e=l(i.prim||`box`,i.size||[.2,.2,.2],i.detail);a=[{geometry:e,matrix:new w,props:{}}],o=new u().setFromBufferAttribute(e.attributes.position)}}catch(t){console.error(`viewer part failed`,e.name,i,t);continue}let s=(i.scale??1)*t;i.height&&(s=i.height/Math.max(o.max.y-o.min.y,1e-6)*t),i.width&&(s=i.width/Math.max(o.max.x-o.min.x,o.max.z-o.min.z,1e-6)*t);let c=o.getCenter(new r),d=i.model||i.glb?new w().makeTranslation(-c.x,-c.y,-c.z):new w,f=new _(i.rot?.[0]??0,i.rotY??i.rot?.[1]??0,i.rot?.[2]??0),p=new r(...i.pos||[0,0,0]).multiplyScalar(t),m=new w().compose(p,new C().setFromEuler(f),new r(s,s,s)).multiply(d);for(let e of a){let t={...e.props,...i.material||{}};i.color!=null&&(t.color=i.color),i.emissive!=null&&(t.emissive=i.emissive,t.emissiveIntensity=i.emissiveIntensity??1),i.unlit&&(t.unlit=!0),i.opacity!=null&&(t.opacity=i.opacity),n.push({geometry:e.geometry,lods:e.lods,props:t,local:m.clone().multiply(e.matrix),pivot:p.clone(),anim:i.anim||{},transparent:!!i.transparent,phase:i.phase??0})}}}t===this.gen&&(this.entries=n,this.room&&this.attach(this.room))}detach(){if(this.room)for(let e of this.meshes)this.room.group.remove(e),e.geometry.dispose();for(let e of this.meshes)e.material.dispose();this.meshes=[]}attach(e){if(this.detach(),this.room=e,e&&e.ready)for(let t of this.entries){let n=g(e.shared,t.props);n.uniforms.uHideHome.value=1,n.uniforms.uPhase.value=t.phase,t.transparent&&(n.transparent=!0,n.depthWrite=!1);let r=t.lods||[t.geometry,t.geometry,t.geometry,t.geometry],i=[];for(let a=0;a<4;a++){let s=r[a]||r[r.length-1],l=new o;l.setIndex(s.index);for(let e in s.attributes)l.setAttribute(e,s.attributes[e]);l.setAttribute(`aCell`,e.lodAttrs[a]),l.instanceCount=0;let u=new c(l,n);u.frustumCulled=!1,u.userData.tier=a,u.userData.entry=t,e.group.add(u),this.meshes.push(u),i.push(u)}}}update(e,t,n,i){if(!this.room||!this.meshes.length)return;let a=this.room.lodCounts||[0,0,0,0],o=new w().compose(new r().copy(e).sub(i),new C().setFromEuler(new _(n,t,0,`YXZ`)),new r(1,1,1)),s=new ne().setFromMatrix4(o);for(let e of this.meshes){e.geometry.instanceCount=a[e.userData.tier];let t=e.userData.entry,n=e.material.uniforms;n.uModel.value.multiplyMatrices(o,t.local),n.uNormalModel.value.getNormalMatrix(n.uModel.value);let i=t.anim;if(i.spin||i.flap){let e=new r(...i.spin&&i.spin.axis||i.flap&&i.flap.axis||[0,1,0]).applyMatrix3(s).normalize();n.uSpin.value.set(e.x,e.y,e.z,i.spin?i.spin.speed??1:0),n.uSpinPivot.value.copy(t.pivot).applyMatrix4(o),i.flap&&n.uFlap.value.set(i.flap.amp??.6,i.flap.freq??8)}if(i.bob){let e=i.bob.amp||[0,.05,0];n.uBobAmp.value.set(e[0],e[1],e[2]),n.uBobFreq.value.set(i.bob.freq??1,i.bob.phase??0)}}}},I=(e,t,n={})=>({name:e,parts:t,...n}),L=Math.PI,R=(e,t)=>I(t||e.replace(`-`,` `)+` (cat)`,[{glb:`/models/cats/${e}.glb`,clip:`Idle`,rotY:L,height:.32,pos:[0,-.1,0]}]),z=(e,t)=>I(t,[{glb:`/models/big-cats/${e}.glb`,clip:`Idle`,rotY:L,height:.9,pos:[0,-.3,0]}]),B=(e,t,n,r=9,i=.7,a=0,o={})=>[{prim:`plane`,size:[e/2,t],pos:[e/4,a,0],color:n,material:{roughness:.8},anim:{flap:{axis:[0,0,1],amp:i,freq:r}},...o},{prim:`plane`,size:[e/2,t],pos:[-e/4,a,0],color:n,material:{roughness:.8},anim:{flap:{axis:[0,0,-1],amp:i,freq:r}},...o}],V=[I(`none`,null),I(`eye`,[{prim:`sphere`,size:[.3],color:0xf4f0ea,material:{roughness:.25}},{prim:`disc`,size:[.13],pos:[0,0,-.149],rot:[L/2,0,0],color:3828378,material:{roughness:.3}},{prim:`disc`,size:[.055],pos:[0,0,-.152],rot:[L/2,0,0],color:328965}]),I(`camera`,[{prim:`box`,size:[.26,.16,.1],color:1710618,material:{roughness:.5,metalness:.3}},{prim:`cylinder`,size:[.1,.1],pos:[0,0,-.09],rot:[L/2,0,0],color:1118481,material:{roughness:.3,metalness:.6}},{prim:`disc`,size:[.07],pos:[0,0,-.141],rot:[L/2,0,0],color:2113632,material:{roughness:.05,metalness:.9}},{prim:`box`,size:[.08,.04,.06],pos:[.05,.1,0],color:2236962}]),I(`binoculars`,[{prim:`cylinder`,size:[.09,.22],pos:[.065,0,0],rot:[L/2,0,0],color:1381653,material:{roughness:.4,metalness:.4}},{prim:`cylinder`,size:[.09,.22],pos:[-.065,0,0],rot:[L/2,0,0],color:1381653,material:{roughness:.4,metalness:.4}},{prim:`box`,size:[.05,.05,.12],color:2105376},{prim:`disc`,size:[.075],pos:[.065,0,-.111],rot:[L/2,0,0],color:3166320,material:{roughness:.05,metalness:.9}},{prim:`disc`,size:[.075],pos:[-.065,0,-.111],rot:[L/2,0,0],color:3166320,material:{roughness:.05,metalness:.9}}]),I(`telescope`,[{prim:`cylinder`,size:[.14,.6],rot:[L/2,0,0],color:9071152,material:{roughness:.3,metalness:.8}},{prim:`cylinder`,size:[.17,.08],pos:[0,0,-.32],rot:[L/2,0,0],color:6965792,material:{roughness:.3,metalness:.8}},{prim:`disc`,size:[.13],pos:[0,0,-.361],rot:[L/2,0,0],color:2112096,material:{roughness:.05,metalness:.9}}]),I(`magnifying glass`,[{prim:`torus`,size:[.3,.025],color:0xc9a040,material:{roughness:.3,metalness:.9}},{prim:`disc`,size:[.28],rot:[L/2,0,0],color:0xdfefff,opacity:.25,transparent:!0,material:{roughness:.02,metalness:.5}},{prim:`cylinder`,size:[.04,.3],pos:[.1,-.28,0],rot:[0,0,.5],color:3811866}]),I(`periscope`,[{prim:`cylinder`,size:[.1,.7],pos:[0,-.3,0],color:3820096,material:{roughness:.4,metalness:.6}},{prim:`box`,size:[.1,.12,.18],pos:[0,.03,-.04],color:3820096,material:{roughness:.4,metalness:.6}},{prim:`disc`,size:[.07],pos:[0,.03,-.131],rot:[L/2,0,0],color:2113632,material:{roughness:.05,metalness:.9}}]),I(`security camera`,[{prim:`box`,size:[.12,.12,.3],color:0xeeeeee,material:{roughness:.5}},{prim:`cylinder`,size:[.1,.06],pos:[0,0,-.17],rot:[L/2,0,0],color:1118481},{prim:`sphere`,size:[.02],pos:[.04,.05,-.15],color:0xff2020,emissive:0xff2020,emissiveIntensity:3,unlit:!0},{prim:`cylinder`,size:[.03,.2],pos:[0,.14,.05],color:0xbbbbbb}]),I(`microscope`,[{prim:`cylinder`,size:[.06,.3],rot:[.6,0,0],color:2236962,material:{roughness:.3,metalness:.6}},{prim:`cylinder`,size:[.05,.12],pos:[0,.14,.1],rot:[.6,0,0],color:3355443},{prim:`box`,size:[.12,.02,.12],pos:[0,-.2,0],color:2236962}]),I(`lighthouse lens`,[{prim:`cylinder`,size:[.32,.36],color:0xcfe8ff,opacity:.35,transparent:!0,material:{roughness:.05,metalness:.6}},{prim:`sphere`,size:[.1],color:0xfff0c0,emissive:0xffe090,emissiveIntensity:6,unlit:!0},{prim:`torus`,size:[.33,.02],pos:[0,.18,0],rot:[L/2,0,0],color:9071152,material:{metalness:.9,roughness:.3}},{prim:`torus`,size:[.33,.02],pos:[0,-.18,0],rot:[L/2,0,0],color:9071152,material:{metalness:.9,roughness:.3}}]),I(`flashlight`,[{prim:`cylinder`,size:[.07,.3],rot:[L/2,0,0],color:2763306,material:{roughness:.4,metalness:.5}},{prim:`cylinder`,size:[.11,.08],pos:[0,0,-.18],rot:[L/2,0,0],color:2763306,material:{roughness:.4,metalness:.5}},{prim:`disc`,size:[.1],pos:[0,0,-.221],rot:[L/2,0,0],color:0xfff6d8,emissive:0xfff0c0,emissiveIntensity:5,unlit:!0}]),I(`drone`,[{prim:`box`,size:[.14,.05,.14],color:2236962,material:{roughness:.4,metalness:.5}},...[[1,1],[1,-1],[-1,1],[-1,-1]].flatMap(([e,t])=>[{prim:`box`,size:[.16,.015,.03],pos:[e*.1,0,t*.1],rot:[0,e*t*.78,0],color:3355443},{prim:`disc`,size:[.14],pos:[e*.17,.02,t*.17],color:8947848,opacity:.5,transparent:!0,anim:{spin:{axis:[0,1,0],speed:e*t*40}}}]),{prim:`sphere`,size:[.03],pos:[0,-.02,-.08],color:1118481}]),I(`satellite`,[{prim:`box`,size:[.14,.14,.2],color:0xc0c0c8,material:{roughness:.3,metalness:.8}},{prim:`box`,size:[.5,.01,.16],pos:[.35,0,0],color:1714778,material:{roughness:.2,metalness:.6}},{prim:`box`,size:[.5,.01,.16],pos:[-.35,0,0],color:1714778,material:{roughness:.2,metalness:.6}},{prim:`cone`,size:[.14,.08],pos:[0,0,-.14],rot:[-L/2,0,0],color:0xdddddd,material:{metalness:.7,roughness:.3}}]),I(`crystal ball`,[{prim:`sphere`,size:[.3],color:0xe8f4ff,opacity:.35,transparent:!0,material:{roughness:.02,metalness:.4}},{prim:`sphere`,size:[.06],color:0xa0c0ff,emissive:8425727,emissiveIntensity:3,unlit:!0,anim:{bob:{amp:[.03,.03,.03],freq:2}}},{prim:`cylinder`,size:[.16,.06],pos:[0,-.17,0],color:3811914,material:{metalness:.7,roughness:.3}}]),I(`disco ball`,[{prim:`icosa`,size:[.32],detail:2,color:0xffffff,material:{roughness:.05,metalness:1},anim:{spin:{axis:[0,1,0],speed:1.2}}}]),I(`butterfly`,[{prim:`capsule`,size:[.03,.12],rot:[L/2,0,0],color:2236962},...B(.36,.22,0xff8a30,9,.8,0,{opacity:.95})]),I(`blue morpho`,[{prim:`capsule`,size:[.03,.12],rot:[L/2,0,0],color:1118481},...B(.4,.24,2779903,7,.9)]),I(`moth`,[{prim:`capsule`,size:[.05,.12],rot:[L/2,0,0],color:9075296},...B(.34,.2,0xcfc0a0,14,.5)]),I(`hummingbird`,[{prim:`capsule`,size:[.06,.08],rot:[L/2,0,0],color:2787930,material:{roughness:.3,metalness:.4}},{prim:`cone`,size:[.015,.1],pos:[0,0,-.12],rot:[-L/2,0,0],color:1118481},...B(.22,.07,3844730,40,.9,.02),{prim:`cone`,size:[.03,.08],pos:[0,0,.1],rot:[L/2,0,0],color:1727034}]),I(`bee`,[{prim:`capsule`,size:[.1,.08],rot:[L/2,0,0],color:0xf0b020,material:{roughness:.9}},{prim:`sphere`,size:[.08],pos:[0,0,-.1],color:1710618},...B(.26,.08,0xeaf4ff,60,.6,.05,{opacity:.5,transparent:!0}),{prim:`cone`,size:[.015,.05],pos:[0,0,.11],rot:[L/2,0,0],color:1118481}]),I(`dragonfly`,[{prim:`capsule`,size:[.03,.3],rot:[L/2,0,0],color:2788016,material:{roughness:.3,metalness:.5}},...B(.44,.06,0xdfefff,30,.4,.02,{opacity:.5,transparent:!0}),...B(.4,.06,0xdfefff,30,.4,.02,{opacity:.5,transparent:!0}).map(e=>({...e,pos:[e.pos[0],.02,.07]})),{prim:`sphere`,size:[.05],pos:[0,0,-.17],color:3844672}]),I(`bat`,[{prim:`capsule`,size:[.06,.08],rot:[L/2,0,0],color:1710618},...B(.5,.18,2236962,6,.8),{prim:`cone`,size:[.03,.04],pos:[.03,.06,-.03],color:1710618},{prim:`cone`,size:[.03,.04],pos:[-.03,.06,-.03],color:1710618}]),I(`owl`,[{prim:`capsule`,size:[.16,.1],color:9071168,material:{roughness:.95}},{prim:`sphere`,size:[.14],pos:[0,.14,0],color:0x9a7a50,material:{roughness:.95}},{prim:`sphere`,size:[.045],pos:[.035,.15,-.06],color:0xffd040},{prim:`sphere`,size:[.045],pos:[-.035,.15,-.06],color:0xffd040},{prim:`sphere`,size:[.02],pos:[.035,.15,-.08],color:0},{prim:`sphere`,size:[.02],pos:[-.035,.15,-.08],color:0},{prim:`cone`,size:[.025,.04],pos:[0,.12,-.075],rot:[-L/2,0,0],color:3811866}]),I(`goldfish`,[{prim:`capsule`,size:[.1,.12],rot:[L/2,0,0],color:0xff8020,material:{roughness:.3,metalness:.3}},{prim:`plane`,size:[.12,.1],pos:[0,0,.16],rot:[0,0,L/2],color:0xffa040,anim:{flap:{axis:[0,1,0],amp:.5,freq:5}}},{prim:`sphere`,size:[.025],pos:[.045,.02,-.08],color:0},{prim:`sphere`,size:[.025],pos:[-.045,.02,-.08],color:0}]),I(`shark`,[{prim:`capsule`,size:[.18,.5],rot:[L/2,0,0],color:5925496,material:{roughness:.5}},{prim:`cone`,size:[.12,.18],pos:[0,.14,.05],color:5925496},{prim:`plane`,size:[.16,.22],pos:[0,0,.42],rot:[0,0,L/2],color:5925496,anim:{flap:{axis:[0,1,0],amp:.35,freq:3}}},{prim:`sphere`,size:[.03],pos:[.06,.02,-.2],color:0},{prim:`sphere`,size:[.03],pos:[-.06,.02,-.2],color:0}]),I(`jellyfish`,[{prim:`sphere`,size:[.3],pos:[0,.05,0],color:0xffa0d0,opacity:.5,transparent:!0,material:{roughness:.2},emissive:0xff60b0,emissiveIntensity:.6},...Array.from({length:8},(e,t)=>({prim:`capsule`,size:[.012,.3],pos:[Math.cos(t/8*L*2)*.1,-.2,Math.sin(t/8*L*2)*.1],color:0xff80c0,opacity:.6,transparent:!0,anim:{flap:{axis:[1,0,0],amp:.25,freq:1.5+t*.1}}}))]),I(`octopus`,[{prim:`sphere`,size:[.24],pos:[0,.08,0],color:0xb04060,material:{roughness:.6}},...Array.from({length:8},(e,t)=>({prim:`capsule`,size:[.035,.26],pos:[Math.cos(t/8*L*2)*.1,-.12,Math.sin(t/8*L*2)*.1],rot:[Math.sin(t/8*L*2)*.5,0,-Math.cos(t/8*L*2)*.5],color:0xb04060,anim:{flap:{axis:[Math.cos(t/8*L*2),0,Math.sin(t/8*L*2)],amp:.3,freq:1.2+t*.15}}})),{prim:`sphere`,size:[.05],pos:[.07,.1,-.1],color:0xffffff},{prim:`sphere`,size:[.05],pos:[-.07,.1,-.1],color:0xffffff},{prim:`sphere`,size:[.025],pos:[.07,.1,-.125],color:0},{prim:`sphere`,size:[.025],pos:[-.07,.1,-.125],color:0}]),I(`crab`,[{prim:`sphere`,size:[.26],color:0xe04020,material:{roughness:.6}},...[-1,1].flatMap(e=>[{prim:`capsule`,size:[.04,.12],pos:[e*.16,.02,-.08],rot:[0,0,e*1.1],color:0xe04020,anim:{flap:{axis:[0,1,0],amp:.4,freq:3}}},{prim:`sphere`,size:[.09],pos:[e*.22,.06,-.14],color:0xe04020},...[0,1,2].map(t=>({prim:`capsule`,size:[.02,.1],pos:[e*.16,-.06,.02+t*.05],rot:[0,0,e*1.3],color:0xc03018}))]),{prim:`sphere`,size:[.03],pos:[.05,.09,-.12],color:0},{prim:`sphere`,size:[.03],pos:[-.05,.09,-.12],color:0}]),I(`snail`,[{prim:`torus`,size:[.2,.1],rot:[0,L/2,0],color:0x9a6a40,material:{roughness:.6}},{prim:`capsule`,size:[.08,.2],pos:[0,-.1,-.08],rot:[L/2,0,0],color:0xc8b090},{prim:`capsule`,size:[.015,.1],pos:[.03,-.02,-.2],rot:[-.4,0,-.3],color:0xc8b090},{prim:`capsule`,size:[.015,.1],pos:[-.03,-.02,-.2],rot:[-.4,0,.3],color:0xc8b090}]),I(`frog`,[{prim:`sphere`,size:[.24],color:5283904,material:{roughness:.6}},{prim:`sphere`,size:[.08],pos:[.07,.1,-.06],color:5283904},{prim:`sphere`,size:[.08],pos:[-.07,.1,-.06],color:5283904},{prim:`sphere`,size:[.04],pos:[.07,.11,-.09],color:0},{prim:`sphere`,size:[.04],pos:[-.07,.11,-.09],color:0}]),I(`sea turtle`,[{prim:`sphere`,size:[.36],pos:[0,0,0],color:3828282,material:{roughness:.7}},{prim:`sphere`,size:[.12],pos:[0,0,-.22],color:6982218},...[-1,1].map(e=>({prim:`plane`,size:[.22,.1],pos:[e*.22,-.02,-.05],rot:[0,0,e*.3],color:5929536,anim:{flap:{axis:[0,0,1],amp:.5,freq:1.5}}})),...[-1,1].map(e=>({prim:`plane`,size:[.12,.08],pos:[e*.14,-.02,.14],color:5929536}))]),I(`seahorse`,[{prim:`capsule`,size:[.08,.26],rot:[.3,0,0],color:0xf0c040,material:{roughness:.6}},{prim:`capsule`,size:[.06,.1],pos:[0,.2,-.06],rot:[L/2,0,0],color:0xf0c040},{prim:`torus`,size:[.1,.03],pos:[0,-.22,.03],rot:[0,L/2,0],color:0xf0c040},{prim:`plane`,size:[.06,.1],pos:[0,.02,.07],rot:[0,0,L/2],color:0xffe080,opacity:.8,anim:{flap:{axis:[0,1,0],amp:.5,freq:10}}}]),I(`rubber duck`,[{model:`rubber_duck_toy`,height:.3,rotY:L}]),I(`rat`,[{model:`street_rat`,height:.16,rotY:L}]),I(`horse`,[{model:`horse_statue_01`,height:.5,rotY:L,pos:[0,-.1,0]}]),I(`whale`,[{model:`bronze_whale_statue`,height:.5,rotY:L}]),I(`ray`,[{model:`bronze_ray_statue`,height:.2,rotY:L,scale:1}]),I(`elephant`,[{model:`carved_wooden_elephant`,height:.4,rotY:L}]),I(`lion`,[{model:`lion_head`,height:.4}]),I(`gnome`,[{model:`garden_gnome`,height:.5,rotY:L,pos:[0,-.15,0]}]),I(`stone cat`,[{model:`concrete_cat_statue`,height:.4,rotY:L}]),R(`orange-tabby`),R(`black-cat`,`black cat`),R(`siamese`),R(`persian`),R(`maine-coon`,`maine coon`),R(`calico`),R(`tuxedo`),R(`sphynx`),z(`tiger`,`tiger`),z(`snow-leopard`,`snow leopard`),z(`cheetah`,`cheetah`),z(`lynx`,`lynx`),I(`chinese lantern`,[{prim:`sphere`,size:[.34],color:16724e3,emissive:0xff4020,emissiveIntensity:1.2,material:{roughness:.8},anim:{bob:{amp:[0,.02,0],freq:1}}},{prim:`cylinder`,size:[.12,.04],pos:[0,.17,0],color:0xd0a020,material:{metalness:.8,roughness:.3}},{prim:`cylinder`,size:[.12,.04],pos:[0,-.17,0],color:0xd0a020,material:{metalness:.8,roughness:.3}},{prim:`cylinder`,size:[.015,.14],pos:[0,-.26,0],color:0xd0a020}]),I(`paper lantern`,[{prim:`sphere`,size:[.3],color:0xfff4e0,emissive:0xffe0b0,emissiveIntensity:1,material:{roughness:.9}},{prim:`cylinder`,size:[.08,.03],pos:[0,.16,0],color:2236962}]),I(`candle`,[{prim:`cylinder`,size:[.06,.22],pos:[0,-.1,0],color:0xfff0d8,material:{roughness:.6}},{prim:`cone`,size:[.03,.07],pos:[0,.05,0],color:0xffb030,emissive:0xff9020,emissiveIntensity:5,unlit:!0,anim:{bob:{amp:[.004,.01,.004],freq:9}}}]),I(`light bulb`,[{model:`lightbulb_01`,height:.3,rot:[L,0,0]},{prim:`sphere`,size:[.05],color:0xffe0a0,emissive:0xffd080,emissiveIntensity:5,unlit:!0}]),I(`oil lamp`,[{model:`vintage_oil_lamp`,height:.35,pos:[0,-.05,0]}]),I(`wooden lantern`,[{model:`wooden_lantern_01`,height:.35}]),I(`brass lantern`,[{model:`Lantern_01`,height:.35}]),I(`diya`,[{model:`brass_diya_lantern`,height:.3}]),I(`chandelier`,[{model:`Chandelier_02`,height:.6}]),I(`sun`,[{prim:`sphere`,size:[.3],color:0xffd040,emissive:0xffb020,emissiveIntensity:4,unlit:!0},{prim:`torus`,size:[.44,.015],rot:[L/2,0,0],color:0xffe080,emissive:0xffc040,emissiveIntensity:2,unlit:!0,anim:{spin:{axis:[0,0,1],speed:.5}}}]),I(`planet`,[{prim:`sphere`,size:[.28],color:0xc8a070,material:{roughness:.8},anim:{spin:{axis:[.2,1,0],speed:.4}}},{prim:`torus`,size:[.56,.06],rot:[L/2+.3,0,.2],color:0xe0d0b0,opacity:.8,transparent:!0,material:{roughness:.9}}]),I(`comet`,[{prim:`sphere`,size:[.12],color:0xdfefff,emissive:0xc0e0ff,emissiveIntensity:3,unlit:!0},{prim:`cone`,size:[.14,.6],pos:[0,0,.34],rot:[-L/2,0,0],color:8433919,opacity:.35,transparent:!0,emissive:6328575,emissiveIntensity:1.5,unlit:!0}]),I(`rocket`,[{prim:`cylinder`,size:[.14,.4],rot:[L/2,0,0],color:0xeeeeee,material:{roughness:.3,metalness:.5}},{prim:`cone`,size:[.14,.16],pos:[0,0,-.28],rot:[-L/2,0,0],color:0xdd2020},...[0,1,2,3].map(e=>({prim:`box`,size:[.03,.12,.14],pos:[Math.cos(e*L/2)*.09,Math.sin(e*L/2)*.09,.16],rot:[0,0,e*L/2],color:0xdd2020})),{prim:`cone`,size:[.1,.25],pos:[0,0,.32],rot:[L/2,0,0],color:0xffa020,emissive:0xff7010,emissiveIntensity:3,unlit:!0,anim:{bob:{amp:[.004,.004,.03],freq:20}}}]),I(`UFO`,[{prim:`cylinder`,size:[.5,.06],color:0xb0b8c0,material:{roughness:.2,metalness:.9},anim:{spin:{axis:[0,1,0],speed:2}}},{prim:`sphere`,size:[.22],pos:[0,.06,0],color:0xa0e0ff,opacity:.4,transparent:!0,material:{roughness:.05,metalness:.3}},...[0,1,2,3,4,5].map(e=>({prim:`sphere`,size:[.03],pos:[Math.cos(e*L/3)*.2,-.03,Math.sin(e*L/3)*.2],color:4259712,emissive:4259712,emissiveIntensity:4,unlit:!0}))]),I(`submarine`,[{prim:`capsule`,size:[.16,.4],rot:[L/2,0,0],color:0xd8c020,material:{roughness:.4,metalness:.4}},{prim:`cylinder`,size:[.1,.1],pos:[0,.12,.02],color:0xd8c020,material:{roughness:.4,metalness:.4}},{prim:`disc`,size:[.14],pos:[0,0,.34],rot:[L/2,0,0],color:9079434,anim:{spin:{axis:[0,0,1],speed:12}}},{prim:`disc`,size:[.06],pos:[.081,.02,-.06],rot:[0,0,L/2],color:2113632,material:{roughness:.05,metalness:.8}}]),I(`hot air balloon`,[{prim:`sphere`,size:[.5],pos:[0,.2,0],color:0xe04030,material:{roughness:.8}},{prim:`box`,size:[.14,.1,.14],pos:[0,-.3,0],color:9071168},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([e,t])=>({prim:`cylinder`,size:[.006,.3],pos:[e*.06,-.12,t*.06],color:3355443}))]),I(`paper plane`,[{prim:`cone`,size:[.16,.5],rot:[-L/2,0,L/4],detail:4,color:0xffffff,material:{roughness:.9}}]),I(`kite`,[{prim:`plane`,size:[.4,.5],rot:[L/2-.3,0,0],color:0xff4080,material:{roughness:.9},anim:{bob:{amp:[.02,.02,0],freq:2}}},{prim:`cylinder`,size:[.008,.5],pos:[0,-.4,.1],color:4473924},...[0,1,2].map(e=>({prim:`plane`,size:[.08,.05],pos:[0,-.5-e*.12,.12],rot:[0,e*.5,0],color:[0xffe040,4243711,6356864][e],anim:{flap:{axis:[0,1,0],amp:.6,freq:3+e}}}))]),I(`ship`,[{model:`dutch_ship_medium`,height:.5,rotY:L,anim:{bob:{amp:[0,.02,0],freq:.8}}}]),I(`cannon`,[{model:`cannon_01`,height:.3,rotY:L}]),I(`covered car`,[{model:`covered_car`,height:.3,rotY:L}]),I(`wheelchair`,[{model:`wheelchair_01`,height:.45,rotY:L}]),I(`ceiling fan`,[{model:`ceiling_fan`,height:.3,anim:{spin:{axis:[0,1,0],speed:7}}}]),I(`soap bubble`,[{prim:`sphere`,size:[.36],color:0xffffff,opacity:.18,transparent:!0,material:{roughness:.02,metalness:.9}}]),I(`dice`,[{prim:`box`,size:[.24,.24,.24],color:0xf4f4f0,material:{roughness:.4},anim:{spin:{axis:[.6,1,.3],speed:1.5}}}]),I(`crystal`,[{prim:`icosa`,size:[.34],color:0xa0e0ff,opacity:.6,transparent:!0,material:{roughness:.05,metalness:.4},anim:{spin:{axis:[0,1,0],speed:.8}}}]),I(`prism`,[{prim:`cylinder`,size:[.3,.3],detail:3,rot:[L/2,0,0],color:0xe8f0ff,opacity:.45,transparent:!0,material:{roughness:.02,metalness:.5}}]),I(`mirror`,[{model:`ornate_mirror_01`,height:.5}]),I(`picture frame`,[{model:`fancy_picture_frame_01`,height:.4}]),I(`pocket watch`,[{prim:`cylinder`,size:[.3,.04],rot:[L/2,0,0],color:0xd0a040,material:{roughness:.25,metalness:.9}},{prim:`disc`,size:[.26],pos:[0,0,-.021],rot:[L/2,0,0],color:0xfff8e8},{prim:`box`,size:[.012,.1,.005],pos:[0,.05,-.025],color:1118481,anim:{spin:{axis:[0,0,1],speed:-.5}}},{prim:`box`,size:[.012,.07,.005],pos:[0,.035,-.026],color:1118481,anim:{spin:{axis:[0,0,1],speed:-.04}}},{prim:`torus`,size:[.05,.012],pos:[0,.18,0],color:0xd0a040,material:{metalness:.9,roughness:.25}}]),I(`compass`,[{prim:`cylinder`,size:[.28,.05],color:9071152,material:{roughness:.3,metalness:.8}},{prim:`disc`,size:[.24],pos:[0,.026,0],color:0xfff8e8},{prim:`cone`,size:[.03,.1],pos:[0,.03,-.05],rot:[-L/2,0,0],color:0xdd2020,anim:{spin:{axis:[0,1,0],speed:0,pivot:[0,0,0]},flap:{axis:[0,1,0],amp:.3,freq:2}}}]),I(`umbrella`,[{prim:`cone`,size:[.6,.18],pos:[0,.1,0],detail:10,color:2113696,material:{roughness:.8}},{prim:`cylinder`,size:[.012,.5],pos:[0,-.15,0],color:2236962},{prim:`torus`,size:[.08,.012],pos:[0,-.4,0],rot:[0,0,L/2],color:5913114}]),I(`balloon`,[{prim:`sphere`,size:[.3],pos:[0,.1,0],color:0xff3060,material:{roughness:.2},anim:{bob:{amp:[.01,.02,.01],freq:1.2}}},{prim:`cylinder`,size:[.004,.5],pos:[0,-.3,0],color:0xdddddd}]),I(`mushroom`,[{prim:`sphere`,size:[.34],pos:[0,.08,0],color:0xe03030,material:{roughness:.6}},{prim:`cylinder`,size:[.1,.24],pos:[0,-.08,0],color:0xf4ecd8},...[0,1,2,3,4].map(e=>({prim:`disc`,size:[.05],pos:[Math.cos(e*1.26)*.12,.12+Math.sin(e*.9)*.04,Math.sin(e*1.26)*.12],rot:[Math.sin(e)*.6,0,Math.cos(e)*.6],color:0xffffff}))]),I(`acorn`,[{prim:`sphere`,size:[.22],pos:[0,-.04,0],color:0xa07040,material:{roughness:.5}},{prim:`sphere`,size:[.25],pos:[0,.08,0],color:5913120,material:{roughness:.9}},{prim:`cylinder`,size:[.03,.08],pos:[0,.22,0],color:3811856}]),I(`apple`,[{model:`food_apple_01`,height:.3}]),I(`bananas`,[{model:`bananas`,height:.3}]),I(`teapot`,[{model:`tea_set_01`,height:.3}]),I(`goblet`,[{model:`brass_goblets`,height:.35}]),I(`vase`,[{model:`ceramic_vase_01`,height:.4}]),I(`suitcase`,[{model:`vintage_suitcase`,height:.35}]),I(`toolbox`,[{model:`metal_toolbox`,height:.25}]),I(`boombox`,[{model:`boombox`,height:.25,rotY:L}]),I(`television`,[{model:`Television_01`,height:.35,rotY:L}]),I(`projector`,[{model:`filmstrip_projector_8mm`,height:.3,rotY:L}]),I(`payphone`,[{model:`korean_public_payphone_01`,height:.6,rotY:L}]),I(`ukulele`,[{model:`Ukulele_01`,height:.5,rot:[.3,L,.2]}]),I(`clock`,[{model:`wall_clock`,height:.35}]),I(`dartboard`,[{model:`dartboard`,height:.4}]),I(`chess set`,[{model:`chess_set`,height:.2}]),I(`treasure chest`,[{model:`treasure_chest`,height:.3,rotY:L}]),I(`shield`,[{model:`kite_shield`,height:.5}]),I(`katana`,[{model:`antique_katana_01`,height:.1,rot:[0,.3,.6],scale:1}]),I(`axe`,[{model:`wooden_axe`,height:.45}]),I(`moon rock`,[{model:`moon_rock_01`,height:.3,anim:{spin:{axis:[.3,1,.2],speed:.5}}}]),I(`boulder`,[{model:`boulder_01`,height:.35,anim:{spin:{axis:[0,1,0],speed:.3}}}]),I(`dandelion`,[{model:`dandelion_01`,height:.4}]),I(`potted plant`,[{model:`potted_plant_02`,height:.45}]),I(`fir sapling`,[{model:`fir_sapling`,height:.6}]),I(`marble bust`,[{model:`marble_bust_01`,height:.45,rotY:L}]),I(`gothic statue`,[{model:`gothic_statue`,height:.6,rotY:L}]),I(`spinning wheel`,[{model:`spinning_wheel_01`,height:.5}]),I(`rocking chair`,[{model:`Rockingchair_01`,height:.5,rotY:L,anim:{flap:{axis:[1,0,0],amp:.12,freq:1.5}}}]),I(`wicker basket`,[{model:`wicker_basket_01`,height:.3}]),I(`wine barrel`,[{model:`wine_barrel_01`,height:.35}]),I(`street lamp`,[{model:`street_lamp_01`,height:.8,pos:[0,-.2,0]}])],H=V.map(e=>e.name),U=class e{constructor(t,n,r,i,a=`div`){this.parent=t,this.object=n,this.property=r,this._disabled=!1,this._hidden=!1,this.initialValue=this.getValue(),this.domElement=document.createElement(a),this.domElement.classList.add(`lil-controller`),this.domElement.classList.add(i),this.$name=document.createElement(`div`),this.$name.classList.add(`lil-name`),e.nextNameID=e.nextNameID||0,this.$name.id=`lil-gui-name-${++e.nextNameID}`,this.$widget=document.createElement(`div`),this.$widget.classList.add(`lil-widget`),this.$disable=this.$widget,this.domElement.appendChild(this.$name),this.domElement.appendChild(this.$widget),this.domElement.addEventListener(`keydown`,e=>e.stopPropagation()),this.domElement.addEventListener(`keyup`,e=>e.stopPropagation()),this.parent.children.push(this),this.parent.controllers.push(this),this.parent.$children.appendChild(this.domElement),this._listenCallback=this._listenCallback.bind(this),this.name(r)}name(e){return this._name=e,this.$name.textContent=e,this}onChange(e){return this._onChange=e,this}_callOnChange(){this.parent._callOnChange(this),this._onChange!==void 0&&this._onChange.call(this,this.getValue()),this._changed=!0}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(){this._changed&&(this.parent._callOnFinishChange(this),this._onFinishChange!==void 0&&this._onFinishChange.call(this,this.getValue())),this._changed=!1}reset(){return this.setValue(this.initialValue),this._callOnFinishChange(),this}enable(e=!0){return this.disable(!e)}disable(e=!0){return e===this._disabled||(this._disabled=e,this.domElement.classList.toggle(`lil-disabled`,e),this.$disable.toggleAttribute(`disabled`,e)),this}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?`none`:``,this}hide(){return this.show(!1)}options(e){let t=this.parent.add(this.object,this.property,e);return t.name(this._name),this.destroy(),t}min(e){return this}max(e){return this}step(e){return this}decimals(e){return this}listen(e=!0){return this._listening=e,this._listenCallbackID!==void 0&&(cancelAnimationFrame(this._listenCallbackID),this._listenCallbackID=void 0),this._listening&&this._listenCallback(),this}_listenCallback(){this._listenCallbackID=requestAnimationFrame(this._listenCallback);let e=this.save();e!==this._listenPrevValue&&this.updateDisplay(),this._listenPrevValue=e}getValue(){return this.object[this.property]}setValue(e){return this.getValue()!==e&&(this.object[this.property]=e,this._callOnChange(),this.updateDisplay()),this}updateDisplay(){return this}load(e){return this.setValue(e),this._callOnFinishChange(),this}save(){return this.getValue()}destroy(){this.listen(!1),this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.controllers.splice(this.parent.controllers.indexOf(this),1),this.parent.$children.removeChild(this.domElement)}},se=class extends U{constructor(e,t,n){super(e,t,n,`lil-boolean`,`label`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`checkbox`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$widget.appendChild(this.$input),this.$input.addEventListener(`change`,()=>{this.setValue(this.$input.checked),this._callOnFinishChange()}),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.checked=this.getValue(),this}};function W(e){let t,n;return(t=e.match(/(#|0x)?([a-f0-9]{6})/i))?n=t[2]:(t=e.match(/rgb\(\s*(\d*)\s*,\s*(\d*)\s*,\s*(\d*)\s*\)/))?n=parseInt(t[1]).toString(16).padStart(2,0)+parseInt(t[2]).toString(16).padStart(2,0)+parseInt(t[3]).toString(16).padStart(2,0):(t=e.match(/^#?([a-f0-9])([a-f0-9])([a-f0-9])$/i))&&(n=t[1]+t[1]+t[2]+t[2]+t[3]+t[3]),n?`#`+n:!1}var G={isPrimitive:!0,match:e=>typeof e==`string`,fromHexString:W,toHexString:W},K={isPrimitive:!0,match:e=>typeof e==`number`,fromHexString:e=>parseInt(e.substring(1),16),toHexString:e=>`#`+e.toString(16).padStart(6,0)},ce=[G,K,{isPrimitive:!1,match:e=>Array.isArray(e)||ArrayBuffer.isView(e),fromHexString(e,t,n=1){let r=K.fromHexString(e);t[0]=(r>>16&255)/255*n,t[1]=(r>>8&255)/255*n,t[2]=(r&255)/255*n},toHexString([e,t,n],r=1){r=255/r;let i=e*r<<16^t*r<<8^n*r;return K.toHexString(i)}},{isPrimitive:!1,match:e=>Object(e)===e,fromHexString(e,t,n=1){let r=K.fromHexString(e);t.r=(r>>16&255)/255*n,t.g=(r>>8&255)/255*n,t.b=(r&255)/255*n},toHexString({r:e,g:t,b:n},r=1){r=255/r;let i=e*r<<16^t*r<<8^n*r;return K.toHexString(i)}}];function le(e){return ce.find(t=>t.match(e))}var ue=class extends U{constructor(e,t,n,r){super(e,t,n,`lil-color`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`color`),this.$input.setAttribute(`tabindex`,-1),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$text=document.createElement(`input`),this.$text.setAttribute(`type`,`text`),this.$text.setAttribute(`spellcheck`,`false`),this.$text.setAttribute(`aria-labelledby`,this.$name.id),this.$display=document.createElement(`div`),this.$display.classList.add(`lil-display`),this.$display.appendChild(this.$input),this.$widget.appendChild(this.$display),this.$widget.appendChild(this.$text),this._format=le(this.initialValue),this._rgbScale=r,this._initialValueHexString=this.save(),this._textFocused=!1,this.$input.addEventListener(`input`,()=>{this._setValueFromHexString(this.$input.value)}),this.$input.addEventListener(`blur`,()=>{this._callOnFinishChange()}),this.$text.addEventListener(`input`,()=>{let e=W(this.$text.value);e&&this._setValueFromHexString(e)}),this.$text.addEventListener(`focus`,()=>{this._textFocused=!0,this.$text.select()}),this.$text.addEventListener(`blur`,()=>{this._textFocused=!1,this.updateDisplay(),this._callOnFinishChange()}),this.$disable=this.$text,this.updateDisplay()}reset(){return this._setValueFromHexString(this._initialValueHexString),this}_setValueFromHexString(e){if(this._format.isPrimitive){let t=this._format.fromHexString(e);this.setValue(t)}else this._format.fromHexString(e,this.getValue(),this._rgbScale),this._callOnChange(),this.updateDisplay()}save(){return this._format.toHexString(this.getValue(),this._rgbScale)}load(e){return this._setValueFromHexString(e),this._callOnFinishChange(),this}updateDisplay(){return this.$input.value=this._format.toHexString(this.getValue(),this._rgbScale),this._textFocused||(this.$text.value=this.$input.value.substring(1)),this.$display.style.backgroundColor=this.$input.value,this}},q=class extends U{constructor(e,t,n){super(e,t,n,`lil-function`),this.$button=document.createElement(`button`),this.$button.appendChild(this.$name),this.$widget.appendChild(this.$button),this.$button.addEventListener(`click`,e=>{e.preventDefault(),this.getValue().call(this.object),this._callOnChange()}),this.$button.addEventListener(`touchstart`,()=>{},{passive:!0}),this.$disable=this.$button}},de=class extends U{constructor(e,t,n,r,i,a){super(e,t,n,`lil-number`),this._initInput(),this.min(r),this.max(i);let o=a!==void 0;this.step(o?a:this._getImplicitStep(),o),this.updateDisplay()}decimals(e){return this._decimals=e,this.updateDisplay(),this}min(e){return this._min=e,this._onUpdateMinMax(),this}max(e){return this._max=e,this._onUpdateMinMax(),this}step(e,t=!0){return this._step=e,this._stepExplicit=t,this}updateDisplay(){let e=this.getValue();if(this._hasSlider){let t=(e-this._min)/(this._max-this._min);t=Math.max(0,Math.min(t,1)),this.$fill.style.width=t*100+`%`}return this._inputFocused||(this.$input.value=this._decimals===void 0?e:e.toFixed(this._decimals)),this}_initInput(){this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`text`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),window.matchMedia(`(pointer: coarse)`).matches&&(this.$input.setAttribute(`type`,`number`),this.$input.setAttribute(`step`,`any`)),this.$widget.appendChild(this.$input),this.$disable=this.$input;let e=()=>{let e=parseFloat(this.$input.value);isNaN(e)||(this._stepExplicit&&(e=this._snap(e)),this.setValue(this._clamp(e)))},t=e=>{let t=parseFloat(this.$input.value);isNaN(t)||(this._snapClampSetValue(t+e),this.$input.value=this.getValue())},n=e=>{e.key===`Enter`&&this.$input.blur(),e.code===`ArrowUp`&&(e.preventDefault(),t(this._step*this._arrowKeyMultiplier(e))),e.code===`ArrowDown`&&(e.preventDefault(),t(this._step*this._arrowKeyMultiplier(e)*-1))},r=e=>{this._inputFocused&&(e.preventDefault(),t(this._step*this._normalizeMouseWheel(e)))},i=!1,a,o,s,c,l,u=e=>{a=e.clientX,o=s=e.clientY,i=!0,c=this.getValue(),l=0,window.addEventListener(`mousemove`,d),window.addEventListener(`mouseup`,f)},d=e=>{if(i){let t=e.clientX-a,n=e.clientY-o;Math.abs(n)>5?(e.preventDefault(),this.$input.blur(),i=!1,this._setDraggingStyle(!0,`vertical`)):Math.abs(t)>5&&f()}if(!i){let t=e.clientY-s;l-=t*this._step*this._arrowKeyMultiplier(e),c+l>this._max?l=this._max-c:c+l<this._min&&(l=this._min-c),this._snapClampSetValue(c+l)}s=e.clientY},f=()=>{this._setDraggingStyle(!1,`vertical`),this._callOnFinishChange(),window.removeEventListener(`mousemove`,d),window.removeEventListener(`mouseup`,f)};this.$input.addEventListener(`input`,e),this.$input.addEventListener(`keydown`,n),this.$input.addEventListener(`wheel`,r,{passive:!1}),this.$input.addEventListener(`mousedown`,u),this.$input.addEventListener(`focus`,()=>{this._inputFocused=!0}),this.$input.addEventListener(`blur`,()=>{this._inputFocused=!1,this.updateDisplay(),this._callOnFinishChange()})}_initSlider(){this._hasSlider=!0,this.$slider=document.createElement(`div`),this.$slider.classList.add(`lil-slider`),this.$fill=document.createElement(`div`),this.$fill.classList.add(`lil-fill`),this.$slider.appendChild(this.$fill),this.$widget.insertBefore(this.$slider,this.$input),this.domElement.classList.add(`lil-has-slider`);let e=(e,t,n,r,i)=>(e-t)/(n-t)*(i-r)+r,t=t=>{let n=this.$slider.getBoundingClientRect(),r=e(t,n.left,n.right,this._min,this._max);this._snapClampSetValue(r)},n=e=>{this._setDraggingStyle(!0),t(e.clientX),window.addEventListener(`mousemove`,r),window.addEventListener(`mouseup`,i)},r=e=>{t(e.clientX)},i=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener(`mousemove`,r),window.removeEventListener(`mouseup`,i)},a=!1,o,s,c=e=>{e.preventDefault(),this._setDraggingStyle(!0),t(e.touches[0].clientX),a=!1},l=e=>{e.touches.length>1||(this._hasScrollBar?(o=e.touches[0].clientX,s=e.touches[0].clientY,a=!0):c(e),window.addEventListener(`touchmove`,u,{passive:!1}),window.addEventListener(`touchend`,d))},u=e=>{if(a){let t=e.touches[0].clientX-o,n=e.touches[0].clientY-s;Math.abs(t)>Math.abs(n)?c(e):(window.removeEventListener(`touchmove`,u),window.removeEventListener(`touchend`,d))}else e.preventDefault(),t(e.touches[0].clientX)},d=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener(`touchmove`,u),window.removeEventListener(`touchend`,d)},f=this._callOnFinishChange.bind(this),p;this.$slider.addEventListener(`mousedown`,n),this.$slider.addEventListener(`touchstart`,l,{passive:!1}),this.$slider.addEventListener(`wheel`,e=>{if(Math.abs(e.deltaX)<Math.abs(e.deltaY)&&this._hasScrollBar)return;e.preventDefault();let t=this._normalizeMouseWheel(e)*this._step;this._snapClampSetValue(this.getValue()+t),this.$input.value=this.getValue(),clearTimeout(p),p=setTimeout(f,400)},{passive:!1})}_setDraggingStyle(e,t=`horizontal`){this.$slider&&this.$slider.classList.toggle(`lil-active`,e),document.body.classList.toggle(`lil-dragging`,e),document.body.classList.toggle(`lil-${t}`,e)}_getImplicitStep(){return this._hasMin&&this._hasMax?(this._max-this._min)/1e3:.1}_onUpdateMinMax(){!this._hasSlider&&this._hasMin&&this._hasMax&&(this._stepExplicit||this.step(this._getImplicitStep(),!1),this._initSlider(),this.updateDisplay())}_normalizeMouseWheel(e){let{deltaX:t,deltaY:n}=e;return Math.floor(e.deltaY)!==e.deltaY&&e.wheelDelta&&(t=0,n=-e.wheelDelta/120,n*=this._stepExplicit?1:10),t+-n}_arrowKeyMultiplier(e){let t=this._stepExplicit?1:10;return e.shiftKey?t*=10:e.altKey&&(t/=10),t}_snap(e){let t=0;return this._hasMin?t=this._min:this._hasMax&&(t=this._max),e-=t,e=Math.round(e/this._step)*this._step,e+=t,e=parseFloat(e.toPrecision(15))}_clamp(e){return e<this._min&&(e=this._min),e>this._max&&(e=this._max),e}_snapClampSetValue(e){this.setValue(this._clamp(this._snap(e)))}get _hasScrollBar(){let e=this.parent.root.$children;return e.scrollHeight>e.clientHeight}get _hasMin(){return this._min!==void 0}get _hasMax(){return this._max!==void 0}},et=class extends U{constructor(e,t,n,r){super(e,t,n,`lil-option`),this.$select=document.createElement(`select`),this.$select.setAttribute(`aria-labelledby`,this.$name.id),this.$display=document.createElement(`div`),this.$display.classList.add(`lil-display`),this.$select.addEventListener(`change`,()=>{this.setValue(this._values[this.$select.selectedIndex]),this._callOnFinishChange()}),this.$select.addEventListener(`focus`,()=>{this.$display.classList.add(`lil-focus`)}),this.$select.addEventListener(`blur`,()=>{this.$display.classList.remove(`lil-focus`)}),this.$widget.appendChild(this.$select),this.$widget.appendChild(this.$display),this.$disable=this.$select,this.options(r)}options(e){return this._values=Array.isArray(e)?e:Object.values(e),this._names=Array.isArray(e)?e:Object.keys(e),this.$select.replaceChildren(),this._names.forEach(e=>{let t=document.createElement(`option`);t.textContent=e,this.$select.appendChild(t)}),this.updateDisplay(),this}updateDisplay(){let e=this.getValue(),t=this._values.indexOf(e);return this.$select.selectedIndex=t,this.$display.textContent=t===-1?e:this._names[t],this}},tt=class extends U{constructor(e,t,n){super(e,t,n,`lil-string`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`text`),this.$input.setAttribute(`spellcheck`,`false`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$input.addEventListener(`input`,()=>{this.setValue(this.$input.value)}),this.$input.addEventListener(`keydown`,e=>{e.code===`Enter`&&this.$input.blur()}),this.$input.addEventListener(`blur`,()=>{this._callOnFinishChange()}),this.$widget.appendChild(this.$input),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.value=this.getValue(),this}},nt=`.lil-gui {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: 1;
  font-weight: normal;
  font-style: normal;
  text-align: left;
  color: var(--text-color);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  --background-color: #1f1f1f;
  --text-color: #ebebeb;
  --title-background-color: #111111;
  --title-text-color: #ebebeb;
  --widget-color: #424242;
  --hover-color: #4f4f4f;
  --focus-color: #595959;
  --number-color: #2cc9ff;
  --string-color: #a2db3c;
  --font-size: 11px;
  --input-font-size: 11px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
  --padding: 4px;
  --spacing: 4px;
  --widget-height: 20px;
  --title-height: calc(var(--widget-height) + var(--spacing) * 1.25);
  --name-width: 45%;
  --slider-knob-width: 2px;
  --slider-input-width: 27%;
  --color-input-width: 27%;
  --slider-input-min-width: 45px;
  --color-input-min-width: 45px;
  --folder-indent: 7px;
  --widget-padding: 0 0 0 3px;
  --widget-border-radius: 2px;
  --checkbox-size: calc(0.75 * var(--widget-height));
  --scrollbar-width: 5px;
}
.lil-gui, .lil-gui * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.lil-gui.lil-root {
  width: var(--width, 245px);
  display: flex;
  flex-direction: column;
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-title {
  background: var(--title-background-color);
  color: var(--title-text-color);
}
.lil-gui.lil-root > .lil-children {
  overflow-x: hidden;
  overflow-y: auto;
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar {
  width: var(--scrollbar-width);
  height: var(--scrollbar-width);
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar-thumb {
  border-radius: var(--scrollbar-width);
  background: var(--focus-color);
}
@media (pointer: coarse) {
  .lil-gui.lil-allow-touch-styles, .lil-gui.lil-allow-touch-styles .lil-gui {
    --widget-height: 28px;
    --padding: 6px;
    --spacing: 6px;
    --font-size: 13px;
    --input-font-size: 16px;
    --folder-indent: 10px;
    --scrollbar-width: 7px;
    --slider-input-min-width: 50px;
    --color-input-min-width: 65px;
  }
}
.lil-gui.lil-force-touch-styles, .lil-gui.lil-force-touch-styles .lil-gui {
  --widget-height: 28px;
  --padding: 6px;
  --spacing: 6px;
  --font-size: 13px;
  --input-font-size: 16px;
  --folder-indent: 10px;
  --scrollbar-width: 7px;
  --slider-input-min-width: 50px;
  --color-input-min-width: 65px;
}
.lil-gui.lil-auto-place, .lil-gui.autoPlace {
  max-height: 100%;
  position: fixed;
  top: 0;
  right: 15px;
  z-index: 1001;
}

.lil-controller {
  display: flex;
  align-items: center;
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
}
.lil-controller.lil-disabled {
  opacity: 0.5;
}
.lil-controller.lil-disabled, .lil-controller.lil-disabled * {
  pointer-events: none !important;
}
.lil-controller > .lil-name {
  min-width: var(--name-width);
  flex-shrink: 0;
  white-space: pre;
  padding-right: var(--spacing);
  line-height: var(--widget-height);
}
.lil-controller .lil-widget {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--widget-height);
}
.lil-controller.lil-string input {
  color: var(--string-color);
}
.lil-controller.lil-boolean {
  cursor: pointer;
}
.lil-controller.lil-color .lil-display {
  width: 100%;
  height: var(--widget-height);
  border-radius: var(--widget-border-radius);
  position: relative;
}
@media (hover: hover) {
  .lil-controller.lil-color .lil-display:hover:before {
    content: " ";
    display: block;
    position: absolute;
    border-radius: var(--widget-border-radius);
    border: 1px solid #fff9;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}
.lil-controller.lil-color input[type=color] {
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.lil-controller.lil-color input[type=text] {
  margin-left: var(--spacing);
  font-family: var(--font-family-mono);
  min-width: var(--color-input-min-width);
  width: var(--color-input-width);
  flex-shrink: 0;
}
.lil-controller.lil-option select {
  opacity: 0;
  position: absolute;
  width: 100%;
  max-width: 100%;
}
.lil-controller.lil-option .lil-display {
  position: relative;
  pointer-events: none;
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  line-height: var(--widget-height);
  max-width: 100%;
  overflow: hidden;
  word-break: break-all;
  padding-left: 0.55em;
  padding-right: 1.75em;
  background: var(--widget-color);
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-display.lil-focus {
    background: var(--focus-color);
  }
}
.lil-controller.lil-option .lil-display.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-option .lil-display:after {
  font-family: "lil-gui";
  content: "↕";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  padding-right: 0.375em;
}
.lil-controller.lil-option .lil-widget,
.lil-controller.lil-option select {
  cursor: pointer;
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-widget:hover .lil-display {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number input {
  color: var(--number-color);
}
.lil-controller.lil-number.lil-has-slider input {
  margin-left: var(--spacing);
  width: var(--slider-input-width);
  min-width: var(--slider-input-min-width);
  flex-shrink: 0;
}
.lil-controller.lil-number .lil-slider {
  width: 100%;
  height: var(--widget-height);
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  padding-right: var(--slider-knob-width);
  overflow: hidden;
  cursor: ew-resize;
  touch-action: pan-y;
}
@media (hover: hover) {
  .lil-controller.lil-number .lil-slider:hover {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number .lil-slider.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-number .lil-slider.lil-active .lil-fill {
  opacity: 0.95;
}
.lil-controller.lil-number .lil-fill {
  height: 100%;
  border-right: var(--slider-knob-width) solid var(--number-color);
  box-sizing: content-box;
}

.lil-dragging .lil-gui {
  --hover-color: var(--widget-color);
}
.lil-dragging * {
  cursor: ew-resize !important;
}
.lil-dragging.lil-vertical * {
  cursor: ns-resize !important;
}

.lil-gui .lil-title {
  height: var(--title-height);
  font-weight: 600;
  padding: 0 var(--padding);
  width: 100%;
  text-align: left;
  background: none;
  text-decoration-skip: objects;
}
.lil-gui .lil-title:before {
  font-family: "lil-gui";
  content: "▾";
  padding-right: 2px;
  display: inline-block;
}
.lil-gui .lil-title:active {
  background: var(--title-background-color);
  opacity: 0.75;
}
@media (hover: hover) {
  body:not(.lil-dragging) .lil-gui .lil-title:hover {
    background: var(--title-background-color);
    opacity: 0.85;
  }
  .lil-gui .lil-title:focus {
    text-decoration: underline var(--focus-color);
  }
}
.lil-gui.lil-root > .lil-title:focus {
  text-decoration: none !important;
}
.lil-gui.lil-closed > .lil-title:before {
  content: "▸";
}
.lil-gui.lil-closed > .lil-children {
  transform: translateY(-7px);
  opacity: 0;
}
.lil-gui.lil-closed:not(.lil-transition) > .lil-children {
  display: none;
}
.lil-gui.lil-transition > .lil-children {
  transition-duration: 300ms;
  transition-property: height, opacity, transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.35, 1);
  overflow: hidden;
  pointer-events: none;
}
.lil-gui .lil-children:empty:before {
  content: "Empty";
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
  display: block;
  height: var(--widget-height);
  font-style: italic;
  line-height: var(--widget-height);
  opacity: 0.5;
}
.lil-gui.lil-root > .lil-children > .lil-gui > .lil-title {
  border: 0 solid var(--widget-color);
  border-width: 1px 0;
  transition: border-color 300ms;
}
.lil-gui.lil-root > .lil-children > .lil-gui.lil-closed > .lil-title {
  border-bottom-color: transparent;
}
.lil-gui + .lil-controller {
  border-top: 1px solid var(--widget-color);
  margin-top: 0;
  padding-top: var(--spacing);
}
.lil-gui .lil-gui .lil-gui > .lil-title {
  border: none;
}
.lil-gui .lil-gui .lil-gui > .lil-children {
  border: none;
  margin-left: var(--folder-indent);
  border-left: 2px solid var(--widget-color);
}
.lil-gui .lil-gui .lil-controller {
  border: none;
}

.lil-gui label, .lil-gui input, .lil-gui button {
  -webkit-tap-highlight-color: transparent;
}
.lil-gui input {
  border: 0;
  outline: none;
  font-family: var(--font-family);
  font-size: var(--input-font-size);
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  background: var(--widget-color);
  color: var(--text-color);
  width: 100%;
}
@media (hover: hover) {
  .lil-gui input:hover {
    background: var(--hover-color);
  }
  .lil-gui input:active {
    background: var(--focus-color);
  }
}
.lil-gui input:disabled {
  opacity: 1;
}
.lil-gui input[type=text],
.lil-gui input[type=number] {
  padding: var(--widget-padding);
  -moz-appearance: textfield;
}
.lil-gui input[type=text]:focus,
.lil-gui input[type=number]:focus {
  background: var(--focus-color);
}
.lil-gui input[type=checkbox] {
  appearance: none;
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border-radius: var(--widget-border-radius);
  text-align: center;
  cursor: pointer;
}
.lil-gui input[type=checkbox]:checked:before {
  font-family: "lil-gui";
  content: "✓";
  font-size: var(--checkbox-size);
  line-height: var(--checkbox-size);
}
@media (hover: hover) {
  .lil-gui input[type=checkbox]:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button {
  outline: none;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-size);
  color: var(--text-color);
  width: 100%;
  border: none;
}
.lil-gui .lil-controller button {
  height: var(--widget-height);
  text-transform: none;
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
}
@media (hover: hover) {
  .lil-gui .lil-controller button:hover {
    background: var(--hover-color);
  }
  .lil-gui .lil-controller button:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui .lil-controller button:active {
  background: var(--focus-color);
}

@font-face {
  font-family: "lil-gui";
  src: url("data:application/font-woff2;charset=utf-8;base64,d09GMgABAAAAAALkAAsAAAAABtQAAAKVAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHFQGYACDMgqBBIEbATYCJAMUCwwABCAFhAoHgQQbHAbIDiUFEYVARAAAYQTVWNmz9MxhEgodq49wYRUFKE8GWNiUBxI2LBRaVnc51U83Gmhs0Q7JXWMiz5eteLwrKwuxHO8VFxUX9UpZBs6pa5ABRwHA+t3UxUnH20EvVknRerzQgX6xC/GH6ZUvTcAjAv122dF28OTqCXrPuyaDER30YBA1xnkVutDDo4oCi71Ca7rrV9xS8dZHbPHefsuwIyCpmT7j+MnjAH5X3984UZoFFuJ0yiZ4XEJFxjagEBeqs+e1iyK8Xf/nOuwF+vVK0ur765+vf7txotUi0m3N0m/84RGSrBCNrh8Ee5GjODjF4gnWP+dJrH/Lk9k4oT6d+gr6g/wssA2j64JJGP6cmx554vUZnpZfn6ZfX2bMwPPrlANsB86/DiHjhl0OP+c87+gaJo/gY084s3HoYL/ZkWHTRfBXvvoHnnkHvngKun4KBE/ede7tvq3/vQOxDXB1/fdNz6XbPdcr0Vhpojj9dG+owuSKFsslCi1tgEjirjXdwMiov2EioadxmqTHUCIwo8NgQaeIasAi0fTYSPTbSmwbMOFduyh9wvBrESGY0MtgRjtgQR8Q1bRPohn2UoCRZf9wyYANMXFeJTysqAe0I4mrherOekFdKMrYvJjLvOIUM9SuwYB5DVZUwwVjJJOaUnZCmcEkIZZrKqNvRGRMvmFZsmhP4VMKCSXBhSqUBxgMS7h0cZvEd71AWkEhGWaeMFcNnpqyJkyXgYL7PQ1MoSq0wDAkRtJIijkZSmqYTiSImfLiSWXIZwhRh3Rug2X0kk1Dgj+Iu43u5p98ghopcpSo0Uyc8SnjlYX59WUeaMoDqmVD2TOWD9a4pCRAzf2ECgwGcrHjPOWY9bNxq/OL3I/QjwEAAAA=") format("woff2");
}`;function rt(e){let t=document.createElement(`style`);t.innerHTML=e;let n=document.querySelector(`head link[rel=stylesheet], head style`);n?document.head.insertBefore(t,n):document.head.appendChild(t)}var J=!1,it=class e{constructor({parent:e,autoPlace:t=e===void 0,container:n,width:r,title:i=`Controls`,closeFolders:a=!1,injectStyles:o=!0,touchStyles:s=!0}={}){this.parent=e,this.root=e?e.root:this,this.children=[],this.controllers=[],this.folders=[],this._closed=!1,this._hidden=!1,this.domElement=document.createElement(`div`),this.domElement.classList.add(`lil-gui`),this.$title=document.createElement(`button`),this.$title.classList.add(`lil-title`),this.$title.setAttribute(`aria-expanded`,!0),this.$title.addEventListener(`click`,()=>this.openAnimated(this._closed)),this.$title.addEventListener(`touchstart`,()=>{},{passive:!0}),this.$children=document.createElement(`div`),this.$children.classList.add(`lil-children`),this.domElement.appendChild(this.$title),this.domElement.appendChild(this.$children),this.title(i),this.parent?(this.parent.children.push(this),this.parent.folders.push(this),this.parent.$children.appendChild(this.domElement)):(this.domElement.classList.add(`lil-root`),s&&this.domElement.classList.add(`lil-allow-touch-styles`),!J&&o&&(rt(nt),J=!0),n?n.appendChild(this.domElement):t&&(this.domElement.classList.add(`lil-auto-place`,`autoPlace`),document.body.appendChild(this.domElement)),r&&this.domElement.style.setProperty(`--width`,r+`px`),this._closeFolders=a)}add(e,t,n,r,i){if(Object(n)===n)return new et(this,e,t,n);let a=e[t];switch(typeof a){case`number`:return new de(this,e,t,n,r,i);case`boolean`:return new se(this,e,t);case`string`:return new tt(this,e,t);case`function`:return new q(this,e,t)}console.error(`gui.add failed
	property:`,t,`
	object:`,e,`
	value:`,a)}addColor(e,t,n=1){return new ue(this,e,t,n)}addFolder(t){let n=new e({parent:this,title:t});return this.root._closeFolders&&n.close(),n}load(e,t=!0){return e.controllers&&this.controllers.forEach(t=>{t instanceof q||t._name in e.controllers&&t.load(e.controllers[t._name])}),t&&e.folders&&this.folders.forEach(t=>{t._title in e.folders&&t.load(e.folders[t._title])}),this}save(e=!0){let t={controllers:{},folders:{}};return this.controllers.forEach(e=>{if(!(e instanceof q)){if(e._name in t.controllers)throw Error(`Cannot save GUI with duplicate property "${e._name}"`);t.controllers[e._name]=e.save()}}),e&&this.folders.forEach(e=>{if(e._title in t.folders)throw Error(`Cannot save GUI with duplicate folder "${e._title}"`);t.folders[e._title]=e.save()}),t}open(e=!0){return this._setClosed(!e),this.$title.setAttribute(`aria-expanded`,!this._closed),this.domElement.classList.toggle(`lil-closed`,this._closed),this}close(){return this.open(!1)}_setClosed(e){this._closed!==e&&(this._closed=e,this._callOnOpenClose(this))}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?`none`:``,this}hide(){return this.show(!1)}openAnimated(e=!0){return this._setClosed(!e),this.$title.setAttribute(`aria-expanded`,!this._closed),requestAnimationFrame(()=>{let t=this.$children.clientHeight;this.$children.style.height=t+`px`,this.domElement.classList.add(`lil-transition`);let n=e=>{e.target===this.$children&&(this.$children.style.height=``,this.domElement.classList.remove(`lil-transition`),this.$children.removeEventListener(`transitionend`,n))};this.$children.addEventListener(`transitionend`,n);let r=e?this.$children.scrollHeight:0;this.domElement.classList.toggle(`lil-closed`,!e),requestAnimationFrame(()=>{this.$children.style.height=r+`px`})}),this}title(e){return this._title=e,this.$title.textContent=e,this}reset(e=!0){return(e?this.controllersRecursive():this.controllers).forEach(e=>e.reset()),this}onChange(e){return this._onChange=e,this}_callOnChange(e){this.parent&&this.parent._callOnChange(e),this._onChange!==void 0&&this._onChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(e){this.parent&&this.parent._callOnFinishChange(e),this._onFinishChange!==void 0&&this._onFinishChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onOpenClose(e){return this._onOpenClose=e,this}_callOnOpenClose(e){this.parent&&this.parent._callOnOpenClose(e),this._onOpenClose!==void 0&&this._onOpenClose.call(this,e)}destroy(){this.parent&&(this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.folders.splice(this.parent.folders.indexOf(this),1)),this.domElement.parentElement&&this.domElement.parentElement.removeChild(this.domElement),Array.from(this.children).forEach(e=>e.destroy())}controllersRecursive(){let e=Array.from(this.controllers);return this.folders.forEach(t=>{e=e.concat(t.controllersRecursive())}),e}foldersRecursive(){let e=Array.from(this.folders);return this.folders.forEach(t=>{e=e.concat(t.foldersRecursive())}),e}};function Y(e,t,n){let r=new it({title:`Mirror Rooms`});r.close(),r.domElement.addEventListener(`pointerdown`,e=>e.stopPropagation());let i=r.addFolder(`Room`);i.add(e,`roomSize`,6,80,1).name(`size (ft)`).onFinishChange(()=>t.setRoomSize()),i.add(e,`jumpTo`,n).name(`this room is`).onChange(e=>t.jumpTo(e)),i.add({random:()=>t.randomRoom()},`random`).name(`random room here`),i.add({index:()=>window.open(`/mirrorrooms/rooms.html`,`_blank`)},`index`).name(`all rooms (index page)`),i.add({rnd:()=>t.randomizeLook()},`rnd`).name(`random look (R)`),i.add({reset:()=>t.resetLook()},`reset`).name(`default look (D)`),i.add({home:()=>t.goHome()},`home`).name(`back to start`);let a=r.addFolder(`Mirrors`);a.add(e,`depth`,1,24,1).name(`bounces visible`),a.add(e,`reflect`,.5,1,.005).name(`reflectivity`),a.addColor(e,`tint`).name(`tint per bounce`),a.add(e,`latency`,0,2,.01).name(`latency (s / bounce)`),a.add(e,`haze`,0,.1,.001).name(`haze`),a.addColor(e,`hazeColor`).name(`haze color`),a.add(e,`previewRange`,0,6,.1).name(`see-through range (m)`),a.add(e,`previewStrength`,0,1,.01).name(`see-through strength`);let o=r.addFolder(`Structure`);o.add(e.structure,`type`,{"none (pure mirror)":`none`,"light strips":`light`,"dark beams":`dark`}).name(`frame`).onChange(()=>t.rebuildStructure()),o.add(e.structure,`shape`,[`square`,`round`,`hex`]).name(`beam shape`).onChange(()=>t.rebuildStructure()),o.add(e.structure,`thickness`,.001,.3,.001).name(`thickness (m)`).onFinishChange(()=>t.rebuildStructure()),o.addColor(e.structure,`color`).name(`color`).onChange(()=>t.rebuildStructure()),o.add(e.structure,`glow`,0,12,.1).name(`glow (light strips)`).onFinishChange(()=>t.rebuildStructure()),o.add(e.structure,`metalness`,0,1,.01).name(`metalness (beams)`).onFinishChange(()=>t.rebuildStructure()),o.add(e.structure,`roughness`,0,1,.01).name(`roughness (beams)`).onFinishChange(()=>t.rebuildStructure()),o.add(e.structure,`joints`,[`none`,`cube`,`sphere`]).name(`corner joints`).onChange(()=>t.rebuildStructure()),o.add(e.structure,`jointSize`,.01,.6,.005).name(`joint size (m)`).onFinishChange(()=>t.rebuildStructure());let s=r.addFolder(`Light`);s.add(e,`exposure`,.1,4,.01).name(`exposure`),s.add(e,`ambient`,0,3,.01).name(`ambient`),s.add(e,`lampStrength`,0,3,.01).name(`lamps`);let c=r.addFolder(`You are`);c.add(e,`viewer`,H).name(`viewer (V random, shift-V next)`).onChange(e=>t.setViewer(e)),c.add({rnd:()=>t.randomViewer()},`rnd`).name(`random viewer`);let l=r.addFolder(`Movement`);l.add(e,`mode`,[`fly`,`walk`]).name(`mode`),l.add(e,`speed`,.5,20,.1).name(`speed (m/s)`),l.add(e,`sensitivity`,.2,3,.05).name(`mouse sensitivity`),l.add(e,`fov`,40,120,1).name(`field of view`).onChange(()=>t.setFov()),l.add(e,`eyeHeight`,.3,3,.05).name(`eye height (walk, m)`);let u=r.addFolder(`Sound`);u.add(e,`sound`).name(`on`).onChange(()=>t.sound.setEnabled(e.sound&&!e.paused)),u.add(e,`volume`,0,1,.01).name(`volume`).onChange(()=>t.sound.setVolume(e.volume));let d=r.addFolder(`Performance`);return d.add(e,`paused`).name(`pause rendering (P)`).onChange(e=>t.setPaused(e)),d.add({fullscreen:()=>t.toggleFullscreen()},`fullscreen`).name(`fullscreen (F)`),d.add(e,`pixelRatio`,.5,2,.25).name(`render scale`).onChange(()=>{t.prCeiling=e.pixelRatio,t.setPixelRatio()}),d.add(e,`autoDepth`).name(`fit bounces to budget`),d.add(e,`triBudget`,2,60,1).name(`budget (M triangles / frame)`),d.add(e,`showHud`).name(`show readout (H)`).onChange(e=>t.setHud(e)),d.close(),s.close(),l.close(),u.close(),r.onChange(()=>t.applySettings()),r}var X=.3048,Z={roomSize:23,jumpTo:S[0].name,depth:16,reflect:.92,tint:`#ffffff`,latency:0,haze:0,hazeColor:`#000000`,previewRange:1.2,previewStrength:1,structure:{type:`light`,shape:`square`,thickness:.003,color:`#ffd9a8`,glow:1.8,joints:`none`,jointSize:.07,metalness:.6,roughness:.45},exposure:1,ambient:1,lampStrength:1,viewer:`none`,paused:!1,triBudget:12,mode:`fly`,speed:3,sensitivity:1,fov:80,eyeHeight:1.65,sound:!0,volume:.6,pixelRatio:Math.min(window.devicePixelRatio,2),autoDepth:!0,showHud:!1},Q=[`depth`,`reflect`,`tint`,`latency`,`haze`,`hazeColor`,`exposure`,`ambient`,`lampStrength`],$=JSON.parse(JSON.stringify({...Object.fromEntries(Q.map(e=>[e,Z[e]])),structure:Z.structure}));window.app=new class{constructor(){this.renderer=new te({antialias:!0,powerPreference:`high-performance`}),x.renderer=this.renderer,new URLSearchParams(location.search).has(`nowarm`)&&(x.warmGeometry=!1),new URLSearchParams(location.search).has(`mute`)&&(Z.sound=!1),this.renderer.setPixelRatio(Z.pixelRatio),this.renderer.setSize(innerWidth,innerHeight),this.renderer.toneMapping=4,this.renderer.outputColorSpace=a,document.body.appendChild(this.renderer.domElement),this.scene=new n,this.scene.background=new b(0),this.camera=new i(Z.fov,innerWidth/innerHeight,.03,2e3),x.camera=this.camera,this.L=Z.roomSize*X,this.uniforms={uL:{value:this.L},uTime:{value:0},uLatency:{value:0},uReflect:{value:Z.reflect},uTint:{value:new b(Z.tint)},uHaze:{value:0},uHazeColor:{value:new b(0)},uExposure:{value:1}},this.map=new ie(S.length),this.rooms=new Map,this.coord=[0,0,0],this.pos=new r(0,0,0),this.yaw=0,this.pitch=0,this.keys=new Set,this.sound=new ae,this.viewer=new oe,this.hud=document.getElementById(`hud`),this.setHud(Z.showHud),this.cellBuf=new Float32Array(v*4),this.frustum=new p,this.projView=new w,this.clock=new d,this.fpsAvg=60,this.budgetScale=1,this.drawDepth=Z.depth,this.prCeiling=Z.pixelRatio,this.lastAuto=0,this.tmpBox=new u,this.setupComposite(),this.gui=Y(Z,this,S.map(e=>e.name)),this.bindInput(),addEventListener(`resize`,()=>this.onResize()),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.setPaused(!0)}),this.applySettings();let e=new URLSearchParams(location.search).get(`room`);e&&S.some(t=>t.name===e)&&this.jumpTo(e),this.loop()}setupComposite(){let i={type:f,samples:4,depthBuffer:!0},a=Math.floor(innerWidth*Z.pixelRatio),o=Math.floor(innerHeight*Z.pixelRatio);this.mainRT=new h(a,o,i),this.prevRT=new h(a,o,i),this.compMat=new t({uniforms:{tMain:{value:this.mainRT.texture},tPrev:{value:this.prevRT.texture},uInvPV:{value:new w},uCam:{value:new r},uHalf:{value:1},uFace:{value:new Float32Array(6)}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
        uniform sampler2D tMain, tPrev; uniform mat4 uInvPV; uniform vec3 uCam; uniform float uHalf; uniform float uFace[6];
        varying vec2 vUv;
        void main() {
          vec4 pNear = uInvPV * vec4(vUv * 2.0 - 1.0, -1.0, 1.0); pNear /= pNear.w;
          vec4 pFar = uInvPV * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); pFar /= pFar.w;
          vec3 d = normalize(pFar.xyz - pNear.xyz);
          vec3 o = uCam;
          float tBest = 1e9; int face = 0;
          for (int a = 0; a < 3; a++) {
            float da = a == 0 ? d.x : a == 1 ? d.y : d.z;
            float oa = a == 0 ? o.x : a == 1 ? o.y : o.z;
            if (abs(da) < 1e-6) continue;
            float s = da > 0.0 ? 1.0 : -1.0;
            float t = (s * uHalf - oa) / da;
            if (t > 0.0 && t < tBest) { tBest = t; face = a * 2 + (s > 0.0 ? 0 : 1); }
          }
          float a = uFace[face];
          vec3 col = mix(texture2D(tMain, vUv).rgb, texture2D(tPrev, vUv).rgb, a);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,depthTest:!1,depthWrite:!1}),this.compMat.toneMapped=!0,this.compScene=new n,this.compScene.add(new c(new e(2,2),this.compMat)),this.compCam=new re(-1,1,1,-1,0,1)}resizeTargets(){let e=Math.floor(innerWidth*Z.pixelRatio),t=Math.floor(innerHeight*Z.pixelRatio);this.mainRT.setSize(e,t),this.prevRT.setSize(e,t)}key(e){return`${e[0]},${e[1]},${e[2]}`}roomAt(e){let t=this.key(e),n=this.rooms.get(t);if(!n){let r=S[this.map.roomIndex(e)];n=new x(r,this.scene,this.uniforms,Z),n.coord=e.slice(),n.build(),this.rooms.set(t,n)}return n}pruneRooms(){if(this.rooms.size<=16)return;let[e,t,n]=this.coord;for(let[r,i]of this.rooms)Math.abs(i.coord[0]-e)+Math.abs(i.coord[1]-t)+Math.abs(i.coord[2]-n)>1&&(this.viewer.room===i&&(this.viewer.detach(),this.viewer.room=null),i.dispose(),this.rooms.delete(r))}rebuildAllRooms(){for(let e of this.rooms.values())e.dispose();this.rooms.clear()}setRoomSize(){let e=Z.roomSize*X;this.pos.multiplyScalar(e/this.L),this.L=e,this.uniforms.uL.value=e,this.rebuildAllRooms()}jumpTo(e){let t=S.findIndex(t=>t.name===e);if(t<0)return;this.map.setRoom(this.coord,t);let n=this.rooms.get(this.key(this.coord));n&&(this.viewer.room===n&&(this.viewer.detach(),this.viewer.room=null),n.dispose(),this.rooms.delete(this.key(this.coord))),this.prevLook={haze:this.uniforms.uHaze.value,hazeColor:this.uniforms.uHazeColor.value.getHex(),tint:this.uniforms.uTint.value.getHex(),exposure:this.uniforms.uExposure.value},this.lookEase=0}budgetDepth(e){let t=this.roomAt(this.coord);if(!t.ready||!Z.autoDepth)return e;let n=Z.triBudget*1e6*this.budgetScale,r=t.roomUniforms.uOrigin.value,i=[0,0,0,0],a=e;for(;a>2;a--){let e=this.collectCells(r,a,-1,0,()=>1,t.solid);i[0]=i[1]=i[2]=i[3]=0;let o=this.cellBuf;for(let n=0;n<e;n++){let e=n*4;i[t.tierOf(Math.abs(o[e])+Math.abs(o[e+1])+Math.abs(o[e+2]))]++}if(t.estimateTris(i)<=n)break}return a}setPaused(e){this.paused=e,Z.paused=e,this.hud.style.opacity=e?.35:``,document.title=e?`Mirror Rooms (paused)`:`Mirror Rooms`,this.sound&&this.sound.setEnabled(Z.sound&&!e),this.gui.controllersRecursive().forEach(e=>{e.property===`paused`&&e.updateDisplay()})}setViewer(e){Z.viewer=e,this.viewer.set(V.find(t=>t.name===e)||V[0]),this.gui.controllersRecursive().forEach(e=>{e.property===`viewer`&&e.updateDisplay()})}nextViewer(e=1){let t=H.indexOf(Z.viewer);this.setViewer(H[(t+e+H.length)%H.length])}randomViewer(){let e=H.filter(e=>/\(cat\)|\bcat\b|tabby|siamese|persian|maine coon|calico|tuxedo|sphynx|tiger|leopard|cheetah|lynx/.test(e)),t=H.filter(e=>/butterfly|morpho|moth/.test(e)),n=H.filter(n=>n!==`none`&&!e.includes(n)&&!t.includes(n)),r=e=>e[Math.floor(Math.random()*e.length)],i,a=Math.random();do i=r(a<.5?e:a<.75?t:n);while(i===Z.viewer&&H.length>2);this.setViewer(i)}resetLook(){for(let e of Q)Z[e]=$[e];Object.assign(Z.structure,$.structure),this.setViewer(`none`),this.wantedDepth=Z.depth,this.applySettings(),this.rebuildStructure(),this.gui.controllersRecursive().forEach(e=>e.updateDisplay())}randomizeLook(){let e=Math.random,t=t=>t[Math.floor(e()*t.length)],n=(t,n)=>t+e()*(n-t),r=()=>`#`+new b().setHSL(e(),n(.3,.9),n(.5,.75)).getHexString();Z.depth=Math.round(n(4,24)),Z.reflect=n(.6,.99),Z.tint=e()<.45?`#ffffff`:r(),Z.latency=e()<.6?0:n(.05,1.5),Z.haze=e()<.5?0:n(.005,.06),Z.hazeColor=e()<.5?`#000000`:r(),Z.exposure=n(.6,1.6),Z.ambient=n(.4,1.6),Z.lampStrength=n(.5,1.8);let i=Z.structure;i.type=t([`none`,`light`,`light`,`dark`]),i.shape=t([`square`,`round`,`hex`]),i.thickness=i.type===`light`?n(.001,.02):n(.02,.12),i.color=e()<.4?`#ffd9a8`:r(),i.glow=n(.5,6),i.metalness=n(.2,1),i.roughness=n(.1,.8),i.joints=e()<.7?`none`:t([`cube`,`sphere`]),i.jointSize=n(.03,.25),this.randomViewer(),this.wantedDepth=Z.depth,this.applySettings(),this.rebuildStructure(),this.gui.controllersRecursive().forEach(e=>e.updateDisplay())}randomRoom(){this.jumpTo(S[Math.floor(Math.random()*S.length)].name),this.gui.controllersRecursive().forEach(e=>e.updateDisplay())}setHud(e){Z.showHud=e,this.hud.style.display=e?``:`none`,this.gui?.controllersRecursive().find(e=>e.property===`showHud`)?.updateDisplay()}toggleFullscreen(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}goHome(){this.coord=[0,0,0],this.pos.set(0,0,0),this.yaw=0,this.pitch=0}rebuildStructure(){for(let e of this.rooms.values())e.ready&&e.rebuildStructure()}setFov(){this.camera.fov=Z.fov,this.camera.updateProjectionMatrix()}setPixelRatio(){this.renderer.setPixelRatio(Z.pixelRatio),this.resizeTargets()}applySettings(){this.lastSeenDepth!==Z.depth&&!this.autoChanging&&(this.wantedDepth=Z.depth),this.lastSeenDepth=Z.depth;let e=this.uniforms;e.uReflect.value=Z.reflect,e.uLatency.value=Z.latency,this.lookEase=1,this.applyLook(1);for(let e of this.rooms.values())e.lightScale=Z.lampStrength,e.ambientScale=Z.ambient,e.ready&&e.applyStructureLight(Z.structure)}applyLook(e){let t=this.uniforms,n=this.rooms.get(this.key(this.coord)),r=n&&n.spec.look||{},i=this.prevLook||{},a=(t,n)=>t+(n-t)*e,o=(t,n)=>new b(t).lerp(new b(n),e);t.uHaze.value=a(i.haze??Z.haze,r.haze??Z.haze),t.uHazeColor.value.copy(o(i.hazeColor??Z.hazeColor,r.hazeColor??Z.hazeColor)),t.uTint.value.copy(o(i.tint??Z.tint,r.tint??Z.tint)),t.uExposure.value=a(i.exposure??Z.exposure,r.exposure??Z.exposure)}onResize(){this.camera.aspect=innerWidth/innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(innerWidth,innerHeight),this.resizeTargets()}bindInput(){let e=this.renderer.domElement,t=document.getElementById(`start`),n=()=>{this.sound.start(),s(),t.classList.add(`hidden`);try{let t=e.requestPointerLock();t&&t.catch&&t.catch(()=>{this.dragLook=!0})}catch{this.dragLook=!0}};t.addEventListener(`click`,n),e.addEventListener(`click`,()=>{document.pointerLockElement!==e&&!this.dragLook&&n()}),document.addEventListener(`pointerlockchange`,()=>{document.pointerLockElement!==e&&t.classList.remove(`hidden`)}),document.addEventListener(`pointerlockerror`,()=>{this.dragLook=!0,t.classList.add(`hidden`)});let r=!1;e.addEventListener(`mousedown`,()=>{r=!0}),addEventListener(`mouseup`,()=>{r=!1}),document.addEventListener(`mousemove`,t=>{if(document.pointerLockElement!==e&&!(this.dragLook&&r))return;let n=.0022*Z.sensitivity;this.yaw-=t.movementX*n,this.pitch-=t.movementY*n,this.pitch=Math.max(-Math.PI/2+.01,Math.min(Math.PI/2-.01,this.pitch))}),addEventListener(`keydown`,e=>{e.code===`Escape`&&this.dragLook&&t.classList.remove(`hidden`)}),addEventListener(`keydown`,e=>{e.target.tagName!==`INPUT`&&(e.code===`KeyR`&&!e.repeat&&this.randomizeLook(),e.code===`KeyD`&&!e.repeat&&this.resetLook(),e.code===`KeyV`&&!e.repeat&&(e.shiftKey?this.nextViewer(1):this.randomViewer()),e.code===`KeyP`&&!e.repeat&&this.setPaused(!this.paused),e.code===`KeyF`&&!e.repeat&&this.toggleFullscreen(),e.code===`KeyH`&&!e.repeat&&this.setHud(!Z.showHud),this.keys.add(e.code),e.code.startsWith(`Arrow`)||e.code===`Space`)&&e.preventDefault()}),addEventListener(`keyup`,e=>this.keys.delete(e.code)),addEventListener(`blur`,()=>this.keys.clear())}move(e){let t=this.keys,n=(t.has(`ArrowUp`)||t.has(`KeyW`)?1:0)-(t.has(`ArrowDown`)||t.has(`KeyS`)?1:0),i=(t.has(`ArrowRight`)||t.has(`KeyD`)?1:0)-(t.has(`ArrowLeft`)||t.has(`KeyA`)?1:0),a=(t.has(`Space`)||t.has(`KeyE`)?1:0)-(t.has(`KeyQ`)||t.has(`KeyC`)?1:0),o=t.has(`ShiftLeft`)||t.has(`ShiftRight`),s=Z.speed*(o?2.5:1)*e,c=Math.cos(this.yaw),l=Math.sin(this.yaw),u=Math.cos(this.pitch),d=Math.sin(this.pitch),f=new r(-l*u,d,-c*u),p=new r(c,0,-l),m=new r;Z.mode===`fly`?m.addScaledVector(f,n):m.addScaledVector(new r(-l,0,-c),n),m.addScaledVector(p,i),Z.mode===`fly`&&(m.y+=a),m.lengthSq()>0&&this.pos.addScaledVector(m.normalize(),s);let h=this.L/2;Z.mode===`walk`&&(this.pos.y=-h+Z.eyeHeight);let g=this.rooms.get(this.key(this.coord)),v=g&&g.solid||{};Z.mode===`walk`&&v.nx&&v.px&&v.nz&&v.pz&&(v={...v,pz:!1});for(let e=0;e<3;e++){let t=e===0?`x`:e===1?`y`:`z`;this.pos[t]>h-.12&&v[`p`+t]?this.pos[t]=h-.12:this.pos[t]<-h+.12&&v[`n`+t]&&(this.pos[t]=-h+.12),this.pos[t]>h?(this.pos[t]-=this.L,this.coord[e]+=1,this.onCross()):this.pos[t]<-h&&(this.pos[t]+=this.L,--this.coord[e],this.onCross())}this.camera.position.copy(this.pos),this.camera.quaternion.setFromEuler(new _(this.pitch,this.yaw,0,`YXZ`));let y=this.rooms.get(this.key(this.coord));y&&y.ready&&this.viewer.room!==y&&this.viewer.attach(y),y&&y.ready&&this.viewer.update(this.pos,this.yaw,this.pitch,y.roomUniforms.uOrigin.value)}onCross(){this.pruneRooms(),this.prevLook={haze:this.uniforms.uHaze.value,hazeColor:this.uniforms.uHazeColor.value.getHex(),tint:this.uniforms.uTint.value.getHex(),exposure:this.uniforms.uExposure.value},this.lookEase=0,Z.jumpTo=S[this.map.roomIndex(this.coord)].name,this.gui.controllersRecursive().forEach(e=>{e.property===`jumpTo`&&e.updateDisplay()})}collectCells(e,t,n,r,i,a){let o=this.L,s=o/2,c=this.cellBuf,l=this.tmpBox,u=this.frustum,d=a||{},f=0;for(let a=d.nx?0:-t;a<=(d.px?0:t);a++){if(n===0&&a*r<0)continue;let p=Math.abs(a);for(let m=d.ny?0:-t+p;m<=(d.py?0:t-p);m++){if(n===1&&m*r<0)continue;let h=Math.abs(m);for(let g=d.nz?0:-(t-p-h);g<=(d.pz?0:t-p-h);g++){if(n===2&&g*r<0)continue;let t=e.x+a*o,d=e.y+m*o,p=e.z+g*o;if(l.min.set(t-s,d-s,p-s),l.max.set(t+s,d+s,p+s),!u.intersectsBox(l))continue;let h=i(a,m,g);if(h<=.002)continue;if(f>=24e3)return f;let _=f*4;c[_]=a,c[_+1]=m,c[_+2]=g,c[_+3]=h,f++}}}return f}loop(){if(requestAnimationFrame(()=>this.loop()),this.paused){this.clock.getDelta();return}let e=Math.min(this.clock.getDelta(),.1),t=this.clock.elapsedTime;this.uniforms.uTime.value=t,this.move(e),this.camera.updateMatrixWorld(),this.projView.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse),this.frustum.setFromProjectionMatrix(this.projView);let n=this.L,i=n/2,a=this.budgetDepth(Z.depth),o=[],s=Z.previewRange,c=this.roomAt(this.coord);for(let e=0;e<3;e++){let t=e===0?this.pos.x:e===1?this.pos.y:this.pos.z;for(let n of[1,-1]){if(c.solid&&c.solid[(n>0?`p`:`n`)+`xyz`[e]])continue;let r=i-t*n;if(s>0&&r<s){let t=1-r/s;o.push({axis:e,sign:n,a:Z.previewStrength*t*t*(3-2*t)})}}}let l=new Map;c.setOrigin(new r(0,0,0));let u=()=>1,d=0;if(c.ready){let e=this.collectCells(c.roomUniforms.uOrigin.value,a,-1,0,u,c.solid);c.setCells(this.cellBuf,e),d+=e,c.update(t)}this.drawDepth=a;let f=1,p=new Set([this.key(this.coord)]);for(let e of o){let i=this.coord.slice();i[e.axis]+=e.sign;let o=this.roomAt(i);p.add(this.key(i));let s=new r(0,0,0);if(s.setComponent(e.axis,e.sign*n),o.setOrigin(s),o.ready){let n=this.collectCells(s,a,e.axis,e.sign,()=>1,o.solid);o.setCells(this.cellBuf,n),d+=n,o.update(t)}l.set(this.key(i),{recipe:o.spec.sound||`silence`,level:e.a*.9}),f=Math.min(f,1-e.a*.9)}l.set(this.key(this.coord),{recipe:c.spec.sound||`silence`,level:f});for(let e=0;e<3;e++)for(let t of[1,-1]){let n=this.coord.slice();n[e]+=t,this.roomAt(n)}for(let[e,t]of this.rooms)!p.has(e)&&t.visible&&t.setCells(this.cellBuf,0);this.sound.update(l);let m=[];for(let e of o){let t=this.coord.slice();t[e.axis]+=e.sign;let n=this.rooms.get(this.key(t));n&&n.ready&&m.push(n)}for(let e of m)e.group.visible=!1;this.renderer.setRenderTarget(this.mainRT),this.renderer.render(this.scene,this.camera);let h=this.compMat.uniforms.uFace.value;if(h.fill(0),m.length){c.group.visible=!1;for(let e of m)e.group.visible=e.visible;for(let e of o)h[e.axis*2+(e.sign>0?0:1)]=e.a;this.renderer.setRenderTarget(this.prevRT),this.renderer.render(this.scene,this.camera),c.group.visible=c.visible}this.compMat.uniforms.uInvPV.value.copy(this.projView).invert(),this.compMat.uniforms.uCam.value.copy(this.camera.position),this.compMat.uniforms.uHalf.value=i,this.renderer.setRenderTarget(null),this.renderer.render(this.compScene,this.compCam);let g=1/Math.max(e,.001);if(this.fpsAvg+=(g-this.fpsAvg)*.05,this.lookEase<1&&(this.lookEase=Math.min(1,this.lookEase+e*.8),this.applyLook(this.lookEase)),Z.autoDepth&&t-this.lastAuto>.5){let e=this.roomAt(this.coord),n=e.ready&&e.drawnTris>.5*Z.triBudget*1e6*this.budgetScale;this.fpsAvg<45?(!n&&Z.pixelRatio>1?(Z.pixelRatio=Math.max(1,Z.pixelRatio-.25),this.setPixelRatio()):this.budgetScale=Math.max(.15,this.budgetScale*(this.fpsAvg<28?.6:.8)),this.lastAuto=t):this.fpsAvg>57&&t-this.lastAuto>2.5&&(this.budgetScale<1?this.budgetScale=Math.min(1,this.budgetScale*1.25):Z.pixelRatio<this.prCeiling&&(Z.pixelRatio=Math.min(this.prCeiling,Z.pixelRatio+.25),this.setPixelRatio()),this.lastAuto=t),this.gui.controllersRecursive().forEach(e=>{e.property===`pixelRatio`&&e.updateDisplay()})}if(Z.showHud&&(this.frameCount=(this.frameCount||0)+1)%10==0){let e=c.spec;this.hud.innerHTML=`<b>${e.name}</b> &nbsp; room ${this.coord.join(`, `)}<br>${d} rooms drawn · ${this.drawDepth} bounces · ${Math.round(this.fpsAvg)} fps · ${(c.triangles/1e3).toFixed(0)}k tris / copy`}}};