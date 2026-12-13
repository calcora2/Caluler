(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const fmt = n => Math.abs(n) >= 1e7 || (n !== 0 && Math.abs(n) < .0001)
    ? n.toExponential(3) : n.toLocaleString(undefined, { maximumFractionDigits: 3 });
  const num = s => {
    const match = String(s ?? '').replace(/,/g, '').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i);
    return match ? Number(match[0]) : NaN;
  };
  let inputSnapshot = null;
  const input = id => {
    const node = document.getElementById(id);
    return node ? Number(inputSnapshot?.get(node) ?? node.value) : NaN;
  };
  const inputFloat = node => { const value=node ? (inputSnapshot?.get(node) ?? node.value) : ''; return value.trim()!=='' ? parseFloat(value) : NaN; };
  const svgFor = (panel, label, description, viewBox='0 0 360 240') => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'edu-svg'); svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', label);
    const desc = document.createElementNS(NS, 'desc'); desc.textContent = description;
    svg.appendChild(desc); panel.querySelector('.edu-svg-host').appendChild(svg);
    return svg;
  };
  const add = (svg, tag, attrs={}, parent=svg, value) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k,v]) => n.setAttribute(k, v));
    if (value !== undefined) n.textContent = value;
    parent.appendChild(n); return n;
  };
  const txt = (svg, x, y, value, size=12, cls='edu-text', anchor='start', parent=svg, weight=500) =>
    add(svg, 'text', {x,y,'font-size':size,'font-weight':weight,'text-anchor':anchor,class:cls}, parent, value);
  const region = (svg, parent=svg, cls='') => add(svg, 'g', {class:'edu-region '+cls}, parent);
  const setRegion = (node, label, value, color) => {
    if (!node) return;
    node.dataset.eduValue='true'; node.dataset.eduLabel=label; node.dataset.eduValueText=value; node.dataset.eduColor=color;
    node.removeAttribute('title');
    node.setAttribute('tabindex','0'); node.setAttribute('role','img'); node.setAttribute('aria-label',label+': '+value);
  };
  const finite = s => s.every(v => Number.isFinite(v));
  const getBold = result => {
    const cells=Array.from(result.querySelectorAll('.caluler-result-pair-value'));
    const nodes=cells.length?cells:Array.from(result.querySelectorAll('b,strong'));
    return nodes.filter(n=>!n.closest('[data-caluler-export-ui],.caluler-result-actionbar,.caluler-result-toolbar')).map(n=>n.textContent.trim());
  };

  function finalGrade(svg) {
    svg.setAttribute('viewBox','0 0 360 300');
    const defs=add(svg,'defs');
    const gradient=add(svg,'linearGradient',{id:'edu-final-grade-current',x1:'0',x2:'1'},defs);
    add(svg,'stop',{offset:'0%',style:'stop-color:var(--edu-blue)'},gradient);
    add(svg,'stop',{offset:'100%',style:'stop-color:var(--caluler-brand-secondary)'},gradient);
    const barClip=add(svg,'clipPath',{id:'edu-final-grade-bar-clip'},defs);
    add(svg,'rect',{x:28,y:128,width:304,height:26,rx:9},barClip);
    const current=region(svg),exam=region(svg),ruler=region(svg);
    add(svg,'rect',{x:18,y:6,width:324,height:77,rx:15,class:'edu-final-hero-panel'});
    txt(svg,180,25,'REQUIRED ON FINAL EXAM',9,'edu-muted','middle',svg,700);
    const hero=txt(svg,180,56,'—',32,'edu-blue','middle',svg,750);
    hero.dataset.maxWidth='290';
    const status=txt(svg,180,74,'Ready to calculate',10,'edu-muted','middle');
    const currentLabel=txt(svg,28,101,'Current —',11,'edu-text');
    const targetLabel=txt(svg,332,101,'Target —',11,'edu-text','end');
    currentLabel.dataset.maxWidth='145';targetLabel.dataset.maxWidth='145';
    txt(svg,28,119,'WEIGHTED TARGET BREAKDOWN',9,'edu-muted','start',svg,700);
    add(svg,'rect',{x:28,y:128,width:304,height:26,rx:9,class:'edu-final-bar-track'});
    svg.appendChild(current);svg.appendChild(exam);
    current.setAttribute('clip-path','url(#edu-final-grade-bar-clip)');
    exam.setAttribute('clip-path','url(#edu-final-grade-bar-clip)');
    const currentFill=add(svg,'rect',{x:28,y:128,width:0,height:26,fill:'url(#edu-final-grade-current)'},current);
    const examFill=add(svg,'rect',{x:28,y:128,width:0,height:26,class:'edu-final-teal-fill'},exam);
    const currentValue=txt(svg,28,174,'Current —',11,'edu-blue');
    const examValue=txt(svg,332,174,'Exam —',11,'edu-final-teal-text','end');
    const currentMath=txt(svg,28,190,'',9,'edu-muted');
    const examMath=txt(svg,332,190,'',9,'edu-muted','end');
    [currentValue,examValue,currentMath,examMath].forEach(node=>{node.dataset.maxWidth='145';});
    const contributionNote=txt(svg,180,207,'Contributions add to the target',9,'edu-muted','middle');
    txt(svg,28,229,'REQUIRED EXAM SCORE',9,'edu-muted','start',svg,700);
    add(svg,'line',{x1:36,y1:271,x2:324,y2:271,class:'edu-final-rail','stroke-linecap':'round'});
    [0,25,50,75,100].forEach(n=>{const x=36+288*n/100;add(svg,'line',{x1:x,x2:x,y1:266,y2:280,class:'edu-final-tick'});txt(svg,x,295,n+'%',9,'edu-muted','middle');});
    svg.appendChild(ruler);
    const pillStem=add(svg,'line',{x1:36,y1:256,x2:36,y2:260,class:'edu-final-pill-stem'},ruler);
    const pill=add(svg,'rect',{x:28,y:235,width:64,height:21,rx:10.5,class:'edu-final-score-pill'},ruler);
    const pillText=txt(svg,60,249,'—',10,'edu-final-score-text','middle',ruler,700);
    const marker=add(svg,'path',{d:'M 0 0 L -6 -9 L 6 -9 Z',class:'edu-final-marker',visibility:'hidden'},ruler);
    const offLeft=add(svg,'path',{d:'M 22 271 H 8 L 15 264 M 8 271 L 15 278',class:'edu-final-off-arrow',visibility:'hidden'},ruler);
    const offRight=add(svg,'path',{d:'M 338 271 H 352 L 345 264 M 352 271 L 345 278',class:'edu-final-off-arrow',visibility:'hidden'},ruler);
    pillText.dataset.maxWidth='130';
    const scoreText=n=>Math.abs(n)>=1e6?n.toExponential(2)+'%':n.toLocaleString(undefined,{maximumFractionDigits:2})+'%';
    return {
      neutral:{current:0,target:0,weight:0,required:0,exactRequired:0,ready:false},
      initial(){const current=input('current'),weight=input('weight'),target=input('target');if(!finite([current,weight,target])||weight<=0||weight>100)return null;const exactRequired=(target-current*(1-weight/100))/(weight/100);return {current,weight,target,required:exactRequired,exactRequired,ready:true};},
      read(b){const current=input('current'),weight=input('weight'),target=input('target'),required=num(b[0]);if(!finite([current,weight,target,required])||weight<=0||weight>100)return null;const exactRequired=(target-current*(1-weight/100))/(weight/100);return {current,weight,target,required,exactRequired,ready:true};},
      draw(s,done){
        const prior=s.current*(1-s.weight/100),needed=s.exactRequired*s.weight/100;
        const total=prior+needed;
        const stacked=total>0&&prior>=0&&needed>=0;
        const first=stacked?304*prior/total:0;
        const second=stacked?304*needed/total:0;
        currentFill.setAttribute('width',first);examFill.setAttribute('x',28+first);examFill.setAttribute('width',second);
        const low=s.required<0,high=s.required>100;
        const markerX=36+288*clamp(s.required/100,0,1);
        marker.setAttribute('transform','translate('+markerX+' 271)');
        const label=done?(s.ready?(low?'Below 0 · ':high?'Above 100 · ':'')+scoreText(s.required):'—'):pillText.textContent;
        const pillWidth=clamp(label.length*6+18,64,148);
        const pillX=clamp(markerX-pillWidth/2,28,332-pillWidth);
        pill.setAttribute('x',pillX);pill.setAttribute('width',pillWidth);
        pillText.setAttribute('x',pillX+pillWidth/2);
        pillStem.setAttribute('x1',pillX+pillWidth/2);pillStem.setAttribute('x2',markerX);
        offLeft.setAttribute('visibility',low?'visible':'hidden');offRight.setAttribute('visibility',high?'visible':'hidden');
        if(!done)return;
        hero.textContent=s.ready?scoreText(s.required):'—';
        status.textContent=!s.ready?'Ready to calculate':low?'Target already met · below 0%':high?'Target not achievable · above 100%':'Target achievable';
        status.setAttribute('class',low||high?'edu-final-warning':'edu-muted');
        currentLabel.textContent=s.ready?'Current '+fmt(s.current)+'%':'Current —';
        targetLabel.textContent=s.ready?'Target '+fmt(s.target)+'%':'Target —';
        currentValue.textContent=s.ready?'Current · '+fmt(prior)+' pts':'Current —';
        examValue.textContent=s.ready?'Exam · '+fmt(needed)+' pts':'Exam —';
        currentMath.textContent=s.ready?fmt(s.current)+'% × '+fmt(100-s.weight)+'%':'';
        examMath.textContent=s.ready?scoreText(s.exactRequired)+' × '+fmt(s.weight)+'%':'';
        contributionNote.textContent=s.ready&&!stacked?'Signed or zero target · no proportional bar':s.ready?'Weighted contributions total '+fmt(s.target)+'%':'Contributions add to the target';
        pillText.textContent=label;
        pillText.dataset.maxWidth=String(pillWidth-14);
        marker.setAttribute('visibility',s.ready?'visible':'hidden');
        pill.setAttribute('visibility',s.ready?'visible':'hidden');pillText.setAttribute('visibility',s.ready?'visible':'hidden');pillStem.setAttribute('visibility',s.ready?'visible':'hidden');
        if(s.ready){setRegion(current,'Current grade weighted contribution',fmt(prior)+' percentage points','var(--edu-blue)');setRegion(exam,'Required exam weighted contribution',fmt(needed)+' percentage points','var(--edu-final-teal)');setRegion(currentValue,'Current grade weighted contribution',fmt(prior)+' percentage points','var(--edu-blue)');setRegion(examValue,'Required exam weighted contribution',fmt(needed)+' percentage points','var(--edu-final-teal)');setRegion(ruler,'Required exam score',scoreText(s.required)+(low||high?' · off scale':''),'var(--edu-final-amber)');}
      }
    };
  }

  function gradePercentage(svg) {
    svg.setAttribute('viewBox','0 0 360 224');
    const earned=region(svg),remaining=region(svg),scale=region(svg);
    const x=28,w=304,y=138,h=22;
    add(svg,'rect',{x:18,y:6,width:324,height:70,rx:15,class:'edu-score-hero-panel'});
    txt(svg,180,24,'CALCULATED SCORE',9,'edu-muted','middle',svg,700);
    const primary=txt(svg,180,54,'—',29,'edu-score-hero','middle',svg,750);
    const context=txt(svg,180,70,'Calculate to show marks',10,'edu-muted','middle');
    txt(svg,28,94,'EARNED MARKS',9,'edu-muted','start',svg,700);
    add(svg,'rect',{x,y,width:w,height:h,rx:8,class:'edu-score-track'});
    svg.appendChild(earned);svg.appendChild(remaining);
    const barClip=add(svg,'clipPath',{id:'edu-score-bar-clip'},add(svg,'defs'));
    add(svg,'rect',{x,y,width:w,height:h,rx:8},barClip);
    earned.setAttribute('clip-path','url(#edu-score-bar-clip)');remaining.setAttribute('clip-path','url(#edu-score-bar-clip)');
    const fill=add(svg,'rect',{x,y,width:0,height:h,class:'edu-score-earned'},earned);
    const rest=add(svg,'rect',{x,y,width:0,height:h,class:'edu-score-remaining'},remaining);
    txt(svg,x,184,'0%',10,'edu-muted','start');txt(svg,x+w/4,184,'25%',10,'edu-muted','middle');
    txt(svg,x+w/2,184,'50%',10,'edu-muted','middle');txt(svg,x+w*3/4,184,'75%',10,'edu-muted','middle');txt(svg,x+w,184,'100%',10,'edu-muted','end');
    [0,25,50,75,100].forEach(n=>{const tx=x+w*n/100;add(svg,'line',{x1:tx,x2:tx,y1:165,y2:171,class:'edu-score-tick'});});
    svg.appendChild(scale);
    const marker=add(svg,'line',{x1:x,y1:y,x2:x,y2:y+h,class:'edu-score-marker',visibility:'hidden'},scale);
    const arrow=add(svg,'path',{d:'M 0 0 L -6 -8 L 6 -8 Z',class:'edu-score-arrow',visibility:'hidden'},scale);
    const offLeft=add(svg,'path',{d:'M 23 149 H 8 L 15 142 M 8 149 L 15 156',class:'edu-score-offscale',visibility:'hidden'},scale);
    const offRight=add(svg,'path',{d:'M 337 149 H 352 L 345 142 M 352 149 L 345 156',class:'edu-score-offscale',visibility:'hidden'},scale);
    const note=txt(svg,180,208,'Enter marks, then Calculate',10,'edu-muted','middle');
    const scoreText=n=>Math.abs(n)>=1e7?fmt(n)+'%':n.toFixed(2)+'%';
    return {neutral:{ratio:0,earned:0,total:0,pct:0,ready:false},
      initial(){const earned=input('earned'),total=input('total');if(!finite([earned,total])||total<=0)return null;return {ratio:earned/total,earned,total,pct:earned/total*100,ready:true};},
      read(b){const earned=input('earned'),total=input('total'),pct=num(b[0]);if(!finite([earned,total,pct])||total<=0)return null;return {ratio:earned/total,earned,total,pct,ready:true};},
      draw(s,done){
        const inside=s.ratio>=0&&s.ratio<=1,position=clamp(s.ratio,0,1),earnedWidth=s.ready&&inside?w*position:0,remainingWidth=s.ready&&inside?w-earnedWidth:0,markerX=x+w*position;
        fill.setAttribute('width',earnedWidth);rest.setAttribute('x',x+earnedWidth);rest.setAttribute('width',remainingWidth);
        marker.setAttribute('x1',markerX);marker.setAttribute('x2',markerX);arrow.setAttribute('transform','translate('+markerX+' '+y+')');
        const formatted=scoreText(s.pct);
        primary.textContent=s.ready?formatted:'—';context.textContent=s.ready?fmt(s.earned)+' / '+fmt(s.total)+' points':'Calculate to show marks';
        const out=s.ratio<0||s.ratio>1;
        [marker,arrow].forEach(node=>node.setAttribute('visibility',s.ready?'visible':'hidden'));
        offLeft.setAttribute('visibility',s.ratio<0?'visible':'hidden');offRight.setAttribute('visibility',s.ratio>1?'visible':'hidden');
        note.textContent=!s.ready?'Enter marks, then Calculate':s.ratio<0?'Below scale · actual score shown above':s.ratio>1?'Above scale · actual score shown above':'Earned '+fmt(s.earned)+' pts · Remaining '+fmt(s.total-s.earned)+' pts';
        if(!done||!s.ready)return;
        if(s.ratio<0||s.ratio>1){delete earned.dataset.eduValue;delete remaining.dataset.eduValue;earned.removeAttribute('tabindex');remaining.removeAttribute('tabindex');}
        else{setRegion(earned,'Marks earned',fmt(s.earned)+' points','var(--edu-blue)');setRegion(remaining,'Marks remaining',fmt(s.total-s.earned)+' points','var(--edu-score-amber)');}
        setRegion(scale,'Calculated score',formatted+(out?' · off scale':''),'var(--edu-blue)');
      }};
  }

  function weightedGrade(svg) {
    svg.setAttribute('viewBox','0 0 360 232');
    const x=28,width=210;
    const bars=[region(svg),region(svg)];
    txt(svg,x,20,'CONTRIBUTIONS',9,'edu-muted','start',svg,700);
    const scaleLabel=txt(svg,332,20,'Common scale · percentage points',9,'edu-muted','end');scaleLabel.dataset.maxWidth='184';
    const contexts=[],details=[],axes=[];
    const fills=bars.map((g,i)=>{
      const y=54+i*70,cls=i?'edu-weighted-teal':'edu-weighted-blue';
      txt(svg,x,y-12,'Component '+(i+1),12,cls,'start',svg,700);
      const context=txt(svg,332,y-12,'Score — · Weight —',10,'edu-muted','end');context.dataset.maxWidth='190';contexts.push(context);
      add(svg,'rect',{x,y,width,height:24,rx:8,class:'edu-weighted-track'},g);
      const fill=add(svg,'rect',{x,y,width:0,height:24,rx:8,class:cls},g);
      axes.push(add(svg,'line',{x1:x,x2:x,y1:y-2,y2:y+26,class:'edu-weighted-zero'}));
      const detail=txt(svg,250,y+17,'— pp',12,cls,'start',svg,700);detail.dataset.maxWidth='82';details.push(detail);
      return fill;
    });
    add(svg,'line',{x1:x,x2:332,y1:166,y2:166,class:'edu-weighted-separator'});
    txt(svg,180,186,'WEIGHTED GRADE',10,'edu-muted','middle',svg,700);
    const primary=txt(svg,180,218,'—',30,'edu-weighted-blue','middle',svg,750);primary.dataset.maxWidth='290';
    const points=(n,precision=2)=>Math.abs(n)>=1e7||(n!==0&&Math.abs(n)<.0001)?n.toExponential(3):n.toLocaleString(undefined,{maximumFractionDigits:precision});
    const scaleFor=values=>{
      const max=Math.max(...values.map(Math.abs));if(!max)return 1;
      const power=10**Math.floor(Math.log10(max));if(!power)return max;
      const step=[1,2,5,10].find(n=>n>=max/power)||10;
      return Number.isFinite(step*power)?step*power:max;
    };
    return {neutral:{scores:[0,0],weights:[0,0],contributions:[0,0],scale:1,lower:0,overall:0},
      read(b){
        const scores=[input('s1'),input('s2')],weights=[input('w1'),input('w2')],overall=num(b[0]),sum=weights[0]+weights[1];
        if(!finite([...scores,...weights,overall])||!(sum>0))return null;
        const contributions=scores.map((score,i)=>score*weights[i]/sum);
        if(!finite(contributions))return null;
        const scale=scaleFor(contributions);
        return {scores,weights,contributions,scale,lower:contributions.some(n=>n<0)?-scale:0,overall};
      },
      draw(s,done){
        // Both lanes share the same contribution scale; signed values extend left of zero.
        const negativeShare=Math.abs(s.lower/s.scale),capacity=width/(1+negativeShare),zero=x+capacity*negativeShare;
        fills.forEach((fill,i)=>{
          const contribution=s.contributions[i];
          fill.setAttribute('x',zero+Math.min(0,contribution/s.scale)*capacity);
          fill.setAttribute('width',Math.min(1,Math.abs(contribution/s.scale))*capacity);
          axes[i].setAttribute('x1',zero);axes[i].setAttribute('x2',zero);
          if(done){
            contexts[i].textContent='Score '+fmt(s.scores[i])+'% · Weight '+fmt(s.weights[i])+'%';
            details[i].textContent=points(contribution)+' pp';
            setRegion(bars[i],'Component '+(i+1)+' normalized contribution',points(contribution,6)+' percentage points',i?'var(--edu-weighted-teal)':'var(--edu-blue)');
          }
        });
        if(done){primary.textContent=points(s.overall)+'%';scaleLabel.textContent=(s.lower<0?'-'+points(s.scale)+' to ':'0–')+points(s.scale)+' pp';}
      }};
  }

  function attendance(svg) {
    svg.setAttribute('viewBox','0 0 360 248');
    const x=28,w=304,y=112,h=24;
    const attended=region(svg),missed=region(svg),targetGroup=region(svg),currentGroup=region(svg);
    txt(svg,x,20,'CURRENT ATTENDANCE',9,'edu-muted','start',svg,700);
    const status=txt(svg,332,20,'Ready to calculate',10,'edu-muted','end',svg,700);
    const primary=txt(svg,x,51,'—',29,'edu-attendance-teal','start',svg,750);primary.dataset.maxWidth='160';
    const targetText=txt(svg,332,48,'Target —',12,'edu-attendance-blue','end',svg,700);targetText.dataset.maxWidth='130';
    const counts=txt(svg,x,70,'Enter classes, then Calculate',10,'edu-muted');counts.dataset.maxWidth='205';
    const gap=txt(svg,332,70,'',10,'edu-muted','end');gap.dataset.maxWidth='90';
    add(svg,'rect',{x,y,width:w,height:h,rx:8,class:'edu-attendance-track'});
    const clip=add(svg,'clipPath',{id:'edu-attendance-bar-clip'},add(svg,'defs'));
    add(svg,'rect',{x,y,width:w,height:h,rx:8},clip);
    svg.appendChild(attended);svg.appendChild(missed);
    attended.setAttribute('clip-path','url(#edu-attendance-bar-clip)');missed.setAttribute('clip-path','url(#edu-attendance-bar-clip)');
    const f=add(svg,'rect',{x,y,width:0,height:h,class:'edu-attendance-teal'},attended);
    const m=add(svg,'rect',{x,y,width:0,height:h,class:'edu-attendance-amber'},missed);
    svg.appendChild(targetGroup);svg.appendChild(currentGroup);
    const hit=add(svg,'rect',{x:x-7,y:96,width:14,height:40,fill:'transparent'},targetGroup);
    const targetStem=add(svg,'line',{x1:x,y1:96,x2:x,y2:104,class:'edu-attendance-target edu-attendance-indicator'},targetGroup);
    const marker=add(svg,'line',{x1:x,y1:104,x2:x,y2:136,class:'edu-attendance-target edu-attendance-indicator'},targetGroup);
    const targetDot=add(svg,'path',{d:'M 0 112 L -5 104 L 5 104 Z',class:'edu-attendance-blue edu-attendance-indicator'},targetGroup);
    const targetLabel=txt(svg,x,92,'Target',10,'edu-attendance-blue','middle',targetGroup,700);
    const currentDot=add(svg,'path',{d:'M 0 136 L -5 144 L 5 144 Z',class:'edu-attendance-teal edu-attendance-indicator'},currentGroup);
    const currentStem=add(svg,'line',{x1:x,y1:144,x2:x,y2:148,class:'edu-attendance-current edu-attendance-indicator'},currentGroup);
    const currentLabel=txt(svg,x,159,'Current',10,'edu-attendance-teal','middle',currentGroup,700);
    [0,25,50,75,100].forEach(n=>{const tx=x+w*n/100;add(svg,'line',{x1:tx,x2:tx,y1:170,y2:175,class:'edu-attendance-tick'});txt(svg,tx,188,n+'%',9,'edu-muted',n===0?'start':n===100?'end':'middle');});
    add(svg,'line',{x1:x,x2:x+w,y1:200,y2:200,class:'edu-attendance-rule'});
    const goal=txt(svg,180,219,'Calculate to see your goal status',13,'edu-text','middle',svg,700);goal.dataset.maxWidth='304';
    const assumption=txt(svg,180,237,'',10,'edu-muted','middle');assumption.dataset.maxWidth='304';
    let hasSnapshot=false;
    return {neutral:{ratio:0,target:0,targetPercent:0,attended:0,total:0,percentage:0,additional:0},
      read(b){const attended=input('attended'),total=input('total'),target=input('target'),percentage=num(b[0]),additional=num(b[1]);if(!finite([attended,total,target,percentage,additional])||total<=0||target<0||target>100)return null;return {ratio:attended/total,target:target/100,targetPercent:target,attended,total,percentage,additional};},
      draw(s,done){
        if(done)hasSnapshot=true;
        const physical=s.total>0&&s.attended>=0&&s.attended<=s.total;
        const r=clamp(s.ratio,0,1),actualX=x+w*r,targetX=x+w*clamp(s.target,0,1);
        f.setAttribute('width',hasSnapshot&&physical?w*r:0);m.setAttribute('x',x+w*r);m.setAttribute('width',hasSnapshot&&physical?w*(1-r):0);
        const targetLabelX=clamp(targetX,x+20,x+w-20),currentLabelX=clamp(actualX,x+24,x+w-24);
        targetStem.setAttribute('x1',targetLabelX);targetStem.setAttribute('x2',targetX);marker.setAttribute('x1',targetX);marker.setAttribute('x2',targetX);hit.setAttribute('x',targetX-7);
        targetDot.setAttribute('transform',`translate(${targetX} 0)`);targetLabel.setAttribute('x',targetLabelX);
        currentDot.setAttribute('transform',`translate(${actualX} 0)`);currentStem.setAttribute('x1',actualX);currentStem.setAttribute('x2',currentLabelX);currentLabel.setAttribute('x',currentLabelX);
        [targetGroup,currentGroup].forEach(node=>node.setAttribute('visibility',hasSnapshot?'visible':'hidden'));
        if(!done)return;
        const target=s.targetPercent,met=physical&&(target===100?s.attended===s.total:s.ratio*100>=target);
        primary.textContent=fmt(s.percentage)+'%';targetText.textContent='Target '+fmt(target)+'%';
        counts.textContent=physical?fmt(s.attended)+' attended · '+fmt(s.total-s.attended)+' missed / '+fmt(s.total)+' held':fmt(s.attended)+' attended / '+fmt(s.total)+' held';
        gap.textContent=physical?'Gap '+Math.max(0,target-s.ratio*100).toLocaleString(undefined,{maximumFractionDigits:2})+' pp':'';
        status.textContent=!physical?'Outside 0–100%':met?'Target met':'Below target';status.setAttribute('class',met?'edu-attendance-teal':'edu-attendance-amber');
        if(!physical){goal.textContent='Check the entered class counts';assumption.textContent='A proportional bar requires 0 ≤ attended ≤ held.';}
        else if(met){goal.textContent='Target achieved';assumption.textContent='Keep tracking as more classes are held.';}
        else if(target===100){goal.textContent='100% cannot be reached after missed classes';assumption.textContent='The calculator projection stops at 10,000 classes.';}
        else if(s.additional>0&&Number.isInteger(s.additional)&&(s.attended+s.additional)/(s.total+s.additional)*100>=target){goal.textContent=fmt(s.additional)+' more consecutive '+(s.additional===1?'class':'classes')+' needed';assumption.textContent='Attend every next class; miss none for this minimum.';}
        else{goal.textContent='Target not reached within the calculator limit';assumption.textContent='Projection is capped at 10,000 consecutive classes.';}
        if(physical){setRegion(attended,'Classes attended',fmt(s.attended)+' classes','var(--edu-attendance-teal)');setRegion(missed,'Classes missed',fmt(s.total-s.attended)+' classes','var(--edu-attendance-amber)');}
        else [attended,missed].forEach(node=>{delete node.dataset.eduValue;node.removeAttribute('tabindex');node.removeAttribute('aria-label');});
        setRegion(targetGroup,'Target attendance',fmt(target)+'%','var(--edu-blue)');setRegion(currentGroup,'Current attendance',fmt(s.percentage)+'%','var(--edu-attendance-teal)');
      }};
  }

  function studyTime(svg) {
    svg.setAttribute('viewBox','0 0 360 220');
    const primary=txt(svg,180,32,'Plan your study sessions',24,'edu-study-blue','middle',svg,750);primary.dataset.maxWidth='304';
    const allocation=txt(svg,180,55,'Enter total and daily study hours',12,'edu-text','middle');allocation.dataset.maxWidth='304';
    const empty=txt(svg,180,122,'Calculate to build your session timeline',11,'edu-muted','middle');empty.dataset.maxWidth='304';
    const blocks=Array.from({length:4},()=>{
      const g=region(svg);g.style.display='none';
      const track=add(svg,'rect',{x:144,y:82,width:72,height:72,rx:11,class:'edu-study-track'},g);
      const fill=add(svg,'rect',{x:150,y:148,width:60,height:0,rx:7,class:'edu-study-blue'},g);
      const label=txt(svg,180,173,'',11,'edu-text','middle',g,650);
      const detail=txt(svg,180,189,'',9,'edu-muted','middle',g);
      return {g,track,fill,label,detail};
    });
    const totals=txt(svg,180,211,'',11,'edu-muted','middle');totals.dataset.maxWidth='304';
    const blank=()=>({x:144,width:72,ratio:0,count:0,hours:0,label:'',detail:''});
    const neutral={hours:0,daily:0,days:0,slots:Array.from({length:4},blank)};
    let committed=neutral;
    return {neutral,
      read(b){
        const hours=input('hours'),daily=input('daily'),days=num(b[0]);if(!finite([hours,daily,days])||hours<=0||daily<=0)return null;
        let sessions=[];
        if(days>=1&&Number.isSafeInteger(days)){
          const last=clamp(hours-daily*(days-1),0,daily);
          const ranges=days<=4?Array.from({length:days},(_,i)=>[i+1,i+1]):[[1,1],[2,2],[3,days-1],[days,days]];
          sessions=ranges.map(([start,end])=>{const count=end-start+1,amount=start===days?last:count*daily;return {count,hours:amount,ratio:clamp((amount/count)/daily,0,1),label:count===1?'Day '+fmt(start):'Days '+fmt(start)+'–'+fmt(end),detail:count>1?fmt(count)+' × '+fmt(daily)+'h/day':''};});
        }else if(days>=1){
          sessions=[{count:days,hours,ratio:clamp((hours/days)/daily,0,1),label:'All sessions',detail:'Avg '+fmt(hours/days)+'h/day'}];
        }
        const width=sessions.length?Math.min(72,(304-14*(sessions.length-1))/sessions.length):72;
        const left=(360-(sessions.length*width+14*Math.max(0,sessions.length-1)))/2;
        const slots=Array.from({length:4},(_,i)=>sessions[i]?{...sessions[i],x:left+i*(width+14),width}:blank());
        return {hours,daily,days,slots};
      },
      draw(s,done){
        if(done){
          committed=s;
          primary.textContent=fmt(s.days)+(s.days===1?' Study Day':' Study Days');
          const active=s.slots.filter(slot=>slot.count>0);
          allocation.textContent=active.length?active.map(slot=>fmt(slot.hours)+'h').join(' + '):'Allocation is below numeric precision';
          totals.textContent=fmt(s.hours)+'h total · '+fmt(s.daily)+'h/day planned';
          empty.style.display=active.length?'none':'';
        }
        blocks.forEach((block,i)=>{
          const slot=committed.slots[i],active=slot.count>0;
          block.g.style.display=active?'':'none';
          if(!active){if(done){delete block.g.dataset.eduValue;block.g.removeAttribute('tabindex');block.g.removeAttribute('aria-label');}return;}
          // Keep committed session layout/labels stable; animate only the existing fills.
          const height=60*clamp(s.slots[i]?.ratio||0,0,1),last=i===committed.slots.filter(n=>n.count>0).length-1;
          block.track.setAttribute('x',slot.x);block.track.setAttribute('width',slot.width);
          block.fill.setAttribute('x',slot.x+6);block.fill.setAttribute('width',slot.width-12);block.fill.setAttribute('height',height);block.fill.setAttribute('y',148-height);block.fill.setAttribute('class',last?'edu-study-teal':'edu-study-blue');
          [block.label,block.detail].forEach(node=>{node.setAttribute('x',slot.x+slot.width/2);node.dataset.maxWidth=String(slot.width+8);});
          if(done){block.label.textContent=slot.label;block.detail.textContent=slot.detail;setRegion(block.g,slot.label+' planned study',fmt(slot.hours)+' study hours'+(slot.count>1?' · '+fmt(slot.count)+' sessions':''),last?'var(--edu-study-teal)':'var(--edu-blue)');}
        });
      }};
  }

  function examScore(svg) {
    svg.setAttribute('viewBox','0 0 360 218');
    const x=28,w=304,y=112,h=24,bandY=184;
    const defs=add(svg,'defs');
    const depth=(name,top,bottom)=>{const gradient=add(svg,'linearGradient',{id:'edu-exam-'+name+'-depth',x1:0,y1:0,x2:0,y2:1},defs);add(svg,'stop',{offset:'0%',style:'stop-color:'+top},gradient);add(svg,'stop',{offset:'100%',style:'stop-color:'+bottom},gradient);};
    depth('earned','var(--edu-exam-fill-top)','var(--edu-exam-fill-bottom)');
    depth('remaining','color-mix(in srgb, var(--edu-exam-remaining) 27%, var(--card))','color-mix(in srgb, var(--edu-exam-remaining) 42%, var(--card))');
    depth('track','color-mix(in srgb, var(--muted) 9%, var(--card))','var(--card)');
    depth('badge','color-mix(in srgb, var(--edu-blue) 5%, var(--card))','color-mix(in srgb, var(--edu-blue) 12%, var(--card))');
    depth('band','color-mix(in srgb, var(--edu-blue) 8%, var(--card))','color-mix(in srgb, var(--edu-blue) 18%, var(--card))');
    depth('strip','color-mix(in srgb, var(--muted) 2%, var(--card))','color-mix(in srgb, var(--muted) 8%, var(--card))');
    txt(svg,104,20,'EXAM SCORE',9,'edu-muted','middle',svg,700);
    const primary=txt(svg,180,94,'—',32,'edu-exam-blue','middle',svg,750);primary.dataset.maxWidth='168';
    txt(svg,256,20,'ESTIMATED GRADE',9,'edu-muted','middle',svg,700);
    const badge=region(svg);
    add(svg,'rect',{x:224,y:31,width:64,height:34,rx:10,class:'edu-exam-depth-shadow'},badge);
    add(svg,'rect',{x:224,y:29,width:64,height:34,rx:10,class:'edu-exam-grade-badge'},badge);
    const letter=txt(svg,256,54,'—',26,'edu-exam-blue','middle',badge,750);
    const context=txt(svg,104,51,'Calculate to show marks',12,'edu-muted','middle');context.dataset.maxWidth='152';
    add(svg,'rect',{x,y:y+2,width:w,height:h,rx:8,class:'edu-exam-depth-shadow'});
    add(svg,'rect',{x,y,width:w,height:h,rx:8,class:'edu-exam-track'});
    const clip=add(svg,'clipPath',{id:'edu-exam-bar-clip'},defs);
    add(svg,'rect',{x,y,width:w,height:h,rx:8},clip);
    const earned=region(svg),remaining=region(svg),markerGroup=region(svg);
    earned.setAttribute('clip-path','url(#edu-exam-bar-clip)');remaining.setAttribute('clip-path','url(#edu-exam-bar-clip)');
    const fill=add(svg,'rect',{x,y,width:0,height:h,class:'edu-exam-earned'},earned);
    const rest=add(svg,'rect',{x,y,width:0,height:h,class:'edu-exam-remaining'},remaining);
    const bevel=add(svg,'g',{'clip-path':'url(#edu-exam-bar-clip)','pointer-events':'none'});
    add(svg,'path',{d:'M 36 113 H 324',class:'edu-exam-bevel'},bevel);
    add(svg,'path',{d:'M 36 135 H 324',class:'edu-exam-bevel-bottom'},bevel);
    svg.appendChild(markerGroup);
    const markerStem=add(svg,'line',{x1:x,y1:101,x2:x,y2:104,class:'edu-exam-marker'},markerGroup);
    const marker=add(svg,'line',{x1:x,y1:104,x2:x,y2:136,class:'edu-exam-marker'},markerGroup);
    const arrow=add(svg,'path',{d:'M 0 112 L -5 104 L 5 104 Z',class:'edu-exam-blue'},markerGroup);
    const cuts=[0,60,70,80,90,100];
    const scaleLabels=cuts.map(p=>{const tx=x+w*p/100;add(svg,'line',{x1:tx,x2:tx,y1:141,y2:148,class:'edu-exam-tick'});const label=txt(svg,tx,160,p+'%',11,'edu-muted','middle');label.dataset.maxWidth='36';return label;});
    function layoutScaleLabels(){
      const ends=[-Infinity,-Infinity];
      scaleLabels.forEach(label=>{const width=Math.min(36,label.getComputedTextLength?.()||label.textContent.length*6.5),center=Number(label.getAttribute('x')),left=center-width/2,row=left>=ends[0]+12?0:1;label.setAttribute('y',row?174:160);ends[row]=center+width/2;});
    }
    layoutScaleLabels();
    const bandClip=add(svg,'clipPath',{id:'edu-exam-band-clip'},defs);
    add(svg,'rect',{x,y:bandY,width:w,height:24,rx:8},bandClip);
    add(svg,'rect',{x,y:bandY+2,width:w,height:24,rx:8,class:'edu-exam-depth-shadow'});
    const strip=add(svg,'g',{'clip-path':'url(#edu-exam-band-clip)'});
    // These visual ranges mirror the existing calculator thresholds; Results supplies the grade.
    const bands=[{letter:'F',min:-Infinity,max:60,range:'Below 60%'},{letter:'D',min:60,max:70,range:'60% ≤ score < 70%'},{letter:'C',min:70,max:80,range:'70% ≤ score < 80%'},{letter:'B',min:80,max:90,range:'80% ≤ score < 90%'},{letter:'A',min:90,max:Infinity,range:'90% and above'}].map((band,i)=>{
      const g=region(svg,strip,'edu-exam-band'),left=x+w*cuts[i]/100,width=w*(cuts[i+1]-cuts[i])/100;
      add(svg,'rect',{x:left,y:bandY,width,height:24,class:'edu-exam-band-cell'},g);
      const highlight=add(svg,'rect',{x:left,y:bandY,width,height:24,opacity:0,class:'edu-exam-band-highlight'},g);
      txt(svg,left+width/2,bandY+17,band.letter,12,'edu-exam-band-label','middle',g,700);
      return {...band,g,highlight};
    });
    add(svg,'rect',{x,y:bandY,width:w,height:24,rx:8,class:'edu-exam-band-frame'});
    const note=txt(svg,180,229,'',10,'edu-muted','middle');note.dataset.maxWidth='304';
    let hasSnapshot=false;
    return {neutral:{ratio:0,earned:0,total:0,percentage:0,letter:'—',bandIndex:-1,bandWeights:bands.map(()=>0)},
      read(b){const earnedN=input('earned'),totalN=input('total'),percentage=num(b[0]),letterN=String(b[1]||'').trim();if(!finite([earnedN,totalN,percentage])||totalN<=0||!letterN)return null;const ratio=earnedN/totalN,exact=ratio*100,bandIndex=bands.findIndex(band=>band.letter===letterN&&exact>=band.min&&exact<band.max);return {ratio,earned:earnedN,total:totalN,percentage,letter:letterN,bandIndex,bandWeights:bands.map((_,i)=>i===bandIndex?1:0)};},
      draw(s,done){
        if(done)hasSnapshot=true;
        const r=clamp(s.ratio,0,1),markerX=x+w*r;
        fill.setAttribute('width',hasSnapshot?w*r:0);rest.setAttribute('x',x+w*r);rest.setAttribute('width',hasSnapshot?w*(1-r):0);
        // One score value follows the pointer in its own lane, clear of the badge and ticks.
        primary.textContent=hasSnapshot?fmt(s.percentage)+'%':'—';primary.removeAttribute('textLength');primary.removeAttribute('lengthAdjust');
        const natural=primary.getComputedTextLength?.()||primary.textContent.length*18,valueWidth=Math.min(natural,168);
        const labelX=hasSnapshot?clamp(markerX,x+valueWidth/2+4,x+w-valueWidth/2-4):180;
        primary.setAttribute('x',labelX);if(natural>168){primary.setAttribute('textLength',168);primary.setAttribute('lengthAdjust','spacingAndGlyphs');}
        markerStem.setAttribute('x1',labelX);markerStem.setAttribute('x2',markerX);marker.setAttribute('x1',markerX);marker.setAttribute('x2',markerX);arrow.setAttribute('transform',`translate(${markerX} 0)`);
        bands.forEach((band,i)=>band.highlight.setAttribute('opacity',clamp(s.bandWeights[i],0,1)));
        markerGroup.setAttribute('visibility',hasSnapshot?'visible':'hidden');
        if(!done)return;
        letter.textContent=s.letter;context.textContent=fmt(s.earned)+' / '+fmt(s.total)+' marks';
        note.textContent=s.ratio<0?'Below 0% · visual capped at scale edge':s.ratio>1?'Above 100% · visual capped at scale edge':bands.findIndex(b=>s.percentage>=b.min&&s.percentage<b.max)!==s.bandIndex?'Grade uses the unrounded score.':'';
        svg.setAttribute('viewBox',note.textContent?'0 0 360 238':'0 0 360 218');layoutScaleLabels();
        bands.forEach((band,i)=>{band.g.setAttribute('class','edu-region edu-exam-band'+(i===s.bandIndex?' edu-exam-band-active':''));setRegion(band.g,'Estimated grade '+band.letter,band.range,i===s.bandIndex?'var(--edu-blue)':'var(--muted)');});
        setRegion(earned,'Marks earned',fmt(s.earned)+' marks','var(--edu-blue)');setRegion(remaining,'Marks remaining',fmt(s.total-s.earned)+' marks','var(--edu-exam-remaining)');
        if(s.bandIndex>=0){setRegion(markerGroup,'Calculated grade band',bands[s.bandIndex].range,'var(--edu-blue)');setRegion(badge,'Estimated grade '+s.letter,bands[s.bandIndex].range,'var(--edu-blue)');}
      }};
  }

  function readingTime(svg) {
    svg.setAttribute('viewBox','0 0 360 228');
    const defs=add(svg,'defs');
    const gradient=(name,top,bottom)=>{const g=add(svg,'linearGradient',{id:'edu-reading-'+name,x1:0,y1:0,x2:0,y2:1},defs);add(svg,'stop',{offset:'0%',style:'stop-color:'+top},g);add(svg,'stop',{offset:'100%',style:'stop-color:'+bottom},g);};
    gradient('page','var(--card)','color-mix(in srgb, var(--edu-reading-teal) 5%, var(--card))');
    gradient('face','color-mix(in srgb, var(--muted) 8%, var(--card))','var(--card)');
    gradient('time','var(--edu-reading-fill-top)','var(--edu-blue)');
    const value=txt(svg,180,29,'Calculate to estimate reading time',20,'edu-reading-blue','middle',svg,750);value.dataset.maxWidth='304';
    const words=region(svg),clock=region(svg),duration=region(svg);
    const page='M 28 70 Q 60 60 92 70 Q 124 60 156 70 V 122 Q 124 112 92 122 Q 60 112 28 122 Z';
    add(svg,'path',{d:page,transform:'translate(0 4)',class:'edu-reading-cover'},words);
    add(svg,'path',{d:page,transform:'translate(0 2)',class:'edu-reading-page-layer'},words);
    add(svg,'path',{d:page,class:'edu-reading-page'},words);
    add(svg,'path',{d:'M 92 70 V 122',class:'edu-reading-spine'},words);
    [82,94,106].forEach(y=>add(svg,'path',{d:'M 40 '+y+' H 79',class:'edu-reading-ink'},words));
    [82,94].forEach(y=>add(svg,'path',{d:'M 105 '+y+' H 143',class:'edu-reading-ink'},words));
    add(svg,'path',{d:'M 174 94 H 216 M 210 89 L 216 94 L 210 99',class:'edu-reading-connector','pointer-events':'none'});
    add(svg,'circle',{cx:274,cy:96,r:31,class:'edu-reading-shadow'},clock);
    add(svg,'circle',{cx:274,cy:94,r:31,class:'edu-reading-bezel'},clock);
    add(svg,'circle',{cx:274,cy:94,r:27,class:'edu-reading-face'},clock);
    add(svg,'path',{d:'M 274 71 V 75 M 297 94 H 293 M 274 117 V 113 M 251 94 H 255',class:'edu-reading-clock-tick'},clock);
    // Hands depict the committed duration on a 12-hour face; no live timer.
    const hands=add(svg,'path',{d:'M 274 78 V 94 L 285 100',class:'edu-reading-hands'},clock);
    add(svg,'circle',{cx:274,cy:94,r:2,class:'edu-reading-violet'},clock);
    const wc=txt(svg,92,146,'Word count',11,'edu-reading-teal','middle',words,650);wc.dataset.maxWidth='140';
    const pc=txt(svg,195,80,'Reading pace',10,'edu-reading-blue','middle',svg,650);pc.dataset.maxWidth='72';
    const clockLabel=txt(svg,274,146,'Duration',11,'edu-reading-violet','middle',clock,650);clockLabel.dataset.maxWidth='130';
    const x=32,w=296,y=182,h=14;
    txt(svg,x,166,'ESTIMATED DURATION',9,'edu-muted','start',svg,700);
    add(svg,'rect',{x,y:y+2,width:w,height:h,rx:6,class:'edu-reading-shadow'});
    svg.appendChild(duration);
    add(svg,'rect',{x,y,width:w,height:h,rx:6,class:'edu-reading-track'},duration);
    const clip=add(svg,'clipPath',{id:'edu-reading-time-clip'},defs);add(svg,'rect',{x,y,width:w,height:h,rx:6},clip);
    const fill=add(svg,'rect',{x,y,width:0,height:h,class:'edu-reading-fill','clip-path':'url(#edu-reading-time-clip)'},duration);
    [1,2,3].forEach(i=>add(svg,'line',{x1:x+w*i/4,x2:x+w*i/4,y1:y+1,y2:y+h-1,class:'edu-reading-segment','pointer-events':'none'},duration));
    const endpoint=add(svg,'line',{x1:x,x2:x,y1:179,y2:199,class:'edu-reading-end',visibility:'hidden'},duration);
    const labels=[];
    [0,1,2,3,4].forEach(i=>{const tx=x+w*i/4;add(svg,'line',{x1:tx,x2:tx,y1:200,y2:204,class:'edu-reading-axis'});if(i%2===0){const label=txt(svg,tx,218,'',10,'edu-muted','middle');label.dataset.maxWidth='56';labels.push({i,label});}});
    const scaleFor=n=>{if(!n)return 1;const unit=n>=60?60:1,target=n/unit,power=10**Math.floor(Math.log10(target));if(!power)return n;const step=[1,2,5,10].find(v=>v>target/power)||10,scale=step*power*unit;return Number.isFinite(scale)?scale:n;};
    const timeText=s=>[s.minutes?fmt(s.minutes)+' min':'',s.seconds?fmt(s.seconds)+' sec':''].filter(Boolean).join(' ')||'0 sec';
    let hasSnapshot=false;
    return {neutral:{words:0,wpm:0,minutes:0,seconds:0,duration:0,scale:1,minuteAngle:0,hourAngle:0},
      read(b){const m=String(b[0]||'').match(/^(\d+(?:e[+-]?\d+)?)\s*min\s+(\d+)\s*sec$/i),words=input('words'),wpm=input('wpm');if(!m||!finite([words,wpm,Number(m[1]),Number(m[2])])||words<0||wpm<=0)return null;const duration=Number(m[1])+Number(m[2])/60;return Number.isFinite(duration)?{words,wpm,minutes:Number(m[1]),seconds:Number(m[2]),duration,scale:scaleFor(duration),minuteAngle:(duration%60)*6,hourAngle:(duration%720)/2}:null;},
      draw(s,done){
        if(done)hasSnapshot=true;
        const end=x+w*clamp(s.duration/s.scale,0,1);fill.setAttribute('width',hasSnapshot?end-x:0);endpoint.setAttribute('x1',end);endpoint.setAttribute('x2',end);endpoint.setAttribute('visibility',hasSnapshot?'visible':'hidden');
        if(hasSnapshot){const hand=(angle,length)=>{const a=angle*Math.PI/180;return (274+Math.sin(a)*length)+' '+(94-Math.cos(a)*length);};hands.setAttribute('d','M 274 94 L '+hand(s.minuteAngle,17)+' M 274 94 L '+hand(s.hourAngle,11));}
        labels.forEach(({i,label})=>{const seconds=s.scale<=1,hours=s.scale>=120;label.textContent=fmt(s.scale*(i/4)*(seconds?60:hours?1/60:1))+(seconds?' sec':hours?' hr':' min');label.removeAttribute('textLength');label.removeAttribute('lengthAdjust');const natural=label.getComputedTextLength?.()||label.textContent.length*5.5;if(natural>56){label.setAttribute('textLength',56);label.setAttribute('lengthAdjust','spacingAndGlyphs');}});
        if(done){wc.textContent=fmt(s.words)+' words';pc.textContent=fmt(s.wpm)+' WPM';value.textContent=timeText(s);value.setAttribute('font-size','26');setRegion(words,'Text length',fmt(s.words)+' words','var(--edu-reading-teal)');setRegion(pc,'Reading pace',fmt(s.wpm)+' words/min','var(--edu-blue)');setRegion(clock,'Estimated reading duration',timeText(s),'var(--edu-reading-violet)');setRegion(duration,'Estimated reading duration',timeText(s),'var(--edu-blue)');}
      }};
  }

  function gpaScale(svg) {
    svg.setAttribute('viewBox','0 0 360 204');
    const x=32,w=296,defs=add(svg,'defs');
    const gradient=(name,top,bottom)=>{const g=add(svg,'linearGradient',{id:'edu-gpa-'+name,x1:0,y1:0,x2:0,y2:1},defs);add(svg,'stop',{offset:'0%',style:'stop-color:'+top},g);add(svg,'stop',{offset:'100%',style:'stop-color:'+bottom},g);};
    gradient('blue','var(--edu-blue)','var(--edu-gpa-blue-end)');
    gradient('teal','var(--edu-gpa-teal)','color-mix(in srgb, var(--edu-gpa-teal) 82%, var(--card))');
    gradient('track','color-mix(in srgb, var(--muted) 12%, var(--card))','var(--card)');
    txt(svg,x,20,'SOURCE PERCENTAGE',10,'edu-muted','start',svg,650);
    txt(svg,x+w,20,'ESTIMATED GPA',10,'edu-muted','end',svg,650);
    add(svg,'path',{d:'M 166 36 H 194 M 189 31 L 194 36 L 189 41',class:'edu-gpa-direction','pointer-events':'none'});
    const bridge=add(svg,'path',{d:'',class:'edu-gpa-bridge','pointer-events':'none'});
    const percentRegion=region(svg),gpaRegion=region(svg);
    const source=txt(svg,x,47,'—%',24,'edu-gpa-blue','start',percentRegion,750);source.dataset.maxWidth='125';
    const primary=txt(svg,x+w,47,'— GPA',27,'edu-gpa-teal','end',gpaRegion,750);primary.dataset.maxWidth='125';
    function lane(group,y,name,color){
      add(svg,'rect',{x,y:y+2,width:w,height:14,rx:7,class:'edu-gpa-shadow'},group);
      add(svg,'rect',{x,y,width:w,height:14,rx:7,class:'edu-gpa-track'},group);
      const clip=add(svg,'clipPath',{id:'edu-gpa-'+name+'-clip'},defs);add(svg,'rect',{x,y,width:w,height:14,rx:7},clip);
      const fill=add(svg,'rect',{x,y,width:0,height:14,fill:'url(#edu-gpa-'+name+')','clip-path':'url(#edu-gpa-'+name+'-clip)'},group);
      const marker=add(svg,'circle',{cx:x,cy:y+7,r:7.5,class:'edu-gpa-marker',stroke:color},group);
      const dot=add(svg,'circle',{cx:x,cy:y+7,r:3,fill:color,'pointer-events':'none'},group);
      return {fill,marker,dot};
    }
    const top=lane(percentRegion,74,'blue','var(--edu-blue)'),bottom=lane(gpaRegion,152,'teal','var(--edu-gpa-teal)');
    [0,1].forEach(i=>{const tx=x+w*i;add(svg,'line',{x1:tx,x2:tx,y1:69,y2:72,class:'edu-gpa-tick'});add(svg,'line',{x1:tx,x2:tx,y1:171,y2:175,class:'edu-gpa-tick'});txt(svg,tx,65,i?'100%':'0%',11,'edu-muted',i?'end':'start');txt(svg,tx,188,i?'4.0':'0.0',11,'edu-muted',i?'end':'start');});
    return {neutral:{percent:0,gpa:0},
      read(b){const percent=input('percent'),gpa=num(b[0]);if(!finite([percent,gpa]))return null;return {percent,gpa};},
      draw(s,done){
        const px=x+w*clamp(s.percent/100,0,1),gx=x+w*clamp(s.gpa/4,0,1);
        [[top,px],[bottom,gx]].forEach(([lane,end])=>{lane.fill.setAttribute('width',end-x);lane.marker.setAttribute('cx',end);lane.dot.setAttribute('cx',end);});
        bridge.setAttribute('d','M '+px+' 89 C '+px+' 113 '+gx+' 127 '+gx+' 151');
        if(done){source.textContent=fmt(s.percent)+'%';primary.textContent=s.gpa.toFixed(1)+' GPA';setRegion(percentRegion,'Source percentage',fmt(s.percent)+'%','var(--edu-blue)');setRegion(gpaRegion,'Estimated GPA on 4.0 scale',s.gpa.toFixed(1)+' GPA','var(--edu-gpa-teal)');}
      }};
  }

  function cgpa(svg) {
    svg.setAttribute('viewBox','0 0 360 248');
    const defs=add(svg,'defs'),x=24,w=312;
    const gradient=(name,top,bottom)=>{const g=add(svg,'linearGradient',{id:'edu-cgpa-'+name,x1:0,y1:0,x2:0,y2:1},defs);add(svg,'stop',{offset:'0%',style:'stop-color:'+top},g);add(svg,'stop',{offset:'100%',style:'stop-color:'+bottom},g);};
    gradient('card','var(--card)','color-mix(in srgb, var(--muted) 4%, var(--card))');
    gradient('blue','var(--edu-blue)','var(--edu-cgpa-blue-end)');
    gradient('teal','var(--edu-cgpa-credit-teal)','color-mix(in srgb, var(--edu-cgpa-credit-teal) 90%, var(--card))');
    gradient('result','color-mix(in srgb, var(--edu-cgpa-amber) 8%, var(--card))','color-mix(in srgb, var(--edu-cgpa-amber) 3%, var(--card))');
    function card(left,title,cls){
      const group=region(svg,svg,'edu-cgpa-'+cls);
      add(svg,'rect',{x:left,y:14,width:140,height:83,rx:11,class:'edu-cgpa-shadow'},group);
      add(svg,'rect',{x:left,y:12,width:140,height:83,rx:11,class:'edu-cgpa-card'},group);
      txt(svg,left+14,31,title,10,'edu-muted','start',group,650);
      const value=txt(svg,left+14,56,'—',23,'edu-cgpa-'+cls+'-text','start',group,750);value.dataset.maxWidth='112';
      const credits=txt(svg,left+14,79,'— credits',10,'edu-muted','start',group);credits.dataset.maxWidth='112';
      return {group,value,credits};
    }
    const previous=card(24,'PREVIOUS CGPA','previous'),semester=card(196,'SEMESTER GPA','semester');
    txt(svg,180,58,'+',19,'edu-muted','middle');
    add(svg,'path',{d:'M 94 96 V 106 H 266 V 96 M 180 106 V 133',class:'edu-cgpa-connection','pointer-events':'none'});
    txt(svg,x,126,'CREDIT WEIGHTS',10,'edu-muted','start',svg,650);
    add(svg,'rect',{x,y:139,width:w,height:16,rx:8,class:'edu-cgpa-credit-shadow','pointer-events':'none'});
    add(svg,'rect',{x,y:136,width:w,height:16,rx:8,class:'edu-cgpa-track'});
    const clip=add(svg,'clipPath',{id:'edu-cgpa-credit-clip'},defs);add(svg,'rect',{x,y:136,width:w,height:16,rx:8},clip);
    const creditGroups=[region(svg),region(svg)];
    const bars=creditGroups.map((g,i)=>add(svg,'rect',{x,y:136,width:0,height:16,fill:'url(#edu-cgpa-'+(i?'teal':'blue')+')','clip-path':'url(#edu-cgpa-credit-clip)'},g));
    const finish=add(svg,'g',{'clip-path':'url(#edu-cgpa-credit-clip)','pointer-events':'none','aria-hidden':'true'});
    add(svg,'rect',{x:x+.5,y:136.5,width:w-1,height:15,rx:7.5,class:'edu-cgpa-credit-edge'},finish);
    add(svg,'path',{d:'M 32 137.5 H 328',class:'edu-cgpa-credit-highlight'},finish);
    add(svg,'path',{d:'M 30 150.5 H 330',class:'edu-cgpa-credit-inset'},finish);
    const split=add(svg,'line',{x1:x,x2:x,y1:138,y2:150,class:'edu-cgpa-credit-seam',visibility:'hidden'},finish);
    const arrow=add(svg,'path',{d:'M 180 155 V 173 M 176 169 L 180 173 L 184 169',class:'edu-cgpa-connection','pointer-events':'none',visibility:'hidden'});
    const notice=txt(svg,180,170,'Calculate to show credit shares.',10,'edu-muted','middle');notice.dataset.maxWidth='312';
    const resultRegion=region(svg);
    add(svg,'rect',{x:84,y:183,width:192,height:54,rx:12,class:'edu-cgpa-shadow'},resultRegion);
    add(svg,'rect',{x:84,y:181,width:192,height:54,rx:12,class:'edu-cgpa-result-panel'},resultRegion);
    txt(svg,180,196,'UPDATED CGPA',10,'edu-muted','middle',resultRegion,650);
    const primary=txt(svg,180,225,'—',26,'edu-cgpa-result-text','middle',resultRegion,750);primary.dataset.maxWidth='164';
    let hasCreditWeights=false;
    return {neutral:{current:0,semester:0,result:0,completed:0,semesterCredits:0,previousShare:0,creditReady:0},
      read(b){
        const current=input('current'),semester=input('sem'),completed=input('completed'),semesterCredits=input('semCredits'),result=num(b[0]);
        if(!finite([current,semester,completed,semesterCredits,result]))return null;
        // Credit shares describe weights only; GPA values have no assumed maximum.
        const largest=Math.max(completed,semesterCredits),valid=completed>=0&&semesterCredits>=0&&largest>0;
        const previousShare=valid?(completed/largest)/(completed/largest+semesterCredits/largest):0;
        return {current,semester,completed,semesterCredits,result,previousShare,creditReady:valid?1:0};
      },
      draw(s,done){
        if(done)hasCreditWeights=Boolean(s.creditReady);
        const ready=clamp(s.creditReady,0,1),share=clamp(s.previousShare,0,1),left=w*share*ready,right=w*(1-share)*ready;
        bars[0].setAttribute('width',left);bars[1].setAttribute('x',x+left);bars[1].setAttribute('width',right);
        split.setAttribute('x1',x+left);split.setAttribute('x2',x+left);split.setAttribute('stroke-width',Math.min(1.4,left,right));split.setAttribute('visibility',left>0&&right>0?'visible':'hidden');
        arrow.setAttribute('visibility',hasCreditWeights?'visible':'hidden');
        if(done){
          previous.value.textContent=fmt(s.current);semester.value.textContent=fmt(s.semester);primary.textContent=s.result.toFixed(2);
          previous.credits.textContent=fmt(s.completed)+' completed credits';semester.credits.textContent=fmt(s.semesterCredits)+' semester credits';
          setRegion(previous.group,'Previous CGPA',fmt(s.current)+' CGPA · '+fmt(s.completed)+' credits','var(--edu-blue)');
          setRegion(semester.group,'Semester GPA',fmt(s.semester)+' GPA · '+fmt(s.semesterCredits)+' credits','var(--edu-cgpa-teal)');
          setRegion(resultRegion,'Updated cumulative GPA',s.result.toFixed(2)+' CGPA','var(--edu-cgpa-amber)');
          notice.textContent=s.creditReady?'':s.completed<0||s.semesterCredits<0?'Negative credits: credit shares unavailable.':'Credit shares need a positive total.';
          notice.setAttribute('class','edu-cgpa-result-text');
          creditGroups.forEach((group,i)=>{
            if(s.creditReady)setRegion(group,i?'Semester credit weight':'Previous credit weight',fmt(i?s.semesterCredits:s.completed)+' credits · '+fmt((i?1-s.previousShare:s.previousShare)*100)+'% of credits',i?'var(--edu-cgpa-credit-teal)':'var(--edu-blue)');
            else{delete group.dataset.eduValue;group.removeAttribute('tabindex');group.removeAttribute('role');group.removeAttribute('aria-label');}
          });
        }
      }};
  }

  function gpa(svg) {
    svg.setAttribute('viewBox','0 0 360 250');
    const left=24,width=312,top=65,bottom=181,plotHeight=bottom-top,gap=16,defs=add(svg,'defs');
    const colors=['var(--edu-blue)','var(--edu-sky-teal)','var(--edu-sky-violet)'];
    const names=['blue','teal','violet'];
    names.forEach((name,i)=>{const g=add(svg,'linearGradient',{id:'edu-sky-'+name,x1:0,y1:0,x2:0,y2:1},defs);add(svg,'stop',{offset:'0%',style:'stop-color:'+(i?colors[i]:'var(--edu-sky-blue-top)')},g);add(svg,'stop',{offset:'100%',style:'stop-color:'+(i?'color-mix(in srgb, '+colors[i]+' 86%, var(--card))':colors[i])},g);});
    const clip=add(svg,'clipPath',{id:'edu-sky-plot-clip'},defs);add(svg,'rect',{x:left,y:top,width:width+2,height:plotHeight+1},clip);
    const primary=txt(svg,180,28,'Calculate to reveal GPA',20,'edu-sky-blue','middle',svg,750);primary.dataset.maxWidth='312';
    const bars=names.map((name,i)=>{
      const g=region(svg),shadow=add(svg,'path',{d:'',class:'edu-sky-shadow',transform:'translate(1.5 1.5)','clip-path':'url(#edu-sky-plot-clip)','pointer-events':'none'},g);
      const face=add(svg,'path',{d:'',class:'edu-sky-face',fill:'url(#edu-sky-'+name+')','clip-path':'url(#edu-sky-plot-clip)'},g);
      const highlight=add(svg,'path',{d:'',class:'edu-sky-highlight','pointer-events':'none'},g),inset=add(svg,'path',{d:'',class:'edu-sky-inset','pointer-events':'none'},g);
      const cx=72+i*108,label=txt(svg,cx,207,'C'+(i+1),11,'','middle',g,700);label.setAttribute('fill',colors[i]);
      const grade=txt(svg,cx,224,'Grade · —',11,'edu-text','middle',g,650),credit=txt(svg,cx,239,'— credits',10,'edu-muted','middle',g);grade.dataset.maxWidth=credit.dataset.maxWidth='92';
      return {g,face,shadow,highlight,inset,label,grade,credit};
    });
    const baseline=add(svg,'line',{x1:left,x2:left+width,y1:bottom,y2:bottom,class:'edu-sky-baseline','pointer-events':'none'});
    const average=region(svg);
    const halo=add(svg,'line',{x1:left,x2:left+width,y1:bottom,y2:bottom,class:'edu-sky-average-halo','pointer-events':'none'},average);
    const resultLine=add(svg,'line',{x1:left,x2:left+width,y1:bottom,y2:bottom,class:'edu-sky-average'},average);
    const averageLabelBg=add(svg,'rect',{x:left,y:bottom-18,width:104,height:15,rx:3,class:'edu-sky-average-label-bg','pointer-events':'none'},average);
    const averageLabel=txt(svg,left+5,bottom-6,'Weighted Average',10,'edu-text','start',average,600);averageLabel.dataset.maxWidth='94';
    const notice=txt(svg,180,193,'Enter complete grade and credit pairs.',9,'edu-muted','middle');notice.dataset.maxWidth='312';
    return {neutral:{courses:[],gpa:0,low:0,high:1,creditReady:0,primary:'Calculate to reveal GPA'},
      read(b){
        const grades=Array.from(document.querySelectorAll('.grade')),credits=Array.from(document.querySelectorAll('.credit')),courses=[];
        for(let i=0;i<Math.min(grades.length,credits.length);i++){const grade=inputFloat(grades[i]),credit=inputFloat(credits[i]);if(!Number.isNaN(grade)&&!Number.isNaN(credit))courses.push({grade,credit,label:'Course '+(i+1)});}
        const overall=num(b[0]);if(!Number.isFinite(overall)||!courses.length||!courses.every(c=>finite([c.grade,c.credit])))return null;
        const low=Math.min(0,overall,...courses.map(c=>c.grade)),high=Math.max(1,overall,...courses.map(c=>c.grade));
        return {courses,gpa:overall,low,high,creditReady:courses.every(c=>c.credit>=0)&&courses.some(c=>c.credit>0)?1:0,primary:overall.toFixed(2)};
      },
      draw(s,done){
        // One signed grade-height scale for bars, zero baseline and calculated average.
        const divisor=Math.max(1,Math.abs(s.low),Math.abs(s.high)),lo=s.low/divisor,range=s.high/divisor-lo;
        const yFor=value=>bottom-plotHeight*clamp((value/divisor-lo)/range,0,1),zero=yFor(0);
        const largest=Math.max(0,...s.courses.map(c=>c.credit))||1,weights=s.courses.map(c=>Math.max(0,c.credit)/largest),sum=weights.reduce((a,n)=>a+n,0)||1;
        const available=width-gap*Math.max(0,s.courses.length-1);let x=left;
        bars.forEach((bar,i)=>{
          const c=s.courses[i];
          if(!c){[bar.face,bar.shadow,bar.highlight,bar.inset].forEach(n=>n.setAttribute('d',''));if(done){bar.label.textContent=bar.grade.textContent=bar.credit.textContent='';delete bar.g.dataset.eduValue;bar.g.removeAttribute('tabindex');bar.g.removeAttribute('aria-label');}return;}
          const w=available*weights[i]/sum*clamp(s.creditReady,0,1),end=yFor(c.grade),upper=Math.min(zero,end),lower=Math.max(zero,end),height=lower-upper,r=Math.min(5,w/2,height/2);
          const d=w>0&&height>0?(c.grade>=0?'M '+x+' '+lower+' V '+(upper+r)+' Q '+x+' '+upper+' '+(x+r)+' '+upper+' H '+(x+w-r)+' Q '+(x+w)+' '+upper+' '+(x+w)+' '+(upper+r)+' V '+lower+' Z':'M '+x+' '+upper+' H '+(x+w)+' V '+(lower-r)+' Q '+(x+w)+' '+lower+' '+(x+w-r)+' '+lower+' H '+(x+r)+' Q '+x+' '+lower+' '+x+' '+(lower-r)+' Z'):'';
          bar.face.setAttribute('d',d);bar.shadow.setAttribute('d',d);
          bar.highlight.setAttribute('d',w>2&&height>2?'M '+(x+r)+' '+(upper+1)+' H '+(x+w-r):'');
          bar.inset.setAttribute('d',w>2&&height>2?'M '+(x+w-.7)+' '+(upper+r)+' V '+(lower-.5):'');
          if(done){const ci=(Number(c.label.match(/\d+/)?.[0])||i+1)-1,color=colors[ci%3];bar.face.setAttribute('fill','url(#edu-sky-'+names[ci%3]+')');bar.label.setAttribute('fill',color);bar.label.textContent='C'+(ci+1);bar.grade.textContent='Grade · '+fmt(c.grade);bar.credit.textContent=fmt(c.credit)+' credits';setRegion(bar.g,c.label,'Grade '+fmt(c.grade)+' · '+fmt(c.credit)+' credits',color);}
          x+=w+gap;
        });
        baseline.setAttribute('y1',zero);baseline.setAttribute('y2',zero);
        const avgY=yFor(s.gpa);[halo,resultLine].forEach(line=>{line.setAttribute('y1',avgY);line.setAttribute('y2',avgY);});
        averageLabelBg.setAttribute('y',avgY-18);averageLabel.setAttribute('y',avgY-6);
        if(done){primary.textContent='Overall GPA · '+s.primary;primary.setAttribute('font-size','23');notice.textContent=s.creditReady?'':'Negative or zero-total credits: widths unavailable.';setRegion(average,'Weighted average',s.primary+' GPA','var(--text)');}
      }};
  }

  function build(tool, panel) {
    const titles={
      'final-grade':'Target Grade Climber','grade-percentage':'Score Achievement Board','weighted-grade':'Contribution Balance',
      attendance:'Attendance Threshold Tracker','study-time':'Study Session Timeline','exam-score':'Exam Performance Matrix',
      'reading-time':'Reading Time Visual','gpa-scale':'GPA Conversion Bridge','cgpa':'Semester Performance Journey','gpa':'Credit-Weighted GPA Skyline'
    };
    const descriptions={
      'final-grade':'Current grade and target grade meet on a path; the required final exam score is shown from the calculator result.',
      'grade-percentage':'Earned marks fill a proportional score track against possible marks.',
      'weighted-grade':'Two component contributions use one percentage-point scale, normalized to the entered weights.',
      attendance:'Attended and missed class proportions, separate current and target markers, and the calculated consecutive-class goal.',
      'study-time':'Required study sessions only; grouped ranges show their combined hours and daily allocation, with a proportional final session.',
      'exam-score':'Earned and remaining marks, a score marker, and the estimated grade band using this calculator’s existing thresholds.',
      'reading-time':'A layered book links word count and reading pace to a duration clock and adaptive time scale; no completed reading progress is implied.',
      'gpa-scale':'Source percentage and estimated GPA are placed on their respective scales using this calculator’s conversion.',
      cgpa:'Previous CGPA and semester GPA combine through their credit shares into one updated cumulative GPA; no institutional GPA maximum is assumed.',
      gpa:'Course heights show grades on one shared scale, widths show relative credits, and a dashed line marks the calculated weighted average.'
    };
    const svg=svgFor(panel,titles[tool],descriptions[tool]);
    if(tool==='final-grade')return finalGrade(svg);
    if(tool==='grade-percentage')return gradePercentage(svg);
    if(tool==='weighted-grade')return weightedGrade(svg);
    if(tool==='attendance')return attendance(svg);
    if(tool==='study-time')return studyTime(svg);
    if(tool==='exam-score')return examScore(svg);
    if(tool==='reading-time')return readingTime(svg);
    if(tool==='gpa-scale')return gpaScale(svg);
    if(tool==='cgpa')return cgpa(svg);
    if(tool==='gpa')return gpa(svg);
    return null;
  }

  function blend(a,b,t) {
    if(typeof a==='number'&&typeof b==='number')return a+(b-a)*t;
    if(Array.isArray(a)&&Array.isArray(b))return b.map((v,i)=>blend(a[i]??(v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,n])=>[k,typeof n==='number'?0:n])):typeof v==='number'?0:v),v,t));
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
      const out={};for(const key of Object.keys(b))out[key]=key in a?blend(a[key],b[key],t):b[key];return out;
    }
    return t<1?a:b;
  }

  function fitLabels(panel) {
    panel.querySelectorAll('svg text').forEach(node=>{
      node.removeAttribute('textLength');node.removeAttribute('lengthAdjust');
      const x=Number(node.getAttribute('x')),anchor=node.getAttribute('text-anchor');
      const limit=Number(node.dataset.maxWidth)||(anchor==='middle'?2*Math.min(x-20,340-x):anchor==='end'?x-20:340-x);
      const natural=typeof node.getComputedTextLength==='function'?node.getComputedTextLength():0;if(natural>limit&&limit>0){node.setAttribute('textLength',limit);node.setAttribute('lengthAdjust','spacingAndGlyphs');}
    });
  }

  function installTooltip(panel) {
    const scoreBoard=panel.dataset.eduTool==='grade-percentage';
    const contributionBoard=panel.dataset.eduTool==='weighted-grade',attendanceBoard=panel.dataset.eduTool==='attendance',studyBoard=panel.dataset.eduTool==='study-time',examBoard=panel.dataset.eduTool==='exam-score',readingBoard=panel.dataset.eduTool==='reading-time',gpaBoard=panel.dataset.eduTool==='gpa-scale',cgpaBoard=panel.dataset.eduTool==='cgpa',skylineBoard=panel.dataset.eduTool==='gpa',movingValue=scoreBoard||contributionBoard||attendanceBoard||studyBoard||examBoard||readingBoard||gpaBoard||cgpaBoard||skylineBoard;
    const overlay=document.createElement('div');overlay.className='edu-hover-overlay';overlay.hidden=true;overlay.setAttribute('aria-hidden','true');
    // Keep the pointer connector out of both PNG and Print snapshots.
    if(movingValue)overlay.setAttribute('data-caluler-diagram-export-ignore','');
    const connector=movingValue?add(overlay,'svg',{'aria-hidden':'true',class:'edu-hover-link'}):null;
    const link=connector?add(connector,'path',{fill:'none','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round'}):null;
    const tip=document.createElement('div');tip.className='edu-value-tip';tip.id='edu-value-tip';tip.setAttribute('role','tooltip');overlay.appendChild(tip);
    panel.appendChild(overlay);
    let active=null,point={x:0,y:0,mode:'focus'},frame=0,suppressedFocus=null;
    const clampLocal=(v,a,b)=>Math.max(a,Math.min(b,v));
    function place(){
      if(!active)return;
      // A display:none overlay reports zero geometry; reveal it before measuring its local coordinate space.
      overlay.hidden=false;overlay.setAttribute('aria-hidden','false');
      const overlayRect=overlay.getBoundingClientRect(),margin=8;
      const leftBound=margin,rightBound=Math.max(margin,overlay.clientWidth-margin),topBound=margin,bottomBound=Math.max(margin,overlay.clientHeight-margin);
      if(rightBound<=leftBound||bottomBound<=topBound)return;
      tip.style.maxWidth=Math.max(48,Math.min(220,rightBound-leftBound,innerWidth-2*margin))+'px';
      const box=tip.getBoundingClientRect(),x=clampLocal(point.x-overlayRect.left+overlay.scrollLeft,leftBound,rightBound),y=clampLocal(point.y-overlayRect.top+overlay.scrollTop,topBound,bottomBound),svg=active.ownerSVGElement;
      const candidates=[[x+14,y+14],[x-box.width-14,y+14],[x+14,y-box.height-14],[x-box.width-14,y-box.height-14]];
      const fits=c=>c[0]>=leftBound&&c[1]>=topBound&&c[0]+box.width<=rightBound&&c[1]+box.height<=bottomBound;
      const overlaps=c=>Array.from(svg?.querySelectorAll('text')||[]).some(el=>{const b=el.getBoundingClientRect(),l=b.left-overlayRect.left,t=b.top-overlayRect.top;return c[0]<l+b.width&&c[0]+box.width>l&&c[1]<t+b.height&&c[1]+box.height>t;});
      let chosen=candidates.find(c=>fits(c)&&!overlaps(c))||candidates.find(fits)||[clampLocal(x-box.width/2,leftBound,Math.max(leftBound,rightBound-box.width)),clampLocal(y-box.height/2,topBound,Math.max(topBound,bottomBound-box.height))];
      if(movingValue){
        const obstacleSelector=skylineBoard?'svg.edu-svg text,.edu-sky-face,.edu-heading,.edu-note':cgpaBoard?'svg.edu-svg text,.edu-cgpa-card,.edu-cgpa-track,.edu-cgpa-result-panel,.edu-heading,.edu-note':gpaBoard?'svg.edu-svg text,.edu-gpa-track,.edu-gpa-marker,.edu-heading,.edu-note':readingBoard?'svg.edu-svg text,.edu-reading-track,.edu-reading-page,.edu-reading-bezel,.edu-heading,.edu-note':examBoard?'svg.edu-svg text,.edu-exam-track,.edu-exam-band-cell,.edu-exam-marker,.edu-exam-grade-badge,.edu-heading,.edu-note':studyBoard?'svg.edu-svg text,.edu-study-track,.edu-heading,.edu-note':attendanceBoard?'svg.edu-svg text,.edu-attendance-track,.edu-attendance-indicator,.edu-heading,.edu-note':contributionBoard?'svg.edu-svg text,.edu-weighted-track,.edu-heading,.edu-note':'svg.edu-svg text,.edu-score-pill,.edu-score-track,.edu-heading,.edu-note';
        const obstacles=Array.from(panel.querySelectorAll(obstacleSelector)).filter(el=>getComputedStyle(el).visibility!=='hidden').map(el=>{const b=el.getBoundingClientRect();return {l:b.left-overlayRect.left-3,t:b.top-overlayRect.top-3,r:b.right-overlayRect.left+3,b:b.bottom-overlayRect.top+3};});
        const clear=c=>!obstacles.some(b=>c[0]<b.r&&c[0]+box.width>b.l&&c[1]<b.b&&c[1]+box.height>b.t);
        const xs=[x+14,x-box.width-14,x-box.width/2,leftBound,rightBound-box.width];
        const ys=[y-box.height-14,y+14,...obstacles.flatMap(b=>[b.t-box.height,b.b])];
        const options=ys.flatMap(top=>xs.map(left=>[clampLocal(left,leftBound,Math.max(leftBound,rightBound-box.width)),top])).filter(c=>fits(c)&&clear(c));
        options.sort((a,b)=>Math.hypot(a[0]+box.width/2-x,a[1]+box.height/2-y)-Math.hypot(b[0]+box.width/2-x,b[1]+box.height/2-y));
        chosen=options[0]||chosen;
      }
      tip.style.left=clampLocal(chosen[0],leftBound,Math.max(leftBound,rightBound-box.width))+'px';
      tip.style.top=clampLocal(chosen[1],topBound,Math.max(topBound,bottomBound-box.height))+'px';
      if(link){
        const left=parseFloat(tip.style.left),top=parseFloat(tip.style.top);
        const startX=clampLocal(x,left,left+box.width),startY=clampLocal(y,top,top+box.height);
        const angle=Math.atan2(y-startY,x-startX),backX=x-5*Math.cos(angle),backY=y-5*Math.sin(angle);
        link.setAttribute('d',`M ${startX} ${startY} L ${x} ${y} M ${backX+3*Math.sin(angle)} ${backY-3*Math.cos(angle)} L ${x} ${y} L ${backX-3*Math.sin(angle)} ${backY+3*Math.cos(angle)}`);
      }
    }
    function show(node,x,y,mode='focus'){
      if(!node?.dataset.eduValue)return;
      if(active&&active!==node)active.removeAttribute('aria-describedby');
      active=node;
      const raw=node.dataset.eduColor||'var(--caluler-brand-accent)';
      const color=raw.startsWith('var(')?getComputedStyle(panel).getPropertyValue(raw.slice(4,-1).trim()).trim()||raw:raw;
      tip.style.setProperty('--edu-tip-color',color);tip.style.color=color;
      if(link)link.setAttribute('stroke',color);
      tip.textContent=movingValue?node.dataset.eduValueText:node.dataset.eduLabel+': '+node.dataset.eduValueText;
      node.setAttribute('aria-describedby',tip.id);
      if(!Number.isFinite(x)||!Number.isFinite(y)){const b=node.getBoundingClientRect();x=b.left+b.width/2;y=b.top+b.height/2;}
      point={x,y,mode};place();
    }
    function hide(){if(active)active.removeAttribute('aria-describedby');active=null;overlay.hidden=true;overlay.setAttribute('aria-hidden','true');}
    panel.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){const n=e.target.closest?.('[data-edu-value]');if(n)show(n,e.clientX,e.clientY,'pointer');}});
    panel.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&active&&e.target.closest?.('[data-edu-value]')===active){point={x:e.clientX,y:e.clientY,mode:'pointer'};if(!frame)frame=requestAnimationFrame(()=>{frame=0;place();});}});
    panel.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest?.('[data-edu-value]')&&!e.relatedTarget?.closest?.('[data-edu-value]'))hide();});
    panel.addEventListener('pointerdown',e=>{const n=e.target.closest?.('[data-edu-value]');if(e.pointerType!=='mouse'){if(n){show(n,e.clientX,e.clientY,'touch');suppressedFocus=n;}else hide();}else if(n)show(n,e.clientX,e.clientY,'pointer');});
    panel.addEventListener('focusin',e=>{const n=e.target.closest?.('[data-edu-value]');if(n===suppressedFocus){suppressedFocus=null;return;}suppressedFocus=null;show(n);});
    panel.addEventListener('focusout',e=>{if(!e.relatedTarget?.closest?.('[data-edu-value]'))hide();});
    panel.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});window.addEventListener('scroll',hide,{passive:true});window.addEventListener('resize',hide);panel.addEventListener('edu-commit',hide);
  }

  function initialize() {
    document.querySelectorAll('[data-edu-tool]').forEach(panel=>{
      if(panel.dataset.eduBound==='true')return;
      const result=document.getElementById('result'),renderer=build(panel.dataset.eduTool,panel);
      if(!result||!renderer)return;
      panel.dataset.eduBound='true';
      const scoreBoard=panel.dataset.eduTool==='grade-percentage';
      if(scoreBoard)panel.querySelector('.edu-note').textContent='Track: 0–100% · off-scale scores keep their actual value.';
      const initial=panel.dataset.eduTool==='final-grade'||scoreBoard?renderer.initial?.():null;
      let shown=initial||renderer.neutral,raf=0,pending=null;
      function animate(target){
        panel.dispatchEvent(new Event('edu-commit'));if(raf)cancelAnimationFrame(raf);
        const from=scoreBoard?{...shown,ready:target.ready}:shown,start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1800;
        // Commit tooltip values once; the score board also interpolates its visible numbers.
        renderer.draw(target,true);renderer.draw(from,false);fitLabels(panel);
        panel.dataset.calulerAnimating='true';
        function tick(now){const p=duration?clamp((now-start)/duration,0,1):1;shown=(panel.dataset.eduTool==='weighted-grade'||panel.dataset.eduTool==='attendance'||panel.dataset.eduTool==='study-time'||panel.dataset.eduTool==='exam-score'||panel.dataset.eduTool==='reading-time'||panel.dataset.eduTool==='cgpa'||panel.dataset.eduTool==='gpa')&&p===1?target:blend(from,target,.5-.5*Math.cos(Math.PI*p));renderer.draw(shown,p===1);if(p<1){raf=requestAnimationFrame(tick);}else{shown=target;raf=0;panel.dataset.calulerAnimating='false';fitLabels(panel);}}
        raf=requestAnimationFrame(tick);
      }
      function commit(){
        if(!pending)return;
        const snapshot=pending;pending=null;
        const bold=getBold(result);if(!bold.length)return;
        let state;inputSnapshot=snapshot;try{state=renderer.read(bold);}finally{inputSnapshot=null;}
        if(!state)return;
        animate(state);panel.dataset.eduCalculated='true';
        const desc=panel.querySelector('svg desc');if(desc)desc.textContent=panel.querySelector('h2').textContent+'. Calculated result: '+bold.join('; ');
      }
      function arm(event){
        const host=panel.closest('.edu-live-layout'),button=event.target.closest?.('#calcBtn,button[onclick]');
        const click=event.type==='click'&&button&&host?.contains(button);
        const enter=event.type==='keydown'&&event.key==='Enter'&&host?.contains(event.target)&&event.target.matches('input,select')&&host.querySelector('#calcBtn');
        if(!click&&!enter)return;
        pending=new Map(Array.from(host.querySelectorAll('input,select')).map(n=>[n,n.value]));
      }
      // Capture before the existing Calculate handlers. The observer commits after result decorators.
      document.addEventListener('click',arm,true);document.addEventListener('keydown',arm,true);
      new MutationObserver(()=>{if(pending)commit();}).observe(result,{childList:true,subtree:true,characterData:true});
      renderer.draw(shown,Boolean(initial));fitLabels(panel);installTooltip(panel);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();
})();
