"""Editable FigCraft companion to the browser prototype, with navigation hotspots."""
import hashlib
import copy
import datetime
import json
import re
import shutil
import subprocess
import zipfile
import tempfile
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[2]
ROOT = PROJECT / 'prototypes'
OUT = PROJECT / 'design/figcraft/QAMARA_Phone_Browser_Preview.figcraft'
WORK = Path(tempfile.mkdtemp(prefix='qamara-figcraft-',
                           dir='/tmp/opencode' if Path('/tmp/opencode').is_dir() else None))
if OUT.exists():
    backup = PROJECT / 'design/backups' / ('QAMARA_Phone_Browser_Preview.before-refinement-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S')+'.figcraft.bak')
    backup.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(OUT, backup)
    print('Backup:', backup)
originals = [p for p in OUT.parent.glob('*.figcraft') if p != OUT]
hashes = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in originals}
source = (ROOT/'shared/app.js').read_text()
paths = dict(re.findall(r"(\w+):'([^']+)'", source.split('const paths={', 1)[1].split('};', 1)[0]))
paths['plus'] = 'M5 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2 M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2 M19 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2'
G, D, N, C = '#548235', '#173E30', '#203764', '#00B0F0'
INK, MUTED, BG, LINE, SOFT = '#23372E', '#68776E', '#F4F6F2', '#E0E7DF', '#EDF3E8'
screens = []
sections = [('effectifs', 'Effectifs', 'team'), ('grues', 'État des grues', 'crane'),
            ('engins', 'Engins et matériel roulant', 'truck'), ('beton', 'Béton et armature', 'concrete'),
            ('avancement', 'Avancement', 'progress'), ('photos', 'Photos du chantier', 'photos')]


def frame(name, x, y, w, h, fill='#FFFFFF', children=None, radius=0, stroke=None, **props):
    p = dict(fills=[dict(type='solid', color=fill)], clip=True, cornerRadius=radius, **props)
    if stroke:
        p.update(stroke=stroke, strokeWeight=1, strokeAlign='inside')
    return dict(type='frame', name=name, x=x, y=y, width=w, height=h, props=p, children=children or [])


def txt(label, x, y, w, size=14, color=INK, bold=False, name=None):
    return dict(type='text', name=name or label, x=x, y=y, width=w, height=size*1.5,
                text=label, props=dict(fontFamily='Inter', fontSize=size, fontWeight=700 if bold else 400,
                                      fills=[dict(type='solid', color=color)]))


def icon(key, x, y, color=G, size=22):
    if key == 'plus':
        y, size_h = y+9, 4
    else:
        size_h = size
    return dict(type='vector', name='Icon / '+key, path=paths.get(key, paths['report']),
                x=x, y=y, width=size, height=size_h,
                props=dict(fills=[], stroke=color, strokeWeight=1.7, strokeCap='round', strokeJoin='round'))


def rule(x, y, w):
    return frame('Divider', x, y, w, 1, LINE)


def chip(label, x, y, w=90):
    return frame('Badge / '+label, x, y, w, 26, SOFT, [txt(label, 9, 5, w-18, 11, G, True)], 5)


def button(label, x, y, w, target=None, primary=False):
    name = f'link:{target}|{label}' if target else 'Action / '+label
    return frame(name, x, y, w, 46, G if primary else '#FFFFFF',
                 [txt(label, 14, 12, w-28, 14, '#FFFFFF' if primary else D, True)],
                 7, None if primary else LINE)


def card(name, y, h, children, fill='#FFFFFF'):
    return frame(name, 0, y, 350, h, fill, children, 12, None if fill == D else LINE)


def notice(label, y, height=64):
    return frame('Information', 0, y, 350, height, '#EAF0E6', [
        frame('Accent', 0, 0, 3, height, G),
        txt(label, 14, 12, 322, 12, '#476040')], 2)


def shell(key, title, content, content_h, role='Admin', active='home'):
    suffix = 'responsable' if role == 'Responsable' else 'admin'
    nav_items = [('home', 'Accueil', f'home-{suffix}'),
                 ('report', 'Rapport', f'avancement-{suffix}' if role == 'Responsable' else 'effectifs-admin'),
                 ('photos', 'Photos', f'photos-{suffix}'),
                 ('history', 'Historique', f'history-{suffix}'),
                 ('plus', 'Plus', 'plus-superadmin' if role == 'SuperAdmin' else f'plus-{suffix}')]
    nav = []
    for i, (ico, label, target) in enumerate(nav_items):
        color = G if ico == active else MUTED
        nav.append(frame(f'link:{target}|Navigation {label}', i*78, 0, 78, 68, '#FFFFFF', [
            icon(ico, 28, 10, color, 21), txt(label, 8, 38, 65, 10, color, ico == active)]))
    body = frame('Scrollable viewport', 0, 145, 390, 631, BG, [
        frame('Editable page content', 20, 20, 350, content_h, BG, content)
    ], overflow='vertical')
    screen = frame(key, 0, 0, 390, 844, BG, [
        frame('Prototype notice', 0, 0, 390, 25, D, [
            txt('Prototype interactif · Données fictives', 64, 5, 300, 10, '#D6E6D6')]),
        frame('Header', 0, 25, 390, 120, '#FFFFFF', [
            txt('SBTH', 20, 18, 75, 24, D, True), frame('Brand separator', 90, 18, 1, 34, LINE),
            txt('QAMARA BEACHE', 102, 18, 210, 10, N, True),
            txt('Journal de chantier', 102, 35, 210, 10, N, True),
            frame(f'link:plus-{suffix}|Profile', 332, 16, 38, 38, SOFT, [txt(role[0], 13, 9, 24, 14, G, True)], 19),
            txt(title, 20, 72, 240, 23, INK, True),
            chip(role, 270 if role != 'Admin' else 300, 78, 100 if role != 'Admin' else 70),
            rule(0, 119, 390)]),
        body, frame('Bottom navigation', 0, 776, 390, 68, '#FFFFFF', [rule(0, 0, 390)]+nav)
    ])
    screens.append(screen)
    return screen


def home(ro=False):
    suffix = 'responsable' if ro else 'admin'
    hero = [
        txt('Dernier rapport validé' if ro else 'Rapport du jour', 22, 20, 208, 12, '#C8DACA'),
        chip('Validé' if ro else 'Brouillon', 246, 18, 82),
        txt('06 décembre 2026', 22, 66, 306, 24, '#FFFFFF', True),
        txt('Les informations du chantier,\nréunies dans un seul rapport.', 22, 105, 306, 13, '#D6E4D7'),
        button('Consulter le rapport' if ro else 'Continuer le rapport', 22, 164, 306,
               f'avancement-{suffix}' if ro else 'effectifs-admin'),
    ]
    content = [card('Daily report', 0, 232, hero, D)]
    for x, label, val, note in [(0, 'Effectif du chantier', '56', '4 équipes'), (181, 'Photos de la journée', '0', 'Aucune photo ajoutée')]:
        content.append(frame('Indicator / '+label, x, 248, 169, 118, '#FFFFFF', [
            txt(label, 15, 14, 139, 12, MUTED), txt(val, 15, 42, 139, 27, N, True),
            txt(note, 15, 88, 139, 11, MUTED)], 10, LINE))
    content += [txt('Sections du rapport' if ro else 'Préparation du rapport', 0, 390, 280, 17, INK, True)]
    rows = []
    for i, (key, name, ico) in enumerate(sections):
        y = i*76
        target = f'{key}-{suffix}'
        rows.append(frame(f'link:{target}|Section {name}', 0, y, 350, 76, '#FFFFFF', [
            frame('Icon background', 16, 18, 42, 42, SOFT, [icon(ico, 10, 10)], 8),
            txt(name, 72, 17, 232, 13, INK, True),
            txt('Consulter' if ro else 'Complété' if i < 3 else 'À compléter', 72, 42, 232, 12, MUTED),
            txt('›', 318, 25, 20, 20, G), rule(16, 75, 318)]))
    content += [card('Six sections', 430, 456, rows)]
    content += [button('PDF et Excel', 0, 902, 350, f'exports-{suffix}', True)]
    shell(f'home-{suffix}', 'Accueil', content, 968, 'Responsable' if ro else 'Admin')


home()
content = [txt('06 décembre 2026', 0, 0, 250, 13, MUTED), chip('Brouillon', 260, 0, 90),
           txt('Effectifs par équipe', 0, 53, 350, 18, INK, True)]
fields = []
for i, (name, value) in enumerate(zip(['EMMAKHLI OMAR', 'Divers', 'Mensuels', 'Sécurité'], [26, 16, 7, 7])):
    y = 20+i*91
    fields += [txt(name, 18, y, 314, 13, INK, True),
               frame('Input / '+name, 18, y+28, 314, 46, '#FFFFFF',
                     [txt(str(value), 12, 11, 290, 16)], 7, '#CBD6C9')]
fields += [rule(18, 393, 314), txt('Total du chantier', 18, 417, 220, 15, INK, True),
           txt('56', 274, 408, 58, 27, N, True)]
content += [card('Staffing form', 92, 473, fields), notice('Détail par métier à préciser.\nTotaux issus du document source.', 583),
            button('Enregistrer la section', 0, 669, 350, 'effectifs-admin', True),
            button('Prévisualiser le rapport', 0, 727, 350, 'preview-admin')]
shell('effectifs-admin', 'Rapport du jour', content, 795, active='report')

for key, title, count, ico in [('grues', 'État des grues', 4, 'crane'), ('engins', 'Engins et matériel roulant', 11, 'truck')]:
    content = [txt(title, 0, 0, 350, 18, INK, True),
               txt(f'{count} équipements · Liste illustrative', 0, 34, 350, 12, MUTED)]
    for i in range(count):
        y = 76+i*211
        content.append(card(f'Equipment {i+1}', y, 193, [
            icon(ico, 18, 18), txt(('Grue' if key == 'grues' else 'Équipement')+f' {i+1:02}', 52, 18, 280, 16, INK, True),
            txt('État de marche', 18, 61, 314, 13, INK, True),
            frame('State selector', 18, 89, 314, 46, '#FFFFFF', [
                txt('En marche', 12, 11, 270, 15), txt('⌄', 286, 11, 20, 16)], 7, '#CBD6C9'),
            txt('Désignation et opérateur : données à préciser.', 18, 153, 314, 11, MUTED)
        ]))
    y = 76+count*211
    content.append(button('Enregistrer la section', 0, y, 350, f'{key}-admin', True))
    shell(f'{key}-admin', 'Rapport du jour', content, y+74, active='report')

shell('beton-admin', 'Béton et armature', [
    notice('Champs, unités et présentation\nà valider avec SBTH.', 0),
    card('Activity state', 84, 220, [
        txt('Activité de la journée', 18, 20, 314, 17, INK, True),
        txt('Une section vide est différente\nd’une absence d’activité confirmée.', 18, 58, 314, 13, MUTED),
        txt('Situation', 18, 116, 314, 13, INK, True),
        frame('Activity selector', 18, 148, 314, 46, '#FFFFFF', [
            txt('Non renseigné', 12, 11, 280, 15), txt('⌄', 286, 11, 20, 16)], 7, '#CBD6C9')]),
    button('Enregistrer la section', 0, 328, 350, 'beton-admin', True),
    button('Prévisualiser le rapport', 0, 388, 350, 'preview-admin')
], 460, active='report')


def advancement(ro=False):
    suffix = 'responsable' if ro else 'admin'
    content = [txt('06 décembre 2026', 0, 0, 250, 13, MUTED), chip('Validé' if ro else 'Brouillon', 260, 0, 90),
               txt('Bâtiment ou villa', 0, 49, 350, 13, INK, True),
               button('BLOC A                                  Changer ⌄', 0, 77, 350, f'unit-picker-{suffix}'),
               txt('Cinq phases de construction', 0, 147, 300, 17, INK, True)]
    phases = []
    for i, label in enumerate(['Fondation', 'Élévation RDC', 'Plancher RDC', 'Élévation R+1', 'Plancher R+1']):
        y, value = i*103, 30 if i == 0 else 0
        phases += [txt(label, 18, y+18, 214, 14, INK, True),
                   frame('Value / '+label, 242, y+9, 90, 46, '#FFFFFF' if not value else '#DDF5FD',
                         [txt(f'{value} %', 12, 11, 66, 17, N, True)], 7, '#CBD6C9' if not ro else None),
                   frame('Track', 18, y+64, 314, 6, '#E8EDE6', radius=3)]
        if value:
            phases.append(frame('Progress 30%', 18, y+64, 94, 6, C, radius=3))
        if not ro:
            phases.append(txt('Marquer non renseigné', 18, y+78, 314, 11, MUTED))
        if i < 4:
            phases.append(rule(18, y+102, 314))
    content += [card('Five stage values', 187, 515, phases),
                notice('Non renseigné ≠ 0 %.\nAucun avancement global calculé.', 720),
                button('Prévisualiser le rapport' if ro else 'Enregistrer l’avancement',
                       0, 804, 350, f'preview-{suffix}' if ro else 'avancement-admin', True)]
    shell(f'avancement-{suffix}', 'Avancement', content, 876, 'Responsable' if ro else 'Admin', 'report')


advancement()
shell('photos-admin', 'Photographies', [
    txt('06 décembre 2026 · 0 photo', 0, 0, 350, 13, MUTED),
    button('Importer', 0, 44, 169, 'photos-admin', True), button('Prendre une photo', 181, 44, 169, 'photos-admin'),
    txt('Les images restent sur cet appareil.\nAucun envoi serveur dans la maquette.', 0, 106, 350, 12, MUTED),
    card('Empty gallery', 170, 224, [
        icon('photos', 161, 30, G, 28), txt('Aucune photo pour cette journée', 24, 86, 302, 16, INK, True),
        txt('Importez des photos dans le navigateur\npour tester la galerie et leur ordre.', 24, 132, 302, 13, MUTED)]),
    notice('FigCraft présente la mise en page.\nImport interactif : utiliser le navigateur.', 418)
], 510, active='photos')

history = [txt('Rechercher par date', 0, 0, 350, 13, INK, True),
           frame('Date selector', 0, 29, 350, 46, '#FFFFFF', [txt('jj / mm / aaaa', 12, 11, 326, 16, MUTED)], 7, '#CBD6C9'),
           txt('3 rapports de démonstration · Tous validés', 0, 98, 350, 12, MUTED)]
for i, date in enumerate(['05 décembre 2026', '04 décembre 2026', '03 décembre 2026']):
    history.append(card('link:preview-admin|Historical report', 140+i*116, 100, [
        txt(date, 18, 18, 270, 16, N, True), txt('Rapport journalier · PDF et Excel', 18, 52, 260, 12, MUTED),
        txt('›', 314, 35, 20, 21, G)]))
shell('history-admin', 'Historique', history, 515, active='history')
shell('exports-admin', 'Exporter le rapport', [
    notice('PDF et Excel sont prévus pour la V1.\nFichiers définitifs non générés ici.', 0),
    card('Export options', 86, 234, [
        txt('Rapport du 06 décembre 2026', 18, 20, 314, 16, INK, True),
        txt('Même rapport, deux formats', 18, 57, 314, 12, MUTED),
        button('PDF · Aperçu imprimable', 18, 94, 314, 'preview-admin', True),
        button('Excel · À venir', 18, 156, 314, 'exports-admin')]),
    button('Voir l’aperçu du document', 0, 344, 350, 'preview-admin'),
    txt('CSV et Word sont différés.', 0, 412, 350, 12, MUTED)
], 460, active='plus')

for superadmin in [False, True]:
    shell('plus-superadmin' if superadmin else 'plus-admin', 'Mon espace', [
        card('Demo roles', 0, 302, [
            txt('Compte de démonstration', 18, 20, 314, 17, INK, True),
            txt('Essayez les parcours de chaque rôle.\nCe n’est pas une authentification.', 18, 58, 314, 13, MUTED),
            button('Admin', 18, 116, 314, 'home-admin', True),
            button('Responsable', 18, 176, 314, 'home-responsable'),
            button('SuperAdmin', 18, 236, 314, 'plus-superadmin')]),
        button('Utilisateurs · Agir en tant que' if superadmin else 'PDF et Excel', 0, 326, 350,
               'accounts-superadmin' if superadmin else 'exports-admin'),
        notice('Simulation sans compte réel.\nLes données ne sont pas persistantes.', 396)
    ], 490, 'SuperAdmin' if superadmin else 'Admin', 'plus')

shell('accounts-superadmin', 'Utilisateurs', [
    notice('Agir en tant que : simulation seulement.\nAucun mot de passe révélé.', 0),
    card('Admin account', 86, 150, [
        txt('Admin SBTH', 18, 18, 314, 17, INK, True),
        txt('Compte de démonstration', 18, 54, 314, 12, MUTED),
        button('Agir en tant que Admin', 18, 86, 314, 'impersonation-admin', True)]),
    card('Responsable account', 256, 150, [
        txt('Responsable SBTH', 18, 18, 314, 17, INK, True),
        txt('Lecture seule', 18, 54, 314, 12, MUTED),
        button('Agir en tant que Responsable', 18, 86, 314, 'home-responsable', True)])
], 440, 'SuperAdmin', 'plus')
shell('impersonation-admin', 'Accueil', [
    notice('SuperAdmin agit en tant que Admin.\nLes actions conservent le véritable acteur.', 0, 74),
    button('Revenir au SuperAdmin', 0, 92, 350, 'plus-superadmin'),
    card('Support session', 162, 185, [
        txt('Rapport du jour', 18, 20, 314, 16, INK, True), txt('06 décembre 2026', 18, 56, 314, 23, N, True),
        button('Continuer le rapport', 18, 114, 314, 'effectifs-admin', True)]),
    notice('Exemple visuel de la session de support.\nL’audit réel sera côté serveur.', 372)
], 470)

units = ['BLOC A','BLOC BG','BLOC BD','BLOC C','BLOC C1','BLOC C2','BLOC D','BLOC D1','BLOC TW G','BLOC TW D',
         *[f'VILLA JU {i}' for i in range(1,7)], *[f'VILLA ISO {i}' for i in range(1,7)]]
picker = [txt('Choisir une unité', 0, 0, 350, 20, INK, True),
          frame('Search input', 0, 45, 350, 46, '#FFFFFF', [txt('Rechercher un bloc ou une villa', 12, 12, 326, 14, MUTED)], 7, LINE)]
for i, unit in enumerate(units):
    picker.append(button(unit, 0, 111+i*54, 350, 'avancement-admin', i == 0))
shell('unit-picker-admin', 'Bâtiments et villas', picker, 111+22*54+20, active='report')
shell('preview-admin', 'Aperçu du rapport', [
    notice('Aperçu illustratif. La pagination et les\nexports complets seront côté serveur.', 0),
    card('Cover', 86, 260, [
        txt('SBTH', 111, 40, 140, 35, D, True),
        txt('QAMARA BEACHE', 86, 106, 240, 18, N, True),
        txt('Rapport journalier de chantier', 50, 151, 280, 16, INK, True),
        txt('06 décembre 2026', 102, 192, 235, 14, MUTED)]),
    card('Report summary', 366, 290, [
        txt('Les six sections', 18, 18, 314, 18, INK, True),
        *[txt(f'{i+1}. {name}', 18, 63+i*32, 314, 13, INK) for i, (_, name, _) in enumerate(sections)]
    ]),
    button('PDF et Excel', 0, 680, 350, 'exports-admin', True)
], 752, active='report')
home(True)
advancement(True)

# Preserve a separate read-only navigation graph rather than sending a Responsable
# to an Admin frame. Native design fields are visual layers, never actual auth.
for key in ['effectifs', 'grues', 'engins', 'beton', 'history', 'exports', 'preview', 'unit-picker']:
    original = next(s for s in screens if s['name'] == key+'-admin')
    body = copy.deepcopy(original['children'][2]['children'][0])
    def readonly(node):
        if node['name'].startswith('link:'):
            node['name'] = node['name'].replace('-admin|', '-responsable|')
        if 'children' in node:
            node['children'] = [c for c in node['children']
                                if 'Enregistrer' not in c['name']]
            for c in node['children']:
                readonly(c)
    readonly(body)
    for child in body['children']:
        child['y'] += 84
    body['children'].insert(0, notice('Lecture seule · Rapport validé.\nConsultation des données enregistrées.', 0))
    role_title = next(s['text'] for s in original['children'][1]['children'] if s.get('type') == 'text' and s['y'] == 72)
    active = 'history' if key == 'history' else 'plus' if key == 'exports' else 'report'
    shell(key+'-responsable', role_title, body['children'], body['height']+84, 'Responsable', active)
shell('photos-responsable', 'Photographies', [
    notice('Rapport validé · Photographies\ndisponibles en lecture seule.', 0),
    card('Empty gallery', 84, 180, [icon('photos', 161, 30, G, 28),
        txt('Aucune photo dans la démonstration.', 24, 100, 302, 14, MUTED)])
], 300, 'Responsable', 'photos')
shell('plus-responsable', 'Mon espace', [
    card('Read-only account', 0, 152, [
        txt('Responsable SBTH', 18, 20, 314, 18, INK, True),
        txt('Consultation et téléchargement.\nAucune modification des données.', 18, 62, 314, 13, MUTED)]),
    button('PDF et Excel', 0, 176, 350, 'exports-responsable'),
    button('Changer de rôle de démonstration', 0, 238, 350, 'plus-admin'),
    button('Revenir au SuperAdmin (simulation)', 0, 300, 350, 'plus-superadmin')
], 380, 'Responsable', 'plus')

# Add the time-series dashboard without altering the existing report forms.
# All earlier daily values here are explicitly illustrative, never real history.
foundations = [30,15,15,15,15,10,15,0,10,15,10,10,10,10,10,10,0,0,0,0,0,0]
for role in ['admin', 'responsable']:
    home_screen = next(s for s in screens if s['name'] == 'home-'+role)
    home_body = home_screen['children'][2]['children'][0]
    for n in home_body['children']:
        if n['y'] >= 390:
            n['y'] += 88
    home_body['children'].append(button('Évolution des bâtiments', 0, 386, 350, 'dashboard-'+role+'-0', True))
    home_body['height'] += 88
    plus_screen = next(s for s in screens if s['name'] == 'plus-'+role)
    plus_body = plus_screen['children'][2]['children'][0]
    plus_body['children'].append(button('Évolution des bâtiments', 0, plus_body['height']+8, 350, 'dashboard-'+role+'-0', True))
    plus_body['height'] += 80
    chooser = [txt('Sélectionner un bloc ou une villa', 0, 0, 350, 18, INK, True)]
    for i, unit in enumerate(units):
        chooser.append(button(unit, 0, 54+i*56, 350, f'dashboard-{role}-{i}'))
    shell('dashboard-units-'+role, 'Unités de suivi', chooser, 54+22*56+20,
          'Responsable' if role == 'responsable' else 'Admin')
    for unit_index, unit in enumerate(units):
        series = [0, round(foundations[unit_index]*.15), None,
                  round(foundations[unit_index]*.5), round(foundations[unit_index]*.65),
                  round(foundations[unit_index]*.85), foundations[unit_index]]
        chart = [txt(unit, 18, 18, 314, 19, N, True),
                 txt('Fondation · Évolution en %', 18, 50, 314, 12, MUTED),
                 txt(f'{series[-1]} %', 18, 80, 200, 30, N, True),
                 txt('Dernière valeur de démonstration', 18, 123, 314, 11, MUTED)]
        left, right, top, bottom = 44, 314, 166, 354
        for v in [0, 25, 50, 75, 100]:
            yy = bottom-v*(bottom-top)/100
            chart += [txt(f'{v} %', 8, yy-8, 34, 10, MUTED),
                      frame('Chart grid', left, yy, right-left, 1, LINE)]
        points = []
        for i, value in enumerate(series):
            x = left+i*(right-left)/6
            if i % 2 == 0:
                chart.append(txt(['30/11','','02/12','','04/12','','06/12'][i],
                                 max(0,x-15), 370, 36, 10, MUTED))
            if value is None:
                points.append(None)
                continue
            yy = bottom-value*(bottom-top)/100
            points.append([x, yy])
            chart.append(dict(type='ellipse', name=f'Value point {i}: {value}%', x=x-4, y=yy-4,
                              width=8, height=8, props=dict(fill=G, stroke='#FFFFFF', strokeWeight=1.5)))
        for i in range(1, len(points)):
            if points[i] is not None and points[i-1] is not None:
                chart.append(dict(type='vector', name='Observed series segment', x=0, y=0,
                                  points=[points[i-1], points[i]], props=dict(fills=[], stroke=G, strokeWeight=2.5, strokeCap='round')))
        chart += [frame('Legend line', 18, 410, 18, 3, G),
                  txt('Valeurs renseignées', 44, 401, 286, 11, MUTED),
                  txt('Interruption : valeur non renseignée', 18, 430, 314, 11, MUTED)]
        body = [
            notice('Historique illustratif, pas des rapports réels.\nSept dates fictives pour tester la lecture.', 0, 74),
            txt('Bloc ou villa', 0, 94, 350, 13, INK, True),
            button(unit+' · Changer', 0, 122, 350, 'dashboard-units-'+role),
            txt('Phase de construction', 0, 188, 350, 13, INK, True),
            frame('Phase selector / Foundation study', 0, 216, 350, 46, '#FFFFFF', [
                txt('Fondation', 14, 12, 300, 14, INK, True)], 7, LINE),
            card('Time-series chart', 284, 470, chart),
            button('Ouvrir les détails du bâtiment', 0, 774, 350, 'avancement-'+role),
            txt('Valeurs du graphique', 0, 848, 350, 17, INK, True),
        ]
        table = [txt('Date', 16, 12, 165, 12, MUTED, True), txt('Avancement', 195, 12, 139, 12, MUTED, True)]
        for i, value in enumerate(series):
            yy = 47+i*37
            table += [rule(16, yy-6, 318),
                      txt(['30 novembre','01 décembre','02 décembre','03 décembre','04 décembre','05 décembre','06 décembre'][i],
                          16, yy, 169, 12),
                      txt('Non renseigné' if value is None else f'{value} %', 195, yy, 139, 12, MUTED if value is None else N)]
        body += [card('Accessible history values', 888, 323, table),
                 txt('Pas de moyenne des cinq phases.\nLe navigateur permet de changer de phase.', 0, 1230, 350, 12, MUTED)]
        shell(f'dashboard-{role}-{unit_index}', 'Tableau de bord', body, 1290,
              'Responsable' if role == 'responsable' else 'Admin')

for i, screen in enumerate(screens):
    screen['x'], screen['y'] = (i % 5)*470, (i//5)*944
payload = WORK / 'qamara-phone-figcraft.json'
payload.write_text(json.dumps([dict(command='node.create', params=s) for s in screens], ensure_ascii=False))
r = subprocess.run(['figcraft-cli', 'run', str(payload), '--out', str(OUT)], capture_output=True, text=True)
if r.returncode:
    raise SystemExit(r.stdout+r.stderr)
with zipfile.ZipFile(OUT) as z:
    doc = json.loads(z.read('document.json'))
nodes = doc['nodes']
ids = {n['name']: n['id'] for n in nodes.values() if n['name'] in {s['name'] for s in screens}}
commands = []
for node in nodes.values():
    if node['name'].startswith('link:'):
        target = node['name'].split('|', 1)[0][5:]
        assert target in ids, target
        commands.append(dict(command='proto.interaction.add', params=dict(id=node['id'], dest=ids[target])))
commands += [
    dict(command='proto.flow.add', params=dict(start=ids['home-admin'], name='Parcours téléphone · Admin')),
    dict(command='proto.flow.add', params=dict(start=ids['home-responsable'], name='Parcours téléphone · Responsable')),
    dict(command='proto.flow.add', params=dict(start=ids['plus-superadmin'], name='Administration · Simulation')),
    dict(command='proto.settings', params=dict(width=390, height=844, background=BG)),
]
links = WORK / 'qamara-phone-links.json'
links.write_text(json.dumps(commands, ensure_ascii=False))
staged = OUT.with_name('QAMARA_Phone_Browser_Preview.linked.figcraft')
r = subprocess.run(['figcraft-cli', 'run', str(links), '--in', str(OUT), '--out', str(staged)], capture_output=True, text=True)
if r.returncode:
    raise SystemExit(r.stdout+r.stderr)
staged.replace(OUT)
for p, h in hashes.items():
    assert hashlib.sha256(p.read_bytes()).hexdigest() == h, p
print(f'PASS: {len(screens)} editable 390×844 phone screens, {len(commands)-4} navigation hotspots, three flows; original FigCraft files unchanged.')
print(OUT)
