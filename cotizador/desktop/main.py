import os
import sys
import webview

def resource_path(relative_path):
    """ Get absolute path to resource, works for dev and for PyInstaller """
    try:
        # PyInstaller creates a temp folder and stores path in _MEIPASS
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)

if __name__ == '__main__':
    html_path = resource_path('cotizador/cotizador.html')
    window = webview.create_window(
        'Cotizador Pericial — Luis Manuel Almeida Luis',
        url=html_path,
        width=1280,
        height=850,
        resizable=True
    )
    webview.start(http_server=True)
