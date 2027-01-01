"""Offscreen rendering context, never shown; application playback needs only H.264."""

import ctypes as C
from contextlib import contextmanager
import win32gui as win, win32con as wc
from OpenGL import WGL
from OpenGL.GL import *


@contextmanager
def hardware():
    w = win.CreateWindowEx(
        wc.WS_EX_TOOLWINDOW, "STATIC", "Tides", wc.WS_POPUP, 0, 0, 16, 16, 0, 0, 0, None
    )
    dc = win.GetDC(w)
    pf = WGL.PIXELFORMATDESCRIPTOR()
    pf.nSize = C.sizeof(pf)
    pf.nVersion = 1
    pf.dwFlags = 32 | 4 | 1
    pf.iPixelType = 0
    pf.cColorBits = 32
    pf.cDepthBits = 24
    gdi = C.WinDLL("gdi32")
    ix = gdi.ChoosePixelFormat(C.c_void_p(dc), C.byref(pf))
    if not ix or not gdi.SetPixelFormat(C.c_void_p(dc), ix, C.byref(pf)):
        raise RuntimeError("no supporting pixel format")
    ctx = WGL.wglCreateContext(dc)
    if not WGL.wglMakeCurrent(dc, ctx):
        raise RuntimeError("no OpenGL device")
    try:
        print(glGetString(GL_RENDERER), glGetString(GL_VERSION), flush=True)
        yield
    finally:
        WGL.wglMakeCurrent(None, None)
        WGL.wglDeleteContext(ctx)
        win.ReleaseDC(w, dc)
        win.DestroyWindow(w)


if __name__ == "__main__":
    with hardware():
        print(glGetIntegerv(GL_MAX_TEXTURE_SIZE))
