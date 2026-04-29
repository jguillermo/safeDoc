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
"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[408],{9408:(o,e,r)=>{let t;r.d(e,{loadOpenCV:()=>a,waitForOpenCV:()=>i});let n=new Promise(o=>{t=o}),c=!1;function a(){return new Promise((o,e)=>{if(window.cv&&c)return void o();window.Module={onRuntimeInitialized:()=>{c=!0,t(!0),o()}},window.cv||(async()=>{for(let o of["https://docs.opencv.org/4.8.0/opencv.js","/opencv/opencv.js"])try{await function(o){return new Promise((e,r)=>{let t=document.createElement("script");t.src=o,t.async=!0,t.type="text/javascript",t.onerror=()=>{r(Error("Failed to load script from ".concat(o)))};let n=setTimeout(()=>{t.remove(),r(Error("Timeout loading script from ".concat(o)))},3e4);t.onload=()=>{clearTimeout(n),e()},document.body.appendChild(t)})}(o);return}catch(e){console.warn("[OpenCV] Failed to load from ".concat(o,":"),e)}throw Error("Failed to load OpenCV.js from all sources")})().catch(e)})}async function i(){if(c)return!0;try{return await a(),await n}catch(o){throw console.error("Error loading OpenCV:",o),o}}}}]);