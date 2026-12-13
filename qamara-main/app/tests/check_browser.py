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
        wait_for(f"return document.querySelector('.head .badge').textContent === '{role} · démo'")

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
        app_bounds = js("const r=document.querySelector('.home-grid').getBoundingClientRect(); return [r.x,r.width]")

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
        assert js("return document.querySelector('output').textContent") == "30"
        screenshot("staffing-1440.png")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        assert js("return document.querySelector('[aria-label=\"Effectif du chantier\"] strong').textContent") == "30"
        click('.hero a')
        wait_for("return !!document.querySelector('#staff-team-1')")
        fill('#staff-team-1', '5')
        click('form button[type="button"]')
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
        assert js("return document.querySelector('main').textContent.includes('A, B, C')")
        assert js("return document.querySelectorAll('main input').length") == 0
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return document.querySelector('h1')?.textContent === 'Avancement'")
        click('main a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")

        click('a[href="#report/grues"]')
        wait_for("return document.querySelectorAll('.equipment-grid .card').length === 4")
        assert js("return document.querySelector('#crane-1-status').value") == ""
        assert js("return document.querySelector('#crane-1-entryDate').value") == ""
        assert js("return document.querySelectorAll('.equipment-placeholder').length") == 4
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
        assert js("return document.querySelectorAll('[aria-label=\"Phase du graphique\"] option').length") == 5
        assert js("return document.querySelector('.chart-current').textContent") == "30 %"
        assert js("return document.querySelectorAll('.plot polyline').length") == 2
        click('.plot .point')
        wait_for("return document.querySelector('.chart-detail').textContent.includes('0 %')")
        click('details summary')
        assert js("return document.querySelectorAll('.chart-card tbody tr').length") == 7
        assert js("return document.querySelector('.chart-card tbody').textContent.includes('Non renseigné')")
        click('[aria-label="Bloc ou villa du graphique"] option[value="1"]')
        wait_for("return document.querySelector('.chart-current').textContent === '15 %'")
        screenshot("dashboard-1440.png")
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        click('.nav a[href="#dashboard"]')
        wait_for("return document.querySelector('.chart-current').textContent === '15 %'")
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
        js("location.hash='accounts'")
        wait_for("return document.querySelector('main').textContent.includes('Parcours de démonstration indisponible')")
        assert js("return document.querySelectorAll('[data-demo-target]').length") == 0
        choose_role('Admin')
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        assert js("return document.querySelector('#staff-team-1').value") == "8", "Changer de rôle ne doit pas perdre le brouillon"
        click('form button[type="button"]')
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
        wait_for("return !!document.querySelector('.demo-support-banner') && document.querySelector('.head .badge').textContent === 'Responsable · démo'")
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
        wait_for("return document.querySelector('.head .badge').textContent === 'SuperAdmin · démo' && !!document.querySelector('#demo-role')")
        assert js("return document.querySelectorAll('.demo-support-banner').length") == 0
        click('a[href="#accounts"]')
        wait_for("return document.querySelectorAll('[data-demo-target]').length === 2")
        click('[data-demo-target="demo-admin"]')
        wait_for("return !!document.querySelector('.demo-support-banner') && document.querySelector('.head .badge').textContent === 'Admin · démo'")
        click('.nav a[href="#report"]')
        wait_for("return !!document.querySelector('#staff-team-1')")
        fill('#staff-team-1', '4')
        click('form button[type="submit"]')
        wait_for("return document.querySelector('.form-feedback').textContent.includes('Aucun envoi')")
        assert js("return document.querySelector('output').textContent") == "34"
        click('.demo-support-banner button')
        wait_for("return !!document.querySelector('#demo-role') && !document.querySelector('#demo-role').disabled")
        screenshot("mon-espace-superadmin-1440.png")

        # Le rechargement ne restaure jamais une fausse session de support.
        click('a[href="#accounts"]')
        wait_for("return document.querySelectorAll('[data-demo-target]').length === 2")
        click('[data-demo-target="demo-responsable"]')
        wait_for("return !!document.querySelector('.demo-support-banner')")
        call("POST", f"/session/{session}/refresh", {})
        wait_for("return document.querySelector('.head .badge')?.textContent === 'Admin · démo'")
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
            screenshot(f"home-{width}.png")
        # Contrôle du zoom texte : les sections doivent rester accessibles par défilement.
        js("document.documentElement.style.zoom = '2'")
        assert js("return document.documentElement.scrollWidth <= innerWidth")
        js("document.documentElement.style.zoom = ''")
        errors = call("POST", f"/session/{session}/log", {"type": "browser"})
        assert not [item for item in errors if item["level"] == "SEVERE"], errors

        # Même position et même largeur du contenu à 1440px que dans le preview conservé.
        call("POST", f"/session/{session}/url", {"url": f"http://127.0.0.1:{server.server_port}/reference/"})
        wait_for("return !!document.querySelector('.home-grid')")
        reference_bounds = js("const r=document.querySelector('.home-grid').getBoundingClientRect(); return [r.x,r.width]")
        assert all(abs(a - b) < 2 for a, b in zip(app_bounds, reference_bounds)), (app_bounds, reference_bounds)
        screenshot("reference-1440.png")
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
            "report/beton": "Activité de la journée", "report/avancement": "Contexte du relevé",
            "photos": "Aucune photo disponible", "dashboard": "Aucun historique",
            "history": "Aucun rapport disponible", "exports": "Exporter un rapport", "preview": "Aucun rapport à prévisualiser",
        }
        for width in [320, 390, 768, 1440]:
            call("POST", f"/session/{session}/window/rect", {"width": width, "height": 1000})
            for route, expected in production_pages.items():
                js(f"location.hash='{route}'")
                wait_for(f"return document.querySelector('main')?.textContent.includes({json.dumps(expected)})")
                assert js("return document.documentElement.scrollWidth <= innerWidth"), (width, route)
                assert js("return !document.querySelector('#demo-role')"), route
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
        wait_for("return !!document.querySelector('#server-staff-test-team')")
        fill('#server-staff-test-team', '7')
        click('.nav a[href="#home"]')
        wait_for("return !!document.querySelector('.home-grid')")
        click('.nav a[href="#report"]')
        wait_for("return document.querySelector('#server-staff-test-team')?.value === '7'")
        js("window.qamaraTest.mode='report_locked'")
        click('main form button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('rapport est verrouillé')")
        assert js("return document.querySelector('#server-staff-test-team').value") == "7"
        assert js("return document.querySelector('main fieldset').disabled")
        js("window.qamaraTest.mode='ok'")
        js("location.hash='login'")
        wait_for("return !!document.querySelector('#login-password')")
        fill('#login-identifier', 'identifiant-test')
        fill('#login-password', 'mot-de-passe-test-non-secret')
        click('main form button[type=submit]')
        wait_for("return document.querySelector('main').textContent.includes('Connexion confirmée')")
        assert js("return document.querySelector('#login-password').value") == ""
        errors = call("POST", f"/session/{session}/log", {"type": "browser"})
        assert not [item for item in errors if item["level"] == "SEVERE"], errors
        print(f"OK : Mon espace, rôles démo, Responsable lecture seule, support SuperAdmin/retour, imports interrompus au changement de rôle, accueil, effectifs, grues/engins, aperçu snapshots, PDF exact, historique, photos, dashboard, navigation, Avancement bloqué, "
              f"320/390/768/1440px, zoom 200%, console, géométrie du preview ; 16 routes production sans données, formulaires/confirmation, conflits/refus/expiration/absence d'acquittement, verrou serveur, saisie préservée et connexion sans mot de passe conservé. Captures : {OUTPUT}")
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
