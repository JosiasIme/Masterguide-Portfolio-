#!/usr/bin/env python3
"""
Regenerates the JSON manifests that power the Manuals and Fellow Pathfinders
pages. Run this locally after adding/removing PDFs or photos, then commit
and redeploy. No dependencies beyond the Python standard library.

Usage:
    python3 scripts/generate_manifests.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = ROOT  # site root (this script lives in <site>/scripts/)

MANUALS_DIR = os.path.join(SITE, "assets", "manuals")
GALLERY_DIR = os.path.join(SITE, "assets", "fellow-pathfinders")


def write_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def generate_manual_lists():
    if not os.path.isdir(MANUALS_DIR):
        return
    for entry in sorted(os.listdir(MANUALS_DIR)):
        folder = os.path.join(MANUALS_DIR, entry)
        if not os.path.isdir(folder):
            continue
        pdfs = sorted(
            f for f in os.listdir(folder)
            if f.lower().endswith(".pdf")
        )
        list_path = os.path.join(folder, "list.json")
        write_json(list_path, pdfs)
        print(f"  {entry}: {len(pdfs)} PDF(s) -> list.json")


def generate_gallery_manifest():
    if not os.path.isdir(GALLERY_DIR):
        return
    albums = []
    for entry in sorted(os.listdir(GALLERY_DIR)):
        folder = os.path.join(GALLERY_DIR, entry)
        if not os.path.isdir(folder):
            continue
        photos = sorted(
            f for f in os.listdir(folder)
            if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
        )
        albums.append({
            "id": entry,
            "name": entry.replace("-", " ").replace("_", " ").title(),
            "folder": entry,
            "photos": photos,
        })
    manifest_path = os.path.join(GALLERY_DIR, "gallery.json")
    write_json(manifest_path, albums)
    print(f"  gallery.json: {len(albums)} album(s)")


if __name__ == "__main__":
    print("Generating manuals list.json files...")
    generate_manual_lists()
    print("Generating gallery.json manifest...")
    generate_gallery_manifest()
    print("Done.")
