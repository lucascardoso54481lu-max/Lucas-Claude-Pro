// Plantas versus Brasil para Windows: o jogo (com as fontes) vai dentro do .exe.
// Ele serve o jogo em 127.0.0.1 e abre uma janela de aplicativo do Edge (ou do Chrome),
// com um perfil próprio. Fechou a janela, o programa sai.
//
// Instalado (instalador.nsi), ele também:
//   - guarda uma cópia do progresso num arquivo em %APPDATA%\PlantasVsBrasil, que volta
//     sozinha se o perfil da janela for apagado (o progresso nunca se perde numa atualização);
//   - procura versão nova no GitHub ao abrir e, se houver, oferece no jogo baixar e instalar
//     (o instalador fecha o jogo, atualiza por cima e abre de novo).
package main

import (
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

//go:embed www
var arquivos embed.FS

// porta fixa: o endereço (e com ele o progresso salvo no perfil) é sempre o mesmo
const endereco = "127.0.0.1:47173"

// preenchidos pelo build_exe.py (-ldflags -X) a partir de android/versao.json
var (
	versaoCodigo = "0"
	versaoNome   = "dev"
)

// de onde vêm as atualizações (o mesmo lugar do APK)
const (
	urlVersaoPadrao     = "https://raw.githubusercontent.com/lucascardoso54481lu-max/Lucas-Claude-Pro/claude/vigilant-ride-3g451c/plantas-vs-brasil/android/versao.json"
	urlInstaladorPadrao = "https://github.com/lucascardoso54481lu-max/Lucas-Claude-Pro/raw/claude/vigilant-ride-3g451c/plantas-vs-brasil/releases/PlantasVsBrasil_Instalador_%s.exe"
)

var (
	trava       sync.Mutex
	janela      *exec.Cmd // a janela do Edge/Chrome aberta por este processo
	atualiza    = estadoAtualizacao{Estado: "verificando"}
	atualizando bool
)

type estadoAtualizacao struct {
	Estado string `json:"estado"` // verificando | nada | disponivel
	Versao string `json:"versao,omitempty"`
	codigo int
}

func main() {
	mime.AddExtensionType(".woff2", "font/woff2")
	url := "http://" + endereco + "/"
	ln, err := net.Listen("tcp", endereco)
	if err != nil {
		// o jogo já está aberto: só abre outra janela (quem serve é a primeira)
		abrir(url, false)
		return
	}
	go procurarAtualizacao()
	go http.Serve(ln, rotas())
	if os.Getenv("PVB_SEM_JANELA") != "" { // testes: só o servidor
		select {}
	}
	if !abrir(url, true) {
		// sem Edge nem Chrome: abre no navegador padrão e continua servindo o jogo
		exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
		select {}
	}
}

func rotas() http.Handler {
	www, _ := fs.Sub(arquivos, "www")
	arqs := http.FileServer(http.FS(www))
	m := http.NewServeMux()
	m.HandleFunc("/api/progresso", apiProgresso)
	m.HandleFunc("/api/atualizacao", apiAtualizacao)
	m.HandleFunc("/api/atualizar", apiAtualizar)
	m.HandleFunc("/pvb-desktop.js", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		io.WriteString(w, scriptDesktop)
	})
	m.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if !hostCerto(r) {
			http.Error(w, "proibido", http.StatusForbidden)
			return
		}
		if r.URL.Path == "/" || r.URL.Path == "/index.html" {
			html, err := fs.ReadFile(www, "index.html")
			if err != nil {
				http.Error(w, "sem jogo", 500)
				return
			}
			// o script do aplicativo entra antes do jogo (cópia do save e aviso de atualização)
			pag := strings.Replace(string(html), "<head>", "<head><script src=\"pvb-desktop.js\"></script>", 1)
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.Header().Set("Cache-Control", "no-store")
			io.WriteString(w, pag)
			return
		}
		arqs.ServeHTTP(w, r)
	})
	return m
}

// só atende pelo próprio endereço (outro site aberto no navegador não mexe no save)
func hostCerto(r *http.Request) bool { return r.Host == endereco }
func origemCerta(r *http.Request) bool {
	o := r.Header.Get("Origin")
	return hostCerto(r) && (o == "" || o == "http://"+endereco) && (r.Method == http.MethodGet || o != "")
}

/* ---------------- cópia do progresso ---------------- */

func pastaDados() string {
	base := os.Getenv("APPDATA")
	if base == "" {
		base, _ = os.UserConfigDir()
	}
	if p := os.Getenv("PVB_PASTA_DADOS"); p != "" {
		base = p
	}
	return filepath.Join(base, "PlantasVsBrasil")
}

type copiaSave struct {
	SalvoEm float64 `json:"salvoEm"`
	Dados   string  `json:"dados"`
	Versao  string  `json:"versao,omitempty"`
}

func apiProgresso(w http.ResponseWriter, r *http.Request) {
	if !origemCerta(r) {
		http.Error(w, "proibido", http.StatusForbidden)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	arq := filepath.Join(pastaDados(), "progresso.json")
	switch r.Method {
	case http.MethodGet:
		b, err := os.ReadFile(arq)
		if err != nil || !json.Valid(b) {
			// arquivo faltando ou estragado: tenta a cópia anterior
			b, err = os.ReadFile(filepath.Join(pastaDados(), "progresso.anterior.json"))
			if err != nil || !json.Valid(b) {
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		w.Header().Set("Content-Type", "application/json")
		w.Write(b)
	case http.MethodPost:
		b, err := io.ReadAll(io.LimitReader(r.Body, 256*1024+1))
		if err != nil || len(b) > 256*1024 {
			http.Error(w, "grande demais", http.StatusRequestEntityTooLarge)
			return
		}
		var c copiaSave
		var dentro map[string]any
		if json.Unmarshal(b, &c) != nil || c.SalvoEm <= 0 || json.Unmarshal([]byte(c.Dados), &dentro) != nil {
			http.Error(w, "save inválido", http.StatusBadRequest)
			return
		}
		c.Versao = versaoNome
		if err := gravarCopia(arq, c); err != nil {
			http.Error(w, "não gravou", 500)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	default:
		http.Error(w, "método", http.StatusMethodNotAllowed)
	}
}

func gravarCopia(arq string, c copiaSave) error {
	trava.Lock()
	defer trava.Unlock()
	if err := os.MkdirAll(filepath.Dir(arq), 0o755); err != nil {
		return err
	}
	b, _ := json.MarshalIndent(c, "", "  ")
	tmp := arq + ".tmp"
	if err := os.WriteFile(tmp, b, 0o644); err != nil {
		return err
	}
	// a versão de antes fica guardada como segurança
	if _, err := os.Stat(arq); err == nil {
		os.Rename(arq, filepath.Join(filepath.Dir(arq), "progresso.anterior.json"))
	}
	return os.Rename(tmp, arq)
}

/* ---------------- atualização ---------------- */

func urlVersao() string {
	if u := os.Getenv("PVB_URL_VERSAO"); u != "" {
		return u
	}
	return urlVersaoPadrao
}
func urlInstalador(v string) string {
	f := urlInstaladorPadrao
	if u := os.Getenv("PVB_URL_INSTALADOR"); u != "" {
		f = u
	}
	return fmt.Sprintf(f, v)
}

func procurarAtualizacao() {
	fim := func(e estadoAtualizacao) { trava.Lock(); atualiza = e; trava.Unlock() }
	meu, _ := strconv.Atoi(versaoCodigo)
	if meu <= 0 || os.Getenv("PVB_SEM_ATUALIZACAO") != "" {
		fim(estadoAtualizacao{Estado: "nada"})
		return
	}
	cli := &http.Client{Timeout: 8 * time.Second}
	resp, err := cli.Get(urlVersao())
	if err != nil {
		fim(estadoAtualizacao{Estado: "nada"})
		return
	}
	defer resp.Body.Close()
	var v struct {
		Codigo int    `json:"versionCode"`
		Nome   string `json:"versionName"`
	}
	if resp.StatusCode != 200 || json.NewDecoder(io.LimitReader(resp.Body, 4096)).Decode(&v) != nil || v.Codigo <= meu || !nomeSeguro(v.Nome) {
		fim(estadoAtualizacao{Estado: "nada"})
		return
	}
	fim(estadoAtualizacao{Estado: "disponivel", Versao: v.Nome, codigo: v.Codigo})
}

// o nome da versão vira parte do endereço e do arquivo: só dígitos e pontos
func nomeSeguro(s string) bool {
	if s == "" || len(s) > 16 {
		return false
	}
	for _, c := range s {
		if (c < '0' || c > '9') && c != '.' {
			return false
		}
	}
	return true
}

func apiAtualizacao(w http.ResponseWriter, r *http.Request) {
	if !origemCerta(r) {
		http.Error(w, "proibido", http.StatusForbidden)
		return
	}
	trava.Lock()
	e := atualiza
	trava.Unlock()
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	json.NewEncoder(w).Encode(map[string]any{"estado": e.Estado, "versao": e.Versao, "atual": versaoNome})
}

func apiAtualizar(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost || !origemCerta(r) {
		http.Error(w, "proibido", http.StatusForbidden)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	trava.Lock()
	e := atualiza
	ocupado := atualizando
	if e.Estado == "disponivel" && !ocupado {
		atualizando = true
	}
	trava.Unlock()
	if e.Estado != "disponivel" || ocupado {
		json.NewEncoder(w).Encode(map[string]string{"erro": "Nenhuma atualização para instalar agora."})
		return
	}
	caminho, err := baixarInstalador(e.Versao)
	if err != nil {
		trava.Lock()
		atualizando = false
		trava.Unlock()
		json.NewEncoder(w).Encode(map[string]string{"erro": "Não consegui baixar a atualização (" + err.Error() + "). Tente de novo mais tarde."})
		return
	}
	json.NewEncoder(w).Encode(map[string]bool{"ok": true})
	if f, ok := w.(http.Flusher); ok {
		f.Flush()
	}
	go func() {
		time.Sleep(600 * time.Millisecond)
		if os.Getenv("PVB_TESTE_ATUALIZAR") != "" {
			os.WriteFile(caminho+".rodou", []byte("ok"), 0o644)
			return
		}
		// o instalador roda sozinho (/S), fecha este programa, atualiza e abre o jogo de novo (/ABRIR)
		if exec.Command(caminho, "/S", "/ABRIR").Start() == nil {
			fecharJanela()
			os.Exit(0)
		}
		trava.Lock()
		atualizando = false
		trava.Unlock()
	}()
}

func baixarInstalador(v string) (string, error) {
	cli := &http.Client{Timeout: 4 * time.Minute}
	resp, err := cli.Get(urlInstalador(v))
	if err != nil {
		return "", errors.New("sem internet?")
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return "", fmt.Errorf("servidor respondeu %d", resp.StatusCode)
	}
	destino := filepath.Join(os.TempDir(), "PlantasVsBrasil_Instalador_"+v+".exe")
	tmp := destino + ".parte"
	f, err := os.Create(tmp)
	if err != nil {
		return "", errors.New("sem espaço na pasta temporária")
	}
	n, err := io.Copy(f, io.LimitReader(resp.Body, 200<<20))
	f.Close()
	if err != nil || n < 200<<10 {
		os.Remove(tmp)
		return "", errors.New("download incompleto")
	}
	// confere que é mesmo um programa do Windows
	cab := make([]byte, 2)
	if g, err := os.Open(tmp); err == nil {
		io.ReadFull(g, cab)
		g.Close()
	}
	if string(cab) != "MZ" {
		os.Remove(tmp)
		return "", errors.New("arquivo baixado não é o instalador")
	}
	os.Remove(destino)
	if err := os.Rename(tmp, destino); err != nil {
		return "", err
	}
	return destino, nil
}

/* ---------------- janela ---------------- */

// abre a janela do jogo e espera ela fechar; false se não achou Edge nem Chrome
func abrir(url string, principal bool) bool {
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
	if principal {
		trava.Lock()
		janela = cmd
		trava.Unlock()
	}
	cmd.Wait()
	return true
}

func fecharJanela() {
	trava.Lock()
	c := janela
	trava.Unlock()
	if c == nil || c.Process == nil {
		return
	}
	if runtime.GOOS == "windows" {
		exec.Command("taskkill", "/PID", strconv.Itoa(c.Process.Pid), "/T", "/F").Run()
	} else {
		c.Process.Kill()
	}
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
