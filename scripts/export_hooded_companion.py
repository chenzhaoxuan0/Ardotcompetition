"""Export the workshop's default assembled companion to a new GLB. Requires numpy, playwright and Chrome."""
import argparse
import base64
import json
import struct
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def read_companion(hood):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        page = browser.new_page()
        page.goto((ROOT / 'prototype/index.html').as_uri())
        return page.evaluate('''hood => {
          figurine3D.build({...HoodedCompanionDefaults,hood});
          const encode = attr => {
            const bytes = new Uint8Array(attr.array.buffer);
            let s = '';
            for(let i=0; i<bytes.length; i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192));
            return btoa(s);
          };
          function visit(obj){
            const node={name:obj.name, translation:obj.position.toArray(), rotation:obj.quaternion.toArray(),
              children:obj.children.map(visit)};
            if(obj.isMesh){
              const {attributes:a,index}=obj.geometry;
              node.data=[encode(a.position),encode(a.normal),encode(a.color),encode(index)];
              node.indexBytes=index.array.BYTES_PER_ELEMENT;
              node.gloss=obj.material.uniforms.gloss.value;
            }
            return node;
          }
          return visit(figurine3D.root);
        }''', hood)


def pack(root):
    doc = dict(asset={'version':'2.0'}, scene=0, scenes=[{'nodes':[0]}], nodes=[], meshes=[],
               materials=[], accessors=[], bufferViews=[], extensionsUsed=['KHR_materials_clearcoat'])
    binary = bytearray()

    def add(key, value):
        doc[key].append(value)
        return len(doc[key])-1

    def accessor(values, semantic):
        indices = semantic == 'indices'
        view = add('bufferViews', dict(buffer=0, byteOffset=len(binary), byteLength=values.nbytes,
                                       target=34963 if indices else 34962))
        binary.extend(values.tobytes())
        binary.extend(b'\0' * (-len(binary) % 4))
        attr = dict(bufferView=view, componentType=5125 if indices else 5126, count=len(values),
                    type='SCALAR' if indices else 'VEC3')
        if semantic == 'POSITION':
            attr.update(min=values.min(0).tolist(), max=values.max(0).tolist())
        return add('accessors', attr)

    def visit(node):
        children = node.pop('children')
        idx = add('nodes', node)
        if children:
            node['children'] = [visit(child) for child in children]
        if 'data' not in node:
            return idx
        pos, normal, color, indices = map(base64.b64decode, node.pop('data'))
        pos, normal, color = [np.frombuffer(a, '<f4').reshape(-1,3) for a in (pos, normal, color)]
        indices = np.frombuffer(indices, '<u'+str(node.pop('indexBytes'))).astype('<u4')
        assert len(indices)%3 == 0 and indices.max() < len(pos) == len(normal) == len(color)
        assert all(np.isfinite(a).all() for a in (pos, normal, color))
        # Closed loft poles can have collapsed triangles with undefined normals.
        normal = normal.copy()
        normal[np.linalg.norm(normal, axis=1)<.01] = [0,1,0]
        color = color.clip(0,1)
        linear = np.where(color<=.04045, color/12.92, ((color+.055)/1.055)**2.4)
        gloss = min(1, node.pop('gloss'))
        mat = add('materials', dict(name=node['name'], pbrMetallicRoughness=dict(
            metallicFactor=0, roughnessFactor=.5-.32*gloss), extensions={'KHR_materials_clearcoat':
            dict(clearcoatFactor=gloss, clearcoatRoughnessFactor=.13)}))
        attrs = dict(POSITION=accessor(pos,'POSITION'), NORMAL=accessor(normal,'NORMAL'),
                     COLOR_0=accessor(linear,'COLOR_0'))
        primitive = dict(attributes=attrs, indices=accessor(indices,'indices'), material=mat)
        node['mesh'] = add('meshes', dict(name=node['name'], primitives=[primitive]))
        return idx

    root.update(translation=[0,0,0], scale=[.05]*3)  # 12.35 cm, soles at y=0
    visit(root)
    doc['buffers'] = [dict(byteLength=len(binary))]
    payload = json.dumps(doc, ensure_ascii=False, allow_nan=False).encode()
    payload += b' ' * (-len(payload) % 4)
    print(len(doc['nodes']), 'nodes,', len(doc['meshes']), 'meshes')
    return (struct.pack('<4sIII4s', b'glTF', 2, 28+len(payload)+len(binary), len(payload), b'JSON')
            + payload + struct.pack('<I4s', len(binary), b'BIN\0') + binary)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--hood', type=int, choices=[0, 4], default=0,
                        help='0 exports the approved worn hood; 4 exports the hood-off hairstyle')
    args = parser.parse_args()
    output = args.output
    model = pack(read_companion(args.hood))
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open('xb') as stream:
        stream.write(model)
