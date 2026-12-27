"""Regenerate hub.json from Blender without changing the current scene."""

import json
import math
from pathlib import Path

import bpy

profile = [
    (0, -0.16), (0.29, -0.16), (0.32, -0.13),
    (0.32, 0.01), (0.29, 0.035), (0.225, 0.035),
    (0.22, 0.12), (0.18, 0.15), (0, 0.15),
]
steps = 96
vertices = [
    (r * math.cos(i * math.pi / 48), r * math.sin(i * math.pi / 48), z)
    for r, z in profile for i in range(steps)
]
faces = [
    (k + i, k + (i + 1) % steps, k + steps + (i + 1) % steps, k + steps + i)
    for k in range(0, (len(profile) - 1) * steps, steps) for i in range(steps)
]
mesh = bpy.data.meshes.new("Hub")
try:
    mesh.from_pydata(vertices, [], faces)
    mesh.calc_loop_triangles()
    coords = [
        round(value, 6)
        for tri in mesh.loop_triangles for index in tri.vertices
        for value in mesh.vertices[index].co
    ]
    Path("hub.json").write_text(json.dumps(coords), encoding="utf-8")
finally:
    bpy.data.meshes.remove(mesh)
