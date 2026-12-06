// Plantas versus Brasil para Windows: um .exe só, com o jogo (e as fontes) dentro.
// Ele serve o jogo em 127.0.0.1 e abre uma janela de aplicativo do Edge (ou do Chrome),
// com um perfil próprio, onde o progresso fica salvo. Fechou a janela, o programa sai.
package main

import (
	"embed"
	"fmt"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
)

//go:embed www
var arquivos embed.FS

// porta fixa: o endereço (e com ele o progresso salvo) é sempre o mesmo
const endereco = "127.0.0.1:47173"

func main() {
	mime.AddExtensionType(".woff2", "font/woff2")
	url := "http://" + endereco + "/"
	ln, err := net.Listen("tcp", endereco)
	if err != nil {
		// o jogo já está aberto: só abre outra janela (quem serve é a primeira)
		abrir(url)
		return
	}
	fmt.Println("Plantas versus Brasil está aberto em " + url)
	fmt.Println("Feche a janela do jogo para sair (esta janela fecha junto).")
	www, _ := fs.Sub(arquivos, "www")
	go http.Serve(ln, http.FileServer(http.FS(www)))
	if !abrir(url) {
		// sem Edge nem Chrome: abre no navegador padrão e continua servindo o jogo
		exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
		select {}
	}
}

// abre a janela do jogo e espera ela fechar; false se não achou Edge nem Chrome
func abrir(url string) bool {
	navegador := achar()
	if navegador == "" {
		return false
	}
	perfil := filepath.Join(os.Getenv("LOCALAPPDATA"), "PlantasVsBrasil", "perfil")
	os.MkdirAll(perfil, 0o755)
	cmd := exec.Command(navegador,
		"--app="+url,
		"--user-data-dir="+perfil,
		"--start-maximized",
		"--no-first-run",
		"--no-default-browser-check",
		"--autoplay-policy=no-user-gesture-required",
	)
	if err := cmd.Start(); err != nil {
		return false
	}
	cmd.Wait()
	return true
}

func achar() string {
	bases := []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LOCALAPPDATA")}
	caminhos := []string{
		filepath.Join("Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join("Google", "Chrome", "Application", "chrome.exe"),
	}
	for _, c := range caminhos {
		for _, b := range bases {
			if b == "" {
				continue
			}
			p := filepath.Join(b, c)
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}
	return ""
}
