(() => {
  // Keep spoken contact-form confirmation, but disable interface sound effects.
  const speakSuccess = () => {
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
    try {
      window.speechSynthesis.cancel();
      const message = new SpeechSynthesisUtterance('Your message has been received. Mr. Rijan Adhikari will reply as soon as possible.');
      message.lang = 'en-GB';
      message.rate = 0.91;
      message.pitch = 0.78;
      message.volume = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const english = voices.filter(voice => /^en(-|_)/i.test(voice.lang));
      const preferred = english.find(voice => /en-GB/i.test(voice.lang) && /male|daniel|george|ryan|arthur|oliver/i.test(voice.name))
        || english.find(voice => /en-GB/i.test(voice.lang))
        || english.find(voice => /male|daniel|george|ryan|arthur|oliver/i.test(voice.name))
        || english[0];
      if (preferred) message.voice = preferred;
      window.speechSynthesis.speak(message);
    } catch (error) {
      // The on-page success message remains available if speech is unavailable.
    }
  };
  window.SiteAudio = { speakSuccess };
})();
