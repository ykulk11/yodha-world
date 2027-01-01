// One loop of independent left and right noise feeds the engine, air and
// water filters. The envelopes follow the simulation instead of a timer.
// Each update also schedules silence if the tab or the world is paused.
export function driveSound(ctx, bus) {
  const sound=ctx.createBuffer(2,ctx.sampleRate*2,ctx.sampleRate);
  for(let channel=0;channel<2;channel++) {
    const samples=sound.getChannelData(channel);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  const source=ctx.createBufferSource();
  source.buffer=sound;
  source.loop=true;
  function layer(type,q) {
    const filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    filter.type=type;
    filter.Q.value=q;
    gain.gain.value=0;
    source.connect(filter).connect(gain).connect(bus);
    return (now,frequency,level)=>{
      filter.frequency.setTargetAtTime(frequency,now,.06);
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(level,now,.039);
      gain.gain.setTargetAtTime(0,now+.18,.1);
    };
  }
  const burn=layer("lowpass",2.4),rush=layer("bandpass",.82),foam=layer("highpass",1);
  source.start();
  let next=0;
  function pulse(start,peak,end,t) {
    return Math.max(0,Math.min((t-start)/(peak-start),(end-t)/(end-peak),1));
  }
  return (time,speed,impact)=>{
    const now=ctx.currentTime;
    if(now<next)return;
    next=now+1/38;
    const throttle=Math.min(1,Math.abs(speed)/32);
    const thrust=pulse(.15,.88,impact,time);
    const wind=pulse(.93,impact-.55,impact+.17,time);
    const surf=pulse(impact-.04,impact+.16,impact+2.31,time);
    burn(now,104+260*thrust+98*throttle,.88*thrust+.16*throttle);
    rush(now,370+1290*wind+460*throttle,.17*wind+.04*throttle+.18*surf);
    foam(now,1830+1370*surf,.069*surf+.023*throttle*(.79+.21*Math.sin(now*3.31)));
  };
}
