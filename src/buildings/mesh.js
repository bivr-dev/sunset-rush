import * as THREE from 'three'

const dx = [0, 1, 0, -1]
const dz = [1, 0, -1, 0]
const light = [
  [0.64, 0.54, 0.82], [1, 0.84, 0.87], [1.16, 0.98, 0.87],
  [0.77, 0.72, 0.91], [1.14, 0.94, 0.86], [0.37, 0.31, 0.57], [1, 1, 1],
]
const colors = new Map()

function shade(color, side) {
  if (!colors.has(color)) {
    const { r, g, b } = new THREE.Color(color)
    colors.set(color, light.map(([a, d, e]) => [r * a, g * d, b * e]))
  }
  return colors.get(color)[side]
}

// The four outward normals face south, east, north and west, in that order.
export class BlockMesh {
  constructor(atlas, solids) {
    this.atlas = atlas
    this.solids = solids
    this.vertices = []
    this.uvs = []
    this.colors = []
    this.indices = []
  }

  quad(a, b, c, d, side, color, tile) {
    const uv = this.atlas.tiles[tile ?? 'flat']
    const i = this.vertices.length / 3
    const rgb = shade(color, side)
    this.vertices.push(...a, ...b, ...c, ...d)
    this.colors.push(...rgb, ...rgb, ...rgb, ...rgb)
    this.uvs.push(...uv)
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }

  surface(x, y, z, w, d, color, tile) {
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2
    this.quad([a,y,e], [b,y,e], [b,y,c], [a,y,c], 4, color, tile)
  }

  box(x, y, z, w, h, d, color, tile, floor = false) {
    const l = x - w / 2, r = x + w / 2, a = z - d / 2, b = z + d / 2, t = y + h
    const p = [l,y,b], q = [r,y,b], s = [r,y,a], u = [l,y,a]
    const P = [l,t,b], Q = [r,t,b], S = [r,t,a], U = [l,t,a]
    this.quad(p, q, Q, P, 0, color, tile)
    this.quad(q, s, S, Q, 1, color, tile)
    this.quad(s, u, U, S, 2, color, tile)
    this.quad(u, p, P, U, 3, color, tile)
    this.quad(P, Q, S, U, 4, color)
    if (!floor) this.quad(p, u, s, q, 5, color)
  }

  // A facade's local x axis follows its lettering and positive z points out to the street.
  wall(x, z, w, d, side) {
    const a = dz[side], b = dx[side]
    const t = (side % 2 ? w : d) / 2
    const px = x + b * t, pz = z + a * t
    const point = (u, y, v) => [px + u * a + v * b, y, pz - u * b + v * a]
    const panel = (u, y, v, width, height, tile, color = '#fff', lightSide = side) => {
      const l = u - width / 2, r = u + width / 2, top = y + height
      this.quad(point(l,y,v), point(r,y,v), point(r,top,v), point(l,top,v), lightSide, color, tile)
    }
    const box = (u, y, v, width, height, depth, color, tile) => {
      this.box(...point(u,y,v), b ? depth : width, height, b ? width : depth, color, tile)
    }
    const blade = (u, y, v, depth, height, tile) => {
      const front = v + depth / 2, back = v - depth / 2, top = y + height
      this.quad(point(u,y,front), point(u,y,back), point(u,top,back), point(u,top,front), 6, '#fff', tile)
      this.quad(point(u,y,back), point(u,y,front), point(u,top,front), point(u,top,back), 6, '#fff', tile)
    }
    return { point, panel, box, blade, length: side % 2 ? d : w, side }
  }

  solid(x, z, w, d, h, contact=true) {
    this.solids.push({ x, z, w, d, h, cameraMargin:.38+(this.overhang||0) })
    if (contact) this.surface(x, .128, z, w + 1.4, d + 1.4, '#fff', 'contact')
  }

  finish() {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2))
    geo.setIndex(this.indices)
    geo.computeBoundingSphere()
    return new THREE.Mesh(geo, this.atlas.material)
  }
}
