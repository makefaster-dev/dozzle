package web

import (
	"net/http"
)

func cspHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// The script-src hash allowlists the inline stylesheet-switch script in
		// public/index.html; regenerate it if that script changes.
		w.Header().Set(
			"Content-Security-Policy",
			"default-src 'self' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://*.duckdb.org; script-src 'self' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://*.duckdb.org 'sha256-HMseuEY13H+7L5S6M0Rxnes1jQKanQD+e+CUCXcqwyo='; style-src 'self' 'unsafe-inline' blob:; img-src 'self' data:; font-src 'self' data:;",
		)
		next.ServeHTTP(w, r)
	})
}
