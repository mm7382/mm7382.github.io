"""Build a reusable English phrase index for the public Eden and Egypt viewers."""
import argparse
import json
import os
import re
from functools import lru_cache
from html.parser import HTMLParser
from itertools import batched
from pathlib import Path

HAN = re.compile(r'[\u3400-\u9fff\uf900-\ufaff\U00020000-\U000323af]')
GLOSSARY = {
    '亞當': 'Adam', '夏娃': 'Eve', '梅莉': 'Meri', '帕伊': 'Pay', '蒂雅': 'Tiya',
    '塞努': 'Senu', '納赫特': 'Nakht', '胡伊': 'Huy', '世界': 'World',
    '已抵達河階營地。': 'Arrived at the river terrace camp.',
}
CACHE = Path(os.environ.get('WORLD_ENGLISH_HOME', '/Volumes/MichaelSSD/06_Agent肥肉/DevelopmentCaches/world-translation'))

def normalize(s):
    return ' '.join(s.split())

def strings(value):
    if isinstance(value, str):
        if HAN.search(value):
            yield normalize(value)
    elif isinstance(value, dict):
        for key, item in value.items():
            yield from strings(key)
            yield from strings(item)
    elif isinstance(value, list):
        for item in value:
            yield from strings(item)

class PublicPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.texts = set()
        self.mode = None
        self.state = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style'):
            self.mode = tag
            self.state = attrs.get('id')
        for name in ('title', 'alt', 'placeholder', 'aria-label', 'value'):
            if name in attrs:
                self.texts.update(strings(attrs[name]))

    def handle_endtag(self, tag):
        if tag == self.mode:
            self.mode = self.state = None

    def handle_data(self, value):
        if self.mode is None:
            self.texts.update(strings(value))
        elif self.mode == 'script':
            if self.state in ('initial', 'snapshot', 'terrain-art', 'facility-art'):
                self.texts.update(strings(json.loads(value)))
            elif len(value) < 500_000:
                # Include authored labels assembled by the viewer at run time.
                for match in re.finditer(r'''(["'\x60])((?:\\.|(?!\1)[^\\\n]){1,650})\1''', value):
                    text = match[2]
                    if HAN.search(text) and not re.search(r'[<>{}]', text):
                        self.texts.update(strings(text))
                self.texts.update(s for s in re.findall(r'[\u3400-\u9fff]{2,}', value) if len(s) < 100)

@lru_cache(maxsize=1)
def model():
    import ctranslate2
    import sentencepiece as spm
    from opencc import OpenCC
    path = CACHE / 'model'
    return (
        ctranslate2.Translator(str(path), device=os.environ.get('WORLD_ENGLISH_DEVICE','cpu'),
                              compute_type='float16' if os.environ.get('WORLD_ENGLISH_DEVICE')=='mps' else 'int8',
                              intra_threads=4, inter_threads=2),
        spm.SentencePieceProcessor(model_file=str(path/'source.spm')),
        spm.SentencePieceProcessor(model_file=str(path/'target.spm')),
        OpenCC('t2s'),
    )

def cached():
    path = CACHE/'translations.json'
    return json.loads(path.read_text()) if path.exists() else {}

def save_cache(cache):
    temporary = CACHE/f'.translations-{os.getpid()}.json'
    temporary.write_text(json.dumps(cache, ensure_ascii=False, separators=(',', ':')))
    os.replace(temporary, CACHE/'translations.json')

def apply_templates(texts, known):
    token = re.compile(r'\{([a-zA-Z][a-zA-Z0-9_]*)\}')
    templates = []
    for source, target in known.items():
        matches = list(token.finditer(source))
        if not matches or any(m[0] not in target for m in matches):
            continue
        end, parts = 0, []
        for m in matches:
            parts.extend((re.escape(source[end:m.start()]), '(.+?)'))
            end = m.end()
        parts.append(re.escape(source[end:]))
        templates.append((len(source), re.compile(''.join(parts)), target, [m[0] for m in matches]))
    templates.sort(reverse=True, key=lambda row: row[0])
    for text in set(texts)-known.keys():
        for _, pattern, target, names in templates:
            match = pattern.fullmatch(text)
            if not match:
                continue
            output = target
            for name, value in zip(names, match.groups(), strict=True):
                output = output.replace(name, known.get(value, value))
            if not HAN.search(output):
                known[text] = output
                break

def translate(texts, existing=None, persist=True):
    import fcntl
    CACHE.mkdir(parents=True, exist_ok=True)
    with (CACHE/'translations.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX if persist else fcntl.LOCK_SH)
        cache = cached()
        known = dict(cache)
        known.update(GLOSSARY)
        known.update(existing or {})
        apply_templates(texts, known)
        todo = sorted(set(texts)-known.keys(), key=lambda s:(len(s),s))
        if todo:
            print(f'Machine translating {len(todo)} uncached phrases',file=__import__('sys').stderr,flush=True)
            translator, source, target, convert = model()
            for group in batched(todo, 192):
                tokens = source.encode([convert.convert(text) for text in group], out_type=str)
                max_output = max(40, max(map(len, tokens)) * 3 + 24)
                predictions = translator.translate_batch(
                    tokens, max_batch_size=1500, batch_type='tokens', beam_size=2,
                    max_input_length=0, max_decoding_length=max_output,
                    no_repeat_ngram_size=2, repetition_penalty=1.25,
                )
                for text, result in zip(group, predictions, strict=True):
                    output = normalize(target.decode(result.hypotheses[0]))
                    output = re.sub(r'\b([A-Za-z]+)\s+\1\b',r'\1',output,flags=re.I)
                    if output and not HAN.search(output):
                        cache[text] = known[text] = output
            if persist:
                save_cache(cache)
        return {text: known[text] for text in sorted(set(texts)) if text in known}

def write_index(path, values):
    path.write_text('/* English assisted by Helsinki-NLP OPUS-MT (zh-en), https://huggingface.co/Helsinki-NLP/opus-mt-zh-en */\nwindow.WorldEnglishIndex = '+json.dumps(values, ensure_ascii=False, separators=(',', ':')).replace('<',r'\u003c')+';\n')

def main():
    import sys
    if sys.argv[1:] == ['--frame']:
        value = json.load(sys.stdin)
        value.pop('english', None)
        texts = set(strings(value))
        english = translate(texts)
        required = set(strings(value.get('history', [])))
        if not required.issubset(english):
            print('Public dialogue translation incomplete; keep the previous published snapshot.', file=sys.stderr)
            raise SystemExit(1)
        print(json.dumps(english, ensure_ascii=False, separators=(',', ':')))
        return
    parser = argparse.ArgumentParser()
    parser.add_argument('--site', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--observed', type=Path, nargs='*', default=[])
    parser.add_argument('--world', choices=('adam-eve','egypt'))
    parser.add_argument('--check', action='store_true', help='Validate translation coverage of every archived dialogue and result.')
    args=parser.parse_args()
    root=args.site
    shared=root/'assets/futurelab-section-strings.js'
    common=json.loads(shared.read_text().split(' = ',1)[1].strip().removesuffix(';'))
    known={normalize(s):v['en'] for s,v in common.items() if HAN.search(s) and v.get('en') and not HAN.search(v['en'])}
    known.update({'亞當':'Adam','夏娃':'Eve','梅莉':'Meri','帕伊':'Pay','蒂雅':'Tiya','塞努':'Senu','納赫特':'Nakht','胡伊':'Huy','世界':'World'})
    for world, pattern in [('adam-eve','observe-*.html'),('egypt','index.html')]:
        if args.world and args.world!=world:
            continue
        folder=root/'ai-world'/world
        keys=set()
        required=set()
        for file in folder.glob(pattern):
            page=PublicPage()
            html=file.read_text()
            page.feed(html)
            state=re.search(r'<script[^>]+id="(?:snapshot|initial)"[^>]*>(.*?)</script>',html,re.S)
            if state:
                required.update(strings(json.loads(state[1]).get('history',[])))
            keys.update(page.texts)
        if (folder/'world.json').exists():
            data=json.loads((folder/'world.json').read_text())
            keys.update(strings(data))
            required.update(strings(data.get('history',[])))
        for audit in args.observed:
            for row in json.loads(audit.read_text()):
                if row['path'].startswith('/ai-world/'+world+'/'):
                    for state in row.get('out',[]):
                        keys.update(strings(state.get('misses',[])))
        print(world, len(keys), flush=True)
        if args.check:
            published=(folder/'english.js').read_text().split('window.WorldEnglishIndex = ',1)[1]
            en=json.loads(published.strip().removesuffix(';'))
            missing=required-{key for key, text in en.items() if text.strip() and not HAN.search(text)}
            print(world, len(required)-len(missing), '/',len(required),'historical source phrases validated',flush=True)
            if missing:
                raise SystemExit('Missing translations: '+repr(sorted(missing)[:8]))
            continue
        en=translate(keys, known)
        write_index(folder/'english.js', en)
        print(world, len(en), 'translated; missing', len(keys-en.keys()), flush=True)

if __name__ == '__main__':
    main()
