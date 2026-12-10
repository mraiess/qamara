import base64
import os
import json
import subprocess
import time
import urllib.request
import urllib.error
from pathlib import Path

driver = subprocess.Popen(['chromedriver', '--port=9518'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
session = None


def call(method, path, value=None):
    req = urllib.request.Request('http://127.0.0.1:9518'+path,
        data=json.dumps(value).encode() if value is not None else None,
        headers={'Content-Type': 'application/json'}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            v = json.load(r).get('value')
    except urllib.error.HTTPError as error:
        raise RuntimeError(error.read().decode()) from error
    if isinstance(v, dict) and v.get('error'):
        raise RuntimeError(v)
    return v


def js(script):
    return call('POST', f'/session/{session}/execute/sync', {'script': script, 'args': []})


def click(css):
    el = call('POST', f'/session/{session}/element', {'using': 'css selector', 'value': css})
    call('POST', f'/session/{session}/element/{el["element-6066-11e4-a52e-4f735466cecf"]}/click', {})


try:
    for _ in range(30):
        try:
            call('GET', '/status')
            break
        except Exception:
            time.sleep(.1)
    session = call('POST', '/session', {'capabilities': {'alwaysMatch': {
        'browserName': 'chrome', 'goog:chromeOptions': {'binary': '/usr/bin/chromium',
        'args': ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,1080']}
    }}})['sessionId']
    url = os.environ.get('QAMARA_DESKTOP_URL', 'http://127.0.0.1:8766/desktop-browser/')
    call('POST', f'/session/{session}/url', {'url': url})
    assert js("return getComputedStyle(document.querySelector('.phone')).display") == 'grid'
    assert js("return !!document.querySelector('.home-grid')")
    assert js('return document.documentElement.scrollWidth<=innerWidth')
    js("navigate('preview')")
    call('POST', f'/session/{session}/execute/async', {'script': """
      const done=arguments[0];
      Promise.all([...document.querySelectorAll('.report-document img')].map(img=>img.decode().catch(()=>null)))
        .then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))));
    """, 'args': []})
    assert js("return [...document.querySelectorAll('.report-document img')].every(img=>img.naturalWidth>0)")
    assert js("return document.querySelectorAll('.report-engins tbody tr').length") == 11
    js("""window.pdfRequested=null;HTMLAnchorElement.prototype.click=function(){window.pdfRequested=this.href};
      document.querySelector('button[onclick="downloadProvidedReport()"]').click()""")
    pdf_url=js("return window.pdfRequested")
    with urllib.request.urlopen(pdf_url) as response:
        assert response.read().startswith(b'%PDF-')
    js("navigate('home')")
    out = Path(__file__).resolve().parents[1] / 'desktop-browser/previews'
    out.mkdir(exist_ok=True)
    out.joinpath('desktop-home.png').write_bytes(base64.b64decode(call('GET', f'/session/{session}/screenshot')))
    click('.hero button')
    click('.strip button:nth-child(5)')
    assert js("return !!document.querySelector('.report-grid')")
    assert js("return document.querySelectorAll('.phase').length") == 5
    js("let n=document.querySelector('.phase input');n.value='55';n.dispatchEvent(new Event('change',{bubbles:true}));")
    assert js('return state.progress[0][0]') == 55
    js('save()')
    assert js('return state.saved')
    js("document.querySelector('#toast').hidden=true")
    out.joinpath('desktop-avancement.png').write_bytes(base64.b64decode(call('GET', f'/session/{session}/screenshot')))
    click('.report-context .field button')
    assert js("return document.querySelector('#units-dialog').open")
    click('.unit-list button:nth-child(3)')
    assert js("return state.unit") == 2
    js("setRole('Responsable');navigate('report','avancement')")
    assert js("return [...document.querySelectorAll('.phase input')].every(n=>n.readOnly)")
    for page in ['home','report','photos','history','plus','exports','preview']:
        js(f"navigate('{page}')")
        assert js('return document.documentElement.scrollWidth<=innerWidth'), page
    js("setRole('Admin');navigate('report','engins')")
    assert js("return document.querySelectorAll('.equipment-grid>.card').length") == 11
    js("navigate('dashboard')")
    assert js("return !!document.querySelector('.dashboard')")
    assert js("return document.querySelectorAll('#chart-unit option').length") == 22
    assert js("return document.querySelectorAll('#chart-stage option').length") == 5
    assert js("return document.querySelectorAll('.plot .point').length") == 6
    assert js("return chartRows()[2].value") is None
    assert js("return getComputedStyle(document.querySelector('.dashboard-grid')).display") == 'grid'
    js("document.querySelector('#toast').hidden=true")
    out.joinpath('desktop-dashboard.png').write_bytes(base64.b64decode(call('GET', f'/session/{session}/screenshot')))
    click('.plot .point')
    assert js("return document.querySelector('#chart-detail').textContent.includes('novembre')")
    js("const sel=document.querySelector('#chart-unit');sel.value='10';sel.dispatchEvent(new Event('change',{bubbles:true}));")
    assert js("return document.querySelector('.plot-title').textContent") == 'VILLA JU 1'
    js("state.progress[10][0]=null;render()")
    assert js("return document.querySelector('.chart-current').textContent") == '—'
    assert js("return document.querySelectorAll('.plot .point').length") == 5
    js("const stage=document.querySelector('#chart-stage');stage.value='1';stage.dispatchEvent(new Event('change',{bubbles:true}));")
    assert js("return document.querySelector('.chart-current').textContent") == '0 %'
    assert js("return document.querySelector('table').textContent.includes('Non renseigné')")
    js("navigate('home')")
    assert js("return document.querySelectorAll('.dashboard-entry').length") == 1
    js("navigate('home')")
    call('POST', f'/session/{session}/window/rect', {'width': 390, 'height': 844})
    js("dispatchEvent(new Event('resize'))")
    assert js("return !!document.querySelector('.home-grid')"), 'Desktop preview must remain desktop at narrow viewport widths'
    assert js("return getComputedStyle(document.querySelector('.phone')).display") == 'grid'
    assert js("return document.querySelector('.phone').getBoundingClientRect().width") >= 1150
    print('PASS: desktop layout/navigation/edit/save/dashboard/22-unit selector/read-only role; desktop canvas preserved in a narrow window.')
finally:
    if session:
        call('DELETE', f'/session/{session}')
    driver.terminate()
