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
(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[732],{6732:function(e){e.exports=function(){"use strict";class e{constructor(){}findPaperContour(e){let t=new cv.Mat;cv.Canny(e,t,50,200);let c=new cv.Mat;cv.GaussianBlur(t,c,new cv.Size(3,3),0,0,cv.BORDER_DEFAULT);let n=new cv.Mat;cv.threshold(c,n,0,255,cv.THRESH_OTSU);let r=new cv.MatVector,l=new cv.Mat;cv.findContours(n,r,l,cv.RETR_CCOMP,cv.CHAIN_APPROX_SIMPLE);let a=0,o=-1;for(let e=0;e<r.size();++e){let t=cv.contourArea(r.get(e));t>a&&(a=t,o=e)}let s=o>=0?r.get(o):null;return t.delete(),c.delete(),n.delete(),r.delete(),l.delete(),s}highlightPaper(e,t){(t=t||{}).color=t.color||"orange",t.thickness=t.thickness||10;let c=document.createElement("canvas"),n=c.getContext("2d"),r=cv.imread(e),l=this.findPaperContour(r);if(cv.imshow(c,r),l){let{topLeftCorner:e,topRightCorner:c,bottomLeftCorner:a,bottomRightCorner:o}=this.getCornerPoints(l,r);e&&c&&a&&o&&(n.strokeStyle=t.color,n.lineWidth=t.thickness,n.beginPath(),n.moveTo(...Object.values(e)),n.lineTo(...Object.values(c)),n.lineTo(...Object.values(o)),n.lineTo(...Object.values(a)),n.lineTo(...Object.values(e)),n.stroke())}return r.delete(),c}extractPaper(e,t,c,n){let r=document.createElement("canvas"),l=cv.imread(e),a=this.findPaperContour(l);if(null==a)return null;let{topLeftCorner:o,topRightCorner:s,bottomLeftCorner:v,bottomRightCorner:i}=n||this.getCornerPoints(a,l),u=new cv.Mat,d=new cv.Size(t,c),h=cv.matFromArray(4,1,cv.CV_32FC2,[o.x,o.y,s.x,s.y,v.x,v.y,i.x,i.y]),y=cv.matFromArray(4,1,cv.CV_32FC2,[0,0,t,0,0,c,t,c]),C=cv.getPerspectiveTransform(h,y);return cv.warpPerspective(l,u,C,d,cv.INTER_LINEAR,cv.BORDER_CONSTANT,new cv.Scalar),cv.imshow(r,u),l.delete(),u.delete(),r}getCornerPoints(e){let t,c,n,r,l=cv.minAreaRect(e).center,a=0,o=0,s=0,v=0;for(let i=0;i<e.data32S.length;i+=2){let u={x:e.data32S[i],y:e.data32S[i+1]},d=Math.hypot(u.x-l.x,u.y-l.y);u.x<l.x&&u.y<l.y?d>a&&(t=u,a=d):u.x>l.x&&u.y<l.y?d>o&&(c=u,o=d):u.x<l.x&&u.y>l.y?d>s&&(n=u,s=d):u.x>l.x&&u.y>l.y&&d>v&&(r=u,v=d)}return{topLeftCorner:t,topRightCorner:c,bottomLeftCorner:n,bottomRightCorner:r}}}return e}()}}]);