"""Render/verify the versioned report study and export a source-example PDF."""
import base64
import hashlib
import json
import re
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'prototypes/report-v2'
SOURCE = ROOT / 'docs/sources/Rapport_Journalier QAMARA.docx'
driver = None
session = None


def call(method,path,value=None):
    request=urllib.request.Request('http://127.0.0.1:9519'+path,
        data=json.dumps(value).encode() if value is not None else None,
        headers={'Content-Type':'application/json'},method=method)
    try:
        with urllib.request.urlopen(request,timeout=60) as response:
            result=json.load(response)['value']
    except urllib.error.HTTPError as error:
        raise RuntimeError(error.read().decode()) from error
    if isinstance(result,dict) and result.get('error'):
        raise RuntimeError(result)
    return result


def js(script):
    return call('POST',f'/session/{session}/execute/sync',{'script':script,'args':[]})


def ready():
    call('POST',f'/session/{session}/execute/async',{'script':'''
      const done=arguments[0];
      Promise.all([...document.querySelectorAll('.report-document img')].map(img=>img.decode().catch(()=>null)))
        .then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))));
    ''','args':[]})
    assert js("return document.querySelector('.report-document').dataset.imagesReady")=='true'


def screenshot(selector,name):
    element=call('POST',f'/session/{session}/element',{'using':'css selector','value':selector})
    key=element['element-6066-11e4-a52e-4f735466cecf']
    raw=call('GET',f'/session/{session}/element/{key}/screenshot')
    (OUT/'previews'/name).write_bytes(base64.b64decode(raw))


try:
    before=hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    (OUT/'previews').mkdir(exist_ok=True)
    driver=subprocess.Popen(['chromedriver','--port=9519'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for _ in range(30):
        try:
            call('GET','/status')
            break
        except Exception:
            time.sleep(.1)
    session=call('POST','/session',{'capabilities':{'alwaysMatch':{
        'browserName':'chrome','goog:chromeOptions':{'binary':'/usr/bin/chromium',
        'args':['--headless=new','--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1080']}
    }}})['sessionId']
    call('POST',f'/session/{session}/url',{'url':'http://127.0.0.1:8766/report-v2/'})
    ready()
    assert js("return document.querySelectorAll('.report-cranes img').length")==3
    assert js("return document.querySelectorAll('.equipment-photo-placeholder').length")==11
    assert js("return [...document.querySelectorAll('.equipment-photo-placeholder')].every(cell=>cell.innerHTML==='')")
    assert js("return document.querySelector('.report-cranes tbody tr .crane-image-cell').innerHTML")==''
    assert js("return [...document.querySelectorAll('.report-cranes img')].every((img,i)=>img.naturalWidth>0 && img.src.endsWith('grue-'+(i+2)+'.jpg'))")
    assert js("return document.querySelectorAll('[data-progress-cell]').length")==110
    assert js("return document.querySelectorAll('[data-report-photo]').length")==41
    assert js("return document.querySelector('[data-headcount-total]').textContent")=='56'
    assert js("return document.querySelector('[data-unit=\"2\"][data-stage=\"0\"]').textContent")=='0 %'
    assert js("return document.querySelectorAll('.report-sheet[data-report-section=\"grues\"]').length")==1
    assert js("return document.querySelectorAll('.report-sheet[data-report-section=\"engins\"]').length")==1
    assert js("return document.querySelectorAll('.report-toc li').length")==6
    assert not js("return document.querySelector('.report-toc').textContent.toLowerCase().includes('croquis')")
    assert js("return [...document.querySelectorAll('[data-toc-page]')].every(a=>document.getElementById('report-page-'+a.dataset.tocPage))")
    overflow=js("return [...document.querySelectorAll('.report-body')].filter(n=>n.scrollHeight>n.clientHeight+1).map(n=>n.closest('.report-sheet').dataset.reportPage)")
    assert not overflow, f'Content overflows pages: {overflow}'
    for page,name in [(1,'cover.png'),(2,'contents.png'),(3,'effectifs.png'),(7,'avancement.png'),(8,'photos.png')]:
        screenshot(f'#report-page-{page}',name)
    count=js("return document.querySelectorAll('.report-sheet').length")
    pdf=call('POST',f'/session/{session}/goog/cdp/execute',{'cmd':'Page.printToPDF','params':{
        'printBackground':True,'preferCSSPageSize':True,'displayHeaderFooter':False,
        'marginTop':0,'marginRight':0,'marginBottom':0,'marginLeft':0}})
    sample=OUT/'QAMARA_Rapport_V2_Exemple_2026-11-30.pdf'
    sample.write_bytes(base64.b64decode(pdf['data']))
    info=subprocess.run(['pdfinfo',str(sample)],capture_output=True,text=True,check=True).stdout
    assert int(re.search(r'^Pages:\s+(\d+)',info,re.M).group(1))==count, info
    assert 'A4' in info, info
    text=subprocess.run(['pdftotext',str(sample),'-'],capture_output=True,text=True,check=True).stdout
    assert 'QAMARA BEACHE' in text and 'SOMMAIRE' in text and 'BLOC A' in text
    assert 'Données de l’aperçu' not in text and 'Croquis' not in text
    call('POST',f'/session/{session}/url',{'url':'http://127.0.0.1:8766/desktop-browser/?report=v2#preview'})
    ready()
    assert js("return document.querySelector('.report-document').dataset.reportMode")=='live'
    js("navigate('report','grues')")
    assert js("return document.querySelectorAll('.crane-photo img').length + document.querySelectorAll('img.crane-photo').length")==3
    js("setCraneField(1,'operator','Grutier test');setCraneField(1,'entryDate','2026-11-30');setCraneField(1,'designation','Grue <test>');navigate('preview')")
    ready()
    assert js("return document.querySelector('.report-cranes tbody tr:nth-child(2)').textContent.includes('Grutier test')")
    assert js("return document.querySelector('.report-cranes tbody tr:nth-child(2)').textContent.includes('30 novembre 2026')")
    assert js("return document.querySelector('.report-cranes tbody tr:nth-child(2) td:nth-child(3)').children.length")==0
    js("state.validated=true;navigate('report','grues');setCraneField(1,'operator','Forbidden')")
    assert js("return state.cranes[1].operator")=='Grutier test'
    assert js("return [...document.querySelectorAll('.card input')].every(input=>input.readOnly)")
    js("state.validated=false;navigate('preview')")
    ready()
    assert js("return document.querySelectorAll('[data-report-photo]').length")==0
    js("state.staff[0]=27;state.progress[0][0]=42;state.progress[1][1]=null;render()")
    ready()
    assert js("return document.querySelector('[data-headcount-total]').textContent")=='57'
    assert js("return document.querySelector('[data-unit=\"0\"][data-stage=\"0\"]').textContent")=='42 %'
    assert js("return document.querySelector('[data-unit=\"1\"][data-stage=\"1\"]').textContent")=='—'
    js("state.photos=[{url:reportV2Asset(reportV2Reference.photos[0].file),caption:'<img src=x onerror=alert(1)>'}];render()")
    ready()
    assert js("return document.querySelectorAll('[data-report-photo]').length")==1
    assert js("return document.querySelector('figcaption').children.length")==0
    call('POST',f'/session/{session}/url',{'url':'http://127.0.0.1:8766/phone-browser/?report=v2#preview'})
    call('POST',f'/session/{session}/window/rect',{'width':390,'height':844})
    ready()
    assert js('return document.documentElement.scrollWidth<=innerWidth')
    assert js("return Number(getComputedStyle(document.querySelector('.report-document')).getPropertyValue('--report-scale'))")<1
    call('POST',f'/session/{session}/url',{'url':'http://127.0.0.1:8766/desktop-browser/?report=v1#preview'})
    assert js("return !!document.querySelector('.preview-paper') && !document.querySelector('.report-document')")
    assert hashlib.sha256(SOURCE.read_bytes()).hexdigest()==before
    print(f'PASS: source unchanged; V2 has {count} A4 pages/41 reference photos/110 percentages; '
          'TOC/section/bounds checks; live values and unknowns; safe captions; phone fit; V1 preserved.')
    print('Source-example PDF:',sample)
finally:
    if session:
        call('DELETE',f'/session/{session}')
    if driver:
        driver.terminate()
