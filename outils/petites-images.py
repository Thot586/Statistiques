"""Refait les images affichées : 480 x 480, dans illustrations/petites/.

Les originaux de illustrations/ restent tels quels : pieces.json porte leur empreinte.
Usage, depuis n'importe quel dossier : python3 outils/petites-images.py
"""

from pathlib import Path

from PIL import Image

SOURCE = Path(__file__).resolve().parent.parent / "illustrations"
CIBLE = SOURCE / "petites"

CIBLE.mkdir(exist_ok=True)
for chemin in sorted(SOURCE.glob("*.webp")):
    with Image.open(chemin) as image:
        petite = image.convert("RGBA").resize((480, 480), Image.Resampling.LANCZOS)
    petite.save(CIBLE / chemin.name, "WEBP", quality=88, alpha_quality=92, method=6)
    print(f"{chemin.name} : {chemin.stat().st_size} -> {(CIBLE / chemin.name).stat().st_size} octets")
