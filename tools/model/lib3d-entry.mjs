// tools/model/lib3d-entry.mjs — список частей three.js, которые попадают в skin/js/lib3d.js. Нужна новая часть — добавьте её сюда и запустите build-lib.sh.
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Object3D, Mesh,
  BufferGeometry, BufferAttribute, PlaneGeometry, RingGeometry, BoxGeometry, CircleGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial,
  Texture, CanvasTexture, Color, Vector2, Vector3, Matrix4, Quaternion, Box3, Sphere,
  PMREMGenerator, SRGBColorSpace, LinearSRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, NeutralToneMapping, AgXToneMapping,
  DoubleSide, BackSide, FrontSide, RepeatWrapping, ClampToEdgeWrapping, LinearMipmapLinearFilter, LinearFilter,
  AdditiveBlending, NormalBlending, REVISION
} from 'three';
