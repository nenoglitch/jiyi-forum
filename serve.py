#!/usr/bin/env python3
"""用 Python 标准库托管 vite 构建产物 dist/，并支持 Vue Router 的 history 回退。

用法：
    python serve.py            # http://127.0.0.1:8000
    python serve.py --port 8080
    python serve.py --open     # 启动后自动打开浏览器

说明：direct 访问 /thread/guide 这类前端路由时，服务器返回 index.html，交给前端路由处理；
带扩展名的静态资源缺失时仍然返回 404，便于发现构建遗漏。
"""

from __future__ import annotations

import argparse
import http.server
import os
import posixpath
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"


class SpaRequestHandler(http.server.SimpleHTTPRequestHandler):
    """静态文件 + SPA 回退的请求处理器。"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def log_message(self, format, *args):  # noqa: A002 - 保持父类签名
        sys.stdout.write("  %s - %s\n" % (self.address_string(), format % args))

    def end_headers(self):
        """带 hash 的静态资源长缓存，入口 HTML 不缓存，避免发版后引用到已删除的 chunk。"""
        path = self.path.split("?", 1)[0]
        if path.startswith("/assets/"):
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        else:
            self.send_header("Cache-Control", "no-cache, must-revalidate")
        super().end_headers()

    def _resolved(self, url_path: str) -> Path | None:
        """把 URL 映射到 dist 内的真实文件，越界或不存在时返回 None。"""
        clean = url_path.split("?", 1)[0].split("#", 1)[0]
        relative = posixpath.normpath(clean).lstrip("/")
        if relative.startswith(".."):
            return None
        target = (DIST / relative).resolve()
        try:
            target.relative_to(DIST.resolve())
        except ValueError:
            return None
        if target.is_dir():
            target = target / "index.html"
        return target if target.is_file() else None

    def _send_index(self) -> None:
        self.path = "/index.html"
        return super().do_GET()

    def do_GET(self):  # noqa: N802 - 保持父类命名
        if self._resolved(self.path) is None:
            # 没有扩展名视为前端路由，交给 index.html；否则让静态服务器返回 404
            if Path(self.path.split("?", 1)[0]).suffix:
                return super().do_GET()
            return self._send_index()
        return super().do_GET()

    def do_HEAD(self):  # noqa: N802 - 保持父类命名
        if self._resolved(self.path) is None and not Path(self.path.split("?", 1)[0]).suffix:
            self.path = "/index.html"
        return super().do_HEAD()


def main() -> int:
    parser = argparse.ArgumentParser(description="用 Python 托管济医论坛的 dist 构建产物")
    parser.add_argument("--port", type=int, default=8000, help="监听端口，默认 8000")
    parser.add_argument("--bind", default="127.0.0.1", help="绑定地址，默认 127.0.0.1")
    parser.add_argument("--open", action="store_true", help="启动后自动打开浏览器")
    args = parser.parse_args()

    if not (DIST / "index.html").is_file():
        print("[错误] 没有找到 dist/index.html，请先在项目根目录执行：npm run build")
        return 1

    handler = SpaRequestHandler
    with http.server.ThreadingHTTPServer((args.bind, args.port), handler) as httpd:
        url = f"http://{'localhost' if args.bind in ('127.0.0.1', '0.0.0.0') else args.bind}:{args.port}/"
        print("济医论坛已启动")
        print(f"  构建目录：{DIST}")
        print(f"  访问地址：{url}")
        print("  按 Ctrl+C 停止服务")
        if args.open:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止服务。")
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    os.chdir(ROOT)
    raise SystemExit(main())
