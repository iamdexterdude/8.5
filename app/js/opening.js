// The opening: one line of light that never breaks, led by one gold point.
//
// It goes through the exam in order. Listen: the line is a sound. Read: it folds into a page of nine lines, and the gold
// point reads down it and stops half way along line eight. Write: the page unspools into the names of the class, by hand, her own first.
// Speak: the name becomes a voice, the voice a ring, and one twist makes the ring an 8. The gold point, which has led since
// the first frame, drops into its place, and it is the half point. Then the point opens, and the app is already inside it.
//
// The line is 8,500 grains of light: about as many word families as a reader needs to know nearly every word on a page of
// English. The cloth in the dark is atlas silk; it only shows where the light falls. The sky is Tashkent's, at this hour.
//
// The first open of a day plays the whole film; later opens play one skill and the ending. Add ?film to the address for the
// whole film again. The drawing runs in a worker where the browser can do that, so the app starting up never makes it stutter.
//
// Handwriting: EMS Allure by Sheldon B. Michaels, after Allura by Rob Leuschke (TypeSETit); SIL Open Font License 1.1.
(function () {
  "use strict";
  var GLYPHS = {"'":"43|24,138 20,100","-":"111|40,59 97,61","A":"265|-2,10 2,-4 17,-14 38,-17 68,-6 102,20 132,51 166,90 184,116 203,140 220,159 235,175 240,176 219,142 199,86 188,47 188,24 194,5 205,1 228,13 246,32 258,45;32,40 33,62 42,76 62,83 81,84 110,78 128,74 163,70 203,65 225,65 232,68 240,73","B":"215|24,82 6,92 1,105 6,128 29,146 82,170 137,178 174,177 195,169 205,157 204,140 197,130 184,120 150,109 132,106 117,104 107,102 136,81 158,62 167,40 163,18 151,3 133,-9 110,-11 94,-11 80,-6 72,8 69,20 52,8 40,0 37,6 46,37 81,102 93,128 105,140 120,143 129,142","C":"172|74,90 101,93 132,110 154,132 164,152 160,170 141,178 94,166 62,144 28,105 10,70 3,33 15,6 47,-8 86,-4 119,9 149,28 167,47","D":"258|163,138 136,127 118,101 114,84 97,46 88,27 76,2 66,-11 59,-9 51,8 50,28 54,52 58,36 94,9 128,-2 182,6 216,28 244,55 258,93 255,133 238,157 207,170 152,176 103,168 65,154 38,137 24,115 21,96 32,80 47,73","E":"212|166,145 167,126 147,166 125,180 100,176 81,155 82,132 91,107 102,93 111,80 126,76 127,84 116,88 90,86 45,80 10,54 -1,27 11,2 42,-13 80,-12 124,-6 161,9 189,28 201,45 202,51 202,63","F":"156|129,144 109,138 92,120 83,96 69,74 54,42 41,19 40,6 44,0 56,2 63,12 67,17;18,93 6,101 -2,119 11,147 36,163 86,172 128,168 158,164 177,164 198,164 207,169 203,170 185,151 180,138 180,127;58,77 49,72 142,83","G":"238|206,160 195,174 183,180 155,180 114,169 82,152 52,129 34,105 22,84 17,62 20,40 32,24 54,11 81,8 118,18 145,36 175,58 188,71 194,78 209,88 214,93 206,90 192,68 169,-10 143,-52 116,-88 91,-102 68,-103 57,-94 57,-76 66,-55 91,-29 124,-8 152,7 183,17 190,19 212,23","H":"235|72,135 76,135 100,148 112,163 120,175 111,147;111,147 81,64 53,14 28,-18 2,-32 -13,-32 -31,-24 -32,-18;235,170 214,161 202,142 190,112 178,84 166,53 158,27 161,10 168,2 182,2 198,14 217,33 227,46;10,50 8,73 20,88 59,93 79,90 110,86 154,76 190,72 208,76 212,80","I":"137|125,173 102,103 84,56 70,32 55,13 42,7 24,5 2,6 -2,13 6,18 17,10 29,8 112,9;58,112 44,131 50,150 69,166 98,171 131,169 150,168 166,162","J":"172|161,179 154,172 142,146 125,100 107,50 82,10 64,-9 36,-24 13,-18 7,2 20,28 54,61 77,76 107,89 132,96 156,101;67,110 54,119 53,142 66,158 99,168 131,171 159,167 171,162","K":"190|33,133 64,148 84,175 52,90 38,52 28,33 10,8 -6,-13 -32,-30 -53,-32 -64,-28 -73,-14;189,175 141,146 95,109 59,73 36,45;74,101 88,47 109,10 132,-2 149,1 156,13 153,18 149,24","L":"154|58,32 60,32 106,50 147,84 172,128 176,156;177,156 168,176 151,180 124,170 102,142 86,92 62,22 54,-2 44,-17 36,-27 32,-30;31,20 2,13 5,20 34,10 76,-19 109,-38 146,-53 188,-50 205,-38 210,-30 210,-14","M":"338|56,134 76,142 86,151 94,162 102,173 107,175 91,132 72,79 51,37 32,5 16,-10 0,-15 -9,-4 -5,12 24,46 62,89 112,136 142,154 162,158 180,151 189,128 185,79 180,47 172,19 178,20 196,50 240,116 259,142 276,155 289,154 294,147 297,135 287,107 278,88 267,64 261,45 261,25 271,6 295,9 321,32 330,46","N":"233|-58,-9 -53,-23 -38,-32 -17,-27 9,-9 32,27 54,68 68,108 80,140 88,164 90,82 95,47 112,9 127,-5 143,-9 161,0 183,32 197,68 206,118 208,147 205,162 199,177 211,161 218,151 224,146 232,142;40,128 42,129 64,140 73,149 82,164;40,128 42,129 64,140 73,149 82,164","O":"212|9,82 9,84 22,123 46,150 84,170 111,179 138,178 163,174 184,157 194,132 198,114 194,81 182,50 159,20 136,0 112,-11 72,-13 45,0 29,32 32,74 46,100 67,125 88,136 105,144 115,144 126,142","P":"160|126,144 110,140 97,132 86,120 83,104 76,90 62,66 50,43 42,24 40,16 38,8 42,0 51,3 61,14;25,90 10,98 6,116 11,136 33,153 58,164 81,172 112,176 156,173 185,162 201,149 202,131 194,110 180,94 160,85 126,74 94,68 75,65 54,68","Q":"200|175,179 194,170 204,152 203,116 190,72 162,31 133,9 112,-1 84,-6 53,-1 28,13 13,42 13,88 29,128 54,154 74,167 96,179 120,185 143,181 162,169 171,149 172,117 167,89 150,60 128,38 110,26 96,21 68,12 58,16 59,21 74,20 99,8 124,-9 151,-27 184,-46 224,-54;224,-54 259,-47 270,-33 271,-26 270,-9","R":"160|124,143 105,141 89,125 85,110 73,84 52,50 38,21 36,9 40,1 50,5 55,9 57,11;20,92 7,105 6,124 13,140 40,159 68,168 102,174 140,173 168,170 193,154 203,134 197,112 169,91 138,80 108,71 84,70 50,73 50,79 78,58 95,29 124,-6 157,-29 190,-44 220,-44 236,-35 242,-25 244,-17","S":"176|173,145 180,155 180,167 166,177 130,172 88,159 67,140 66,121 90,110 129,98 154,84 164,69 163,56 154,42 131,24 93,9 42,-2 16,2 7,12 5,32 13,50 29,64 47,73 73,81","T":"138|14,94 2,106 -1,125 9,148 28,162 50,169 72,172 116,172 160,166 202,166 215,168 206,172 186,145 184,135 182,121 186,116;132,142 112,135 98,119 81,88 60,51 45,17 45,6 50,0 58,6 67,16","U":"168|2,119 5,120 26,130 42,142 58,158 62,166 70,166 52,140 26,83 13,55 9,29 14,8 32,2 56,10 86,31 126,69 155,105 176,137 186,162 184,177 174,183 162,178 149,171 137,150 128,124 120,90 111,46 106,12 106,-14 110,-35 116,-45 124,-49 132,-50 140,-46","V":"184|13,114 0,132 6,153 18,162 47,167 76,169 98,169 112,164 117,162;83,180 84,146 75,120 64,102 53,72 41,42 36,20 36,-2 46,-9 69,-9 100,8 133,38 169,86 196,127 211,150 224,166 235,174 246,181 250,181","W":"302|17,111 9,119 2,136 12,154 36,166 66,170 98,169 115,166 122,163;104,177 97,148 82,125 55,88 34,54 23,36 13,17 10,2 12,-9 16,-14 24,-17 37,-15 58,-7 82,7 98,21 124,42 146,67 171,98 178,117 180,132 178,146 169,142 166,127 167,104 166,75 172,44 183,23 197,10 219,1 235,3 246,8 263,32 274,56 280,81 282,97 279,129 271,150 254,162 236,167 224,166 219,161","X":"202|17,114 4,123 1,138 6,155 26,166 49,172 67,174 94,171 110,168 117,166 121,166;105,175 99,140 102,102 108,71 122,37 140,13 155,4 176,13 194,28 204,40;194,174 174,146 142,105 117,72 88,43 61,16 34,-4 8,-22 -25,-33 -48,-30 -62,-25 -67,-15 -68,-10","Y":"157|7,120 9,121 30,131 49,146 63,162 69,166 72,167 58,138 36,98 17,58 14,38 13,19 21,4 40,4 58,13 84,36 101,55 116,76 136,104 149,128 155,146 166,162 179,168 190,170 171,158 158,144 146,100 132,51 114,-2 102,-28 86,-53 74,-71 58,-86 37,-100 17,-103 8,-100 1,-88 2,-74 9,-58 27,-38 51,-15 83,2 104,10 142,23 150,23","Z":"157|36,138 34,153 45,166 64,173 95,175 125,172 149,168 168,162 184,158 197,162 206,167 209,176 201,177 190,171 180,162 149,135 114,100 90,72 76,56 57,37 41,26 27,16 14,9 5,7 0,13 4,18 16,13 36,6 61,-13 94,-34 128,-51 168,-51 187,-42 195,-24 194,-17 192,-10;60,85 59,80 155,85","a":"132|124,46 114,33 102,20 83,8 68,5 61,16 64,36 74,68 69,61 44,36 17,14 -5,5 -16,17 -14,38 9,65 37,83 58,89 78,89 81,86","b":"104|-8,46 12,63 33,82 58,102 78,119 98,146 104,168 93,180 71,170 49,141 24,90 9,50 7,18 9,13 13,36 33,61 62,79 84,84 91,74 92,63 82,46 72,30 47,10 34,5 -3,-2","c":"86|61,76 60,88 50,91 25,82 -4,52 -12,42 -18,28 -17,17 -12,6 14,4 46,14 67,31 79,46","d":"95|82,78 76,89 64,92 38,84 12,66 -9,44 -16,27 -14,13 3,4 20,16 44,37 69,63 97,84 133,114 167,148 173,167 172,177 160,180 140,171 128,158 110,131 97,106 73,54 62,17 58,-11 64,-24 76,-28 85,-25","e":"86|17,42 37,53 54,62 63,76 60,88 45,89 16,72 4,63 -9,48 -17,35 -18,22 -13,11 8,2 42,11 54,20 69,34 79,46","f":"84|-28,-91 -15,-80 2,-24 26,38 50,92 69,129 82,154 105,174 116,180 131,174 127,150 102,111 72,80 55,65 43,55 29,48 6,46 7,52 52,51 76,54","g":"117|76,88 49,88 17,72 -4,51 -14,41 -20,28 -15,14 -5,5 23,17 44,40 66,63 72,68 80,68 41,-21 9,-83 -6,-95 -18,-102 -29,-104 -42,-95 -37,-70 -20,-55 6,-33 21,-22 64,6 92,28 110,46","h":"140|-8,46 28,79 86,120 112,151 117,176 98,180 81,166 64,146 45,114 25,77 3,8 28,37 48,63 72,79 82,84 88,78 85,65 72,46 65,19 71,5 88,5 103,16 120,32 132,46","i":"62|-8,46 9,59 15,82 -9,21 -5,6 13,2 33,17 46,32 54,46;31,119 24,110","j":"64|-8,46 17,72 26,78 28,75 -20,-36 -43,-77 -61,-98 -76,-104 -91,-102 -97,-88 -90,-72 -63,-46 -17,-15 14,8 38,27 57,46;51,120 42,111 46,107","k":"89|-8,46 8,63 24,84;18,89 40,89 68,107 95,136 110,157 112,174 102,182 80,174 62,154 46,124 32,98 5,35 -5,3 6,13 28,43 54,71 72,86 85,86;35,62 46,11 64,-21 90,-37 107,-37 114,-30 115,-25 114,-17","l":"65|-6,44 23,66 60,107 86,147 98,166 95,177 78,180 61,168 37,133 10,85 -7,50 -13,21 -6,6 11,5 30,13 49,33 58,46","m":"172|-8,46 12,64 19,80 -9,7 9,26 42,63 58,77 70,84 76,85 77,78 74,68 52,27 80,49 101,65 123,73 112,58 100,24 103,9 118,5 140,17 164,46","n":"145|37,82 10,6 46,46 68,70 84,80 95,84 98,78 83,49 72,25 73,12 82,4 97,6 112,17 128,33 137,46","o":"98|49,84 36,91 17,79 -2,58 -10,40 -14,19 3,2 25,10 46,28 58,52 60,62 60,71 55,71;42,40 46,25 54,18 64,19 74,28 90,46","p":"89|6,90 -18,14 -44,-48 -57,-88 -64,-92 -23,9 -11,3 21,16 52,34 64,57 67,75 57,86 35,80 18,68 4,50 -6,37 -23,8","q":"136|81,84 56,90 22,73 -9,45 -15,30 -13,17 -8,7 9,6 30,19 46,38 79,71 106,104 93,102 64,23 35,-51 32,-88 40,-101 62,-101 70,-89 73,-62 70,-28 62,9 80,7 103,20 119,34 127,46","r":"92|-8,46 9,72 38,116 12,98 12,91 15,89 64,88 36,54 20,25 24,6 46,7 74,33 84,46","s":"76|-8,46 2,54 9,65 17,82 29,98 62,112 73,114 86,111 88,103 86,95 82,91;13,68 18,58 40,46 50,34 49,22 38,9 20,-2 8,-7 -6,-8 -9,-5 -9,4 -4,9","t":"72|-8,46 5,56 13,65 28,84 46,114 54,128 46,129 2,38 -2,17 5,6 24,7 48,28 64,46;13,86 64,89","u":"124|12,77 -5,54 -13,31 -14,14 -2,7 20,13 36,35 57,60 73,88 81,86 54,41 51,24 50,13 64,6 80,10 103,30 116,46","v":"80|-8,46 14,68 18,78 17,84 9,89 0,89;10,84 7,42 0,21 0,2 32,46 56,75 80,95 101,108 112,105","w":"138|17,86 -3,57 -14,30 -16,17 -13,8 -1,5 14,10 30,28 49,57 59,72 66,72 51,44 49,21 56,8 70,4 98,20 125,51 138,78 138,92 132,106 119,109","x":"122|-8,46 15,76 32,80 36,69 40,50 45,29 50,10 68,3 85,10 99,25 114,46;100,86 90,86 57,59 28,34 -1,2 -20,-25 -24,-33 -29,-46","y":"122|22,78 1,58 -8,46 -12,33 -13,21 -9,12 3,8 17,12 44,38 70,69 84,84 92,83 68,35 46,-24 27,-58 7,-86 -7,-99 -34,-98 -42,-86 -31,-63 -4,-42 31,-17 66,2 102,31 114,46","z":"138|9,50 21,69 36,83 54,85 76,79 96,74 112,80 114,85 108,89 99,84 85,70 32,21 15,6 1,2 -3,9 5,17 17,17 29,10 55,-4 79,-5 96,7 117,29 130,46"};

  var LINE = 7860, NA = 4700, BEAD = 640, N = LINE + BEAD, PLY = 5, PI = Math.PI, TAU = PI * 2;   // 8,500
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var smooth = function (v) { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  var span = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var outExpo = function (v) { v = clamp(v); return v >= 1 ? 1 : 1 - Math.pow(2, -10 * v); };
  var mix = function (a, b, v) { return a + (b - a) * v; };

  /* ------------------------------------------------ the shaders ------------------------------------------------ */
  var VS_GRAIN = [
    "attribute vec4 p; attribute vec4 k;",                       // place and brightness; two dice, the found word, the gold point
    "uniform vec2 res, mid, rot, aim; uniform float dpr, size, gain, grow, wide, hot, sheen, low; uniform vec4 hole, shock; uniform vec3 c1, c2, c3, gold;",
    "varying vec4 v;",
    "void main() {",
    "  vec3 q = p.xyz; q.xy *= grow;",
    "  float cy = cos(rot.x), sy = sin(rot.x), cp = cos(rot.y), sp = sin(rot.y);",
    "  q = vec3(q.x * cy + q.z * sy, q.y, q.z * cy - q.x * sy); q = vec3(q.x, q.y * cp - q.z * sp, q.z * cp + q.y * sp);",
    "  float f = 900. / (900. - q.z); vec2 s = q.xy * f;",
    "  vec2 dk = s - shock.xy; float dl = length(dk) + .001, w = (dl - shock.z) / 26.; s += dk / dl * exp(-w * w) * shock.w * (1. - k.w);",
    "  float a = p.w, away = 0.;",
    "  if (hole.w > 0.) {",                                       // the wave front carries the grains outward as it opens
    "    vec2 h = s - hole.xy; float d = length(h) + .001, edge = hole.z + 1.5 + k.x * k.x * (14. + hole.z * .16);",
    "    away = max(0., edge - d); s = hole.xy + h / d * (d + away); s += vec2(k.y - .5, k.x - .5) * min(away, 90.) * .22;",
    "    a *= (k.w > .5 ? .5 : 1.) * (1. - smoothstep(90., 420. + 260. * k.y, away)) * hole.w;",
    "  }",
    "  float x = clamp(s.x / wide + .5, 0., 1.);",
    "  vec3 c = x < .55 ? mix(c1, c2, x / .55) : mix(c2, c3, (x - .55) / .45);",
    "  float near = exp(-dot(s - aim, s - aim) / 2600.) * low * (1. - k.w);",   // what the point is close to, it lights
    "  float g = max(k.w, k.z * hot); c = mix(c, gold, g);",
    "  float sh = (s.x + s.y * .35 - sheen) / 26.; a *= 1. + near * .8 + k.z * hot * .9 + exp(-sh * sh) * 1.3 * (1. - k.w);",
    "  c = mix(c, vec3(1.), (.12 + near * .22) * (1. - g) + exp(-sh * sh) * .4 * (1. - k.w));",
    "  v = vec4(c, a * gain);",
    "  vec2 o = (s + mid) / res * 2.; gl_Position = vec4(o.x, -o.y, 0., 1.);",
    "  gl_PointSize = size * dpr * f * (1. + min(abs(q.z), 300.) * .0022) * (1. + k.w * .4);",
    "}"].join("\n");
  var FS_GRAIN = [
    "precision mediump float; varying vec4 v;",
    "void main() { vec2 d = gl_PointCoord * 2. - 1.; float r = dot(d, d); if (r > 1.) discard; float a = (exp(-r * 3.2) - .04) * v.a; gl_FragColor = vec4(v.rgb * a, a); }"].join("\n");
  var VS_FULL = "attribute vec2 p; varying vec2 u; void main() { u = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }";
  var FS_BLUR = [
    "precision mediump float; varying vec2 u; uniform sampler2D t; uniform vec2 d;",
    "void main() { vec4 c = texture2D(t, u) * .1964; c += (texture2D(t, u + d * 1.41) + texture2D(t, u - d * 1.41)) * .2969; c += (texture2D(t, u + d * 3.29) + texture2D(t, u - d * 3.29)) * .0945; c += (texture2D(t, u + d * 5.18) + texture2D(t, u - d * 5.18)) * .0104; gl_FragColor = c; }"].join("\n");
  var FS_SKY = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH", "precision highp float;", "#else", "precision mediump float;", "#endif",
    "varying vec2 u; uniform sampler2D near, far, pic; uniform vec2 res, mid, aim, cover; uniform vec3 deep, sky1, sky2, gold; uniform float t, lit, day, bay; uniform vec4 hole;",
    "float rnd(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }",
    // atlas silk: stepped diamonds whose edges feather along the warp, the way the dyed threads slip on the loom
    "float atlas(vec2 q) {",
    "  float th = floor(q.x / 3.); q.y += (rnd(vec2(th, 3.)) - .5) * 13.; vec2 c = q / vec2(92., 148.); c.x += .5 * mod(floor(c.y), 2.); vec2 f = abs(fract(c) - .5) * 2.;",
    "  float d = f.x + f.y; float a = smoothstep(.94, .86, d) - smoothstep(.70, .62, d) + smoothstep(.44, .36, d) - smoothstep(.16, .10, d);",
    "  return a * (.65 + .35 * rnd(vec2(th, 9.)));",
    "}",
    "void main() {",
    "  vec2 s = vec2(u.x - .5, .5 - u.y) * res - mid; vec2 h = s - hole.xy; float d = length(h) + .001, e = d - hole.z, on = hole.w;",
    "  vec2 b = vec2(0.); if (on > 0.) b = -h / d * (exp(-max(e, 0.) / 34.) * 26. + sin(e * .11) * exp(-max(e, 0.) / 120.) * 7.) * on;",   // the rim bends what is behind it, like water
    "  vec2 q = s + b, uv = u + vec2(b.x, -b.y) / res;",
    "  float m = min(res.x, res.y);",
    "  vec2 g1 = q - vec2(-.34 * res.x + sin(t * .23) * 40., -.30 * res.y), g2 = q - vec2(.38 * res.x, .30 * res.y + cos(t * .19) * 40.);",
    "  vec3 c = deep * (1.15 - .55 * smoothstep(0., 1.1, length(q / res) * 1.5));",
    "  c += sky1 * exp(-dot(g1, g1) / (m * m * .38)) * day + sky2 * exp(-dot(g2, g2) / (m * m * .42)) * day;",
    "  if (bay > 0.) { vec2 w = (uv - .5) * cover + vec2(.64, .5); vec3 z = texture2D(pic, vec2(w.x, 1. - w.y)).rgb; c = mix(c, z * (.34 + .16 * u.y), bay); }",
    "  vec3 g = texture2D(near, uv).rgb, l = texture2D(far, uv).rgb;",
    "  vec2 a = q - aim; float fall = exp(-dot(a, a) / 21000.) * lit + dot(l, vec3(.5)) * .8;",
    "  float at = atlas(q); c += at * min(fall, 1.4) * mix(mix(sky1, sky2, .5) * .9, gold, .35) * .16 * (1. - bay * .6);",
    "  c += g * .62 + l * .95;",
    "  if (on > 0.) { float o = max(e, 0.); c += gold * (exp(-o / 2.2) * .95 + exp(-o / 26.) * .22) * on; }",
    "  c += (rnd(gl_FragCoord.xy + fract(t) * 61.) - .5) / 190.;",
    "  float k = on > 0. ? smoothstep(-.8, .8, e) : 1., dim = on > 0. ? (1. - k) * exp(min(e, 0.) / (9. + hole.z * .07)) * .42 * on : 0.;",
    "  gl_FragColor = vec4(max(c, 0.) * k, k + dim);",
    "}"].join("\n");

  /* ------------------------------------------------ the film ------------------------------------------------ */
  // canvas: a canvas or an offscreen one. o: { names, skill (-1 the whole film, 0..3 one skill), hour, vice, pic, still, W, H, dpr }. tell(what, value) reports cues.
  function film(canvas, o, tell) {
    var NAMES = (o.names || []).map(function (n) { return String(n).replace(/[\u2018\u2019\u02BB\u02BC`\u00B4]/g, "'").split("").filter(function (c) { return GLYPHS[c]; }).join(""); }).filter(Boolean); if (!NAMES.length) NAMES = ["hello"];
    var gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) return null;
    var W = o.W, H = o.H, dpr = o.dpr, full = o.skill < 0;

    // dice, the same every time, so a resize never reshuffles the film
    var seed = 85; var dice = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    var V = new Float32Array(LINE), D1 = new Float32Array(N), D2 = new Float32Array(N), n1 = new Float32Array(LINE), n2 = new Float32Array(LINE), n3 = new Float32Array(LINE), i;
    for (i = 0; i < N; i++) { D1[i] = dice(); D2[i] = dice(); }
    for (i = 0; i < LINE; i++) {
      var v = V[i] = i / (LINE - 1), stray = D1[i] > .955 ? 1 : 0;      // the thread swings as one; a few grains wander off it like sparks
      n1[i] = Math.sin(v * 9.4 + 1) * .7 + Math.sin(v * 23 + 4) * .3 + stray * (D2[i] - .5) * 3; n2[i] = Math.sin(v * 7.7 + 2.2) * .7 + Math.sin(v * 19 + .5) * .35 + stray * (((D2[i] * 7.3) % 1) - .5) * 3; n3[i] = Math.sin(v * 8.3 + 5);
    }

    /* -- the shapes, in screen pixels from the middle of the scene -- */
    var pg = {}, nm = {}, mk = {}, R = 0, MS = 1, dot = [0, 0, 10], page = {}, waveH = 0;
    function resample(lines) {   // lines of [x, y] -> one long ruler that can be read at any distance
      var px = [], py = [], at = [], len = 0;
      lines.forEach(function (l) { l.forEach(function (q, j) { if (j) len += Math.hypot(q[0] - l[j - 1][0], q[1] - l[j - 1][1]); px.push(q[0]); py.push(q[1]); at.push(len); }); });
      var k = 0;
      return { len: len, read: function (d) { if (at[k] > d) k = 0; while (k < at.length - 2 && at[k + 1] <= d) k++; var g = at[k + 1] - at[k], f = g > 0 ? clamp((d - at[k]) / g) : 0; return [px[k] + (px[k + 1] - px[k]) * f, py[k] + (py[k + 1] - py[k]) * f]; } };
    }
    function curve(pts, per) {   // a smooth line through the points
      if (pts.length < 3) return pts; var r = [], a, b, c, d, j, s;
      for (j = 0; j < pts.length - 1; j++) { a = pts[Math.max(0, j - 1)]; b = pts[j]; c = pts[j + 1]; d = pts[Math.min(pts.length - 1, j + 2)];
        for (s = 0; s < per; s++) { var t = s / per, t2 = t * t, t3 = t2 * t; r.push([.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
      r.push(pts[pts.length - 1]); return r;
    }
    var arc = function (cx, cy, r, a, b, n) { var l = []; for (var j = 0; j <= n; j++) { var t = a + (b - a) * j / n; l.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return l; };
    var bez = function (a, b, c, d, n) { var l = []; for (var j = 0; j <= n; j++) { var t = j / n, s = 1 - t; l.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]); } return l; };
    // round the corner at b, coming from a and leaving towards c
    var fillet = function (a, b, c, r) { var u1 = [a[0] - b[0], a[1] - b[1]], u2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(u1[0], u1[1]), l2 = Math.hypot(u2[0], u2[1]); u1 = [u1[0] / l1, u1[1] / l1]; u2 = [u2[0] / l2, u2[1] / l2];
      var half = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2, tl = r / Math.tan(half), bi = [u1[0] + u2[0], u1[1] + u2[1]], bl = Math.hypot(bi[0], bi[1]), cd = r / Math.sin(half), cx = b[0] + bi[0] / bl * cd, cy = b[1] + bi[1] / bl * cd;
      var s = [b[0] + u1[0] * tl, b[1] + u1[1] * tl], e = [b[0] + u2[0] * tl, b[1] + u2[1] * tl], a0 = Math.atan2(s[1] - cy, s[0] - cx), a1 = Math.atan2(e[1] - cy, e[0] - cx), da = a1 - a0; while (da > PI) da -= TAU; while (da < -PI) da += TAU; return arc(cx, cy, r, a0, a0 + da, 16); };

    function layout() {
      waveH = Math.min(H * .105, W * .24, 110); R = Math.min(W * .235, H * .15, 118);
      // the page: nine lines of words; the eighth has a word exactly in its middle
      seed = 851; var pw = Math.min(W * .68, 340), pitch = Math.min(H * .032, 27), words = [], row, x;
      page = { w: pw, pitch: pitch, y0: -4 * pitch };
      for (row = 0; row < 9; row++) {
        var y = page.y0 + row * pitch, end = row === 8 ? pw * .02 : pw / 2 - dice() * pw * .07, a = pw * .085, hw = pw * .1;
        if (row === 7) { words.push([-hw, hw, y, 1]); for (x = hw + 9; x < end - 12;) { a = Math.min(end - x, pw * (.06 + dice() * .13)); words.push([x, x + a, y, 0]); x += a + 9; } for (x = -hw - 9; x > -pw / 2 + 12;) { a = Math.min(x + pw / 2, pw * (.06 + dice() * .13)); words.push([x - a, x, y, 0]); x -= a + 9; } }
        else for (x = -pw / 2 + (row === 0 ? 0 : 0); x < end - 10;) { a = Math.min(end - x, pw * (.055 + dice() * .15)); if (end - x - a < 14) a = end - x; words.push([x, x + a, y, 0]); x += a + 9; }
      }
      words.sort(function (p, q) { return p[2] - q[2] || p[0] - q[0]; });
      var total = words.reduce(function (s, w) { return s + w[1] - w[0]; }, 0), k = 0, done = 0, j, d, w;
      pg = { x: new Float32Array(LINE), y: new Float32Array(LINE), hot: new Float32Array(N), w: Math.min(1, total * 1.45 / LINE) };
      for (j = 0; j < LINE; j++) { d = V[j] * total * .99999; while (d > done + words[k][1] - words[k][0]) { done += words[k][1] - words[k][0]; k++; } w = words[k]; x = w[0] + d - done; var edge = Math.min(1, (x - w[0]) / 5, (w[1] - x) / 5);
        var h1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, h2 = Math.abs(Math.sin(k * 78.233) * 43758.5) % 1, m = (w[0] + w[1]) / 2, tall = (x - m - (h2 - .5) * (w[1] - w[0]) * .8) / 1.7;
        pg.x[j] = x; pg.y[j] = w[2] + (Math.sin(x * (.78 + h1 * .3) + k * 2.1) * .6 + Math.sin(x * (1.31 + h2 * .3) + k) * .4) * pitch * .13 * edge + (h1 > .35 ? Math.exp(-tall * tall) * pitch * (h1 > .7 ? .3 : -.34) : 0); pg.hot[j] = w[3]; }
      // the names, by hand: one under another, each a little to one side of the last, the way people sign the same page
      var signed = NAMES.map(function (text) { var st = [], pen = 0, x0 = 1e9, x1 = -1e9; text.split("").forEach(function (c) { var g = GLYPHS[c].split("|"); if (g[1]) g[1].split(";").forEach(function (q) { st.push(curve(q.split(" ").map(function (v) { v = v.split(","); return [pen + +v[0], -v[1]]; }), 7)); }); pen += +g[0]; });
        var y0 = 1e9, y1 = -1e9; st.forEach(function (l) { l.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); }); return { st: st, x: (x0 + x1) / 2, w: x1 - x0, y0: y0, y1: y1 }; });
      var many = signed.length, wide = Math.max.apply(null, signed.map(function (g) { return g.w; })), gap = 268, tallest = (many - 1) * gap + signed[many - 1].y1 - signed[0].y0;
      var sc = Math.min(Math.min(W * (many > 1 ? .74 : .82), 620) / wide, Math.min(H * (many > 1 ? .335 : .2), many > 1 ? 320 : 170) / tallest, .62), top = -(signed[0].y0 + (many - 1) * gap + signed[many - 1].y1) / 2, side = many > 1 ? Math.min(W * .045, 34) : 0, strokes = [];
      signed.forEach(function (g, n) { var dx = side * [-1, 1, -.25, .7, -.6][n % 5]; g.st.forEach(function (l) { strokes.push(l.map(function (q) { return [(q[0] - g.x) * sc + dx, (q[1] + n * gap + top) * sc]; })); }); });
      var ru = resample(strokes);
      nm = { x: new Float32Array(LINE), y: new Float32Array(LINE), w: Math.min(1, ru.len / LINE * 1.5) };
      for (j = 0; j < LINE; j++) { d = ru.read(V[j] * ru.len); nm.x[j] = d[0]; nm.y[j] = d[1]; }
      // the mark: a ring twisted once (two loops and a true crossing), and the five; each is five fine threads side by side
      MS = Math.min(W * .84, H * .62, 460) / 238;
      var n0 = Math.asin(62 / 76), eight = arc(72, 46, 27, -PI / 2, n0, 40).concat(arc(72, 122, 35, n0 + PI, n0 + PI - (PI + 2 * n0), 80), arc(72, 46, 27, PI - n0, 1.5 * PI, 40));
      var P1 = [187, 19], P2 = [178, 82], F = [P2[0] + 17, P2[1] - 11.5], five = [[251, 19]].concat(fillet([251, 19], P1, P2, 9), fillet(P1, P2, F, 8.4), bez([198, 68.5], [224, 57], [262, 74], [262, 115], 50), bez([262, 115], [262, 164], [203, 171], [170, 145], 50));
      mk = { x: new Float32Array(LINE), y: new Float32Array(LINE), nx: new Float32Array(LINE), ny: new Float32Array(LINE), s: new Float32Array(LINE), l: new Float32Array(LINE) };
      [[eight, 0, NA], [five, NA, LINE]].forEach(function (g) {
        var r = resample([g[0]]), n = g[2] - g[1];
        for (var q = 0; q < n; q++) { var s = Math.floor(q / PLY) / Math.floor((n - 1) / PLY), at = s * r.len, a = r.read(Math.max(0, at - 1.2)), b = r.read(Math.min(r.len, at + 1.2)), c = r.read(at), dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, m = g[1] + q;
          mk.x[m] = (c[0] - 149.5) * MS; mk.y[m] = (c[1] - 88) * MS; mk.nx[m] = -dy / dl * MS; mk.ny[m] = dx / dl * MS; mk.s[m] = s; mk.l[m] = (q % PLY - (PLY - 1) / 2) * 3.15; }
      });
      dot = [(133.5 - 149.5) * MS, (152.5 - 88) * MS, 10.2 * MS];
    }

    /* -- the running order, in seconds -- */
    var T, LAND, END, CUES;
    // each stage of the line: what it is, when the first grain sets off, how long a grain flies, how far behind the last one is, how wide the thread swings
    var wave = 1, read = 2, write = 3, ring = 4, mark = 5;
    if (full) {
      T = { st: [[0, 0, 0, 0, 0], [wave, .4, .75, 0, 0], [read, 1.95, .62, .34, 46], [write, 3.62, .56, .98, 54], [ring, 5.3, .62, .3, 34], [mark, 6.86, .5, .1, 0]], five: [6.8, .62, .34], wave: [.75, 2.3], scan: [2.5, 3.42], hum: [5.0, 5.75], voice: [5.5, 6.9], twist: [6.12, 7.02], open: 7.3, drop: [7.02, 7.68] };
      CUES = [[.75, 0], [2.1, 1], [3.75, 2], [5.3, 3], [6.8, -1], [7.6, 9]];
    } else {
      var sk = o.skill, S0 = .28;
      T = { st: [[0, 0, 0, 0, 0], [sk + 1, S0, sk === 2 ? .45 : .6, sk === 2 ? .7 : sk === 1 ? .25 : 0, sk === 3 ? 0 : 26], [ring, 1.62, .5, .2, 30], [mark, 2.66, .45, .08, 0]], five: [2.6, .56, .28], wave: [.4, 1.9], scan: [.72, 1.5], hum: [1.4, 2], voice: [sk === 3 ? .4 : 1.8, 2.6], twist: [2.05, 2.8], open: 3.02, drop: [2.76, 3.32] };
      if (sk === 3) { T.st.splice(2, 1); T.st[1][0] = ring; }
      CUES = [[.3, sk], [2.55, -1], [3.2, 9]];
    }
    // more names take a little longer to write, and everything after them waits
    var LATE = 0; T.st.forEach(function (s) { if (s[0] === write) { LATE = .32 * (NAMES.length - 1); s[3] += LATE; if (LATE) LATE += .4; } else if (LATE) s[1] += LATE; });
    if (LATE) { T.five[0] += LATE; T.open += LATE; ["hum", "voice", "twist", "drop"].forEach(function (k) { T[k] = [T[k][0] + LATE, T[k][1] + LATE]; }); CUES = CUES.map(function (c, j) { return c[0] > (full ? 4 : 1) ? [c[0] + LATE, c[1]] : c; }); }
    LAND = T.drop[1]; END = LAND + (full ? 1.75 : 1.35);
    var at = function (id) { for (var j = 0; j < T.st.length; j++) if (T.st[j][0] === id) return j; return -1; };
    var ox = 0, oy = 0, oz = 0, ow = 0;

    function sound(x, t) {   // three syllables passing from left to right, each with its own body
      var a = T.wave[0], u = x / W, e = 0, l = span(t, a, a + .25) * (1 - smooth(span(t, T.wave[1] - .35, T.wave[1])));
      var c1 = (t - a) * 1.05 - .62, d1 = (u - c1) / .13, d2 = (u - c1 + .34) / .10, d3 = (u - c1 + .70) / .17; e = Math.exp(-d1 * d1) * .8 + Math.exp(-d2 * d2) * .55 + Math.exp(-d3 * d3);
      return e * l * waveH;
    }
    function shape(id, i, t) {
      var v = V[i], a, x, y, c;
      switch (id) {
        case 0: a = D2[i] * TAU; ox = Math.cos(a) * D1[i] * 2; oy = Math.sin(a) * D1[i] * 2; oz = 0; ow = D1[i] < .02 ? .1 : 0; return;
        case 1: x = (v - .5) * W * 1.4; a = sound(x, t); ox = x; c = x * 62 / Math.min(W, 700);   // a helix, so it has depth when the camera turns
          y = c * .34 - t * 15; oy = a * (Math.sin(y * 2.1) * .62 + Math.sin(y * 3.7 + 1) * .38); oz = a * (Math.cos(y * 2.1) * .62 + Math.cos(y * 3.7 + 1) * .38); ow = .11 + Math.min(.34, a / waveH * .34); return;
        case 2: ox = pg.x[i]; oy = pg.y[i]; oz = 0; ow = pg.w; return;
        case 3: ox = nm.x[i]; oy = nm.y[i]; oz = 0; ow = nm.w; a = span(t, T.hum[0], T.hum[1]); if (a > 0) { a = Math.sin(a * PI * .5); oy += Math.sin(ox * .13 - t * 38) * 9 * a; oz = Math.cos(ox * .13 - t * 38) * 14 * a; } return;
        case 4: a = -PI / 2 + TAU * (i < NA ? mk.s[i] : (i - NA) / (LINE - NA)); c = span(t, T.voice[0], T.voice[0] + .4) * (1 - smooth(span(t, T.twist[0] - .1, T.twist[1] - .2)));
          x = R * (1 + c * (.15 * Math.sin(a * 14 + t * 9) * Math.pow(.5 + .5 * Math.sin(a * 2 - t * 5.2), 2) + .05 * Math.sin(a * 3 - t * 6) + .07 * Math.sin(a * 23 - t * 14) * Math.pow(.5 + .5 * Math.sin(a * 3 + t * 6.1), 3))); y = smooth(span(t, T.twist[0], T.twist[1]));
          ox = Math.cos(a) * x * (1 - .22 * y); oy = Math.sin(a) * x * (1 + .34 * y); c = y * PI * (.5 + .5 * Math.sin(a)); oz = ox * Math.sin(c); ox = ox * Math.cos(c); ow = .125; return;   // turn the bottom half way round, and a ring is an 8
        default: a = smooth((t - T.open - mk.s[i] * .45 - (i < NA ? 0 : .12)) / .5); c = mk.l[i] * mix(.12, 1, a); ox = mk.x[i] + mk.nx[i] * c; oy = mk.y[i] + mk.ny[i] * c; oz = 0; ow = mix(.17, .60, a); return;
      }
    }
    var st0, st1, st2;
    function when(k, i) { var s = T.st[k]; if (s[0] === mark && i >= NA) { st0 = T.five[0]; st1 = T.five[1]; st2 = T.five[2]; return (i - NA) / (LINE - NA); } st0 = s[1]; st1 = s[2]; st2 = s[3]; return V[i]; }
    function place(i, t) {
      var k = T.st.length - 1, u, p = 0;
      for (; k > 0; k--) { u = when(k, i); if (t >= st0 + u * st2 + st1) break; }
      shape(T.st[k][0], i, t);
      for (k++; k < T.st.length; k++) {
        u = when(k, i); p = (t - st0 - u * st2) / st1; if (p <= 0) break;
        var x = ox, y = oy, z = oz, w = ow, id = T.st[k][0]; shape(id, i, t);
        var e = id === wave ? outExpo(p) : smooth(p), g = T.st[k][4] * Math.sin(PI * clamp(p)); if (id === mark && i >= NA) g = 30 * Math.sin(PI * clamp(p));
        ox = x + (ox - x) * e + n1[i] * g; oy = y + (oy - y) * e + n2[i] * g; oz = z + (oz - z) * e + n3[i] * g * 2.4; ow = w + (ow - w) * e;
      }
    }

    /* -- the gold point: it leads -- */
    var leads = [];
    function plan() {
      leads = [[0, 0, function (t) { shape(wave, LINE >> 1, t); return at(wave) > 0 ? [0, oy, 4.2] : [0, 0, 4.2]; }]];
      var k = at(read);
      if (k > 0) leads.push([T.st[k][1] + (full ? .05 : 0), full ? .5 : .4, function (t) { var u = span(t, T.scan[0], T.scan[1]); u = u * u * (3 - 2 * u); return [Math.sin(u * PI * 2.5 - PI / 2) * page.w * .36 * (1 - u * u), page.y0 + u * 7 * page.pitch, 4]; }]);
      k = at(write);
      var ink = T.st[k]; if (k > 0) leads.push([ink[1], ink[2] * .9, function (t) { var u = clamp((t - ink[1] - ink[2]) / ink[3]), j = Math.min(LINE - 1, Math.floor(u * LINE)); return [nm.x[j], nm.y[j], 3.4]; }]);
      k = at(ring); leads.push([full ? T.hum[0] + .1 : Math.max(.01, T.st[k][1]), .5, function (t) { var a = span(t, T.voice[0], T.voice[0] + .3) * (1 - span(t, T.twist[0], T.twist[1])); return [0, 0, 4.4 + a * 2.6 * Math.abs(Math.sin(t * 13))]; }]);
      leads.push([T.drop[0], 0, function (t) {   // up, over and down, one small bounce, and it is the point
        var a = T.drop[0], u = span(t, a, LAND), up = -H * .035 - 40, y = t < LAND ? mix(0, dot[1], u * u * u) + up * 4 * u * (1 - u) : dot[1] - Math.abs(Math.sin(clamp((t - LAND) / .3) * PI)) * 9 * MS * (t < LAND + .3 ? 1 : 0); return [mix(0, dot[0], 1 - (1 - u) * (1 - u)), y, mix(4.4, dot[2], smooth(span(t, LAND - .12, LAND + .2)))]; }]);
    }
    function leadAt(t) { var r = [0, 0, 0]; for (var j = 0; j < leads.length; j++) { var l = leads[j]; if (t < l[0]) break; var q = l[2](t), e = l[1] ? smooth((t - l[0]) / l[1]) : 1; r = [mix(r[0], q[0], e), mix(r[1], q[1], e), mix(r[2], q[2], e)]; } return r; }
    function lead(t) { if (t >= T.drop[0]) return leadAt(t); var r = [0, 0, 0], q, j; for (j = -2; j <= 2; j++) { q = leadAt(Math.max(0, Math.min(T.drop[0] - .001, t + j * .016))); r[0] += q[0] / 5; r[1] += q[1] / 5; r[2] += q[2] / 5; } r[2] *= outExpo(t / .5); return r; }

    // the camera: it turns to show the depth of each shape, and is square on when there is something to read
    var CAM = full ? [[0, .2, 0], [.8, .46, .16], [1.9, .36, .12], [2.75, -.30, .14], [3.5, -.10, .04], [4.1, .26, .10], [5.1, 0, 0], [5.9, -.28, .10], [6.55, .62, .06], [7.5, 0, 0]] : [[0, .2, 0], [.7, .4, .1], [1.5, .06, .02], [2.0, -.2, .05], [2.45, .5, .04], [3.2, 0, 0]];
    if (LATE) CAM = CAM.map(function (c) { return c[0] > (full ? 4.5 : 1) ? [c[0] + LATE, c[1], c[2]] : c; });
    function camera(t) { var j = 0; while (j < CAM.length - 1 && CAM[j + 1][0] <= t) j++; if (j === CAM.length - 1) return [0, 0]; var e = span(t, CAM[j][0], CAM[j + 1][0]); e = e * e * (3 - 2 * e); return [mix(CAM[j][1], CAM[j + 1][1], e), mix(CAM[j][2], CAM[j + 1][2], e)]; }

    /* -- the light: hour by hour over Tashkent -- */
    var HOURS = [[0, [.07, .09, .30], [.16, .07, .30]], [5, [.10, .11, .34], [.28, .13, .31]], [7, [.22, .16, .36], [.46, .20, .24]], [10, [.08, .24, .42], [.10, .34, .36]], [15, [.10, .24, .46], [.16, .34, .34]], [17, [.24, .13, .36], [.46, .17, .22]], [19, [.12, .10, .36], [.30, .10, .27]], [24, [.07, .09, .30], [.16, .07, .30]]];
    function sky(h) { var j = 0; while (HOURS[j + 1][0] <= h && j < HOURS.length - 2) j++; var f = span(h, HOURS[j][0], HOURS[j + 1][0]), m = function (n) { return [0, 1, 2].map(function (c) { return mix(HOURS[j][n][c], HOURS[j + 1][n][c], f); }); }; return [m(1), m(2)]; }
    var hexed = function (s) { var n = parseInt(s, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    var SKY = sky(o.hour), INK = hexed("0B1120").map(function (c) { return c * .62; }), PAL = [hexed("8FAEFF"), hexed("3ECFC8"), hexed("F0D9A0")], GOLD = hexed("F5A92E"), POINT = hexed("F29A22");
    if (o.vice) { SKY = [[.42, .08, .40], [.60, .22, .16]]; INK = [.07, .02, .16]; PAL = [hexed("FF5FB0"), hexed("FF8A5C"), hexed("FFD23F")]; GOLD = POINT = hexed("20F0E8"); }

    /* -- the machine -- */
    function program(vs, fs) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("opening: " + gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
      gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "k"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("opening: " + gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var j = 0; j < n; j++) { var a = gl.getActiveUniform(p, j); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u };
    }
    var grain = program(VS_GRAIN, FS_GRAIN), blur = program(VS_FULL, FS_BLUR), back = program(VS_FULL, FS_SKY);
    var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var data = new Float32Array(N * 4), PAST = 9, past = [], kinds = gl.createBuffer(), head = 0, drawn = 0;
    for (i = 0; i < PAST; i++) { past.push(gl.createBuffer()); gl.bindBuffer(gl.ARRAY_BUFFER, past[i]); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); }
    var soft = [];
    function target(w, h) { var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h }; }
    var pic = target(1, 1), picSize = null, picSince = 0;
    if (o.pic) fetch(o.pic).then(function (r) { return r.blob(); }).then(createImageBitmap).then(function (b) { gl.bindTexture(gl.TEXTURE_2D, pic.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); picSize = [b.width, b.height]; picSince = clock; }).catch(function () {});
    function size(w, h, d) {
      W = w; H = h; dpr = d; canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
      soft.forEach(function (s) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); });
      var a = Math.ceil(W / 2.5), b = Math.ceil(H / 2.5), c = Math.ceil(W / 12), e = Math.ceil(H / 12); soft = [target(a, b), target(a, b), target(c, e), target(c, e)];
      layout(); plan(); drawn = 0;
      var k = new Float32Array(N * 4); for (var j = 0; j < N; j++) { k[j * 4] = D1[j]; k[j * 4 + 1] = D2[j]; k[j * 4 + 2] = pg.hot[j]; k[j * 4 + 3] = j >= LINE ? 1 : 0; } gl.bindBuffer(gl.ARRAY_BUFFER, kinds); gl.bufferData(gl.ARRAY_BUFFER, k, gl.STATIC_DRAW);
    }
    function full3(p) { gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    function tex(n, t, loc) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, n); }

    /* -- one frame -- */
    var clock = 0, leaving = -1, OPENS = 1.4;
    function frame(t, idle) {
      var L = lead(t), cam = camera(t), G = [L[0], L[1]], hole = [0, 0, 0, 0], q = leaving < 0 ? 0 : (clock - leaving) / OPENS, j, i4;
      // the way out: the point draws a breath, then opens
      if (leaving >= 0) { var br = 1 - .22 * Math.sin(span(q, 0, .2) * PI), far = Math.hypot(W / 2 + Math.abs(dot[0]), H * .55 + Math.abs(dot[1])) + 40, u = span(q, .14, 1); u = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; L[2] *= br; hole = [dot[0], dot[1], u > 0 ? mix(dot[2] * .5, far, u) : 0, u > 0 ? 1 - smooth(span(u, .55, .98)) * .999 : 0]; }
      for (j = 0, i4 = 0; j < LINE; j++, i4 += 4) { place(j, t); data[i4] = ox; data[i4 + 1] = oy; data[i4 + 2] = oz; data[i4 + 3] = ow; }
      var sq = t > LAND ? Math.exp(-(t - LAND) * 9) * Math.cos((t - LAND) * 24) * .3 : 0, pulse = idle > 0 ? 1 + .06 * Math.sin(idle * 2.4) : 1, more = span(L[2], 4.5, 11);
      for (; j < N; j++, i4 += 4) { var rr = Math.sqrt((j - LINE + .5) / BEAD) * L[2] * pulse, an = (j - LINE) * 2.39996; data[i4] = L[0] + Math.cos(an) * rr * (1 + sq); data[i4 + 1] = L[1] + Math.sin(an) * rr * (1 - sq) + (sq > 0 ? sq * L[2] * .8 : 0); data[i4 + 2] = 0; data[i4 + 3] = .15 * (D1[j] < .22 ? 1 : more) * clamp(t / .15 + .05); }
      head = (head + 1) % PAST; gl.bindBuffer(gl.ARRAY_BUFFER, past[head]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); drawn++;

      var P = grain.u, midY = -H * .05, voice = full || at(ring) > 0 ? span(t, T.voice[0], T.voice[0] + .4) * (1 - span(t, T.twist[0], T.twist[1] - .3)) : 0;
      gl.useProgram(grain.p); gl.uniform2f(P.res, W, H); gl.uniform2f(P.mid, 0, midY); gl.uniform2f(P.rot, cam[0], cam[1]); gl.uniform2f(P.aim, G[0], G[1]); gl.uniform4f(P.hole, hole[0], hole[1], hole[2], hole[3]);
      gl.uniform1f(P.wide, mix(W * 1.05, 250 * MS, smooth(span(t, T.twist[0], T.open + .3)))); gl.uniform1f(P.hot, smooth(span(t, T.scan[1] - .1, T.scan[1] + .1)) * (at(read) > 0 ? 1 - smooth(span(t, T.st[at(read) + 1][1] + .3, T.st[at(read) + 1][1] + .9)) : 0));
      gl.uniform1f(P.low, 1 - smooth(span(t, T.drop[0], LAND))); gl.uniform1f(P.sheen, idle > 0 || t > T.open ? mix(-220 * MS, 260 * MS, ((t - T.open - .15) % 3.4) / 1.5) : 1e4);
      gl.uniform4f(P.shock, dot[0], dot[1], Math.max(0, t - LAND) * 460, t > LAND ? 7 * MS * Math.exp(-(t - LAND) * 5) : 0);
      gl.uniform3fv(P.c1, PAL[0]); gl.uniform3fv(P.c2, PAL[1]); gl.uniform3fv(P.c3, PAL[2]); gl.uniform3fv(P.gold, POINT);
      var grains = function (b, grow, gain) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.uniform1f(P.grow, grow); gl.uniform1f(P.gain, gain); gl.drawArrays(gl.POINTS, 0, N); };
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, kinds); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      // the glow: the grains again, small and soft
      gl.bindFramebuffer(gl.FRAMEBUFFER, soft[0].f); gl.viewport(0, 0, soft[0].w, soft[0].h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(P.dpr, 1 / 2.5); gl.uniform1f(P.size, 8); grains(past[head], 1, .40); gl.disable(gl.BLEND);
      full3(blur); var soften = function (from, to, x, y) { gl.bindFramebuffer(gl.FRAMEBUFFER, soft[to].f); gl.viewport(0, 0, soft[to].w, soft[to].h); tex(0, soft[from].t, blur.u.t); gl.uniform2f(blur.u.d, x / soft[from].w, y / soft[from].h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      soften(0, 1, 1, 0); soften(1, 0, 0, 1); soften(0, 1, 2, 0); soften(1, 3, 0, 2); soften(3, 2, 1, 0); soften(2, 3, 0, 1); soften(3, 2, 1.3, 0); soften(2, 3, 0, 1.3); soften(3, 2, 1, 0); soften(2, 3, 0, 1); soften(3, 2, .6, 0);
      // the room
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); full3(back); var B = back.u;
      tex(0, soft[0].t, B.near); tex(1, soft[2].t, B.far); tex(2, pic.t, B.pic); gl.uniform2f(B.res, W, H); gl.uniform2f(B.mid, 0, midY); gl.uniform2f(B.aim, G[0], G[1]); gl.uniform3fv(B.deep, INK); gl.uniform3fv(B.sky1, SKY[0]); gl.uniform3fv(B.sky2, SKY[1]); gl.uniform3fv(B.gold, GOLD); gl.uniform1f(B.t, clock % 600); gl.uniform1f(B.lit, clamp(t / .5) * .85); gl.uniform1f(B.day, mix(.35, 1, smooth(t / 1.4)) * .5); gl.uniform4f(B.hole, hole[0], hole[1], hole[2], hole[3]);
      if (picSize) { var ca = W / H, pa = picSize[0] / picSize[1]; gl.uniform2f(B.cover, ca < pa ? ca / pa : 1, ca < pa ? 1 : pa / ca); } gl.uniform1f(B.bay, picSize ? smooth((clock - picSince) / .8 + (o.still ? 1 : 0)) : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // the light itself, with a short memory of where it has just been
      gl.useProgram(grain.p); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, kinds); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.uniform1f(P.dpr, dpr);
      if (leaving < 0 || q < .15) { gl.uniform1f(P.size, 2.6); for (j = 4; j >= 1; j--) if (drawn > j * 2) grains(past[(head - j * 2 + PAST) % PAST], 1 + j * .085 * voice, .12 - j * .02); }
      gl.uniform1f(P.size, mix(2.9, 3.3, span(t, T.open, T.open + .8))); grains(past[head], 1, .42); gl.disable(gl.BLEND);
      return q;
    }

    /* -- the clock. One busy moment is absorbed, not jumped over; a device that is slow all the time keeps real time and draws fewer pixels -- */
    var pace = .017, beats = 0, finest = dpr, filmT = 0, last = 0, cue = 0, rate = 1, asked = false, dead = false, held = null;
    function tick(now) {
      if (dead) return;
      var raw = last ? (now - last) / 1000 : 0, dt = Math.min(raw, Math.max(.034, pace * 1.35), .12); last = now;
      if (raw > 0 && raw < .4) { pace += (raw - pace) * .08; if (++beats > 30 && held == null && pace > .025 && dpr > 1 && leaving < 0) { beats = 0; size(W, H, Math.max(1, dpr * .72)); } }
      if (held == null) {
        clock += dt; filmT += dt * rate; if (filmT >= END && rate > 1) rate = 1;
        while (cue < CUES.length && filmT >= CUES[cue][0]) { tell("cue", CUES[cue][1]); cue++; }
        if (asked && leaving < 0 && filmT >= END) { leaving = clock; tell("open"); }
        if (frame(filmT, Math.max(0, filmT - END)) >= 1) { dead = true; tell("gone"); var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return; }
      }
      requestAnimationFrame(tick);
    }
    canvas.addEventListener("webglcontextlost", function () { if (!dead) { dead = true; tell("lost"); } });
    size(W, H, dpr);
    if (o.still) { filmT = clock = 60; frame(END + 60, 0); tell("cue", 9); } else requestAnimationFrame(tick);
    return {
      size: function (w, h, d) { size(w, h, Math.min(d, finest === dpr ? d : dpr)); if (o.still) frame(END + 60, 0); },
      skip: function () { if (filmT < END) rate = Math.max(rate, (END - filmT) / .85); },      // a tap runs the rest of the film fast; it still ends as an 8.5
      exit: function () { asked = true; },
      hold: function (t, out) { held = t; if (t == null) return; for (var j = 8; j >= 0; j--) { clock = t - j / 60; leaving = out ? END : -1; frame(Math.min(clock, out ? 1e9 : clock), Math.max(0, clock - END)); } },
      end: END, opens: OPENS
    };
  }

  /* ------------------------------------------------ in the worker ------------------------------------------------ */
  if (typeof document === "undefined") {
    var reel = null;
    self.onmessage = function (e) {
      var m = e.data;
      if (m.canvas) { try { reel = film(m.canvas, m.o, function (w, v) { self.postMessage([w, v]); }); } catch (err) { reel = null; } self.postMessage([reel ? "ready" : "lost"]); }
      else if (reel) reel[m.do].apply(reel, m.with || []);
    };
    return;
  }

  /* ------------------------------------------------ on the page ------------------------------------------------ */
  var S = window.__splash = { start: Date.now(), skip: false, first: false }, el = document.getElementById("splash"), src = document.currentScript && document.currentScript.src, qs = new URLSearchParams(location.search);
  var kv = {}, vice = false; try { kv = JSON.parse(localStorage.getItem("eight-kv") || "{}"); vice = localStorage.getItem("eight-vibe-seen") === "vice"; } catch (e) {}
  if (vice) { document.documentElement.dataset.vibe = "vice"; el.classList.add("vice"); }
  // a brand-new device gets the welcome instead ("This was made for you.", her name); the opening plays from the second visit on
  if (!kv.welcomed && !qs.has("nowelcome")) { S.first = true; el.classList.add("first"); return; }

  // the line under the mark: a different one through the day; on Vice Night, an exam tip
  var LINES = [
    "One more step to the goal.", "Every word you keep is a point.", "Band 8.5 is a habit, not a day.", "Small, daily, done.", "You are closer than yesterday.",
    "Fluency is only familiarity.", "Read something. Say something. Keep something.", "The hard part was opening this. Done.", "Ten minutes now is an hour later.",
    "Mistakes are the lesson, not the verdict.", "Listening is the cheapest band to raise.", "Speak before you feel ready.", "Your English is better than your nerves say.",
    "One deck, one day, one band at a time.", "The test is 2 hours 45 minutes. Today is 15.", "Three good habits in a row make an 8.5.", "Nobody is watching. Practise anyway.",
    "Accuracy is attention, and attention is free.", "The next word is the only one that matters.", "Back again. That is the whole secret."
  ], TIPS = [
    "Lost an answer in Passage 3? It sits between its neighbours.", "NOT GIVEN means the writer never says it. NO means the writer says the opposite.", "In Speaking Part 1: answer, give a reason, add an example.",
    "A word in the question is rarely the word in the passage. Hunt for the paraphrase.", "Ten Anki cards a day beats seventy on Sunday.", "Summary with a word box? Decide the word class first.",
    "Stuck on a question? Mark it, move on, come back.", "Band 7 speakers correct themselves out loud. It sounds natural, not wrong."
  ];
  var now = new Date(), nth = now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate() + Math.floor(now.getHours() / 8), from = vice ? TIPS : LINES, words = from[nth % from.length].split(" ");
  var line = document.getElementById("sp-line"); words.forEach(function (w, j) { var s = document.createElement("span"); s.textContent = w; s.style.transitionDelay = j * 55 + "ms"; line.append(s, " "); });

  // the whole film the first time each day; after that one skill, a different one each time
  var day = now.toDateString(), seen = {}; try { seen = JSON.parse(localStorage.getItem("eight-film") || "{}"); } catch (e) {}
  var skill = seen.day === day ? (seen.n || 0) % 4 : -1; if (qs.has("film")) skill = qs.get("film") === "" ? -1 : (+qs.get("film") || 0) % 4;
  try { localStorage.setItem("eight-film", JSON.stringify({ day: day, n: seen.day === day ? (seen.n || 0) + 1 : 0 })); } catch (e) {}

  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, steps = el.querySelectorAll(".skills span"), cv = el.querySelector("canvas"), worker = null, act = null, over = false, done, gone = new Promise(function (r) { done = r; });
  var ratio = function () { return Math.min(2, window.devicePixelRatio || 1); }, box = function () { return [el.clientWidth || innerWidth, el.clientHeight || innerHeight, ratio()]; };
  // everyone in the class signs the page: whoever is holding the phone first, then the rest (the list comes with the class settings)
  var first = function (n) { return String(n || "").trim().split(/\s+/)[0].slice(0, 14); }, slug = function (n) { return n.toLowerCase().replace(/[^a-z]/g, ""); }, names = [];
  [kv.name].concat((kv.classConfig && kv.classConfig.names) || []).map(first).forEach(function (n) { if (n && names.length < 5 && !names.some(function (m) { return slug(m) === slug(n); })) names.push(n); });
  var opts = { names: names, skill: skill, hour: (now.getUTCHours() + 5 + now.getUTCMinutes() / 60) % 24, vice: vice, pic: vice ? new URL("img/vice-bay.jpg", location.href).href : null, still: calm };
  if (qs.has("hour")) opts.hour = +qs.get("hour");
  function finish() { if (over) return; over = true; el.remove(); if (worker) worker.terminate(); done(); }
  function plain() { act = null; el.classList.add("plain"); tell("cue", 9); }   // no graphics on this device: the mark in type, still and quiet
  function tell(what, v) {
    if (what === "cue") { el.classList.toggle("end", v === 9); steps.forEach(function (s, j) { s.classList.toggle("on", j === v); if (v >= 0 && v < 9) { s.classList.toggle("been", skill < 0 && j < v); } }); el.classList.toggle("named", v >= 0 && v < 9); }
    else if (what === "open") el.classList.add("out");
    else if (what === "gone") finish();
    else if (what === "lost") plain();
  }
  function here() { var b = box(); opts.W = b[0]; opts.H = b[1]; opts.dpr = b[2]; try { act = film(cv, opts, tell); } catch (e) { console.warn(e); act = null; } if (!act) plain(); }
  el.classList.toggle("one", skill >= 0);
  if (!calm && src && cv.transferControlToOffscreen && window.Worker && !qs.has("noworker")) {
    try {
      var off = cv.transferControlToOffscreen(), b0 = box(); opts.W = b0[0]; opts.H = b0[1]; opts.dpr = b0[2]; worker = new Worker(src);
      var again = function () { if (!worker || over) return; worker.terminate(); worker = null; var c = cv.cloneNode(); cv.replaceWith(c); cv = c; here(); }, ok = false;   // a browser that cannot draw in a worker draws here instead
      worker.onmessage = function (e) { if (e.data[0] === "ready") ok = true; else if (e.data[0] === "lost" && !ok) again(); else tell(e.data[0], e.data[1]); };
      worker.onerror = function () { if (!ok) again(); }; worker.postMessage({ canvas: off, o: opts }, [off]);
      act = {}; ["size", "skip", "exit", "hold"].forEach(function (k) { act[k] = function () { if (worker) worker.postMessage({ do: k, with: [].slice.call(arguments) }); }; });
      setTimeout(function () { if (!ok) again(); }, 2500);
    } catch (e) { worker = null; var c2 = cv.cloneNode(); cv.replaceWith(c2); cv = c2; here(); }
  } else here();
  window.addEventListener("resize", function () { if (act && !over && !el.classList.contains("out")) act.size.apply(null, box()); });
  el.addEventListener("pointerdown", function () { if (Date.now() - S.start > 500) { S.skip = true; if (act) act.skip(); } });
  S.hold = function (t, out) { if (act) act.hold(t, out); };   // for photographing a moment
  // the app is ready: finish the film, open the point, and go. If the drawing ever stops (a hidden tab, a lost device), a plain fade does it.
  S.exit = function () {
    var fade = function () { if (over) return; el.classList.add("fade"); setTimeout(finish, 450); };
    if (calm || !act) setTimeout(fade, Math.max(0, (calm ? 900 : 1600) - (Date.now() - S.start)));
    else { act.exit(); if (document.hidden) setTimeout(fade, 200); else setTimeout(function () { if (!over) fade(); }, skill < 0 ? 17000 : 11000); }
    return gone;
  };
})();
