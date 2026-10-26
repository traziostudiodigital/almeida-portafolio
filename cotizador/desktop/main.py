import os
import sys
import traceback
import webview


def resource_path(relative_path):
    """ Get absolute path to resource, works for dev and for PyInstaller """
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)


def get_html_path():
    """Resolve the path to cotizador.html, supporting both PyInstaller and dev mode."""
    html_path = resource_path('cotizador/cotizador.html')
    if not os.path.exists(html_path):
        base_path = os.path.dirname(os.path.abspath(sys.argv[0]))
        html_path = os.path.join(base_path, 'cotizador', 'cotizador.html')
    if not os.path.exists(html_path):
        raise FileNotFoundError(
            "No se encuentra cotizador/cotizador.html en:\n  "
            + html_path
            + "\nAsegurese de que los archivos del cotizador estan empaquetados correctamente."
        )
    return html_path


def start_application(html_path):
    """Start the webview application.

    Uses edgechromium (WebView2) when available, falls back to mshtml (IE/Edge Legacy).
    """
    try:
        # Create the window first
        window = webview.create_window(
            'Cotizador Pericial - Luis Manuel Almeida Luis',
            url=html_path,
            width=1280,
            height=850,
            resizable=True,
        )
        # Try edgechromium first (modern, requires WebView2 Runtime)
        try:
            webview.start(gui='edgechromium', http_server=True)
        except Exception:
            # edgechromium failed (WebView2 not compatible), try mshtml
            import clr
            print("[WARN] edgechromium no disponible, usando mshtml...")
            webview.start(gui='mshtml', http_server=True)
    except Exception as e:
        raise RuntimeError(
            "No se pudo iniciar el entorno grafico.\n\n"
            + str(e) + "\n\n"
            "Instale Microsoft Edge WebView2 Runtime desde https://aka.ms/webview2"
        )


if __name__ == '__main__':
    try:
        html_path = get_html_path()
        start_application(html_path)
    except Exception as e:
        error_msg = traceback.format_exc()
        try:
            import tkinter as tk
            from tkinter import messagebox
            root = tk.Tk()
            root.withdraw()
            messagebox.showerror(
                "Error - Cotizador Almeida",
                "No se pudo iniciar el entorno grafico.\n\n"
                "Detalle tecnico:\n" + str(e) + "\n\n"
                "Instale Microsoft Edge WebView2 Runtime desde https://aka.ms/webview2",
            )
        except Exception:
            print(error_msg)
        sys.exit(1)
