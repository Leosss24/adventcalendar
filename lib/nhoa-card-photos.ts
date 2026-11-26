// Approved focal points keep Freddie visible in both card shapes.
const photos = [
  {
    "src": "/nhoa-cards/freddie-paseo.webp",
    "width": 555,
    "height": 886,
    "x": 0.65,
    "y": 0.43,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-mirada.webp",
    "width": 621,
    "height": 749,
    "x": 0.58,
    "y": 0.47,
    "zoom": 1.03
  },
  {
    "src": "/nhoa-cards/freddie-paso.webp",
    "width": 606,
    "height": 839,
    "x": 0.49,
    "y": 0.37,
    "zoom": 1.15
  },
  {
    "src": "/nhoa-cards/freddie-regazo.webp",
    "width": 718,
    "height": 960,
    "x": 0.5,
    "y": 0.26,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-vaca.webp",
    "width": 720,
    "height": 956,
    "x": 0.31,
    "y": 0.31,
    "zoom": 1.2
  },
  {
    "src": "/nhoa-cards/freddie-cesped.webp",
    "width": 607,
    "height": 805,
    "x": 0.5,
    "y": 0.45,
    "zoom": 1.6
  },
  {
    "src": "/nhoa-cards/freddie-acera.webp",
    "width": 720,
    "height": 959,
    "x": 0.79,
    "y": 0.37,
    "zoom": 1.12
  },
  {
    "src": "/nhoa-cards/freddie-parque.webp",
    "width": 541,
    "height": 960,
    "x": 0.48,
    "y": 0.31,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-ascensor.webp",
    "width": 542,
    "height": 960,
    "x": 0.43,
    "y": 0.49,
    "zoom": 1.07
  },
  {
    "src": "/nhoa-cards/freddie-otono.webp",
    "width": 719,
    "height": 960,
    "x": 0.45,
    "y": 0.32,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-reflejo.webp",
    "width": 555,
    "height": 960,
    "x": 0.46,
    "y": 0.48,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-panza.webp",
    "width": 541,
    "height": 960,
    "x": 0.35,
    "y": 0.49,
    "zoom": 1.03,
    "anchorY": 0.26
  },
  {
    "src": "/nhoa-cards/freddie-casa.webp",
    "width": 542,
    "height": 960,
    "x": 0.5,
    "y": 0.28,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-coche.webp",
    "width": 720,
    "height": 958,
    "x": 0.4,
    "y": 0.29,
    "zoom": 1
  },
  {
    "src": "/nhoa-cards/freddie-valla.webp",
    "width": 541,
    "height": 960,
    "x": 0.55,
    "y": 0.43,
    "zoom": 1.2
  },
  {
    "src": "/nhoa-cards/freddie-lengua.webp",
    "width": 541,
    "height": 960,
    "x": 0.48,
    "y": 0.35,
    "zoom": 1.15
  },
  {
    "src": "/nhoa-cards/freddie-tunel.webp",
    "width": 720,
    "height": 960,
    "x": 0.46,
    "y": 0.45,
    "zoom": 1.12
  },
  {
    "src": "/nhoa-cards/freddie-siesta.webp",
    "width": 590,
    "height": 960,
    "x": 0.52,
    "y": 0.48,
    "zoom": 1
  }
];

// Use all 18 photos before repeating six, with no adjacent duplicates.
export const dayPhotos = [12,2,4,5,7,9,8,6,0,10,11,16,13,14,15,1,3,17,2,7,10,9,15,16].map(index => photos[index]);
