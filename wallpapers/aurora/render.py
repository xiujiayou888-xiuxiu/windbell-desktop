"""Render a Windbell portrait loop on Windows. See README.md for prerequisites."""

import argparse, subprocess as sp, time, ctypes, math
from pathlib import Path
import numpy as np
from math import pi, sin, cos, exp, tau
from gpu import *
from OpenGL.GL.shaders import compileProgram, compileShader
from PIL import Image

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("scene", type=int, choices=[146, 147, 148])
parser.add_argument(
    "--width", type=int, choices=[640, 1280, 1920, 2560, 3840], default=3840
)
parser.add_argument(
    "--qsv", action="store_true", help="Use Intel Quick Sync for H.264 encoding"
)
args = parser.parse_args()
S = {146: 168, 147: 165, 148: 150}[
    args.scene
]  # original deterministic seeds and shader variants
W = args.width
H = W * 9 // 16
OUT = ROOT / "output"
OUT.mkdir(exist_ok=True)
FPS = 60
dur = 10
read = lambda f: (ROOT / f).read_text("utf-8-sig")


def prog(v, f):
    prefix = "#version 430 core\n#define SCENE " + str(S) + "\n"
    return compileProgram(
        compileShader(prefix + v, GL_VERTEX_SHADER),
        compileShader(prefix + f, GL_FRAGMENT_SHADER),
    )


def tex(n, img):
    glActiveTexture(GL_TEXTURE0 + n)
    t = glGenTextures(1)
    glBindTexture(GL_TEXTURE_2D, t)
    for k in [GL_TEXTURE_MIN_FILTER, GL_TEXTURE_MAG_FILTER]:
        glTexParameteri(GL_TEXTURE_2D, k, GL_LINEAR)
    for k in [GL_TEXTURE_WRAP_S, GL_TEXTURE_WRAP_T]:
        glTexParameteri(GL_TEXTURE_2D, k, GL_CLAMP_TO_EDGE)
    glTexImage2D(
        GL_TEXTURE_2D,
        0,
        GL_RGBA8,
        img.shape[1],
        img.shape[0],
        0,
        GL_RGBA,
        GL_UNSIGNED_BYTE,
        img,
    )
    return t


def glsetup():
    global program, batch, vao, vbo, base
    glPixelStorei(GL_UNPACK_ALIGNMENT, 1)
    glPixelStorei(GL_PACK_ALIGNMENT, 1)
    buf = glGenFramebuffers(1)
    glBindFramebuffer(GL_FRAMEBUFFER, buf)
    col = glGenRenderbuffers(1)
    glBindRenderbuffer(GL_RENDERBUFFER, col)
    glRenderbufferStorage(GL_RENDERBUFFER, GL_RGBA8, W, H)
    glFramebufferRenderbuffer(
        GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_RENDERBUFFER, col
    )
    assert glCheckFramebufferStatus(GL_FRAMEBUFFER) == GL_FRAMEBUFFER_COMPLETE
    glViewport(0, 0, W, H)
    vao = glGenVertexArrays(1)
    glBindVertexArray(vao)
    program = prog(
        """out vec2 p;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);p=q*vec2(1672.,941.);gl_Position=vec4(q*2.-1.,0.,1.);}""",
        read("light.frag"),
    )
    batch = prog(
        """layout(location=0) in vec3 xyz;layout(location=1) in vec2 st; layout(location=2) in vec4 tint;layout(location=3) in vec2 spec;
 out vec2 uv;out vec4 c;out vec2 par;
 void main(){float w=1.-xyz.z/2300.;gl_Position=vec4(xyz.xy/vec2(836.,470.5)-1.,0.,w);uv=st;c=tint;par=spec;}""",
        read("particle.frag"),
    )
    base = np.array(Image.open(ROOT / f"{args.scene}.png").convert("RGBA"))
    tex(0, base)
    tex(1, np.random.default_rng(42).integers(0, 256, (256, 256, 4), dtype=np.uint8))
    for k in [GL_TEXTURE_WRAP_S, GL_TEXTURE_WRAP_T]:
        glTexParameteri(GL_TEXTURE_2D, k, GL_REPEAT)
    vbo = glGenBuffers(1)
    glBindBuffer(GL_ARRAY_BUFFER, vbo)
    for i, (k, off) in enumerate([(3, 0), (2, 3), (4, 5), (2, 9)]):
        glEnableVertexAttribArray(i)
        glVertexAttribPointer(i, k, GL_FLOAT, False, 44, ctypes.c_void_p(off * 4))
    glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA)


def frame(t):
    r = tau * t
    bx, by, bz, angle, phase = flight(r)
    glDisable(GL_BLEND)
    glUseProgram(program)
    glUniform1f(glGetUniformLocation(program, "t"), r)
    glUniform3f(glGetUniformLocation(program, "fly"), bx, by, bz)
    glDrawArrays(GL_TRIANGLES, 0, 3)
    glEnable(GL_BLEND)
    glUseProgram(batch)
    vertices.clear()
    render(r, bx, by, bz, angle, phase)
    if vertices:
        a = np.ascontiguousarray(np.concatenate(vertices), dtype=np.float32)
        glBufferData(GL_ARRAY_BUFFER, a.nbytes, a, GL_STREAM_DRAW)
        glDrawArrays(GL_TRIANGLES, 0, len(a))
    return glReadPixels(0, 0, W, H, GL_RGBA, GL_UNSIGNED_BYTE)


vertices = []
rng = np.random.default_rng(S)
rnd = rng.random((16, 2400))


def flight(t):
    # asymmetric bursts, short hovering and a short near pass, linked C1 at 10s
    d = cos(t - 0.65)
    x = 1110 + 211 * d + 60 * sin(3 * t + 0.7) + 16 * sin(7 * t) + 3 * sin(t * 18)
    y = (
        333
        - 74 * sin(t + 0.1)
        + 36 * cos(3 * t)
        + 18 * cos(t * 6 - 0.9)
        + 6 * sin(13 * t - 0.5)
    )
    z = 87 * sin(t * 2 + 0.2) + 39 * cos(t * 3)
    angle = 0.29 + 0.21 * sin(3 * t) + 0.18 * cos(5 * t)
    phase = 42 * t + 1.85 * sin(4 * t) + 0.51 * sin(9 * t)
    return x, y, z, angle, phase


def quads(x, y, w, h, a, color, alpha, ty=0, k=0):
    n = np.size(x)
    data = np.empty((n, 4, 11), np.float32)
    xy = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]], float)
    data[:, :, 3:5] = xy
    u, v = xy.T
    X = np.outer(w, u)
    Y = np.outer(h, v)
    ca, sa = np.cos(a), np.sin(a)
    data[:, :, 0] = (
        np.reshape(x, (-1, 1))
        + X * np.reshape(ca, (-1, 1))
        - Y * np.reshape(sa, (-1, 1))
    )
    data[:, :, 1] = (
        np.reshape(y, (-1, 1))
        + X * np.reshape(sa, (-1, 1))
        + Y * np.reshape(ca, (-1, 1))
    )
    data[:, :, 2] = 0
    data[:, :, 5:8] = np.reshape(color, (-1, 1, 3))
    data[:, :, 8] = np.reshape(alpha, (-1, 1))
    data[:, :, 9] = ty
    data[:, :, 10] = np.reshape(k, (-1, 1))
    vertices.append(data[:, [0, 1, 2, 2, 3, 0]].reshape(-1, 11))


def strip(x, y, width, color, alpha, ty=3, z=0, tilt=0):
    x = np.asarray(x)
    y = np.asarray(y)
    nx = np.gradient(x, axis=-1)
    ny = np.gradient(y, axis=-1)
    den = np.sqrt(nx * nx + ny * ny) + 0.00001
    h = width / den
    out = np.empty((*x.shape, 2, 11), np.float32)
    side = np.array([-1.0, 1.0])
    out[..., 0] = x[..., None] - ((ny / den + tilt) * width)[..., None] * side
    out[..., 1] = y[..., None] + (h * nx)[..., None] * side
    out[..., 2] = np.asarray(z)[..., None]
    out[..., 3] = np.linspace(-1, 1, x.shape[-1])[:, None]
    out[..., 4] = side
    out[..., 5:8] = np.asarray(color)[..., None, :]
    out[..., 8] = np.asarray(alpha)[..., None]
    out[..., 9] = ty
    out[..., 10] = 0
    out = out.reshape(-1, x.shape[-1], 2, 11)
    a, b = out[:, :-1], out[:, 1:]
    vertices.append(
        np.concatenate([a, b, b[:, :, 1::-1], a], axis=2)[
            :, :, [0, 1, 2, 2, 1, 3]
        ].reshape(-1, 11)
    )


def pointlight(x, y, r, color, a):
    quads(x, y, r, r, 0, color, a)


amber = (1.25, 0.81, 0.29)


def butterfly(t, x, y, z, angle, ph):
    # Local coordinates: body axis, transverse span, elevation. Articulated wing roots, delayed tips.
    light = 0.78 + 0.15 * cos(t * 3)
    sc = 0.97 + z / 740.0
    body = np.array([math.cos(angle), math.sin(angle)])
    cross = np.array([body[1], -body[0]])
    pointlight(x, y, 112 * sc, amber, 0.095)

    def line(a, b, w, col, al):
        pts = np.array([x, y]) + np.outer(a, body) * sc + np.outer(b, cross) * sc
        strip(*pts.T, w * sc, col, al)

    for side in [-1, 1]:
        u = np.linspace(0, 1, 22)
        line(
            -10 - 60 * u,
            -3 + u * side * 19 + 9 * np.sin(pi * u) + u * 4 * sin(t * 8),
            0.67 + 0.85 * u**5,
            amber,
            0.82,
        )
    line(
        np.linspace(-21, 31, 25),
        np.sin(np.linspace(0, pi, 25)) * -2,
        3.5,
        (0.67, 0.34, 0.13),
        0.96,
    )
    # wings sampled from original gilded right wing, in an oblique camera view
    for sgn in [-1, 1]:
        u, v = np.meshgrid(np.linspace(122, 200, 21), np.linspace(72, 198, 30))
        axial = (u - 127) * 0.84 + (v - 169) * 0.543
        span = (u - 127) * 0.543 - (v - 169) * 0.84
        beat = ph - 0.28 * span / 104 + 0.1 * sgn
        stroke = 0.81 + 0.62 * np.sin(beat) + 0.058 * np.sin(2 * beat)
        tilt = 0.78 + 0.1 * sin(t * 2) + 0.07 * cos(4 * t)
        vertical = span * np.sin(stroke)
        planar = sgn * span * np.cos(stroke)
        elev = vertical * sin(tilt) + planar * cos(tilt)
        depth = vertical * cos(tilt) - planar * sin(tilt)
        bodyU = axial + 0.095 * span * np.cos(beat) - 0.13 * vertical
        mat = np.empty((*u.shape, 11), np.float32)
        mat[:, :, 0] = x + (bodyU * body[0] + elev * cross[0]) * sc
        mat[:, :, 1] = y + (bodyU * body[1] + elev * cross[1]) * sc
        mat[:, :, 2] = 0
        mat[:, :, 3] = u
        mat[:, :, 4] = v
        mat[:, :, 5:8] = (
            np.array([1.04, 1.0, 0.95])
            * (0.94 + 0.12 * np.cos(beat * 0.0 + beat + 0.2) + 0.07 * sgn)[..., None]
        )
        mat[:, :, 8] = 0.87 if sgn < 0 else 0.98
        mat[:, :, 9] = 2
        mat[:, :, 10] = 0.75 + 0.25 * np.cos(beat)
        vertices.append(
            np.stack([mat[:-1, :-1], mat[:-1, 1:], mat[1:, :-1], mat[1:, 1:]], axis=2)[
                :, :, [0, 1, 2, 1, 3, 2]
            ].reshape(-1, 11)
        )
    line(np.linspace(-15, 28, 22), np.sin(np.linspace(0, pi, 22)) * -2, 1.9, amber, 1.0)
    pointlight(x - 12, y - 4, 12, (1.2, 0.77, 0.34), 0.51)
    pointlight(x, y, 27, (1.3, 0.95, 0.53), 0.4)
    # fine grains shed by wing tips
    n = 70
    a, b, c, d, e = rnd[:5, :n]
    age = (a + t / tau * 5) % 1
    dt = t - age * tau / 5
    X = (
        1110
        + 211 * np.cos(dt - 0.65)
        + 60 * np.sin(3 * dt + 0.7)
        + 16 * np.sin(7 * dt)
        + 3 * np.sin(dt * 18)
    )
    Y = (
        333
        - 74 * np.sin(dt + 0.1)
        + 36 * np.cos(3 * dt)
        + 18 * np.cos(dt * 6 - 0.9)
        + 6 * np.sin(13 * dt - 0.5)
    )
    X += (b - 0.46) * (80 + 131 * age)
    Y += 28 * (c - 0.5) + age * age * 132
    r = 1.3 + e * 3.6
    al = (
        np.sin(age * pi) ** 0.84
        * (0.28 + 0.27 * np.sin(age * 17 + d * 6))
        * (1 - age) ** 0.5
    )
    quads(X, Y, r, r, 0, (1.5, 0.96, 0.38), al, 1)


def rain(t):
    # depths and velocities in the camera frustum, drawn as shutter-length streaks
    n = 1180
    a, b, c, d, e, f, g = rnd[:7, :n]
    z = 1.1 + 5.6 * c
    v = np.floor(3 + 10 / z + d * 4)
    u = (b + t / tau * v) % 1
    y = -95 + u * 1160
    x = a * 1840 - 87 - u * (82 + 28 * f) + 15 * np.sin(t + 2 * c)
    mask = np.clip((x - 858) / 170, 0, 1) + np.clip((246 - x) / 164, 0, 1) * 0.18
    m = np.clip((abs(x - 561) / 374) ** 2 + ((y - 360) / 370) ** 2 - 0.49, 0, 1)
    al = (
        (0.054 + g**2 * 0.22)
        * np.minimum(1, mask + 0.08 * m)
        * (0.82 + 0.38 * np.sin(a * 17 + t * 2))
        * (0.6 + e * 0.56)
    )
    w = 0.47 + 1.43 / z + 5 * np.maximum(0, 1.7 - z)
    quads(
        x,
        y,
        w,
        v * (1 + f * 1.25),
        0.067 + 0.024 * f + 0.009 * np.cos(t + b * 4),
        (0.69, 0.82, 0.95),
        al,
        3,
    )
    n = 82
    a, b, c, d, e = rnd[6:11, :n]
    u = (a + 6 * t / tau) % 1
    x = 955 + b * 755
    y = 686 + 267 * c
    w = (0.34 + c) * np.sqrt(u) * (16 + e * 39)
    quads(
        x,
        y,
        w,
        w * (0.12 + 0.058 * c),
        0,
        (0.68, 0.8, 0.95),
        0.27 * (1 - u) ** 2,
        8,
        10 + 20 * u,
    )
    quads(
        x,
        y - 9 * np.sin(u * pi),
        0.8,
        5.0,
        0,
        (0.79, 0.92, 1.0),
        0.48 * np.clip(1 - u * 6, 0, 1),
        3,
    )


def dust(t, n, fox):
    a, b, c, d, e, f, g = rnd[:7, :n]
    depth = 1.0 + 6.0 * c
    age = (a + t / tau * (1 + np.floor(2 * b))) % 1
    x = d * 1880 - 50 - (214 if fox else 590) * age / depth + 22 * np.sin(t * 2 + e * 6)
    y = (
        f * 1130
        - 84
        - age * (117 if fox else 180) / depth
        + 19 * np.cos(3 * t + d * 17)
    )
    r = 0.98 + 6.3 / depth + 13 * np.maximum(0, 1.32 - depth)
    face = np.hypot(
        (x - (1150 if fox else 969)) / 261, (y - 320) / (305 if fox else 194)
    )
    al = (
        np.clip((face - 0.83) * 3, 0, 1)
        * np.sin(pi * age) ** 2
        * (0.11 + 0.46 * g**2)
        * (0.74 + 0.26 * np.cos(t * 6 + d * 42))
    )
    if fox:
        al *= np.where(x < 880, 1.0, 0.58)
        col = np.where((g > 0.7)[:, None], [0.55, 0.83, 1.4], [1.32, 0.48, 0.23])
    else:
        col = (1.28, 0.98, 0.62)
    quads(x, y, r, r, 0, col, al, 0)
    quads(x, y, r * 3, r * 3, 0, col, al * 0.16, 0)


def leafwind(t, fox):
    n = 19 if fox else 28
    a, b, c, d, e, f, g, j = rnd[7:15, :n]
    u = (a + t / tau * np.ceil(2.2 * b)) % 1
    depth = 1.13 + 3.6 * d
    x = (
        2200 * c
        - 150
        - u * (660 if fox else 1050)
        + (66 + 27 * d) * np.sin(10 * u + f * 7)
    )
    y = u * 1240 - 138 + 50 * np.cos(13 * u + e * 12)
    angle = 10 * u + f * 27 + 1.35 * np.sin(u * 15 + d * 7)
    sz = (17 + 32 * g) / depth
    blur = np.maximum(0.012, (1.71 - depth) * 0.83)
    m = np.hypot(
        (x - (1150 if fox else 975)) / (312 if fox else 200),
        (y - 310) / (361 if fox else 207),
    )
    if fox:
        color = np.stack([0.74 + 0.24 * j, 0.07 + 0.16 * j, 0.13 + 0.08 * j], axis=1)
    else:
        color = np.stack([0.92 + 0.27 * j, 0.60 + 0.4 * j, 0.17 + 0.51 * j], axis=1)
    angle2 = u * 23 + e * 7
    color *= 0.82 + 0.25 * np.sin(angle2[:, None]) ** 2
    opacity = (
        np.clip((m - 0.78) * 2.6, 0, 1) * np.clip(1 - blur, 0, 1) * (0.59 + 0.36 * b)
    )
    quads(
        x,
        y,
        sz * (0.16 + 0.84 * np.abs(np.cos(angle2))),
        sz,
        angle,
        color,
        opacity,
        4 if fox else 5,
        blur,
    )


def render(t, x, y, z, angle, ph):
    if S == 168:
        rain(t)
        butterfly(t, x, y, z, angle, ph)
    if S == 165:
        foxlight(t)
        dust(t, 280, True)
        leafwind(t, True)
    if S == 150:
        ribbon(t)
        dust(t, 420, False)
        leafwind(t, False)


def foxlight(t):
    # layered arc filaments travelling away from each spirit
    for i, (x, y, sc) in enumerate(
        [(168, 471, 1.0), (293, 502, 0.51), (384, 518, 0.47), (483, 537, 0.38)]
    ):
        u = np.linspace(0, 1, 89)[None, :]
        j = np.arange(12)[:, None]
        ph = 4 * t - 1.59 * i
        p = ph + 0.31 * j - 8 * u
        alpha = (
            (1 - u) ** 0.66
            * (0.46 + 0.45 * np.sin(ph - 11 * u + 0.44 * j))
            * (0.65 + 0.32 * sin(ph * 0.0 + t * 2 - i))
        )
        off = 3 + u**1.4 * 28
        X = x + sc * (-150 * u - 22 * np.sin(pi * u * 2) + off * np.sin(p + 0.4 * j))
        Y = y + sc * (
            -24 * u
            - 13 * np.sin(2 * pi * u)
            + off * np.cos(p)
            + u * u * (-66 + 2 * j)
            + 10 * u * np.sin(3 * t + 9 * u)
        )
        strip(X, Y, sc * 8.0, (0.23, 0.44, 1.45), alpha * 0.43)
        strip(X, Y, sc * 2.2, (0.54, 1.18, 1.6), alpha)
        pointlight(
            x - 24 * sc,
            y - 13 * sc,
            sc * (49.0 + 10 * sin(ph)),
            (0.24, 0.77, 1.36),
            0.17 + 0.10 * sin(ph),
        )
    # Detaching fox lights, following the curve of the bridge, leaving a dissolving wake
    for i in range(2):
        a = (t / tau + 0.51 * i) % 1
        if a > 0.93:
            continue
        a = a / 0.82
        u = np.linspace(0, 1, 100)[None, :]
        j = np.arange(7)[:, None]
        age = a - u * 0.122
        fall = np.sin(pi * np.clip(age, 0.0, 1.0)) ** 1.6
        ph = age * tau
        X = (
            101
            + 554 * age
            + 44 * np.sin(2 * ph)
            + u * np.sin(6 * ph + 0.65 * j - 3 * u) * 18
        )
        Y = (
            453
            - 173 * np.sin(pi * age)
            + 34 * np.sin(3 * ph)
            + u * np.cos(8 * ph + 0.67 * j) * 20
            + 30 * age
        )
        al = fall * (1 - u) ** 1.5
        strip(X, Y, 12, (0.40, 0.51, 1.2), al * 0.095)
        strip(X, Y, 1.35, (0.48, 0.95, 1.29), al * 0.55)
        qx, qy = X[0, 0], Y[0, 0]
        pointlight(qx, qy, 57, (0.26, 0.48, 1.37), 0.26 * fall[0, 0])
        pointlight(qx, qy, 13, (0.69, 1.2, 1.5), 0.93 * fall[0, 0])
        pointlight(qx, qy, 5, (1.0, 1.0, 1.0), fall[0, 0])
    # Articulated strands suspended from the gold cap. Stable length and delayed gust response.
    u = np.linspace(0, 1, 58)[None, :]
    n = 186
    j = np.linspace(-1, 1, n)[:, None]
    a, b, c, d, e = rnd[0:5, :n, None]
    phi = 3 * t - 1.85 * u
    angle = (
        0.041
        + 0.085 * np.sin(phi)
        + 0.05 * np.cos(5 * t - 2.45 * u)
        + 0.03 * np.sin(t - 1.1 * u)
        + 0.09 * j
        + 0.018 * np.sin(u * 3 + a * 6)
    )
    step = (263 + 14 * (b - 0.5) - 5 * j) / 57
    X = (
        1397.5
        + j * 11.1
        + np.cumsum(step * np.sin(angle), axis=1)
        - np.sin(angle[:, :1]) * step
    )
    Y = 327.2 + np.cumsum(step * np.cos(angle), axis=1) - np.cos(angle[:, :1]) * step
    spec = (
        0.26
        + 0.27 * c
        + 0.049 * np.sin(8 * u + t * 4)
        + 0.055 * np.sin(3 * u + d * 8)
        + 0.059 * j
    )
    col = spec[..., None] * [1.0, 0.085, 0.189] + [0.0, 0.0, 0.026]
    # inner silk bundle behind outer thread glints
    center = n // 2
    strip(X[center], Y[center], 11.0 + 20 * u[0], (0.26, 0.017, 0.065), 1.0, 7)
    strip(X, Y, 0.89 + a * 0.67, col, 0.91, 6)
    # wind through the finest loose hairs at the outer contour
    u = np.linspace(0, 1, 80)[None, :]
    j = np.arange(13)[:, None]
    X = 848.0 - 600 * u + 0 * j
    Y = (
        602
        + 8 * np.sin(j * 2.0)
        + u * 354
        + 43 * np.sin(u * 5 + j * 0.07)
        + u
        * (34 * np.cos(5 * u - 2 * t) + 10 * np.cos(8 * u + 3 * t + j * 0.2) + j * 3)
    )
    strip(
        X,
        Y,
        0.66,
        (1.0, 0.74, 1.11),
        np.sin(pi * u) * (0.15 + 0.11 * np.cos(4 * u - t * 3 + j * 4)),
    )


def ribbon(t):
    # Long hairs catch the backlight. A gust propagates along each curved filament.
    j = np.arange(39)[:, None]
    u = np.linspace(0.0, 1.0, 130)[None, :]
    a, b, c, d, e = rnd[:5, :39, None]
    x = 788.0 - u * (493.0 + a * 211)
    y = (
        132
        + 18 * b
        + u * 96
        + u**2 * (66 + 145 * c)
        + (32 + 32 * b) * np.sin(u * 5 + 1.62 * c - 0.55) * np.sin(u * pi)
    )
    y += u**1.25 * (
        np.sin(2 * t - 7 * u + 1.2 * a) * 47 + np.sin(4 * t - 9 * u + c) * 15
    )
    strip(
        x,
        y,
        0.7 + 1.04 * d,
        (1.19, 0.94, 0.79),
        (0.035 + 0.29 * e) * np.sin(pi * u) ** 0.52,
    )
    # Swept silk under partial tension. Integrate a constant arclength in space,
    # propagate pitch, then rotate the cross-section around the tangent.
    u = np.linspace(0.0, 1.0, 201)
    gust = 2 * t - 7 * u + 0.62 * sin(t - 0.65)
    angle = (
        0.17
        + (0.205 + 0.33 * u) * np.cos(gust + 0.2)
        + (0.16 + 0.17 * u) * np.sin(3 * t - 13 * u - 1.0)
        + 0.065 * np.cos(5 * t - 11 * u)
    )
    angle += 0.14 * np.cos(8 * u + 0.36 * tau * sin(t))
    angle = angle * (1 - np.exp(-u * 24)) + 0.32 * np.exp(-u * 24)
    twist = 2.45 * u + 1.06 * np.sin(8 * u - 2 * t) + 0.28 * np.sin(3 * t - 5 * u) + 0.5
    yaw = 0.12 * np.sin(9 * u - 2 * t - 0.8)
    ds = 623.0 / 200
    X = 763 - np.cumsum(np.cos(angle) * np.cos(yaw)) * ds + ds
    Y = 154 + np.cumsum(np.sin(angle) * np.cos(yaw)) * ds - 1.0
    Z = np.cumsum(np.sin(yaw)) * ds
    # perspective around knot
    Z = Z - Z[0]
    X = 836 + (X - 836) * (1 - Z / 2300.0)
    Y = 470.5 + (Y - 470.5) * (1 - Z / 2300.0)
    w = (13.0 - 12 * u**8) * (np.abs(np.sin(twist)) * 0.91 + 0.145)
    ember = np.maximum(0.0, np.cos(twist * 2 - 0.85)) ** 7
    shade = 0.48 + 0.40 * np.sin(twist) ** 2 + 0.20 * np.cos(angle * 3.0) + 0.20 * u
    col = (
        shade[:, None] * np.array([0.385, 0.411, 0.538])
        + ember[:, None] * [0.50, 0.425, 0.25]
        + 0.064 * np.sin(u * 7)[:, None] * [0.62, 0.36, 0.08]
    )
    tilt = 0.23 * np.cos(twist)
    strip(X, Y, w, col, 0.94 - 0.19 * u**7, 10, Z, tilt)
    for j in [-1, 1]:
        strip(
            X + (np.sin(angle) + tilt) * w * j * 0.84,
            Y - np.cos(angle) * w * j * 0.84,
            0.79,
            (1.21, 1.03, 0.92),
            0.16 + 0.43 * ember,
            3,
            Z,
        )
    # Small highlights and hairs in the sun
    u = np.linspace(0.0, 1.0, 120)[None, :]
    a, b, c, d, e = rnd[:5, 60:72, None]
    X = 756.0 - u * (474.0 + a * 252)
    Y = (
        93
        - 33 * b
        + u * 65
        + u**2 * (107 + 109 * b)
        + (15 + 30 * a) * np.sin(10 * u + 1.6 * b - 1.2) * np.sin(pi * u)
    )
    Y += u * (np.sin(t * 2 - 6 * u + b) * 39 + np.sin(t * 3 - 10 * u + c) * 15)
    strip(X, Y, 0.6 + 0.5 * d, (1.14, 0.97, 0.85), np.sin(u * pi) * (0.025 + 0.32 * e))


def renderall():
    glsetup()
    dst = OUT / f"wall-{args.scene}.mp4"
    encoder = (
        ["h264_qsv", "-global_quality", "15", "-preset", "fast"]
        if args.qsv
        else ["libx264", "-crf", "16", "-preset", "fast"]
    )
    p = sp.Popen(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "rawvideo",
            "-pixel_format",
            "rgba",
            "-video_size",
            f"{W}x{H}",
            "-r",
            str(FPS),
            "-i",
            "-",
            "-an",
            "-vf",
            "scale=out_color_matrix=bt709:out_range=tv,format=nv12",
            "-c:v",
            *encoder,
            "-g",
            "120",
            "-bf",
            "2",
            "-colorspace",
            "bt709",
            "-color_trc",
            "bt709",
            "-color_primaries",
            "bt709",
            "-movflags",
            "+faststart",
            str(dst),
        ],
        stdin=sp.PIPE,
        creationflags=sp.CREATE_NO_WINDOW,
    )
    start = time.time()
    try:
        for i in range(FPS * dur):
            p.stdin.write(frame(i / (FPS * dur)))
            if i % 120 == 59:
                print(S, i + 1, round(time.time() - start, 1), "s", flush=True)
    finally:
        p.stdin.close()
        if p.wait() != 0:
            raise RuntimeError("FFmpeg failed")
    print(dst.name, dst.stat().st_size, flush=True)


with hardware():
    renderall()
