// Original illustrations. All observations and surfaces here are synthetic.
const Figures = (() => {
  const TAU = Math.PI * 2;
  const {exp, cos, sin, sqrt, log, abs, min, max} = Math;
  const ink = '#143c97';
  function rng(seed) {
    return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  }
  const gauss = r => sqrt(-2 * log(1 - r())) * cos(TAU * r());
  function draw(canvas, width, height, render) {
    const c = canvas.getContext('2d');
    if (!c) return;
    const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    canvas.width = width * scale;
    canvas.height = height * scale;
    c.scale(scale, scale);
    c.lineJoin = c.lineCap = 'round';
    render(c);
  }
  function line(c, points, color, width = 1, fill) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (color) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  }
  function dot(c, xy, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(...xy, r, 0, TAU);
    c.fill();
  }
  function legend(c, xy, text) {
    c.fillStyle = '#49689d';
    c.font = 'italic 19px Georgia, serif';
    c.fillText(text, ...xy);
  }
  const project = (u,v,z=0) => [213 + 461*u - 185*v, 194 + 83*u + 140*v - z];
  function plane(c) {
    for (let i=0; i<=20; ++i) {
      const v=i/20;
      const color = i%5 ? '#b4cbf069' : '#93afda90';
      line(c, [project(v,0),project(v,1)],color,.73);
      line(c, [project(0,v),project(1,v)],color,.73);
    }
    line(c, [project(0,0),project(0,1),project(1,1),project(1,0)],'#708fc9',.85);
    legend(c, [500,442], 'x₁');
    legend(c, [4,337], 'x₂');
  }
  function peak(u,v,a,b,s,t,rho=0) {
    const x=(u-a)/s, y=(v-b)/t;
    return exp(-.5*(x*x-2*rho*x*y+y*y)/(1-rho*rho));
  }
  function surface(c, smooth) {
    const r=rng(13);
    function height(u,v) {
      if (smooth) return 151*peak(u,v,.31,.36,.18,.20,.5)
        + 112*peak(u,v,.69,.70,.22,.15,-.55)
        + 84*peak(u,v,.74,.26,.13,.14,-.35);
      return 252*peak(u,v,.594,.375,.144,.151,-.17)
        + 142*peak(u,v,.285,.664,.127,.144,.28)
        + 71*peak(u,v,.778,.732,.113,.115,-.17);
    }
    // Draw a field of sample points, then paint the mesh from back to front.
    plane(c);
    for(let i=0;i<(smooth?880:1150);++i) {
      const u=r(), v=r(), h=height(u,v);
      const z=h + (smooth?27:43)*abs(gauss(r)) + 7;
      const xy=project(u,v,z);
      if (xy[1]<10 || xy[1]>443) continue;
      const size=.38+1.45*r()**3, alpha=.22+r()*.6;
      dot(c,xy,size,'rgba(46,106,210,'+alpha+')');
    }
    const rows=84, cols=160;
    const row=j=>Array.from({length:cols+1},(_,i)=>project(i/cols,j/rows,height(i/cols,j/rows)));
    let back=row(0);
    const wash=c.createLinearGradient(0,42,0,384);
    wash.addColorStop(0,'#ecf5ff');
    wash.addColorStop(.38,'#c4ddff');
    wash.addColorStop(.74,'#dfeeff');
    wash.addColorStop(1,'#f9fcff');
    const wire=c.createLinearGradient(0,80,0,390);
    wire.addColorStop(0,'#1045c2');
    wire.addColorStop(.52,'#205ce2');
    wire.addColorStop(.82,'#407bec');
    wire.addColorStop(1,'#92b8f6');
    for(let j=1;j<=rows;j++) {
      const front=row(j);
      const strip=back.concat(front.slice().reverse());
      line(c,strip,wash,1,wash);
      line(c,back,wire,.96);
      for(let i=0;i<=cols;i+=2) {
        line(c,[back[i],front[i]],i%8?'#286aec94':'#185cdcc7',i%8 ? .73 : .94);
      }
      back=front;
    }
    line(c,back,'#679be5',1);
    if (smooth) {
      for (let i=0;i<130;i++) {
        const u=r(),v=r(),h=height(u,v);
        const xy=project(u,v,h+gauss(r)*14);
        line(c,[project(u,v,h),xy],'#033c897a',.8);
        dot(c,xy,1.8,ink);
      }
    }
  }
  function clusters(c) {
    const r=rng(555);
    plane(c);
    const groups=[
      [.25,.65,113,.46,'#2665db'],
      [.47,.28,159,-.65,'#665bc3'],
      [.77,.58,94,.21,'#168b99']
    ];
    for(const [u,v,z,angle,col] of groups) {
      const center=project(u,v,z);
      c.setLineDash([3,4]);
      line(c,[center,project(u,v)],col,.85);
      c.setLineDash([]);
      c.save();c.translate(...center);c.rotate(angle);
      for(let j=2;j<=6;j++) {
        c.beginPath();c.ellipse(0,0,22*j,9*j,0,0,TAU);
        c.fillStyle=col+'0a';c.fill();
        c.strokeStyle=col+'93';c.lineWidth=.8;c.stroke();
      }
      for(let k=0;k<450;k++) {
        const dx=50*gauss(r),dy=20*gauss(r),s=.55+1.95*r();
        if (center[1]+dx*sin(angle)+dy*cos(angle)>10) dot(c,[dx,dy],s,col+'bb');
      }
      line(c,[[-141,0],[141,0]],col,1.15);
      dot(c,[0,0],6,'#fff');
      dot(c,[0,0],4,col);
      c.restore();
    }
  }
  function figure(canvas,id) {
    draw(canvas,700,460,c=>id===1?clusters(c):surface(c,id===2));
  }
  function thumbnail(canvas) {
    const kind=canvas.dataset.plot;
    const r=rng(25);
    draw(canvas,180,120,c=>{
      const palette={
        matrix:'#eef4ff', clusters:'#ecf8f6', qtl:'#fcf4e9',
        frechet:'#f2f0fc', sparse:'#ecf7ff', tensor:'#f6eff8'
      };
      c.fillStyle=palette[kind];
      c.fillRect(0,0,180,120);
      if (kind==='matrix') {
        // An illustrative block signal plus noise.
        const colors=['#dfebff','#d1e1ff','#b8d3fb','#93b7f7','#709ff0','#447be0','#2159bf','#113e98'];
        for(let i=0;i<18;++i) for(let j=0;j<11;++j) {
          const s=peak(i,j,4,2.5,1.9,1.9)+peak(i,j,10,7.6,2.4,1.6)+peak(i,j,15,3,1.6,1.8);
          c.fillStyle=colors[min(7,Math.floor(5.8*s+3.3*r()**1.9))];
          c.fillRect(23+i*7.5,19+j*7.5,6.5,6.5);
        }
      } else if (kind==='clusters') {
        for(const [x,y,a,color] of [[55,63,-.86,'#1a8d90'],[108,40,.49,'#3965cb'],[117,82,-.4,'#449770']]) {
          c.save(); c.translate(x,y); c.rotate(a);
          for(let i=1;i<=3;++i) {
            c.beginPath(); c.ellipse(0,0,12*i,5*i,0,0,TAU);
            c.lineWidth=.65; c.strokeStyle=color+'a1'; c.stroke();
          }
          for(let i=0;i<82;++i) dot(c,[gauss(r)*15,gauss(r)*6],.65+r()*.86,color+'cf');
          c.restore();
        }
      } else if(kind==='qtl') {
        c.setLineDash([4,3]); line(c,[[18,31],[162,31]],'#b06323',1);
        c.setLineDash([]);
        for(let i=0;i<15;i++) {
          let h=87+r()*13;
          const points=[];
          for(let j=0;j<=18;j++) {
            h+=(r()-.5)*11-1.9-i*.085;
            points.push([18+8*j,h]);
          }
          line(c,points,i===14?'#994211':'#dd893880',i===14?2:1.1);
        }
      } else if(kind==='frechet') {
        for(let i=0;i<12;i++) for(let j=0;j<8;j++) {
          const a=cos(j*.56-i*.48);
          c.beginPath();c.ellipse(29+11*i,20+11*j,5.4,1.7+abs(a),a,0,TAU);
          c.fillStyle=a>0?'#716ac7':'#978ed7';c.fill();
        }
      } else if(kind==='sparse') {
        for(let i=0;i<110;++i){
          const x=r()*140;
          dot(c,[x+20,92-.46*x+gauss(r)*10],1.45,'#1a70b7aa');
        }
        line(c,[[17,94],[163,25]],'#1656a7',1.6);
      } else {
        for(let k=0;k<4;++k) for(let i=0;i<8;i++) for(let j=0;j<6;j++) {
          const x=31+i*11+15*k,y=38+j*11-k*7;
          c.fillStyle=['#dbbce8','#b496d9','#936cc4','#69459c'][Math.floor(r()*4)];
          c.fillRect(x,y,9.5,9.5);
        }
      }
    });
  }
  return {figure, thumbnail};
})();
