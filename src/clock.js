export function handAngles(time) {
  const [hour, minute, second=0] = time.split(':').map(Number);
  const minutes = minute + second/60;
  return [(hour%12 + minutes/60)*Math.PI/6, minutes*Math.PI/30, second*Math.PI/30];
}

// The wall texture and the close-up share a 200-unit dial.
export function drawDial(ctx) {
  ctx.save();
  ctx.scale(ctx.canvas.width/200,ctx.canvas.height/200);
  ctx.translate(100,100);
  ctx.fillStyle='#fff4d6';
  ctx.beginPath();
  ctx.arc(0,0,100,0,2*Math.PI);
  ctx.fill();
  ctx.fillStyle='#183f35';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 16px Arial';
  for (let i=0;i<60;i++) {
    const angle=i*Math.PI/30;
    const major=i%5===0;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillRect(major?-1.8:-.6,-95,major?3.6:1.2,major?9:4);
    ctx.restore();
    if (major) ctx.fillText(String(i/5||12),73*Math.sin(angle),-73*Math.cos(angle)+1);
  }
  ctx.font='bold 8px Arial';
  ctx.fillStyle='#587465';
  ctx.fillText('dqlinh.dev',0,37);
  ctx.restore();
}
