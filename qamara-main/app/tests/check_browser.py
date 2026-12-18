"""Smoke test du build de fixtures explicite, sans dépendance Python externe.

Prérequis : chromium et chromedriver installés. Une session headless isolée
est créée ; aucun profil ni onglet du développeur n'est utilisé.
"""
import base64
import hashlib
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import socket
import struct
import subprocess
import tempfile
from threading import Thread
import time
import urllib.error
import urllib.request
import zlib

APP = Path(__file__).resolve().parents[1]
BUILD = APP / "dist-fixtures"
OUTPUT = Path("/tmp/opencode/qamara-frontend-checks")
PDF_NAME = "QAMARA_BEACHE_Rapport_Engins_Complets.pdf"
PDF_SHA256 = "fbe267e51adbab488dda39685490029f040c2a4fd85c777cddfe87b0cf418fc3"


class MountedFiles(SimpleHTTPRequestHandler):
    reference_mode = None

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            # Changer d'écran ferme le lecteur PDF et interrompt son flux HTTP :
            # ce n'est pas une erreur du build, ne pas masquer d'autres exceptions.
            pass

    def do_GET(self):
        # Le preview HTML de référence demande l'icône à la racine du serveur
        # de test. L'app déclare déjà une icône vide (data:,) dans index.html.
        if self.path.split("?")[0] == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        # Simuler une copie incomplète sans déplacer ni modifier le PDF original.
        if self.path.split("?")[0].endswith("/report-reference.json") and self.reference_mode:
            body = b'{"available":false,"reason":"missing"}' if self.reference_mode == "missing" else b'invalid json'
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def translate_path(self, path):
        # Servir le build sous un chemin imbriqué vérifie aussi base: './'.
        if path.startswith("/nested/qamara/"):
            self.directory = str(BUILD)
            path = path.removeprefix("/nested/qamara")
        elif path.startswith("/production/"):
            self.directory = str(APP / "dist")
            path = path.removeprefix("/production")
        elif path.startswith("/reference/"):
            self.directory = str(APP.parent / "previews/desktop")
            path = path.removeprefix("/reference")
        else:
            self.directory = str(BUILD)
        return super().translate_path(path)

    def log_message(self, *_args):
        pass


def run():
    assert (BUILD / "index.html").exists(), "Exécuter npm run build:fixtures d'abord."
    OUTPUT.mkdir(parents=True, exist_ok=True)
    download_directory = tempfile.TemporaryDirectory(prefix="download-", dir=OUTPUT)
    # Petites images synthétiques : aucune photo privée ne fait partie des tests.
    def png_chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))
    image = b"\x89PNG\r\n\x1a\n"
    image += png_chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
    image += png_chunk(b"IDAT", zlib.compress(b"\x00\x20\x60\x40")) + png_chunk(b"IEND", b"")
    for name in ["photo-one.png", "photo-two.png"]:
        (OUTPUT / name).write_bytes(image)
    (OUTPUT / "not-a-photo.txt").write_text("Not an image")
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(MountedFiles, directory=str(BUILD)))
    Thread(target=server.serve_forever, daemon=True).start()
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        driver_port = sock.getsockname()[1]
    driver = subprocess.Popen(
        ["chromedriver", f"--port={driver_port}"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    session = None

    def call(method, path, data=None):
        request = urllib.request.Request(
            f"http://127.0.0.1:{driver_port}{path}",
            data=json.dumps(data).encode() if data is not None else None,
            headers={"Content-Type": "application/json"}, method=method,
        )
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                value = json.load(response)["value"]
        except urllib.error.HTTPError as error:
            raise RuntimeError(error.read().decode()) from error
        if isinstance(value, dict) and value.get("error"):
            raise RuntimeError(value)
        return value

    def js(script):
        return call("POST", f"/session/{session}/execute/sync", {"script": script, "args": []})

    def wait_for(script):
        # Attente de condition WebDriver, jamais un délai arbitraire entre actions.
        deadline = time.monotonic() + 10
        while time.monotonic() < deadline:
            if js(script):
                return
            time.sleep(0.05)
        raise AssertionError(f"Condition non satisfaite : {script}")

    def click(selector):
        element = call("POST", f"/session/{session}/element", {"using": "css selector", "value": selector})
        key = element["element-6066-11e4-a52e-4f735466cecf"]
        call("POST", f"/session/{session}/element/{key}/click", {})

    def screenshot(name):
        image = call("GET", f"/session/{session}/screenshot")
        (OUTPUT / name).write_bytes(base64.b64decode(image))

    def fill(selector, text):
        element = call("POST", f"/session/{session}/element", {"using": "css selector", "value": selector})
        key = element["element-6066-11e4-a52e-4f735466cecf"]
        # Vraies frappes clavier : React doit recevoir le changement comme l'utilisateur.
        call("POST", f"/session/{session}/element/{key}/value", {"text": "\ue009a\ue000" + (text or "\ue003")})

    def upload(paths, selector="#photo-files"):
        element = call("POST", f"/session/{session}/element", {"using": "css selector", "value": selector})
        key = element["element-6066-11e4-a52e-4f735466cecf"]
        call("POST", f"/session/{session}/element/{key}/value", {"text": "\n".join(str(path) for path in paths)})

    def choose_role(role):
        click('.nav a[href="#plus"]')
        wait_for("return !!document.querySelector('#demo-role')")
        click(f'#demo-role option[value="{role}"]')
        wait_for(f"return document.querySelector('.site-header .badge').textContent === '{role} · démo'")

    def pause_image_decode():
        # Garder le vrai décodage, puis retenir sa fin pour tester un changement
        # de parcours pendant la lecture (y compris un aller-retour vers Admin).
        js("""const original=HTMLImageElement.prototype.decode;
          window.decodeGate={release:null,restore:()=>HTMLImageElement.prototype.decode=original};
          HTMLImageElement.prototype.decode=function(){
            return original.call(this).then(()=>new Promise(resolve=>window.decodeGate.release=resolve));
          };""")

    try:
        for _ in range(100):
            try:
                call("GET", "/status")
                break
            except (OSError, urllib.error.URLError):
                time.sleep(0.05)
        session = call("POST", "/session", {"capabilities": {"alwaysMatch": {
            "browserName": "chrome",
            "goog:chromeOptions": {"binary": "/usr/bin/chromium", "args": [
                "--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1440,1080",
            ], "prefs": {"download.default_directory": download_directory.name, "download.prompt_for_download": False}},
            "goog:loggingPrefs": {"browser": "ALL"},
        }}})["sessionId"]
        url = f"http://127.0.0.1:{server.server_port}/nested/qamara/"
        call("POST", f"/session/{session}/url", {"url": url})
        wait_for("return document.querySelectorAll('[aria-label=\"Sections du rapport\"] .item').length === 6")
        assert js("return document.querySelector('[aria-label=\"Effectif du chantier\"] strong').textContent") == "56"
        assert js("return document.querySelector('[aria-label=\"Photos de la journée\"] strong').textContent") == "0"
        assert js("return getComputedStyle(document.querySelector('.nav')).gridColumnStart") == "1"
        assert js("return getComputedStyle(document.querySelector('.main')).gridColumnStart") == "2"
        assert js("return getComputedStyle(document.documentElement).getPropertyValue('--color-brand-primary').trim()") == "#548235"
        screenshot("home-1440.png")
        assert js("return !document.querySelector('.phone, .desktop-preview, .desktop-note, .prototype')")
        assert js("const r=document.querySelector('#root').getBoundingClientRect(); return r.x===0 && r.y===0 && Math.abs(r.width-innerWidth)<1 && Math.abs(r.height-innerHeight)<1")
        item_rect = js("return document.querySelector('.home-primary .item').getBoundingClientRect().toJSON()")
        call("POST", f"/session/{session}/actions", {"actions": [{"type": "pointer", "id": "home-mouse", "parameters": {"pointerType": "mouse"}, "actions": [
            {"type": "pointerMove", "duration": 0, "origin": "viewport", "x": int(item_rect["x"] + 60), "y": int(item_rect["y"] + 30)},
        ]}]})
        wait_for("return getComputedStyle(document.querySelector('.home-primary .item')).backgroundColor==='rgb(237, 243, 232)'")
        assert js("return getComputedStyle(document.querySelector('.home-primary .item .section-icon')).backgroundColor") == "rgb(16, 60, 39)"
        assert js("return document.querySelector('.home-primary .item').getBoundingClientRect().toJSON()") == item_rect
        assert js("return document.querySelector('.home-primary .item').getAttribute('href')") == "#report/effectifs"
        screenshot("home-list-hover-1440.png")
        js("document.querySelector('.home-primary .item').focus()")
        call("POST", f"/session/{session}/actions", {"actions": [{"type": "key", "id": "home-keyboard", "actions": [
            {"type": "keyDown", "value": "\ue004"}, {"type": "keyUp", "value": "\ue004"},
        ]}]})
        wait_for("return document.activeElement.matches('.home-primary .item:focus-visible')")
        wait_for("return getComputedStyle(document.activeElement).backgroundColor==='rgb(237, 243, 232)'")
        assert js("return getComputedStyle(document.activeElement).outlineStyle") == "solid"

        click('.hero a')
        wait_for("return document.querySelector('h1').textContent === 'Rapport du jour'")
        assert js("return document.activeElement === document.querySelector('h1')")
        assert js("return document.querySelector('.nav [aria-current=\"page\"]').textContent.trim()") == "Rapport"
        assert js("return document.querySelectorAll('form input').length") == 4
        fill('#staff-team-1', '-1')
        click('button[type="submit"]')
        wait_for("return document.querySelector('#staff-team-1').getAttribute('aria-invalid') === 'true'")
        assert js("return document.querySelector('#staff-team-1').value") == "-1"
        assert js("return document.activeElement.id") == "staff-team-1"
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        assert js("return document.querySelector('[aria-label=\"Effectif du chantier\"] strong').textContent") == "56"
        click('.hero a')
        wait_for("return !!document.querySelector('#staff-team-1')")
        assert js("return document.querySelector('#staff-team-1').value") == "-1", "La navigation ne doit pas perdre la saisie"
        fill('#staff-team-1', '')
        click('button[type="submit"]')
        wait_for("return document.querySelector('#staff-team-1').getAttribute('aria-invalid') === 'true'")
        assert js("return document.querySelector('#staff-team-1').value") == ""
        fill('#staff-team-1', '0')
        click('button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        assert js("return document.querySelector('.staff-total').textContent") == "30"
        screenshot("staffing-1440.png")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        assert js("return document.querySelector('[aria-label=\"Effectif du chantier\"] strong').textContent") == "30"
        click('.hero a')
        wait_for("return !!document.querySelector('#staff-team-1')")
        fill('#staff-team-1', '5')
        click('form .report-actions button[type="button"]')
        call("POST", f"/session/{session}/alert/accept", {})
        wait_for("return document.querySelector('#staff-team-1').value === '0'")
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return !!document.querySelector('#staff-team-1')")
        assert js("return document.querySelector('#staff-team-1').value") == "26"
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        click('.hero a')
        wait_for("return !!document.querySelector('#staff-team-1')")
        call("POST", f"/session/{session}/back", {})
        wait_for("return document.querySelector('h1').textContent === 'Accueil'")
        click('a[href="#report/avancement"]')
        wait_for("return document.querySelector('h1').textContent === 'Avancement'")
        assert js("return document.querySelectorAll('.progress-unit-button').length") == 22
        click('.progress-unit-button')
        wait_for("return document.querySelectorAll('[data-progress-form] input').length === 9")
        assert js("return document.querySelector('[data-progress-form] button[type=submit]').disabled")
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return document.querySelector('h1')?.textContent === 'Avancement'")
        click('main a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")

        click('a[href="#report/grues"]')
        wait_for("return document.querySelectorAll('.equipment-grid .card').length === 4")
        assert js("return document.querySelector('#crane-1-status').value") == ""
        assert js("return document.querySelector('#crane-1-entryDate').value") == ""
        assert js("return document.querySelectorAll('.equipment-placeholder').length") == 4
        assert js("return document.querySelectorAll('.equipment-card[open]').length === 1")
        js("document.querySelectorAll('.equipment-card summary')[1].click()")
        assert js("return document.querySelectorAll('.equipment-card[open]').length === 2")
        js("document.querySelectorAll('.equipment-card summary')[1].click()")
        fill('#crane-1-operator', 'Opérateur test grue')
        fill('#crane-1-designation', 'Grue de test locale')
        js("""const el=document.querySelector('#crane-1-entryDate');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'2026-12-01');
          el.dispatchEvent(new Event('input',{bubbles:true}));""")
        click('#crane-1-status option[value="En maintenance"]')
        upload([OUTPUT / "not-a-photo.txt"], '#crane-1-photo')
        wait_for("return !!document.querySelector('form [role=\"alert\"]')")
        assert js("return document.querySelectorAll('[data-equipment-id=\"crane-1\"] img').length") == 0
        upload([OUTPUT / "photo-one.png"], '#crane-1-photo')
        wait_for("return !!document.querySelector('[data-equipment-id=\"crane-1\"] img')?.naturalWidth")
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        click('[data-equipment-id="crane-1"] button')
        wait_for("return !!document.querySelector('[data-equipment-id=\"crane-1\"] .equipment-placeholder')")
        click('form .report-actions button[type="button"]')
        call("POST", f"/session/{session}/alert/accept", {})
        wait_for("return !!document.querySelector('[data-equipment-id=\"crane-1\"] img')?.naturalWidth")
        assert js("return document.querySelector('#crane-1-operator').value") == "Opérateur test grue"
        assert js("return document.querySelector('#crane-1-status').value") == "En maintenance"
        assert js("return document.querySelector('#crane-1-entryDate').value") == "2026-12-01"
        click('.strip a[href="#report/engins"]')
        wait_for("return document.querySelectorAll('.equipment-grid .card').length === 11")
        assert js("return document.querySelector('#machine-1-operator').value") == ""
        assert js("return document.querySelector('#machine-1-status').value") == ""
        fill('#machine-1-operator', 'Opérateur test engin')
        click('.strip a[href="#report/grues"]')
        wait_for("return !!document.querySelector('#crane-1-operator')")
        assert js("return document.querySelector('#crane-1-operator').value") == "Opérateur test grue"
        assert js("return !!document.querySelector('[data-equipment-id=\"crane-1\"] img').naturalWidth")
        click('.strip a[href="#report/engins"]')
        wait_for("return !!document.querySelector('#machine-1-operator')")
        assert js("return document.querySelector('#machine-1-operator').value") == "Opérateur test engin"
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        assert js("return document.querySelector('[aria-label=\"Photos de la journée\"] strong').textContent") == "0"
        click('a[href="#report/grues"]')
        wait_for("return !!document.querySelector('#crane-1-operator')")
        # Relire les mêmes champs après navigation, puis supprimer le blob de test.
        screenshot("cranes-1440.png")
        click('[data-equipment-id="crane-1"] button')
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return !!document.querySelector('#crane-1-operator')")
        assert js("return document.querySelector('#crane-1-operator').value") == ""
        assert js("return document.querySelector('#crane-1-status').value") == ""
        click('.strip a[href="#report/engins"]')
        wait_for("return !!document.querySelector('#machine-1-operator')")
        assert js("return document.querySelector('#machine-1-operator').value") == ""
        screenshot("equipment-1440.png")

        click('.nav a[href="#history"]')
        wait_for("return document.querySelectorAll('[aria-label=\"Rapports disponibles\"] .item').length === 2")
        # Le setter natif est réservé ici au champ date, dont le clavier dépend de l'OS.
        js("""const el=document.querySelector('input[type="date"]');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'2026-01-01');
          el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));""")
        wait_for("return document.querySelector('[aria-label=\"Rapports disponibles\"]').textContent.includes('Aucun rapport')")
        click('main button')
        wait_for("return document.querySelectorAll('[aria-label=\"Rapports disponibles\"] .item').length === 2")
        click('[aria-label="Rapports disponibles"] .item')
        wait_for("return document.querySelector('main').textContent.includes('seules la date et le statut')")
        assert js("return document.querySelectorAll('main input').length") == 0
        click('main a[href="#history"]')
        wait_for("return document.querySelectorAll('[aria-label=\"Rapports disponibles\"] .item').length === 2")
        click('.nav a[href="#photos"]')
        wait_for("return document.querySelector('h1').textContent === 'Photographies'")
        upload([OUTPUT / "not-a-photo.txt"])
        wait_for("return !!document.querySelector('main [role=\"alert\"]')")
        assert js("return document.querySelectorAll('.gallery .photo').length") == 0
        upload([OUTPUT / "photo-one.png", OUTPUT / "photo-two.png"])
        wait_for("return document.querySelectorAll('.gallery .photo').length === 2")
        assert js("return [...document.querySelectorAll('.gallery img')].every(img => img.naturalWidth > 0)")
        fill('.gallery .photo:first-child input', 'Vue de test')
        click('[aria-label="Déplacer la photo 1 après"]')
        wait_for("return document.querySelector('.gallery .photo:last-child input').value === 'Vue de test'")
        click('[aria-label="Agrandir la photo 1"]')
        wait_for("return document.querySelector('.photo-viewer').open")
        click('.photo-viewer button')
        assert js("return document.querySelector('.photo-viewer').open") is False
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        assert js("return document.querySelector('[aria-label=\"Photos de la journée\"] strong').textContent") == "2"
        click('.nav a[href="#photos"]')
        wait_for("return document.querySelectorAll('.gallery .photo').length === 2")
        screenshot("photos-1440.png")
        click('[aria-label="Supprimer la photo 1"]')
        wait_for("return document.querySelectorAll('.gallery .photo').length === 1")
        click('[aria-label="Supprimer la photo 1"]')
        wait_for("return document.querySelectorAll('.gallery .photo').length === 0")
        for route, title in [("plus", "Mon espace")]:
            click(f'.nav a[href="#{route}"]')
            wait_for(f"return document.querySelector('h1').textContent === '{title}'")
            assert js("return !!document.querySelector('#demo-role')")
            assert js("return document.querySelectorAll('a[href=\"#accounts\"]').length") == 0
        click('.nav a[href="#dashboard"]')
        wait_for("return document.querySelectorAll('.plot .point').length === 6")
        assert js("return document.querySelectorAll('[aria-label=\"Bloc ou villa du graphique\"] option').length") == 22
        assert js("return document.querySelectorAll('[aria-label=\"Phase du graphique\"] option').length") == 9
        assert js("return document.querySelector('.chart-current').textContent") == "30 %"
        assert js("return document.querySelectorAll('.plot polyline').length") == 2
        click('.plot .point')
        wait_for("return document.querySelector('.chart-detail').textContent.includes('0 %')")
        click('details summary')
        assert js("return document.querySelectorAll('.chart-card tbody tr').length") == 7
        assert js("return document.querySelector('.chart-card tbody').textContent.includes('Non renseigné')")
        click('[aria-label="Bloc ou villa du graphique"] option[value="1"]')
        wait_for("return document.querySelector('.chart-current')?.textContent === '15 %'")
        screenshot("dashboard-1440.png")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        click('.nav a[href="#dashboard"]')
        wait_for("return document.querySelector('.chart-current')?.textContent === '15 %'")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")

        # L'aperçu utilise les valeurs conservées, pas les brouillons ni les fixtures initiales.
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        fill('#staff-team-1', '3')
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        click('.strip a[href="#report/grues"]')
        wait_for("return !!document.querySelector('#crane-1-operator')")
        fill('#crane-1-operator', 'Opérateur conservé pour aperçu')
        upload([OUTPUT / "photo-one.png"], '#crane-1-photo')
        wait_for("return !!document.querySelector('[data-equipment-id=\"crane-1\"] img')?.naturalWidth")
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        fill('#crane-1-operator', 'Brouillon exclu de l’aperçu')
        click('a[href="#preview/session"]')
        wait_for("return document.querySelector('[data-session-staff-total]')?.textContent === '33'")
        assert js("return document.querySelectorAll('[data-session-section]').length") == 6
        assert js("return document.querySelectorAll('[data-session-section=\"grues\"] tbody tr').length") == 4
        assert js("return document.querySelectorAll('[data-session-section=\"engins\"] tbody tr').length") == 11
        assert js("return document.querySelector('[data-session-section=\"grues\"]').textContent.includes('Opérateur conservé pour aperçu')")
        assert js("return !document.querySelector('.session-report').textContent.includes('Brouillon exclu')")
        assert js("return document.querySelector('.report-preview-page').textContent.includes('Des modifications ne sont pas conservées')")
        assert js("return document.querySelectorAll('[data-session-section=\"photos\"] img').length") == 0
        assert js("return document.querySelectorAll('[data-session-section=\"grues\"] img').length") == 1
        wait_for("return !!document.querySelector('[data-provided-pdf-download]')")
        assert js("return document.querySelector('[data-provided-pdf-download]').download") == PDF_NAME
        assert js("return document.querySelector('.provided-report').textContent.includes('ne reprend pas les modifications locales')")
        screenshot("session-report-1440.png")
        pdf_url = js("return document.querySelector('[data-provided-pdf-download]').href")
        with urllib.request.urlopen(pdf_url, timeout=20) as response:
            assert response.headers.get_content_type() == "application/pdf"
            assert hashlib.sha256(response.read()).hexdigest() == PDF_SHA256
        # Vrai clic de téléchargement Chrome, pas seulement une vérification du href.
        click('[data-provided-pdf-download]')
        downloaded = Path(download_directory.name) / PDF_NAME
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            if downloaded.exists() and downloaded.stat().st_size == (BUILD / "downloads" / PDF_NAME).stat().st_size:
                break
            time.sleep(0.05)
        assert downloaded.exists(), "Le clic n'a pas téléchargé le PDF"
        assert hashlib.sha256(downloaded.read_bytes()).hexdigest() == PDF_SHA256
        click('.report-links a[href="#exports"]')
        # Le lien PDF existe aussi sur la page précédente : attendre la destination,
        # sinon l'assertion suivante peut lire l'ancien DOM avant le hashchange.
        wait_for("return document.querySelector('main').textContent.includes('Excel · À venir') && !!document.querySelector('[data-provided-pdf-download]')")
        assert js("return document.querySelector('main').textContent.includes('Excel · À venir')")
        click('main a[href="#preview"]')
        wait_for("return !!document.querySelector('.provided-pdf-pages, .provided-pdf-frame')")
        image_preview = js("return document.querySelectorAll('.provided-pdf-pages img').length === 8")
        if image_preview:
            wait_for("return document.querySelector('.provided-pdf-pages img')?.naturalWidth > 0")
            assert js("return document.querySelector('.provided-pdf-pages img').naturalWidth") >= 900
        else:
            wait_for("return document.querySelector('.provided-pdf-frame').dataset.containerLoaded === 'true'")
        screenshot("provided-pdf-1440.png")
        if image_preview:
            for page in range(8):
                js(f"document.querySelectorAll('.provided-pdf-pages img')[{page}].scrollIntoView({{block:'center'}})")
                wait_for(f"return document.querySelectorAll('.provided-pdf-pages img')[{page}].naturalWidth > 0")

        MountedFiles.reference_mode = "missing"
        click('.report-links a[href="#exports"]')
        wait_for("return document.querySelector('.provided-report').textContent.includes('PDF de référence absent')")
        assert js("return document.querySelectorAll('[data-provided-pdf-download]').length") == 0
        MountedFiles.reference_mode = "invalid"
        click('.provided-report button:not([disabled])')
        wait_for("return document.querySelector('.provided-report').textContent.includes('Impossible de vérifier le téléchargement')")
        MountedFiles.reference_mode = None
        click('.provided-report button:not([disabled])')
        wait_for("return !!document.querySelector('[data-provided-pdf-download]')")
        # Annuler le brouillon et retirer la photo de test avant les contrôles suivants.
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        click('.strip a[href="#report/grues"]')
        wait_for("return !!document.querySelector('#crane-1-operator')")
        assert js("return document.querySelector('#crane-1-operator').value") == "Brouillon exclu de l’aperçu"
        click('form .report-actions button[type="button"]')
        call("POST", f"/session/{session}/alert/accept", {})
        wait_for("return document.querySelector('#crane-1-operator').value === 'Opérateur conservé pour aperçu'")
        click('[data-equipment-id="crane-1"] button')
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")

        # Le Responsable lit un exemple distinct : aucune édition, même par URL directe.
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        fill('#staff-team-1', '8')
        choose_role('Responsable')
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        assert js("return document.querySelector('.hero .btn').textContent") == "Consulter le rapport"
        assert js("return document.querySelector('[aria-label=\"Effectif du chantier\"] strong').textContent") == "56"
        assert js("return !document.querySelector('.home-primary').textContent.includes('Ajouter des photos')")
        click('.hero a')
        wait_for("return !!document.querySelector('[data-session-staff-total]')")
        assert js("return document.querySelector('[data-session-staff-total]').textContent") == "56"
        assert js("return document.querySelectorAll('main form, main input, main textarea, main select').length") == 0
        for group, count in [('grues', 4), ('engins', 11)]:
            click(f'.strip a[href="#report/{group}"]')
            wait_for(f"return document.querySelectorAll('[data-session-section=\"{group}\"] tbody tr').length === {count}")
            assert js("return document.querySelectorAll('main form, main input, main textarea, main select').length") == 0
            assert js("return !document.querySelector('main').textContent.includes('Opérateur conservé pour aperçu')")
        screenshot("responsable-report-1440.png")
        click('.nav a[href="#photos"]')
        wait_for("return document.querySelector('main').textContent.includes('Lecture seule')")
        assert js("return document.querySelectorAll('main input, .photo-actions').length") == 0
        js("location.hash='preview/session'")
        wait_for("return !!document.querySelector('[data-session-staff-total]')")
        assert js("return document.querySelector('[data-session-staff-total]').textContent") == "56"
        assert js("return !document.querySelector('main').textContent.includes('Des modifications ne sont pas conservées')")
        assert js("return !document.querySelector('main a[href=\"#exports\"], [data-provided-pdf-download]')")
        js("location.hash='accounts'")
        wait_for("return document.querySelector('main').textContent.includes('Parcours de démonstration indisponible')")
        assert js("return document.querySelectorAll('[data-demo-target]').length") == 0
        choose_role('Admin')
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        assert js("return document.querySelector('#staff-team-1').value") == "8", "Changer de rôle ne doit pas perdre le brouillon"
        click('form .report-actions button[type="button"]')
        call("POST", f"/session/{session}/alert/accept", {})
        wait_for("return document.querySelector('#staff-team-1').value === '3'")

        # Une importation commencée dans un ancien parcours ne doit pas arriver ensuite.
        for destination, selector in [('photos', '#photo-files'), ('report/grues', '#crane-1-photo')]:
            js(f"location.hash='{destination}'")
            wait_for(f"return !!document.querySelector('{selector}')")
            pause_image_decode()
            upload([OUTPUT / "photo-one.png"], selector)
            wait_for("return typeof window.decodeGate.release === 'function'")
            choose_role('Responsable')
            js("window.decodeGate.release(); window.decodeGate.restore()")
            choose_role('Admin')
            js(f"location.hash='{destination}'")
            wait_for(f"return !!document.querySelector('{selector}') && !document.querySelector('{selector}').disabled")
            assert js("return document.querySelectorAll('.gallery .photo, .equipment-grid img').length") == 0

        choose_role('SuperAdmin')
        click('a[href="#accounts"]')
        wait_for("return document.querySelectorAll('[data-demo-target]').length === 2")
        assert js("return document.querySelectorAll('[data-demo-target=\"demo-superadmin\"]').length") == 0
        click('[data-demo-target="demo-responsable"]')
        wait_for("return !!document.querySelector('.demo-support-banner') && document.querySelector('.site-header .badge').textContent === 'Responsable · démo'")
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('[data-session-staff-total]')")
        assert js("return document.querySelectorAll('main input').length") == 0
        click('.strip a[href="#report/engins"]')
        wait_for("return document.querySelectorAll('[data-session-section=\"engins\"] tbody tr').length === 11")
        js("document.querySelector('main').scrollTop=9999")
        assert js("const b=document.querySelector('.demo-support-banner').getBoundingClientRect(); const m=document.querySelector('main').getBoundingClientRect(); return b.top>=m.top && b.top<m.top+35")
        screenshot("support-responsable-1440.png")
        click('.nav a[href="#plus"]')
        wait_for("return !!document.querySelector('#demo-role')")
        assert js("return document.querySelector('#demo-role').disabled")
        js("location.hash='accounts'")
        wait_for("return document.querySelector('main').textContent.includes('Parcours de démonstration indisponible')")
        assert js("return document.querySelectorAll('[data-demo-target]').length") == 0
        click('.demo-support-banner button')
        wait_for("return document.querySelector('.site-header .badge').textContent === 'SuperAdmin · démo' && !!document.querySelector('#demo-role')")
        assert js("return document.querySelectorAll('.demo-support-banner').length") == 0
        click('a[href="#accounts"]')
        wait_for("return document.querySelectorAll('[data-demo-target]').length === 2")
        click('[data-demo-target="demo-admin"]')
        wait_for("return !!document.querySelector('.demo-support-banner') && document.querySelector('.site-header .badge').textContent === 'Admin · démo'")
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        fill('#staff-team-1', '4')
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        assert js("return document.querySelector('.staff-total').textContent") == "34"
        click('.demo-support-banner button')
        wait_for("return !!document.querySelector('#demo-role') && !document.querySelector('#demo-role').disabled")
        screenshot("mon-espace-superadmin-1440.png")

        # Le rechargement ne restaure jamais une fausse session de support.
        click('a[href="#accounts"]')
        wait_for("return document.querySelectorAll('[data-demo-target]').length === 2")
        click('[data-demo-target="demo-responsable"]')
        wait_for("return !!document.querySelector('.demo-support-banner')")
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return document.querySelector('.site-header .badge')?.textContent === 'Admin · démo'")
        assert js("return document.querySelectorAll('.demo-support-banner').length") == 0

        for width in [320, 390, 768, 1440]:
            call("POST", f"/session/{session}/window/rect", {"width": width, "height": 1080})
            for route in ["dashboard", "report", "history", "photos", "plus", "home"]:
                click(f'.nav a[href="#{route}"]')
                wait_for(f"return document.querySelector('.nav [aria-current=\"page\"]').hash === '#{route}'")
                assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement {route} à {width}px"
                assert js("const el=document.querySelector('main'); return el.scrollWidth <= el.clientWidth"), f"Contenu {route} débordant à {width}px"
                if route == "report":
                    for group, count in [("grues", 4), ("engins", 11)]:
                        click(f'.strip a[href="#report/{group}"]')
                        wait_for(f"return document.querySelectorAll('.equipment-grid .card').length === {count}")
                        assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement {group} à {width}px"
                        assert js("const el=document.querySelector('main'); return el.scrollWidth <= el.clientWidth"), f"Contenu {group} débordant à {width}px"
                        screenshot(f"{group}-{width}.png")
                    click('a[href="#preview/session"]')
                    wait_for("return !!document.querySelector('.session-report')")
                    assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement aperçu à {width}px"
                    assert js("const el=document.querySelector('main'); return el.scrollWidth <= el.clientWidth"), f"Contenu aperçu débordant à {width}px"
                    screenshot(f"report-session-{width}.png")
                    click('.report-links a[href="#exports"]')
                    wait_for("return !!document.querySelector('[data-provided-pdf-download]')")
                    assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement exports à {width}px"
                    click('main a[href="#preview"]')
                    wait_for("return !!document.querySelector('[data-provided-pdf-download]')")
                    assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement PDF fourni à {width}px"
                    screenshot(f"provided-pdf-{width}.png")
            choose_role('Responsable')
            click('.nav a[href="#report"]')
            wait_for("return !!document.querySelector('[data-session-staff-total]')")
            assert js("return document.querySelectorAll('main input, main form').length") == 0
            assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement Responsable à {width}px"
            screenshot(f"responsable-{width}.png")
            choose_role('SuperAdmin')
            click('a[href="#accounts"]')
            wait_for("return document.querySelectorAll('[data-demo-target]').length === 2")
            click('[data-demo-target="demo-responsable"]')
            wait_for("return !!document.querySelector('.demo-support-banner')")
            assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement support à {width}px"
            screenshot(f"support-{width}.png")
            click('.demo-support-banner button')
            wait_for("return !!document.querySelector('#demo-role') && !document.querySelector('#demo-role').disabled")
            choose_role('Admin')
            click('.nav a[href="#home"]')
            wait_for("return !!document.querySelector('.home-grid')")
            assert js("return document.documentElement.scrollWidth <= innerWidth"), f"Débordement accueil à {width}px"
            if width < 1100:
                assert js("const summary=document.querySelector('.home-summary').getBoundingClientRect();const sections=document.querySelector('[aria-label=\"Sections du rapport\"]').getBoundingClientRect();return summary.bottom<=sections.top"), "Les chiffres doivent précéder la liste sur mobile"
            else:
                assert js("const summary=document.querySelector('.home-summary').getBoundingClientRect();const hero=document.querySelector('.home-grid > .hero').getBoundingClientRect();return summary.left>=hero.right"), "Deux colonnes sur desktop"
            screenshot(f"home-{width}.png")
        # Contrôle du zoom texte : les sections doivent rester accessibles par défilement.
        js("document.documentElement.style.zoom = '2'")
        assert js("return document.documentElement.scrollWidth <= innerWidth")
        js("document.documentElement.style.zoom = ''")
        errors = call("POST", f"/session/{session}/log", {"type": "browser"})
        assert not [item for item in errors if item["level"] == "SEVERE"], errors

        # Le site remplit le viewport ; le cadre du prototype reste une référence
        # historique, pas une contrainte géométrique de l'application.
        # L'entrée production ne doit pas connecter un Admin fictif par défaut,
        # même si une ancienne URL pointe vers le sélecteur de rôles.
        call("POST", f"/session/{session}/url", {"url": f"http://127.0.0.1:{server.server_port}/production/#plus"})
        wait_for("return document.querySelector('main')?.textContent.includes('Serveur non raccordé')")
        assert js("return !document.querySelector('#demo-role, .home-grid, .demo-support-banner')")
        production_pages = {
            "home": "Journal de chantier", "plus": "Aucun compte connecté", "login": "Se connecter",
            "validation": "Aucun rapport à examiner", "expenses": "Aucune dépense disponible",
            "accounts": "Aucun compte disponible", "administration": "Journal d’audit",
            "report": "Aucun effectif fourni", "report/grues": "Aucun matériel fourni",
            "report/beton": "Activité de la journée", "report/avancement": "Blocs et villas",
            "photos": "Aucune photo disponible", "dashboard": "Aucun historique",
            "history": "Aucun rapport disponible", "exports": "Exporter un rapport", "preview": "Aucun rapport à prévisualiser",
        }
        for width in [320, 390, 768, 1440]:
            call("POST", f"/session/{session}/window/rect", {"width": width, "height": 1000})
            for route, expected in production_pages.items():
                js(f"location.hash='{route}'")
                wait_for(f"return document.querySelector('main')?.textContent.includes({json.dumps(expected)})")
                if route != 'login':
                    wait_for("return document.querySelector('.header-logo')?.naturalWidth === 1227")
                assert js("return document.documentElement.scrollWidth <= innerWidth"), (width, route)
                assert js("return !document.querySelector('#demo-role')"), route
                assert js("return !document.querySelector('.phone, .desktop-preview, .desktop-note, .prototype')")
                assert js("const r=document.querySelector('#root').getBoundingClientRect(); return r.x===0 && r.y===0 && Math.abs(r.width-innerWidth)<1 && Math.abs(r.height-innerHeight)<1"), (width, route)
                if route == 'login':
                    wait_for("return document.querySelector('.login-logo')?.naturalWidth === 1227")
                    assert js("return !document.querySelector('nav, .nav, .site-header, .avatar')")
                    assert js("const r=document.querySelector('.login-main').getBoundingClientRect(); return r.x===0 && Math.abs(r.width-innerWidth)<1 && Math.abs(r.height-innerHeight)<1")
                    assert js("return document.querySelectorAll('img[alt=\"SBTH Construction\"]').length===1 && !document.querySelector('.auth-card img')")
                    assert js("return getComputedStyle(document.querySelector('.login-brand')).backgroundColor==='rgb(16, 60, 39)'")
                    assert js("return getComputedStyle(document.querySelector('.login-main')).backgroundColor==='rgb(247, 248, 247)'")
                    assert js("return document.querySelector('.auth-card button[type=submit]').disabled")
                    assert js("const b=document.querySelector('.auth-card button[type=submit]').getBoundingClientRect(); const i=document.querySelector('#login-identifier').getBoundingClientRect(); return Math.abs(b.width-i.width)<1")
                    if width >= 768:
                        assert js("const b=document.querySelector('.login-brand').getBoundingClientRect(); const a=document.querySelector('.auth-card').getBoundingClientRect(); return Math.abs(b.width/innerWidth-.55)<.01 && a.left>=b.right")
                    else:
                        assert js("const b=document.querySelector('.login-brand').getBoundingClientRect(); const a=document.querySelector('.auth-card').getBoundingClientRect(); return b.bottom<=a.top && Math.abs(b.width-document.querySelector('.login-main').clientWidth)<1")
                    assert js("const image=document.querySelector('.login-logo'); const r=image.getBoundingClientRect(); return Math.abs(r.width/r.height - image.naturalWidth/image.naturalHeight)<0.01")
                    assert js("const i=document.querySelector('#login-password').getBoundingClientRect(); const b=document.querySelector('.password-toggle').getBoundingClientRect(); return b.left>=i.left && b.right<=i.right && b.top>=i.top && b.bottom<=i.bottom && b.width>=44 && b.height>=44")
                screenshot(f"production-{route.replace('/', '-')}-{width}.png")
            js("location.hash='expenses'")
            wait_for("return document.querySelector('h1').textContent === 'Dépenses'")
            click('main .page-actions button')
            wait_for("return !!document.querySelector('[data-expense-editor]')")
            assert js("return document.querySelector('[data-expense-editor] button[type=submit]').disabled")
            assert js("return document.querySelector('#expense-currency').value") == ""
            assert js("return document.documentElement.scrollWidth <= innerWidth")
            screenshot(f"production-expense-editor-{width}.png")

        # Callbacks contrôlés dans une entrée de tests séparée, jamais en production.
        call("POST", f"/session/{session}/url", {"url": f"http://127.0.0.1:{server.server_port}/nested/qamara/tests/ui-harness.html#expenses"})
        wait_for("return !!window.qamaraTest && document.querySelector('main').textContent.includes('Ligne de contrôle')")
        js("location.hash='exports'")
        wait_for("return document.querySelector('main button.primary')?.disabled === true")
        js("window.qamaraTest.setReportStatus('validated'); window.qamaraTest.setLocked(true)")
        wait_for("return document.querySelector('main button.primary')?.disabled === false")
        js("window.qamaraTest.setReportStatus('draft'); window.qamaraTest.setLocked(false)")
        wait_for("return document.querySelector('main button.primary')?.disabled === true")
        js("window.qamaraTest.setReadOnly(true); location.hash='preview'")
        wait_for("return !!document.querySelector('.session-report')")
        assert js("return !document.querySelector('main a[href=\"#exports\"]')")
        js("location.hash='exports'")
        wait_for("return document.querySelector('main').textContent.includes('Exportation indisponible')")
        assert js("return !document.querySelector('main button.primary')")
        js("window.qamaraTest.setReadOnly(false); location.hash='expenses'")
        wait_for("return document.querySelector('main').textContent.includes('Ligne de contrôle')")
        click('main .page-actions button')
        wait_for("return !!document.querySelector('#expense-label')")
        click('[data-expense-editor] button[type=submit]')
        wait_for("return document.querySelectorAll('[data-expense-editor] [aria-invalid=true]').length === 3")
        fill('#expense-label', 'Saisie conservée')
        fill('#expense-amount', '0')
        js("""const el=document.querySelector('#expense-date');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'2026-12-05');
          el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));
          window.qamaraTest.mode='conflict';""")
        click('[data-expense-editor] button[type=submit]')
        wait_for("return document.querySelector('[data-expense-editor]').textContent.includes('contenu a changé')")
        assert js("return document.querySelector('#expense-label').value") == "Saisie conservée"
        for outcome, message in [('expired', 'Session expirée'), ('forbidden', 'Action non autorisée'), ('noack', 'Aucune confirmation')]:
            js(f"window.qamaraTest.mode='{outcome}'")
            click('[data-expense-editor] button[type=submit]')
            wait_for(f"return document.querySelector('[data-expense-editor]').textContent.includes({json.dumps(message)})")
            assert js("return document.querySelector('#expense-amount').value") == "0"
        js("window.qamaraTest.mode='pending'")
        click('[data-expense-editor] button[type=submit]')
        wait_for("return typeof window.qamaraTest.release === 'function'")
        assert js("return document.querySelector('[data-expense-editor] button[type=submit]').disabled")
        js("window.qamaraTest.release()")
        wait_for("return document.querySelector('[data-expense-editor]').textContent.includes('Dépense confirmée')")
        js("window.qamaraTest.mode='ok'; location.hash='validation'")
        wait_for("return document.querySelector('main').textContent.includes('Rapport de contrôle')")
        click('[aria-label="Rapports à examiner"] a')
        wait_for("return !!document.querySelector('[data-review-detail]')")
        click('[data-review-detail] .page-actions button')
        wait_for("return document.querySelector('.confirm-dialog').open")
        click('.confirm-dialog button')
        assert js("return !document.querySelector('.confirm-dialog').open")
        click('[data-review-detail] .page-actions button')
        wait_for("return document.querySelector('.confirm-dialog').open")
        click('.confirm-dialog .primary')
        wait_for("return document.querySelector('[data-review-detail]').textContent.includes('Décision confirmée')")
        js("location.hash='report'")
        wait_for("return !!document.querySelector('#staff-test-team')")
        fill('#staff-test-team', '7')
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        click('.nav a[href="#report"]')
        wait_for("return document.querySelector('#staff-test-team')?.value === '7'")
        js("window.qamaraTest.mode='report_locked'")
        click('main form button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('rapport est verrouillé')")
        assert js("return document.querySelector('#staff-test-team').value") == "7"
        assert js("return document.querySelector('main fieldset').disabled")
        js("window.qamaraTest.mode='ok'")
        js("location.hash='login'")
        wait_for("return !!document.querySelector('#login-password')")
        fill('#login-identifier', 'identifiant-test')
        fill('#login-password', 'mot-de-passe-test-non-secret')
        before_toggle = js("return window.qamaraTest.calls")
        click('.password-toggle')
        wait_for("return document.querySelector('#login-password').type === 'text'")
        assert js("return document.querySelector('.password-toggle').getAttribute('aria-label')") == "Masquer le mot de passe"
        assert js("return document.querySelector('.password-toggle').getAttribute('aria-pressed')") == "true"
        assert js("return document.querySelector('#login-password').value") == "mot-de-passe-test-non-secret"
        call("POST", f"/session/{session}/actions", {"actions": [{"type": "key", "id": "keyboard", "actions": [
            {"type": "keyDown", "value": " "}, {"type": "keyUp", "value": " "},
        ]}]})
        wait_for("return document.querySelector('#login-password').type === 'password'")
        assert js("return document.querySelector('.password-toggle').getAttribute('aria-pressed')") == "false"
        assert js("return window.qamaraTest.calls") == before_toggle, "Le bouton œil ne soumet pas le formulaire"
        click('main form button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('Connexion confirmée')")
        assert js("return document.querySelector('#login-password').value") == ""
        # Avancement B : configurations par unité, zéro distinct d'inconnu,
        # isolation des brouillons et sauvegarde d'une seule unité/version.
        js("location.hash='report/avancement'")
        wait_for("return document.querySelectorAll('.progress-unit-button').length === 3")
        click('.progress-unit-button:nth-of-type(1)')
        wait_for("return document.querySelectorAll('[data-progress-form] input').length === 9")
        assert js("return document.querySelector('#progress-foundation').value") == "0"
        assert js("return document.querySelector('#progress-elevation_rdc').value") == ""
        fill('#progress-foundation', '101')
        click('[data-progress-form] button[type=submit]')
        wait_for("return document.querySelectorAll('[data-progress-form] [aria-invalid=true]').length === 1")
        wait_for("return document.activeElement.id === 'progress-foundation'")
        fill('#progress-foundation', '0')
        fill('#progress-elevation_rdc', '12,5')
        click('.progress-unit-list li:nth-child(2) button')
        wait_for("return document.querySelectorAll('[data-progress-form] input').length === 5")
        assert js("return document.querySelector('#progress-foundation').value") == ""
        fill('#progress-foundation', '33')
        click('.progress-unit-list li:nth-child(3) button')
        wait_for("return document.querySelectorAll('[data-progress-form] input').length === 2")
        fill('#progress-custom', '7')
        js("window.qamaraTest.setCustomStageIds(['foundation'])")
        wait_for("return document.querySelector('main').textContent.includes('liste des phases a changé')")
        assert js("return document.querySelector('[data-progress-form] fieldset').disabled")
        js("window.qamaraTest.setCustomStageIds(['foundation','custom'])")
        wait_for("return document.querySelector('#progress-custom')?.value === '7'")
        click('.progress-unit-list li:first-child button')
        wait_for("return document.querySelector('#progress-elevation_rdc')?.value === '12,5'")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        js("location.hash='report/avancement'")
        wait_for("return document.querySelector('#progress-elevation_rdc')?.value === '12,5'")
        fill('#progress-search', 'VILLA')
        wait_for("return document.querySelectorAll('.progress-unit-button').length === 1")
        click('.progress-unit-button')
        wait_for("return document.querySelector('#progress-foundation')?.value === '33'")
        fill('#progress-search', '')
        click('#progress-type option[value="bloc"]')
        wait_for("return document.querySelectorAll('.progress-unit-button').length === 1")
        click('.progress-unit-button')
        click('#progress-type option[value="all"]')
        wait_for("return document.querySelectorAll('.progress-unit-button').length === 3")
        js("window.qamaraTest.mode='noack'")
        click('[data-progress-form] button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('Aucune confirmation du serveur')")
        assert js("return document.querySelector('#progress-elevation_rdc').value") == "12,5"
        js("window.qamaraTest.setVersion(8); window.qamaraTest.mode='conflict'")
        wait_for("return document.querySelector('main').textContent.includes('version du rapport a changé')")
        click('[data-progress-form] button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('contenu a changé')")
        assert js("return window.qamaraTest.lastProgressPayload.expectedVersion") == 1
        assert js("return window.qamaraTest.lastProgressPayload.entries.length") == 9
        assert js("return window.qamaraTest.lastProgressPayload.unitId") == "ui-bloc"
        assert js("return window.qamaraTest.lastProgressPayload.entries[1].percentage") == "12.5"
        assert js("return window.qamaraTest.lastProgressPayload.entries[2].percentage") is None
        click('[data-progress-form] button[type=button]')
        call("POST", f"/session/{session}/alert/accept", {})
        wait_for("return document.querySelector('#progress-elevation_rdc').value === ''")
        assert js("return document.querySelector('#progress-foundation').value") == "0"
        fill('#progress-foundation', '100')
        js("window.qamaraTest.mode='pending'; window.qamaraTest.release=null")
        click('[data-progress-form] button[type=submit]')
        wait_for("return typeof window.qamaraTest.release === 'function'")
        assert js("return document.querySelector('[data-progress-form] fieldset').disabled")
        assert js("return [...document.querySelectorAll('.progress-unit-button')].every(button=>button.disabled)")
        assert js("return window.qamaraTest.lastProgressPayload.expectedVersion") == 8
        previous_calls = js("return window.qamaraTest.calls")
        js("document.querySelector('[data-progress-form] button[type=submit]').click()")
        assert js("return window.qamaraTest.calls") == previous_calls
        js("window.qamaraTest.release()")
        wait_for("return document.querySelector('main').textContent.includes('Avancement de BLOC de contrôle confirmé')")
        assert js("return document.querySelector('#progress-foundation').value") == "100"
        assert js("return document.querySelector('[data-progress-form] button[type=submit]').disabled")
        js("location.hash='preview'")
        wait_for("return document.querySelectorAll('.progress-report details').length === 3")
        assert js("return document.querySelector('.progress-report details:first-child dd').textContent") == "100 %"
        assert js("return !document.querySelector('.progress-report').textContent.includes('33 %')")
        assert js("return !document.querySelector('.progress-report').textContent.includes('7 %')")
        js("location.hash='report/avancement'")
        wait_for("return !!document.querySelector('#progress-foundation')")
        click('.progress-unit-list li:nth-child(2) button')
        wait_for("return document.querySelector('#progress-foundation')?.value === '33'")
        js("window.qamaraTest.setReadOnly(true)")
        wait_for("return !document.querySelector('[data-progress-form]')")
        assert js("return document.querySelectorAll('.progress-values dt').length") == 5
        assert js("return !document.querySelector('.progress-values').textContent.includes('33')")
        click('.progress-unit-list li:first-child button')
        wait_for("return document.querySelectorAll('.progress-values dt').length === 9")
        assert js("return document.querySelector('.progress-values dd').textContent") == "100 %"
        js("window.qamaraTest.setReadOnly(false); window.qamaraTest.setLocked(true)")
        wait_for("return document.querySelector('main').textContent.includes('Rapport verrouillé')")
        assert js("return !document.querySelector('[data-progress-form]')")
        js("window.qamaraTest.setLocked(false)")
        wait_for("return !!document.querySelector('#progress-foundation')")
        for outcome, message in [('expired', 'Session expirée'), ('forbidden', 'Action non autorisée'), ('report_locked', 'rapport est verrouillé')]:
            fill('#progress-foundation', '90')
            js(f"window.qamaraTest.mode='{outcome}'")
            click('[data-progress-form] button[type=submit]')
            wait_for(f"return document.querySelector('main').textContent.includes({json.dumps(message)})")
            assert js("return document.querySelector('[data-progress-form] fieldset').disabled")
            assert js("return document.querySelector('#progress-foundation').value") == "90"
            click('.nav a[href="#home"]')
            wait_for("return !!document.querySelector('.home-grid')")
            js("window.qamaraTest.mode='ok'; location.hash='report/avancement'")
            wait_for("return document.querySelector('#progress-foundation')?.value === '90'")
        for width in [320, 390, 768, 1440]:
            call("POST", f"/session/{session}/window/rect", {"width": width, "height": 1000})
            if width < 768:
                click('.progress-back')
                wait_for("return getComputedStyle(document.querySelector('.progress-unit-panel')).display !== 'none'")
            fill('#progress-search', 'villa')
            wait_for("return document.querySelectorAll('.progress-unit-button').length === 1")
            click('.progress-unit-button')
            wait_for("return document.querySelectorAll('[data-progress-form] input').length === 5")
            assert js("return document.documentElement.scrollWidth <= innerWidth"), width
            screenshot(f"avancement-b-villa-{width}.png")
            if width < 768:
                click('.progress-back')
                wait_for("return getComputedStyle(document.querySelector('.progress-unit-panel')).display !== 'none'")
                assert js("return document.querySelector('#progress-search').value") == "villa"
                assert js("return document.activeElement.id") == "progress-search"
            fill('#progress-search', '')
            click('.progress-unit-list li:first-child button')
            wait_for("return document.querySelectorAll('[data-progress-form] input').length === 9")
            assert js("return document.documentElement.scrollWidth <= innerWidth"), width
            assert js("const input=document.querySelector('#progress-foundation').getBoundingClientRect(); const unit=document.querySelector('.progress-input > span').getBoundingClientRect(); return Math.abs((input.top+input.height/2)-(unit.top+unit.height/2))<15"), f"Unité % mal alignée à {width}px"
            screenshot(f"avancement-b-bloc-{width}.png")
        js("document.documentElement.style.zoom='2'")
        assert js("return document.documentElement.scrollWidth <= innerWidth")
        screenshot("avancement-b-zoom-200.png")
        js("document.documentElement.style.zoom=''")
        # Collections du rapport : aucune fixture métier inventée, données saisies ici.
        js("location.hash='report'")
        wait_for("return !!document.querySelector('.staffing-editor')")
        click('main form .page-actions button[type=button]')
        call("POST", f"/session/{session}/alert/accept", {})
        js("location.hash='home'; window.qamaraTest.setStaff([])")
        wait_for("return !!document.querySelector('.home-grid')")
        js("location.hash='report'")
        wait_for("return document.querySelectorAll('[data-staff-team]').length===0 && !!document.querySelector('.staffing-editor')")
        click('.staffing-editor > button')
        wait_for("return document.querySelectorAll('[data-staff-team]').length===1")
        fill('.staff-team:nth-child(1) > .field input', 'Équipe libre A')
        fill('.staff-team:nth-child(1) .staff-category:nth-of-type(1) input[id$="-label"]', 'Maçons libres')
        fill('.staff-team:nth-child(1) .staff-category:nth-of-type(1) input[inputmode=numeric]', '3')
        click('.staff-team:nth-child(1) > button')
        wait_for("return document.querySelectorAll('[data-staff-category]').length===2")
        fill('.staff-team:nth-child(1) .staff-category:nth-of-type(2) input[id$="-label"]', 'Aides')
        fill('.staff-team:nth-child(1) .staff-category:nth-of-type(2) input[inputmode=numeric]', '4')
        click('.staffing-editor > button')
        wait_for("return document.querySelectorAll('[data-staff-team]').length===2")
        fill('.staff-team:nth-child(2) > .field input', 'Équipe libre B')
        fill('.staff-team:nth-child(2) .staff-category input[id$="-label"]', 'Autre métier')
        fill('.staff-team:nth-child(2) .staff-category input[inputmode=numeric]', '5')
        assert js("return [...document.querySelectorAll('.staff-team-total output')].map(x=>x.textContent)") == ['7', '5']
        assert js("return document.querySelector('.staff-total').textContent") == '12'
        for width in [320, 390, 768, 1440]:
            call("POST", f"/session/{session}/window/rect", {"width": width, "height": 1000})
            assert js("return document.documentElement.scrollWidth <= innerWidth"), width
            screenshot(f"effectifs-categories-{width}.png")
        js("location.hash='preview'")
        wait_for("return !!document.querySelector('.session-report')")
        assert js("return !document.querySelector('.session-report').textContent.includes('Maçons libres')")
        js("location.hash='report'")
        wait_for("return document.querySelector('.staff-total')?.textContent==='12'")
        js("window.qamaraTest.mode='noack'")
        click('main form button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('Aucune confirmation')")
        assert js("return document.querySelectorAll('[data-staff-category]').length") == 3
        js("window.qamaraTest.mode='pending'; window.qamaraTest.release=null")
        click('main form button[type=submit]')
        wait_for("return typeof window.qamaraTest.release==='function'")
        assert js("return document.querySelector('main fieldset').disabled")
        js("window.qamaraTest.release()")
        wait_for("return document.querySelector('main').textContent.includes('Section confirmée')")
        assert js("return window.qamaraTest.lastSectionPayload.values.map(t=>t.categories.map(c=>c.count))") == [[3, 4], [5]]
        js("location.hash='preview'")
        wait_for("return document.querySelector('[data-session-staff-total]')?.textContent==='12'")
        assert js("return document.querySelector('.session-report').textContent.includes('Maçons libres')")
        js("window.qamaraTest.setReadOnly(true); location.hash='report'")
        wait_for("return !!document.querySelector('.session-staff-table') && !document.querySelector('.staffing-editor')")
        assert js("return ![...document.querySelectorAll('main button')].some(b=>b.textContent.includes('Ajouter'))")
        js("window.qamaraTest.setReadOnly(false); window.qamaraTest.setLocked(true)")
        wait_for("return document.querySelector('main').textContent.includes('Rapport verrouillé')")
        assert js("return !document.querySelector('.staffing-editor')")
        js("window.qamaraTest.setLocked(false); window.qamaraTest.mode='ok'")
        wait_for("return !!document.querySelector('.staffing-editor')")
        click('.staffing-editor > button')
        click('main form .page-actions button[type=button]')
        call("POST", f"/session/{session}/alert/accept", {})
        wait_for("return document.querySelectorAll('[data-staff-team]').length===2")
        # Les deux groupes matériel démarrent vides et se conservent séparément.
        for group, designation in [('grues', 'Nouvelle grue'), ('engins', 'Nouvel engin')]:
            js(f"location.hash='report/{group}'")
            wait_for("return !!document.querySelector('main form')")
            assert js("return document.querySelectorAll('main .equipment-grid .card').length") == 0
            click('main form fieldset > button')
            wait_for("return document.querySelectorAll('main .equipment-grid .card').length===1")
            fill('main .equipment-grid input[type=text]', designation)
            assert js("return document.querySelector('main .equipment-grid input[type=date]').value") == ''
            js("location.hash='home'")
            wait_for("return !!document.querySelector('.home-grid')")
            js(f"location.hash='report/{group}'")
            wait_for(f"return document.querySelector('main .equipment-grid input[type=text]')?.value==={json.dumps(designation)}")
            click('main form button[type=submit]')
            wait_for("return document.querySelector('main').textContent.includes('Section confirmée')")
            assert js("return window.qamaraTest.lastSectionPayload.section") == group
            assert js("return window.qamaraTest.lastSectionPayload.values.length") == 1
            click('main form fieldset > button')
            wait_for("return document.querySelectorAll('main .equipment-grid .card').length===2")
            click('main form .page-actions button[type=button]')
            call("POST", f"/session/{session}/alert/accept", {})
            wait_for("return document.querySelectorAll('main .equipment-grid .card').length===1")
            js("window.qamaraTest.setLocked(true)")
            wait_for("return document.querySelector('main').textContent.includes('Rapport verrouillé')")
            assert js("return !document.querySelector('main form')")
            js("window.qamaraTest.setLocked(false)")
            wait_for("return !!document.querySelector('main form')")
        # Desktop, même étroit : importer uniquement. Téléphone : sélecteur natif
        # capture=environment et même circuit d'import après acceptation.
        desktop_agent = js("return navigator.userAgent")
        phone_agent = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36"
        call("POST", f"/session/{session}/window/rect", {"width": 390, "height": 1000})
        js("location.hash='photos'")
        wait_for("return document.querySelector('h2')?.textContent==='Photos du chantier'")
        assert js("return !document.querySelector('input[capture]') && !document.querySelector('main').textContent.includes('Prendre une photo')")
        calls_before_cancel = js("return window.qamaraTest.calls")
        js("document.querySelector('input[type=file]').dispatchEvent(new Event('change',{bubbles:true}))")
        assert js("return window.qamaraTest.calls") == calls_before_cancel
        call("POST", f"/session/{session}/goog/cdp/execute", {"cmd": "Network.setUserAgentOverride", "params": {"userAgent": phone_agent}})
        js("location.hash='home'")
        wait_for("return !!document.querySelector('.home-grid')")
        js("location.hash='photos'")
        wait_for("return !!document.querySelector('#server-photo-camera')")
        assert js("return document.querySelector('#server-photo-camera').getAttribute('capture')") == "environment"
        assert js("return document.querySelector('#server-photo-camera').accept") == "image/*"
        assert js("return document.querySelector('main').textContent.includes('Importer des photos') && document.querySelector('main').textContent.includes('Prendre une photo')")
        upload([OUTPUT / "photo-one.png"], '#server-photo-camera')
        wait_for("return document.querySelectorAll('.gallery .photo').length===1")
        assert js("return window.qamaraTest.lastPhotoNames") == ["photo-one.png"]
        assert js("return document.querySelector('#server-photo-camera').value") == ""
        screenshot("photos-phone-server-390.png")
        js("window.qamaraTest.setReadOnly(true)")
        wait_for("return !document.querySelector('main input[type=file]')")
        js("window.qamaraTest.setReadOnly(false); window.qamaraTest.mode='pending'; window.qamaraTest.release=null")
        wait_for("return !!document.querySelector('#server-photo-camera')")
        upload([OUTPUT / "photo-two.png"], '#server-photo-camera')
        wait_for("return typeof window.qamaraTest.release==='function'")
        assert js("return [...document.querySelectorAll('main input[type=file]')].every(input=>input.disabled)")
        js("window.qamaraTest.release()")
        wait_for("return document.querySelectorAll('.gallery .photo').length===2")
        call("POST", f"/session/{session}/goog/cdp/execute", {"cmd": "Network.setUserAgentOverride", "params": {"userAgent": desktop_agent}})
        call("POST", f"/session/{session}/url", {"url": url + "#photos"})
        wait_for("return !!document.querySelector('#photo-files')")
        assert js("return !document.querySelector('input[capture]')")
        call("POST", f"/session/{session}/goog/cdp/execute", {"cmd": "Network.setUserAgentOverride", "params": {"userAgent": phone_agent}})
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return !!document.querySelector('#photo-camera')")
        upload([OUTPUT / "photo-one.png"], '#photo-camera')
        wait_for("return document.querySelectorAll('.gallery .photo').length===1")
        assert js("return document.querySelector('#photo-camera').value") == ""
        assert js("return document.querySelector('.form-feedback').textContent.includes('1 photo(s) ajoutée(s)')")
        screenshot("photos-phone-local-390.png")
        call("POST", f"/session/{session}/goog/cdp/execute", {"cmd": "Network.setUserAgentOverride", "params": {"userAgent": desktop_agent}})
        # Quitter proprement ce scénario d'import avant de charger une autre app :
        # WebDriver upload seul n'accorde pas l'activation requise par beforeunload.
        click('[aria-label="Supprimer la photo 1"]')
        wait_for("return document.querySelectorAll('.gallery .photo').length === 0")
        # Régression UI/UX sur des props serveur contrôlées : les capacités périmées
        # ne doivent pas exposer les exports Responsable ni le support propriétaire.
        call("POST", f"/session/{session}/url", {"url": f"http://127.0.0.1:{server.server_port}/nested/qamara/tests/ui-harness.html#accounts"})
        wait_for("return !!window.qamaraTest && document.querySelector('main').textContent.includes('Compte cible de contrôle')")
        assert js("return ![...document.querySelectorAll('main button')].some(b=>b.textContent.includes('Agir en tant que'))")
        click('main .page-actions button')
        wait_for("return !!document.querySelector('[data-account-editor]')")
        assert js("return !document.querySelector('[data-account-editor] option[value=SuperAdmin]')")
        js("window.qamaraTest.setRole('SuperAdmin')")
        wait_for("return [...document.querySelectorAll('main button')].some(b=>b.textContent.includes('Agir en tant que'))")
        js("window.qamaraTest.setSupport({id:'ui-support',actorName:'Propriétaire de contrôle',targetName:'Cible de contrôle'})")
        wait_for("return !!document.querySelector('[aria-label=\"Session de support active\"]')")
        assert js("return ![...document.querySelectorAll('main button')].some(b=>b.textContent.includes('Agir en tant que'))")
        js("window.qamaraTest.setSupport(null); window.qamaraTest.setRole('Admin'); location.hash='exports'")
        wait_for("return !!document.querySelector('.export-card')")
        for state, locked in [('draft', False), ('validated', False), ('submitted', True), (None, True), ('validated', None)]:
            js(f"window.qamaraTest.setReportStatus({json.dumps(state)}); window.qamaraTest.setLocked({json.dumps(locked)})")
            wait_for("return document.querySelector('main button.primary')?.disabled === true")
        js("window.qamaraTest.setReportStatus('validated'); window.qamaraTest.setLocked(true); window.qamaraTest.setVersion(null)")
        wait_for("return document.querySelector('main button.primary')?.disabled === true")
        js("window.qamaraTest.setVersion(1); window.qamaraTest.setExportFormats([])")
        wait_for("return !document.querySelector('.export-card')")
        js("window.qamaraTest.setExportFormats(['pdf','xlsx'])")
        wait_for("return document.querySelector('main button.primary')?.disabled === false")
        calls_before_export = js("return window.qamaraTest.calls")
        js("window.qamaraTest.mode='noack'")
        click('main button.primary')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucune confirmation')")
        js("window.qamaraTest.mode='ok'")
        click('main button.primary')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Demande reçue')")
        assert js("return window.qamaraTest.calls") == calls_before_export + 2
        js("window.qamaraTest.setReportStatus('draft'); window.qamaraTest.setLocked(false)")
        wait_for("return document.querySelector('main button.primary')?.disabled === true")
        for route in ['home', 'plus', 'preview', 'exports']:
            js(f"window.qamaraTest.setReadOnly(true); location.hash={json.dumps(route)}")
            wait_for("return document.querySelector('.site-header .badge').textContent === 'Responsable'")
            wait_for(f"return location.hash === '#{route}' && !document.querySelector('main a[href=\"#exports\"]')")
            assert js("return !document.querySelector('main button.primary')"), route
        js("window.qamaraTest.setReadOnly(false); location.hash='report/engins'")
        wait_for("return !!document.querySelector('main form')")
        for count in [1, 2]:
            click('main form fieldset > button')
            wait_for(f"return document.querySelectorAll('.equipment-card').length === {count}")
            assert js("return document.querySelector('.equipment-card:last-child').open")
        fill('.equipment-card:last-child input[type=text]', 'Matériel de contrôle')
        click('.equipment-card:last-child summary')
        assert js("return !document.querySelector('.equipment-card:last-child').open")
        assert js("return document.querySelector('.equipment-card:last-child input[type=text]').value") == 'Matériel de contrôle'
        click('.equipment-card:last-child summary')
        assert js("return document.querySelector('.equipment-card:last-child input[type=text]').value") == 'Matériel de contrôle'
        call("POST", f"/session/{session}/actions", {"actions": [{"type": "key", "id": "disclosure-keyboard", "actions": [
            {"type": "keyDown", "value": "\ue007"}, {"type": "keyUp", "value": "\ue007"},
        ]}]})
        wait_for("return !document.querySelector('.equipment-card:last-child').open")
        assert js("return document.querySelector('.equipment-card:last-child input[type=text]').value") == 'Matériel de contrôle'
        # Les sélecteurs restent utilisables même sans observation pour la série.
        js("location.hash='dashboard'")
        wait_for("return !!document.querySelector('.chart-controls')")
        assert js("return document.querySelectorAll('.chart-controls select').length === 2")
        assert js("return !document.querySelector('.plot') && document.querySelector('main').textContent.includes('Choisissez une autre unité ou phase')")
        # Le redimensionnement seul ne remonte pas SectionNavigation : l'onglet
        # actif doit rester visible sans changer de route ni déplacer la page.
        call("POST", f"/session/{session}/window/rect", {"width": 1440, "height": 1000})
        js("location.hash='report/avancement'")
        wait_for("return !!document.querySelector('.section-strip [aria-current=page]')")
        call("POST", f"/session/{session}/window/rect", {"width": 320, "height": 1000})
        wait_for("""const n=document.querySelector('.section-strip'), a=n?.querySelector('[aria-current=page]');
          if(!a) return false; const nr=n.getBoundingClientRect(), ar=a.getBoundingClientRect();
          return ar.left>=nr.left-1 && ar.right<=nr.right+1""")
        assert js("return document.querySelector('main').scrollTop") == 0
        # Même contrôle sur desktop/tablette/mobile, dépenses renseignées comprises.
        for width in [320, 390, 768, 1440]:
            call("POST", f"/session/{session}/window/rect", {"width": width, "height": 1000})
            for route in ['home', 'report/effectifs', 'report/grues', 'report/engins', 'report/beton', 'report/avancement',
                          'photos', 'dashboard', 'expenses', 'accounts', 'administration', 'exports', 'preview', 'login']:
                js(f"location.hash={json.dumps(route)}")
                wait_for(f"return document.querySelector('h1')?.textContent === {json.dumps({'home':'Accueil','report/effectifs':'Effectifs','report/grues':'État des grues','report/engins':'Engins et matériel roulant','report/beton':'Béton et armature','report/avancement':'Avancement','photos':'Photographies','dashboard':'Tableau de bord','expenses':'Dépenses','accounts':'Gestion des comptes','administration':'Administration','exports':'PDF et Excel','preview':'Aperçu du rapport','login':'Connexion'}[route])}")
                assert js("return document.documentElement.scrollWidth <= innerWidth"), (route, width)
                assert js("const m=document.querySelector('main'); return m.scrollWidth <= m.clientWidth"), (route, width)
                assert js("""const n=document.querySelector('.section-strip'), a=n?.querySelector('[aria-current=page]');
                  if(!a) return true; const nr=n.getBoundingClientRect(), ar=a.getBoundingClientRect();
                  return ar.left>=nr.left-1 && ar.right<=nr.right+1"""), (route, width)
                if route == 'expenses':
                    assert js("return getComputedStyle(document.querySelector('.expense-list')).display !== 'none'") == (width <= 600)
                    assert js("return document.querySelector('.expense-list dd').textContent") == '0'
                    click('.expense-list button' if width <= 600 else '.expense-table button')
                    wait_for("return document.querySelector('#expense-label')?.value === 'Ligne de contrôle'")
                    assert js("return document.querySelector('#expense-amount').value") == '0'
                    assert js("return document.querySelector('#expense-currency').value") == ''
                screenshot(f"upgrade-{route.replace('/', '-')}-{width}.png")
        errors = call("POST", f"/session/{session}/log", {"type": "browser"})
        assert not [item for item in errors if item["level"] == "SEVERE"], errors
        print(f"OK : Avancement B (blocs 9 phases R+3, villas 5, phases personnalisées, recherche, brouillons, version/conflit, acquittement, lecture seule, aperçu sans brouillons), Mon espace, rôles démo, support SuperAdmin, imports interrompus, accueil, effectifs, grues/engins, PDF exact, historique, photos, dashboard, "
              f"320/390/768/1440px, zoom 200%, console, site plein viewport sans cadre preview, œil intégré au champ et clavier ; 16 routes production sans données, formulaires/confirmation, conflits/refus/expiration/absence d'acquittement, verrou serveur, saisie préservée et connexion sans mot de passe conservé ; upgrade : 56 états connectés, onglet actif visible, matériel repliable, dépenses responsive avec zéro, sélecteurs sans historique, export validé/verrouillé et restrictions Responsable/support propriétaire. Captures : {OUTPUT}")
    finally:
        if session:
            call("DELETE", f"/session/{session}")
        driver.terminate()
        driver.wait(timeout=5)
        server.shutdown()
        server.server_close()
        download_directory.cleanup()


if __name__ == "__main__":
    run()
