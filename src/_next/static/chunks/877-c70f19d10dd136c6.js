/*!
 * Copyright © 2026 Bytelantic, Inc. All Rights Reserved.
 *
 * This code is proprietary and confidential. Unauthorized copying, modification, distribution,
 * or hosting of this code, in whole or in part, is strictly prohibited.
 *
 * Any unauthorized use may result in severe civil and criminal penalties,
 * and will be prosecuted to the maximum extent possible under the law.
 *
 * Access to this source code is permitted solely for its intended use within Bytelantic, Inc.
 * Any other use, including but not limited to reverse engineering, decompilation,
 * or redistribution, is strictly forbidden.
 *
 * If you obtained this code without explicit authorization, you are in violation of Bytelantic, Inc.'s
 * intellectual property rights and must cease usage immediately.
 */
"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[877],{6877:(e,t,o)=>{async function r(e,t){let o=document.createElement("canvas");return o.width=e,o.height=t,o}async function i(){return ImageData}async function n(e){let{Application:t}=await Promise.all([o.e(32),o.e(704)]).then(o.bind(o,7704));return new t(e)}async function a(){let e=await Promise.all([o.e(32),o.e(704)]).then(o.bind(o,7704)),t=e.RenderTexture;if(!t&&((t=e.default?.RenderTexture)||!e.Texture||(t=e.Texture.RenderTexture||e.Texture.renderTexture),!t))try{t=(await o.e(32).then(o.bind(o,3032))).RenderTexture}catch{}if(!t)throw Error("RenderTexture not available in browser environment. This is a known PIXI.js v7 browser build issue.");return{Assets:e.Assets,Container:e.Container,Filter:e.Filter,Graphics:e.Graphics,Sprite:e.Sprite,Text:e.Text,Texture:e.Texture,RenderTexture:t,BLEND_MODES:e.BLEND_MODES,ColorMatrixFilter:e.ColorMatrixFilter,TextStyle:e.TextStyle,Point:e.Point}}async function s(){let{BulgePinchFilter:e}=await Promise.all([o.e(32),o.e(192)]).then(o.bind(o,192));return{BulgePinchFilter:e}}async function l(){return(await o.e(482).then(o.t.bind(o,4482,19))).default}function d(){return crypto.getRandomValues(new Uint32Array(1))[0]/0x100000000}async function c(){let e=Array(512),t=Array(256);for(let e=0;e<256;e++)t[e]=e;for(let e=255;e>0;e--){let o=Math.floor(d()*(e+1));[t[e],t[o]]=[t[o],t[e]]}for(let o=0;o<512;o++)e[o]=t[255&o];return e}o.d(t,{applyWatermark:()=>v,isWebGLSupported:()=>S});class u{static async generateWaves(e,t,o,r,i){let n=[];for(let a=0;a<e;a++)n.push({period:t+d()*(o-t),phase:2*d()*Math.PI,amplitude:r+d()*(i-r),weight:.5+.5*d()});return n}static getYAtX(e,t,o,r){let i=(e-t)/(o-t),n=0,a=0;for(let e of r)n+=Math.sin(2*Math.PI*i/e.period+e.phase)*e.amplitude*e.weight,a+=e.weight;return a>0?n/a:0}}var h=o(5704);class g{static setDebugMode(e){g.debugMode=e}static shouldLog(){return"true"===h.env.SAFERLAYER_DEBUG}static start(e){g.debugMode&&(g.metrics[e]={duration:0,startTime:performance.now()},console.log(`⏱️  Starting: ${e}`))}static end(e){if(!g.debugMode)return 0;let t=g.metrics[e];if(!t||!t.startTime)return console.warn(`⚠️  Timer '${e}' was not started`),0;let o=performance.now()-t.startTime;return t.duration=o,delete t.startTime,console.log(`✅ Completed: ${e} (${o.toFixed(2)}ms)`),o}static getMetrics(){return{...g.metrics}}static printSummary(){if(!g.debugMode)return;console.log("\n\uD83D\uDCCA TIMING SUMMARY:"),console.log("==================");let e=Object.entries(g.metrics).filter(([e,t])=>t.duration>0).sort(([e,t],[o,r])=>r.duration-t.duration),t=e.reduce((e,[t,o])=>e+o.duration,0);e.forEach(([e,o])=>{let r=(o.duration/t*100).toFixed(1);console.log(`${e.padEnd(25)} ${o.duration.toFixed(2).padStart(8)}ms (${r}%)`)}),console.log(`${"TOTAL".padEnd(25)} ${t.toFixed(2).padStart(8)}ms (100.0%)`),console.log("==================\n")}}g.metrics={},g.debugMode=!0;class m{constructor(e){this.name="Background",this.color=e}generate(e,t,o){g.start("Background Transform");let r=new t.Container,i=new t.Graphics;return i.beginFill(this.color),i.drawRect(0,0,e.screen.width,e.screen.height),i.endFill(),r.addChild(i),g.end("Background Transform"),r}}class x{constructor(e,t,o,r,i){this.name="Bottom Text",this.watermark=e,this.callToAction=t,this.version=o,this.borderSize=r,this.bottomBorderSize=i}generate(e,t,o){g.start("Bottom Text Transform");let r=new t.Container,i=e.screen.width-2*this.borderSize,n=new t.TextStyle({fontFamily:this.watermark.fontFamily,fontSize:this.watermark.fontSize,fill:this.watermark.color,stroke:this.watermark.stroke?.color||0,strokeThickness:this.watermark.stroke?.width||0,wordWrap:!0,wordWrapWidth:i,lineHeight:1.1*this.watermark.fontSize}),a=new t.Text(this.watermark.text,n);a.position.set(this.borderSize,e.screen.height-this.bottomBorderSize+this.borderSize/2),r.addChild(a);let s=new t.TextStyle({fontFamily:this.callToAction.fontFamily,fontSize:this.callToAction.fontSize,fill:this.callToAction.color,stroke:this.callToAction.stroke?.color||0,strokeThickness:this.callToAction.stroke?.width||0}),l=new t.Text(this.callToAction.text,s);l.position.set(this.borderSize,e.screen.height-this.borderSize-this.callToAction.fontSize),r.addChild(l);let d=new t.TextStyle({fontFamily:this.version.fontFamily,fontSize:this.version.fontSize,fill:this.version.color,align:"right",stroke:this.version.stroke?.color||0,strokeThickness:this.version.stroke?.width||0}),c=new t.Text(this.version.text,d);return c.position.set(e.screen.width-this.borderSize,e.screen.height-this.borderSize-this.version.fontSize),c.anchor.set(1,0),r.addChild(c),g.end("Bottom Text Transform"),r}}class f{constructor(e,t,o){this.name="Document",this.image=e,this.scale=t,this.borderSize=o}async generate(e,t,o,r){g.start("Document Transform");let i=new t.Container;g.start("Document Transform - Canvas Creation");let n=await r(this.image.width,this.image.height,o),a=n.getContext("2d");if(!a)throw Error("Failed to get 2D context from image canvas");g.end("Document Transform - Canvas Creation"),g.start("Document Transform - Image Drawing"),a.drawImage(this.image,0,0),g.end("Document Transform - Image Drawing"),g.start("Document Transform - Texture Loading");let s=n.toDataURL(),l=await t.Assets.load(s);g.end("Document Transform - Texture Loading"),g.start("Document Transform - Sprite Creation");let d=new t.Sprite(l);return d.scale.set(this.scale),d.position.set(this.borderSize,this.borderSize),i.addChild(d),g.end("Document Transform - Sprite Creation"),g.end("Document Transform"),{container:i,assetUrl:s}}}class p{constructor(e,t){this.name="Wavy Text",this.characterTextCache=new Map,this.text=e,this.blendMode=t}getCharacterText(e,t){let o=`${e}_${this.text.fontFamily}_${this.text.fontSize}_${this.text.color}`;if(!this.characterTextCache.has(o)){let r=new t.Text(e,new t.TextStyle({fontFamily:this.text.fontFamily,fontSize:this.text.fontSize,fill:this.text.color})),i=r.width,n=r.height;this.characterTextCache.set(o,r),g.shouldLog()&&console.log(`[WavyText] Cached new character: "${e}" (${this.characterTextCache.size} total cached) - ${i}x${n}`)}return this.characterTextCache.get(o)}clearTextCache(){for(let e of this.characterTextCache.values())e&&e.destroy&&e.destroy({children:!0,texture:!0,baseTexture:!0});this.characterTextCache.clear(),g.shouldLog()&&console.log("[GPU Cleanup] Cleared character texture cache (our own Text objects - safe to destroy)")}clearCache(){this.clearTextCache()}async generate(e,t,o,r,i){g.start("Wavy Text Transform");let{width:n,height:a}=e.screen,s=Math.sqrt(n*n+a*a),l=.6*this.text.fontSize;g.start("Wavy Text - Wave Generation");let d=await r.generateWaves(2,1/6,1/12,l,3*l,o);g.end("Wavy Text - Wave Generation");let c=(e,t,o)=>{let i=r.getYAtX(e-1,t,o,d);return Math.atan((r.getYAtX(e+1,t,o,d)-i)/2)};g.start("Wavy Text - Text Layout Computation");let u=this.text.fontSize,h=2*Math.ceil(s/u),m=this.text.text.toUpperCase(),x=new t.Container;g.end("Wavy Text - Text Layout Computation"),g.start("Wavy Text - Character Rendering");let f=Math.max(n,a),p=.1*f,T=.1*f,w=p+T,C={minX:-f/2-w,maxX:f/2+w,minY:-f/2-w,maxY:f/2+w};g.shouldLog()&&(console.log(`[WavyText] Processing text: "${m}" with ${h} lines`),console.log(`[WavyText] Buffer calculation: rotation=${p.toFixed(1)}px + bulge=${T.toFixed(1)}px = total=${w.toFixed(1)}px`),console.log("[WavyText] Visible bounds:",C));let b=0,y=0,v=0;for(let e=0;e<h;e++){let o=new t.Container,i=e*u-s/2,n=e%2*(.5*this.text.fontSize),a=-s/2,l=1.5*s;if(i+this.text.fontSize<C.minY||i-this.text.fontSize>C.maxY){y+=Math.ceil(1.5*s/(.6*this.text.fontSize));continue}let h=Math.ceil(1.5*s/(.6*this.text.fontSize)),f="";for(;f.length<h;)f+=m+" ⁘ ";if(e>0){let t=4*e%f.length;f=f.slice(t)+f.slice(0,t)}for(let e=0;e<f.length;e++){let s=f[e],u=" "===s?.25:1,h=a+n+e*this.text.fontSize*u*.6;if(h<C.minX||h>C.maxX){y++;continue}let m=i+r.getYAtX(h,a,l,d);if(m<C.minY||m>C.maxY){y++;continue}let x=c(h,a,l),p=`${s}_${this.text.fontFamily}_${this.text.fontSize}_${this.text.color}`,T=!this.characterTextCache.has(p),w=this.getCharacterText(s,t),S=new t.Sprite(w.texture);g.shouldLog()&&b<5&&console.log(`[WavyText] Character "${s}" texture:`,{valid:w.texture.valid,width:w.texture.width,height:w.texture.height,baseTexture:!!w.texture.baseTexture}),T&&v++,S.anchor.set(.5,.5),S.position.set(h,m),S.rotation=x,o.addChild(S),b++}x.addChild(o)}g.end("Wavy Text - Character Rendering"),g.start("Wavy Text - Final Positioning"),x.position.set(n/2,a/2);let S=Math.PI/2,B=-Math.PI/2,M=B+i()*(S-B);if(x.rotation=M,this.blendMode&&(x.blendMode=this.blendMode),g.end("Wavy Text - Final Positioning"),g.shouldLog()){let e=b>0?Math.round((1-v/b)*100):0;console.log(`[WavyText] Generated ${b} chars using ${v} unique textures (${e}% memory reduction)`),console.log(`[WavyText] Culled ${y} chars due to bounds optimization`),console.log(`[WavyText] Text cache size: ${this.characterTextCache.size}`)}return g.end("Wavy Text Transform"),{container:x,coordinateInfo:{diagonal:s,rotation:M,width:n,height:a}}}}class T{constructor(e=200,t=400,o=300,r=!1,i,n){this.name="Multi-Bulge Distort",this.minBulgeRadius=e,this.maxBulgeRadius=t,this.minDistance=o,this.debugCenters=r,this.bulgeLimit=i,this.fixedBulgeStrength=n}setTextContainerInfo(e,t,o,r){this.textContainerInfo={diagonal:e,rotation:t,screenWidth:o,screenHeight:r}}async generate(e,t,o,r,i,n,a){g.start("Multi-Bulge Distort Filter");let{width:s,height:l}=e.screen,d=s,c=l,u=!1;if(this.textContainerInfo){let{diagonal:e}=this.textContainerInfo;d=1.5*e,c=e,u=!0,g.shouldLog()&&console.log(`[MultiBulgeFilter] 🎯 Using text container coordinate space: ${d}x${c} (diagonal: ${e})`)}else g.shouldLog()&&console.log(`[MultiBulgeFilter] ⚠️  Falling back to screen coordinate space: ${d}x${c}`);g.start("Multi-Bulge Distort - Poisson Disk Loading");let h=await r();g.end("Multi-Bulge Distort - Poisson Disk Loading"),g.start("Multi-Bulge Distort - Poisson Disk Sampling");let m=new h({shape:[d,c],minDistance:this.minDistance,tries:10}).fill().map(([e,t])=>({x:e,y:t,radius:this.minBulgeRadius+a()*(this.maxBulgeRadius-this.minBulgeRadius),strength:void 0!==this.fixedBulgeStrength?this.fixedBulgeStrength:.1+.30000000000000004*a()})),x=u?m.map(e=>({...e,x:e.x-d/2,y:e.y-c/2})):m;g.end("Multi-Bulge Distort - Poisson Disk Sampling"),void 0!==this.fixedBulgeStrength&&g.shouldLog()&&console.log(`[MultiBulgeFilter] 🔧 Using fixed strength: ${this.fixedBulgeStrength} for all ${x.length} bulges`),this.debugCenters&&g.shouldLog()&&console.log(`[MultiBulgeFilter] 🎯 SHADER DEBUG MODE: Will render ${x.length} bulges with debug visualization in shader`),g.start("Multi-Bulge Distort - Filter Creation");let f=x;this.bulgeLimit&&this.bulgeLimit>0?(f=x.slice(0,this.bulgeLimit),g.shouldLog()&&console.log(`[MultiBulgeFilter] 🔢 Bulge limit applied: using ${this.bulgeLimit} bulges out of ${x.length}`)):g.shouldLog()&&console.log(`[MultiBulgeFilter] Generated ${x.length} bulges, using all of them`);class p extends t.Filter{constructor(e,t,o,r=!1){let i=e.length,n=`
            attribute vec2 aVertexPosition;
            attribute vec2 aTextureCoord;
            
            uniform mat3 projectionMatrix;
            
            varying vec2 vTextureCoord;
            
            void main(void) {
                gl_Position = vec4((projectionMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
                vTextureCoord = aTextureCoord;
            }
        `,a=`#define NUM_BULGES ${i}
            #ifdef GL_FRAGMENT_PRECISION_HIGH
            precision highp float;
            #else
            precision mediump float;
            #endif
            
            uniform sampler2D uSampler;
            uniform vec4 filterArea;
            uniform vec4 filterClamp;
            uniform vec2 dimensions;
            
            // Packed bulge data - .xy = centre in UV space, .z = radius (px), .w = strength (-1...1)
            uniform vec4 uBulge[NUM_BULGES];
            
            // Debug mode controls
            uniform int debugMode; // 0 = normal distortion, 1 = debug visualization
            uniform vec3 debugColor; // Color for debug circles (cyan)
            
            varying vec2 vTextureCoord;
            
            void main() {
                vec2 coord = vTextureCoord * filterArea.xy;
                
                if (debugMode == 1) {
                    // Debug visualization mode
                    vec4 color = texture2D(uSampler, vTextureCoord);
                    
                    // Draw debug circles and strength indicators for each bulge
                    for (int i = 0; i < NUM_BULGES; ++i) {
                        vec4 b = uBulge[i];
                        vec2 center = b.xy;
                        float radius = b.z;
                        float strength = b.w;
                        
                        vec2 centerPx = center * dimensions.xy;
                        float distance = length(coord - centerPx);
                        
                        // Draw circle outline (5px thick)
                        if (abs(distance - radius) < 5.0) {
                            color.rgb = debugColor;
                        }
                        
                        // Draw center dot (8px radius)
                        if (distance < 8.0) {
                            color.rgb = debugColor;
                        }
                        
                        // Draw strength indicator as inner circle intensity
                        // Strength 0.0-1.0 maps to inner circle radius 10-40px
                        float strengthRadius = 10.0 + strength * 30.0;
                        if (distance < strengthRadius && distance > strengthRadius - 3.0) {
                            // Use strength to modulate color intensity
                            color.rgb = mix(color.rgb, debugColor, strength * 0.7);
                        }
                    }
                    
                    gl_FragColor = color;
                } else {
                    // Normal distortion mode
                    // Apply all bulges in sequence - each one modifies the coordinate
                    for (int i = 0; i < NUM_BULGES; ++i) {
                        vec4 b = uBulge[i];
                        vec2 center = b.xy;
                        float radius = b.z;
                        float strength = b.w;
                        
                        // Translate coordinate to center at bulge position
                        coord -= center * dimensions.xy;
                        float distance = length(coord);
                        
                        // Apply bulge effect (same logic as original BulgePinchFilter)
                        if (distance < radius) {
                            float percent = distance / radius;
                            if (strength < 0.0) {
                                coord *= mix(1.0, smoothstep(0.0, radius / distance, percent), strength * 0.75);
                            } else {
                                coord *= mix(1.0, pow(percent, 1.0 + strength * 0.75) * radius / distance, 1.0 - percent);
                            }
                        }
                        
                        // Translate back from center
                        coord += center * dimensions.xy;
                    }
                    
                    coord /= filterArea.xy;
                    vec2 uv = coord;
                    
                    // Discard samples that fall outside the sprite’s UV rectangle
                    bool outside = any(lessThan(uv, filterClamp.xy)) ||
                                   any(greaterThan(uv, filterClamp.zw));
                    if (outside) {
                        gl_FragColor = vec4(0.0);
                        return;
                    }
                    
                    vec4 color = texture2D(uSampler, uv);
                    gl_FragColor = color;
                }
            }
        `,s=new Float32Array(4*i);e.forEach((e,r)=>{s.set([(e.x+.5*t)/t,(e.y+.5*o)/o,e.radius,e.strength],4*r)}),super(n,a,{uBulge:s,dimensions:[t,o],debugMode:+!!r,debugColor:[0,1,1],filterClamp:[0,0,1,1]}),this.autoFit=!1}}let T=new p(f,u?d:s,u?c:l,this.debugCenters);return g.end("Multi-Bulge Distort - Filter Creation"),g.end("Multi-Bulge Distort Filter"),[T]}}class w{constructor(e="white",t=3){this.name="Isoline",this.permutationTable=[],this.color=e,this.width=t}async generate(e,t,o,r){g.start("Isoline Transform"),g.start("Isoline - Permutation Table Generation"),this.permutationTable=await r(o),g.end("Isoline - Permutation Table Generation");let{width:i,height:n}=e.screen,a=new t.Container;g.start("Isoline - Graphics Creation");let s=this.createIsolines(i,n,t);return g.end("Isoline - Graphics Creation"),a.addChild(s),g.end("Isoline Transform"),a}createIsolines(e,t,o){g.start("Isoline - Noise Field Generation");let r=new o.Graphics,i=Math.ceil(Math.max(e,t)/30),n=1.2/Math.max(e,t),a=[];for(let o=0;o<e;o++){a[o]=[];for(let e=0;e<t;e++){let t;t=0+ +this.noise(o*n,e*n)+.7*this.noise(o*n*2,e*n*2)+.5*this.noise(o*n*4,e*n*4)+.3*this.noise(o*n*8,e*n*8),a[o][e]=t}}g.end("Isoline - Noise Field Generation"),g.start("Isoline - Noise Normalization");let s=1/0,l=-1/0;for(let o=0;o<e;o++)for(let e=0;e<t;e++)s=Math.min(s,a[o][e]),l=Math.max(l,a[o][e]);for(let o=0;o<e;o++)for(let e=0;e<t;e++)a[o][e]=(a[o][e]-s)/(l-s);g.end("Isoline - Noise Normalization"),g.start("Isoline - Contour Generation"),r.lineStyle(this.width,this.color);for(let o=0;o<=i;o++){let n=o/i;for(let o=0;o<e-1;o++)for(let e=0;e<t-1;e++){let t=[+(a[o][e]>=n),+(a[o+1][e]>=n),+(a[o+1][e+1]>=n),+(a[o][e+1]>=n)],i=[];if(t[0]!==t[3]){let t=(n-a[o][e])/(a[o][e+1]-a[o][e]);i.push([o,e+t])}if(t[1]!==t[2]){let t=(n-a[o+1][e])/(a[o+1][e+1]-a[o+1][e]);i.push([o+1,e+t])}if(t[0]!==t[1]){let t=(n-a[o][e])/(a[o+1][e]-a[o][e]);i.push([o+t,e])}if(t[3]!==t[2]){let t=(n-a[o][e+1])/(a[o+1][e+1]-a[o][e+1]);i.push([o+t,e+1])}2===i.length&&(r.moveTo(i[0][0],i[0][1]),r.lineTo(i[1][0],i[1][1]))}}return g.end("Isoline - Contour Generation"),r}noise(e,t){let o=255&Math.floor(e),r=255&Math.floor(t),i=e-Math.floor(e),n=t-Math.floor(t),a=this.permutationTable,s=a[a[o]+r],l=a[a[o]+r+1],d=a[a[o+1]+r],c=a[a[o+1]+r+1],u=this.fade(i),h=this.fade(n);return .5*this.lerp(this.lerp(this.grad(s,i,n),this.grad(d,i-1,n),u),this.lerp(this.grad(l,i,n-1),this.grad(c,i-1,n-1),u),h)+.5}fade(e){return e*e*e*(e*(6*e-15)+10)}lerp(e,t,o){return e+o*(t-e)}grad(e,t,o){let r=15&e,i=r<8?t:o,n=r<4?o:12===r||14===r?t:0;return((1&r)==0?i:-i)+((2&r)==0?n:-n)}}class C{constructor(e={}){this.options=e,this.name="Trial Overlay"}generate(e,t,o){g.start("Trial Overlay Transform");let r=new t.Container,i=this.options.text??"TRIAL \xb7 REJECT SENDER \xb7",n=new t.TextStyle({fontFamily:"Arial",fontSize:this.options.fontSize??50,fontWeight:"bold",fill:this.options.color??"#E57B83",stroke:"black",strokeThickness:4}),a=new t.Text(i,n),s=a.width,l=a.height;a.destroy();let d=this.options.gapX??30,c=this.options.gapY??5,u=s+d,h=l+c,m=e.screen.width,x=e.screen.height,f=1.5*Math.hypot(m,x),p=Math.ceil(f/h),T=Math.ceil(f/u)+1,w=-(T*u)/2,C=-(p*h)/2;for(let e=0;e<p;e++)for(let o=0;o<T;o++){let a=new t.Text(i,n);a.anchor.set(.5,.5);let s=w+o*u,l=C+e*h;e%2!=0&&(s+=u/2),a.position.set(s,l),r.addChild(a)}return r.position.set(m/2,x/2),r.rotation=this.options.rotation??-Math.PI/6,r.alpha=this.options.alpha??.25,r.cacheAsBitmap=!0,g.end("Trial Overlay Transform"),r}}async function b(e,t,o,r,i=20,n=110,a=1e3,s,l,d){let c=d?.debug!==void 0?d.debug:g.shouldLog();g.setDebugMode(c),g.start("\uD83D\uDE80 TOTAL WATERMARK GENERATION"),g.start("Initialization & Setup");let u=await l.loadPixiAssets(s);await u.Assets.init({});let h=`
        precision mediump float;
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;   // watermark glyphs
        uniform sampler2D uBackdrop;  // prerendered scene

        void main() {
            vec4 wm = texture2D(uSampler, vTextureCoord);
            if (wm.a == 0.0) discard;

            vec3 bg = texture2D(uBackdrop, vTextureCoord).rgb;
            float L = dot(bg, vec3(0.299, 0.587, 0.114));
            vec3 tgt = (L > 0.5) ? vec3(0.0) : vec3(1.0);

            gl_FragColor = vec4(mix(bg, tgt, wm.a), 1.0);
        }
    `;class y extends u.Filter{constructor(e){super(void 0,h,{uBackdrop:e})}}let v=a/Math.max(e.width,e.height),S=e.width*v,B=e.height*v,M=t.trim().replace(/(?:[.,!?;:]|\s+)$/,"").toUpperCase(),D=S+2*i,E=B+i+n,F=await l.createPixiApplication({width:D,height:E,antialias:!0,backgroundColor:0xffffff,autoStart:!0},s);if(g.shouldLog()&&F.renderer){let e=F.renderer.gl?"WEBGL":"CANVAS";if(console.log("[Renderer Info]:"),console.log(`  - Type: ${e}`),F.renderer.gl){let e=F.renderer.gl;console.log(`  - Renderer: ${e.getParameter(e.RENDERER)}`),console.log(`  - Vendor: ${e.getParameter(e.VENDOR)}`),console.log(`  - WebGL Version: ${e.getParameter(e.VERSION)}`),console.log(`  - Max Texture Size: ${e.getParameter(e.MAX_TEXTURE_SIZE)}px`),console.log(`  - Max Viewport Dimensions: ${e.getParameter(e.MAX_VIEWPORT_DIMS)}`),console.log(`  - Max Fragment Uniforms: ${e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS)}`),console.log(`  - Max Vertex Uniforms: ${e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS)}`),console.log(`  - Max Texture Units: ${e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)}`);let t=["OES_texture_float","OES_texture_half_float","WEBGL_lose_context","WEBGL_compressed_texture_s3tc","WEBGL_compressed_texture_etc","WEBGL_compressed_texture_pvrtc"].filter(t=>e.getExtension(t));t.length>0&&console.log(`  - Supported Extensions: ${t.join(", ")}`)}}g.end("Initialization & Setup"),g.start("Base Layer Creation");let R=new m(0xffffff).generate(F,u,s),k=await new f(e,v,i).generate(F,u,s,l.makeCanvas),I=k.container,A=k.assetUrl;for(let e of[R,I])F.stage.addChild(e);let L=[],G=u.RenderTexture.create({width:D,height:E,resolution:1});L.push(G),F.renderer.render(F.stage,{renderTexture:G}),g.end("Base Layer Creation"),g.start("Wavy Text & Distortion Setup");let P=new p({text:M,fontFamily:"Courier New",fontSize:18,color:r}),$=await P.generate(F,u,s,l.CurveGenerator,l.getSecureRandomSync),U=$.container;U.alpha=d?.textAlpha!==void 0?d.textAlpha:.65;let z=$.coordinateInfo;if(g.shouldLog()&&(console.log("[DEBUG] Watermark options received:",JSON.stringify(d,null,2)),console.log("[DEBUG] debugBulgeCenters option:",d?.debugBulgeCenters),console.log("[DEBUG] bulgeLimit option:",d?.bulgeLimit),console.log("[DEBUG] fixedBulgeStrength option:",d?.fixedBulgeStrength),console.log("[DEBUG] minBulgeRadius option:",d?.minBulgeRadius),console.log("[DEBUG] maxBulgeRadius option:",d?.maxBulgeRadius),console.log("[DEBUG] minBulgeDistance option:",d?.minBulgeDistance),console.log("[DEBUG] skipBulgeFilter option:",d?.skipBulgeFilter),console.log("[DEBUG] skipIsolines option:",d?.skipIsolines),console.log("[DEBUG] textAlpha option:",d?.textAlpha)),d?.skipBulgeFilter)console.log(`[DEBUG] 🚫 Bulge filters skipped via option`),U.filters=[new y(G)],F.stage.addChild(U);else{let e=new T(d?.minBulgeRadius||200,d?.maxBulgeRadius||400,d?.minBulgeDistance||300,d?.debugBulgeCenters||!1,d?.bulgeLimit,d?.fixedBulgeStrength);e.setTextContainerInfo(z.diagonal,z.rotation,z.width,z.height);let t=await e.generate(F,u,s,l.loadPoissonDiskSampling,l.loadPixiFilters,l.loadPixiAssets,l.getSecureRandomSync),o=new y(G),r=u.RenderTexture.create({width:D,height:E});L.push(r),U.filters=t,F.renderer.render(U,{renderTexture:r});let i=new u.Sprite(r);i.alpha=U.alpha,i.filters=[o],F.stage.addChild(i)}g.end("Wavy Text & Distortion Setup"),g.start("Bottom Text Assembly");let _=new x({text:t,fontFamily:"Arial",fontSize:22,color:"black",stroke:{color:"white",width:8}},{text:o,fontFamily:"Instrument Serif",fontSize:24,color:"black",stroke:{color:"white",width:8}},{text:"v1.6.1",fontFamily:"Arial",fontSize:20,color:"#333333",stroke:{color:"white",width:8}},i,n).generate(F,u,s);F.stage.addChild(_),g.end("Bottom Text Assembly"),g.start("First Render to RenderTexture");let W=u.RenderTexture.create({width:D,height:E});L.push(W),F.renderer.render(F.stage,{renderTexture:W}),g.end("First Render to RenderTexture"),g.start("GPU Memory Cleanup"),P.clearCache(),g.shouldLog()&&console.log("[GPU Cleanup] Unloading Assets-managed textures and cleaning up containers...");try{await u.Assets.unload(A),g.shouldLog()&&console.log("[GPU Cleanup] Successfully unloaded document texture asset")}catch(e){g.shouldLog()&&console.warn("[GPU Cleanup] Failed to unload document texture:",e)}let N=[...F.stage.children];F.stage.removeChildren(),N.forEach((e,t)=>{if(e&&e.destroy){let o=e===_;e.destroy({children:!0,texture:o,baseTexture:o}),g.shouldLog()&&t<3&&console.log(`[GPU Cleanup] Cleaned up container ${t+1}/${N.length} (isBottomText=${o})`)}}),g.shouldLog()&&(console.log(`[GPU Cleanup] Cleaned up ${N.length} containers after proper asset unloading`),console.log("[GPU Cleanup] Memory freed: character textures + document texture + container structures")),g.end("GPU Memory Cleanup"),g.start("Isoline Pattern Creation");let O=null;if(d?.skipIsolines?g.shouldLog()&&console.log(`[DEBUG] 🎯 Isoline effect SKIPPED - showing original color watermark`):(O=await new w().generate(F,u,s,l.generatePermutationTable),g.shouldLog()&&console.log("[DEBUG] Isoline pattern created")),g.end("Isoline Pattern Creation"),g.start("Final Composition Assembly"),F.stage.removeChildren(),d?.skipIsolines){let e=new u.Sprite(W);F.stage.addChild(e),g.shouldLog()&&console.log("[DEBUG] Final composition with original color (no B&W or isoline effects)")}else{let e=new u.Sprite(W),t=new u.ColorMatrixFilter;if(t.desaturate(),e.filters=[t],F.stage.addChild(e),O){let e=new u.Sprite(W);e.mask=O,F.stage.addChild(e),F.stage.addChild(O),g.shouldLog()&&console.log("[DEBUG] Final composition with grayscale + color (masked by isolines)")}}if(g.end("Final Composition Assembly"),d?.trialOverlay){g.start("Trial Overlay");let e=new C(d.trialOverlay).generate(F,u,s);F.stage.addChild(e),g.end("Trial Overlay"),g.shouldLog()&&console.log(`[DEBUG] Trial overlay added with text: "${d.trialOverlay.text??"TRIAL \xb7 REJECT SENDER \xb7 "}"`)}g.start("Final Render & Cleanup"),F.renderer.render(F.stage);let X=s.isBrowser?await F.renderer.extract.base64(F.stage):F.renderer.view.toDataURL("image/png");for(let e of L)if(e&&!e.destroyed){if(e.textureCacheIds&&e.textureCacheIds.length>0)for(let t of[...e.textureCacheIds])u.Texture.removeFromCache(t);if(e.baseTexture&&e.baseTexture.textureCacheIds&&e.baseTexture.textureCacheIds.length>0)for(let t of[...e.baseTexture.textureCacheIds])u.BaseTexture.removeFromCache(t);e.destroy(!0)}return g.shouldLog()&&console.log(`[GPU Cleanup] Destroyed ${L.length} RenderTextures`),await F.destroy(!0),g.end("Final Render & Cleanup"),g.end("\uD83D\uDE80 TOTAL WATERMARK GENERATION"),g.printSummary(),X}let y={isBrowser:!0};async function v(e,t,o,h,g=20,m=110,x=1e3,f={}){return b(e,t,o,h,g,m,x,y,{createPixiApplication:n,loadPixiAssets:a,loadPixiFilters:s,loadPoissonDiskSampling:l,makeCanvas:r,getImageDataCtor:i,CurveGenerator:u,getSecureRandomSync:d,generatePermutationTable:c},f)}async function S(){try{return(await Promise.all([o.e(32),o.e(704)]).then(o.bind(o,7704))).utils.isWebGLSupported()}catch(e){return console.warn("Failed to check WebGL support:",e),!1}}}}]);