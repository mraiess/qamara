"""Smoke-check isolated mobile Chrome via the installed ChromeDriver."""
import base64
import json
import subprocess
import time
import urllib.request
import urllib.error
from pathlib import Path

driver = subprocess.Popen(['chromedriver', '--port=9517'], stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL)
base = 'http://127.0.0.1:9517'
session = None


def call(method, path, value=None):
    req = urllib.request.Request(base+path, data=json.dumps(value).encode() if value is not None else None,
                                 headers={'Content-Type': 'application/json'}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            result = json.load(r)
    except urllib.error.HTTPError as error:
        raise RuntimeError(error.read().decode()) from error
    v = result.get('value')
    if isinstance(v, dict) and v.get('error'):
        raise RuntimeError(v)
    return v


def js(script, *args):
    return call('POST', f'/session/{session}/execute/sync', {'script': script, 'args': list(args)})


def click(selector):
    el = call('POST', f'/session/{session}/element', {'using': 'css selector', 'value': selector})
    call('POST', f'/session/{session}/element/{el["element-6066-11e4-a52e-4f735466cecf"]}/click', {})


try:
    for _ in range(30):
        try:
            call('GET', '/status')
            break
        except Exception:
            time.sleep(.1)
    result = call('POST', '/session', {'capabilities': {'alwaysMatch': {
        'browserName': 'chrome',
        'goog:chromeOptions': {'binary': '/usr/bin/chromium',
            'args': ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'],
            'mobileEmulation': {'deviceMetrics': {'width': 390, 'height': 844, 'pixelRatio': 1}}}
    }}})
    session = result['sessionId']
    call('POST', f'/session/{session}/url', {'url': 'http://127.0.0.1:8766/phone-browser/'})
    assert js('return document.querySelector("#title").textContent') == 'Accueil'
    assert js('return document.documentElement.scrollWidth<=innerWidth')
    folder = Path(__file__).resolve().parents[1] / 'phone-browser'
    folder.joinpath('phone-home.png').write_bytes(base64.b64decode(call('GET', f'/session/{session}/screenshot')))
    click('.hero button')
    assert js('return document.querySelector("#title").textContent') == 'Rapport du jour'
    click('.strip button:nth-child(5)')
    assert js('return document.querySelectorAll(".phase").length') == 5
    js("const input=document.querySelector('.phase input'); input.value='45';input.dispatchEvent(new Event('change',{bubbles:true}));")
    assert js('return state.progress[0][0]') == 45
    assert not js('return state.saved')
    js('save()')
    assert js('return state.saved')
    click('.field button')
    assert js('return document.querySelector("#units-dialog").open')
    assert js('return document.querySelectorAll(".unit-list button").length') == 22
    click('.unit-list button:nth-child(12)')
    assert js('return state.unit') == 11
    assert not js('return document.querySelector("#units-dialog").open')
    assert js('return document.documentElement.scrollWidth<=innerWidth')
    js('state.unit=0;render();document.querySelector("#toast").hidden=true')
    folder.joinpath('phone-avancement.png').write_bytes(base64.b64decode(call('GET', f'/session/{session}/screenshot')))
    js("setRole('Responsable');navigate('report','avancement')")
    assert js('return [...document.querySelectorAll(".phase input")].every(n=>n.readOnly)')
    before = js('return state.progress[0][0]')
    js('setUnknown(0)')
    assert js('return state.progress[0][0]') == before
    js("setRole('SuperAdmin');impersonate('Responsable')")
    assert js("return state.impersonator==='SuperAdmin'&&state.role==='Responsable'")
    js('returnToSuper()')
    assert js("return state.role==='SuperAdmin'&&state.impersonator===null")
    js("navigate('exports')")
    assert js("return document.querySelector('main').textContent.includes('Excel')")
    js("navigate('photos')")
    assert js("return document.querySelector('#camera').getAttribute('capture')") == 'environment'
    for page in ['home', 'report', 'photos', 'history', 'plus', 'exports', 'preview']:
        js(f"navigate('{page}')")
        assert js('return document.documentElement.scrollWidth<=innerWidth'), page
    js("setRole('Admin');state.validated=false;navigate('home')")
    click('.dashboard-entry button')
    assert js("return document.querySelector('#title').textContent") == 'Tableau de bord'
    assert js("return document.querySelectorAll('#chart-unit option').length") == 22
    assert js("return document.querySelectorAll('#chart-stage option').length") == 5
    assert js("return document.querySelectorAll('.plot .point').length") == 6
    assert js("return document.documentElement.scrollWidth<=innerWidth")
    js("document.querySelector('#toast').hidden=true")
    js("document.querySelector('#main').style.scrollBehavior='auto';document.querySelector('.plot').scrollIntoView({block:'center',behavior:'instant'})")
    folder.joinpath('phone-dashboard.png').write_bytes(base64.b64decode(call('GET', f'/session/{session}/screenshot')))
    click('.plot .point')
    assert js("return document.querySelector('#chart-detail').textContent.includes('novembre')")
    js("setRole('Responsable');navigate('dashboard')")
    assert js("return !document.querySelector('#main input')")
    assert js("return document.querySelectorAll('#chart-unit option').length") == 22
    call('POST', f'/session/{session}/url', {'url': 'http://127.0.0.1:8766/phone-browser/#dashboard'})
    assert js("return !!document.querySelector('.dashboard')")
    print('PASS: 390×844 phone viewport; navigation; 5 phases/22 units; local editing/save; read-only role; impersonation simulation; photo picker; exports disclosure; no page overflow.')
    print('Screenshots:', folder)
finally:
    if session:
        call('DELETE', f'/session/{session}')
    driver.terminate()
