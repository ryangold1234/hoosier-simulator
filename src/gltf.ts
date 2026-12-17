import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// The life models ship with EXT_meshopt_compression: same vertices and
// textures, about a third fewer bytes to download.
export function gltfLoader() {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
}
