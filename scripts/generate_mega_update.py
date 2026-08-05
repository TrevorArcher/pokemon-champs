import re, json, pathlib
p = pathlib.Path('pokemon-data.js').read_text(encoding='utf-8')
# parse POKEMON
m = re.search(r'const POKEMON = \[\n(.*?)\n\];', p, re.S)
if not m:
    raise SystemExit('POKEMON list not found')
pokemon = re.findall(r'"([^"]+)"', m.group(1))
# parse existing MEGA_CAPABLE
m2 = re.search(r'const MEGA_CAPABLE = \{(.*?)\};', p, re.S)
old = {}
if m2:
    pairs = re.findall(r'"([^"]+)"\s*:\s*(true|false)', m2.group(1))
    for k,v in pairs:
        old[k]= (v=='true')
# desired list provided by user
desired_raw = '''
Mega Venusaur
Mega Charizard 
Mega Blastoise 
Mega Beedrill
Mega Pidgeot
Mega Raichu
Mega Clefable 
Mega Alakazam
Mega Victreebel
Mega Slowbro
Mega Gengar
Mega Kangaskhan
Mega Starmie
Mega Pinsir
Mega Gyarados
Mega Aerodactyl
Mega Dragonite
Mega Meganium
Mega Feraligatr
Mega Ampharos
Mega Steelix
Mega Scizor
Mega Heracross
Mega Skarmory
Mega Houndoom
Mega Tyranitar
Mega Sceptile
Mega Blaziken
Mega Swampert
Mega Gardevoir
Mega Sableye
Mega Mawile
Mega Aggron
Mega Medicham
Mega Manectric
Mega Sharpedo
Mega Camerupt
Mega Altaria
Mega Banette
Mega Chimecho
Mega Absol
Mega Glalie
Mega Metagross
Mega Staraptor
Mega Lopunny
Mega Garchomp
Mega Lucario
Mega Abomasnow
Mega Gallade
Mega Froslass
Mega Emboar
Mega Excadrill
Mega Audino
Mega Scolipede
Mega Scrafty
Mega Eelektross
Mega Chandelure
Mega Golurk
Mega Chesnaught
Mega Delphox
Mega Greninja
Mega Pyroar
Mega Floette
Mega Meowstic 
Mega Malamar
Mega Barbaracle
Mega Dragalge
Mega Hawlucha
Mega Crabominable
Mega Drampa
Mega Falinks
Mega Scovillain
Mega Glimmora
'''
# parse desired names
desired = set()
for line in desired_raw.splitlines():
    line=line.strip()
    if not line: continue
    if line.lower().startswith('mega '):
        name=line[5:].strip()
    else:
        name=line
    desired.add(name)
# compute new mapping: for each pokemon in roster set to True if in desired
new = {name: (name in desired) for name in pokemon}
# prepare block
lines = ['const MEGA_CAPABLE = {']
for name in pokemon:
    lines.append(f'  "{name}": {str(new[name]).lower()},')
lines.append('};')
block='\n'.join(lines)
# compute changes
changes=[]
for name in pokemon:
    oldv = old.get(name, False)
    newv = new[name]
    if oldv != newv:
        changes.append({'name':name,'old':oldv,'new':newv})
# output JSON
out={'changes':changes,'block':block}
print(json.dumps(out))
