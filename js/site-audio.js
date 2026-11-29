(()=>{ 
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  let context=null;
  let unlocked=false;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const getContext=()=>{
    if(!AudioContextClass)return null;
    if(!context)context=new AudioContextClass();
    if(context.state==='suspended')context.resume().catch(()=>{});
    return context;
  };
  const tone=(frequency,start,duration,volume,type='sine')=>{
    const ctx=getContext();if(!ctx)return;
    const oscillator=ctx.createOscillator();
    const gain=ctx.createGain();
    oscillator.type=type;
    oscillator.frequency.setValueAtTime(frequency,ctx.currentTime+start);
    gain.gain.setValueAtTime(0.0001,ctx.currentTime+start);
    gain.gain.exponentialRampToValueAtTime(volume,ctx.currentTime+start+0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+start+duration);
    oscillator.connect(gain);gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime+start);
    oscillator.stop(ctx.currentTime+start+duration+0.02);
  };
  const click=()=>{if(reduced)return;tone(660,0,0.055,0.022,'sine');tone(880,0.045,0.07,0.014,'triangle');};
  const download=()=>{if(reduced)return;tone(520,0,0.07,0.022,'triangle');tone(780,0.075,0.09,0.018,'sine');tone(1040,0.17,0.11,0.014,'sine');};
  const unlock=()=>{if(unlocked)return;unlocked=true;const ctx=getContext();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});};
  document.addEventListener('pointerdown',unlock,{once:true,passive:true});
  document.addEventListener('keydown',unlock,{once:true});
  const speakSuccess=()=>{
    if(!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance)return;
    try{
      window.speechSynthesis.cancel();
      const message=new SpeechSynthesisUtterance('Your message has been received. Mr. Rijan Adhikari will reply as soon as possible.');
      message.lang='en-GB';message.rate=0.91;message.pitch=0.78;message.volume=0.92;
      const voices=window.speechSynthesis.getVoices();
      const english=voices.filter(voice=>/^en(-|_)/i.test(voice.lang));
      const preferred=english.find(voice=>/en-GB/i.test(voice.lang)&&/male|daniel|george|ryan|arthur|oliver/i.test(voice.name))
        ||english.find(voice=>/en-GB/i.test(voice.lang))
        ||english.find(voice=>/male|daniel|george|ryan|arthur|oliver/i.test(voice.name))
        ||english[0];
      if(preferred)message.voice=preferred;
      window.speechSynthesis.speak(message);
    }catch(error){/* Audio is an enhancement; the on-page success message remains available. */}
  };
  document.addEventListener('click',event=>{
    const target=event.target instanceof Element?event.target:null;
    if(!target)return;
    const downloadLink=target.closest('a[download],a[href$=".pdf"]');
    if(downloadLink){download();return;}
    const interactive=target.closest('a,button,[role="button"],.project-card,.cert-item,.tool-card,.skill-chip,.education-item,.timeline__item');
    if(interactive&&!interactive.matches(':disabled,[aria-disabled="true"]'))click();
  },true);
  window.SiteAudio={speakSuccess};
})();