(() => {
  const han = /\p{Script=Han}/u;
  const ui = {
    '全部結果':'All outcomes', '全部居民':'All residents', '成功':'Success', '失敗':'Failed',
    '所有紀錄':'All records', '篩選居民':'Filter by resident', '篩選結果':'Filter by outcome',
    '依居民篩選':'Filter by resident', '搜尋對話或行動':'Search dialogue or actions',
    '沒有符合條件的紀錄':'No matching records', '載入前 200 筆紀錄':'Show 200 older records',
    '亞當':'Adam', '夏娃':'Eve', '梅莉':'Meri', '帕伊':'Pay', '蒂雅':'Tiya',
    '塞努':'Senu', '納赫特':'Nakht', '胡伊':'Huy', '世界':'World',
  };
  const index = Object.assign(Object.create(null), window.WorldEnglishIndex);
  const style = document.createElement('style');
  style.textContent = 'select,input,textarea{max-inline-size:100%;min-inline-size:0} #history p,#history span,#history strong{overflow-wrap:anywhere}';
  document.head.append(style);
  const normalized = text => text.trim().replace(/\s+/g, ' ');
  const pending = 'English translation pending';
  window.WorldEnglish = {
    merge(translations) {
      if (!translations || typeof translations !== 'object') return;
      for (const [source, target] of Object.entries(translations)) {
        if (typeof target === 'string' && target.trim() && !han.test(target)) {
          index[normalized(source)] = target;
        }
      }
    },
    get enabled() { return window.SiteLanguage?.language === 'en'; },
    lookup(text) { const key = normalized(text); return ui[key] || index[key]; },
    display(original, prior) {
      const label = ui[normalized(original)];
      if (label) return label;
      if (!han.test(prior)) return prior;
      const exact = this.lookup(original) || this.lookup(prior);
      if (exact) return exact;
      const parts = prior.split(/( · |、)/).map(part => {
        if (part === '、') return ', ';
        return han.test(part) ? (this.lookup(part) || part) : part;
      }).join('');
      return han.test(parts) ? pending : parts;
    },
    text(text) {
      if (!this.enabled || !text) return text || '';
      if (!han.test(text)) return text;
      return this.lookup(text) || window.SiteLanguage.translate(text);
    },
  };
})();

document.addEventListener('site-language-change', ({detail}) => {
  const records = document.getElementById('history');
  if (!records) return;
  let note = document.getElementById('world-translation-note');
  if (!note) {
    note = document.createElement('small');
    note.id = 'world-translation-note';
    note.textContent = 'English dialogue is machine-translated. Switch to Traditional Chinese to read the original.';
    records.before(note);
  }
  note.hidden = detail.language !== 'en';
});
