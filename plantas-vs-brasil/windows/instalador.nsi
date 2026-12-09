; Instalador do Plantas vs Brasil para Windows (gerado por windows/build_exe.py com o NSIS).
; - Instala só para o usuário (sem pedir administrador) em %LOCALAPPDATA%\Programs\PlantasVsBrasil.
; - Cria atalhos no Menu Iniciar e na Área de Trabalho e aparece em "Aplicativos instalados".
; - Rodar o instalador de uma versão nova por cima ATUALIZA: troca o programa e mantém o
;   progresso, que fica fora da pasta do programa (%APPDATA%\PlantasVsBrasil).
; - /S instala sem perguntar nada; /ABRIR abre o jogo no fim (usado pela atualização automática).
; Definições vindas do build: VERSAO, VERSAO4, CODIGO, APPDIR (pasta do aplicativo), ICONE, SAIDA.

Target amd64-unicode
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"

!define APP "Plantas vs Brasil"
!define CHAVE_DESINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\PlantasVsBrasil"
!define CHAVE_APP "Software\PlantasVsBrasil"

Name "${APP}"
OutFile "${SAIDA}"
InstallDir "$LOCALAPPDATA\Programs\PlantasVsBrasil"
RequestExecutionLevel user
BrandingText "${APP} ${VERSAO}"
ShowInstDetails nevershow
ShowUninstDetails nevershow

Var VersaoAntiga
Var CodigoAntigo
Var TextoBoasVindas

!define MUI_ICON "${ICONE}"
!define MUI_UNICON "${ICONE}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "${APP} ${VERSAO}"
!define MUI_WELCOMEPAGE_TEXT "$TextoBoasVindas"
!define MUI_FINISHPAGE_TITLE "Tudo pronto!"
!define MUI_FINISHPAGE_TEXT "O ${APP} ${VERSAO} está instalado. Ele fica no Menu Iniciar e na Área de Trabalho.$\r$\n$\r$\nQuando sair versão nova, o próprio jogo avisa e atualiza sem perder o progresso."
!define MUI_FINISHPAGE_RUN "$INSTDIR\PlantasVsBrasil.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o jogo agora"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"

VIProductVersion "${VERSAO4}"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "ProductName" "${APP}"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "FileDescription" "Instalador do ${APP}"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "ProductVersion" "${VERSAO}"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "FileVersion" "${VERSAO}"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "CompanyName" "lukixinin"
VIAddVersionKey /LANG=${LANG_PORTUGUESEBR} "LegalCopyright" "lukixinin"

Function .onInit
  ReadRegStr $VersaoAntiga HKCU "${CHAVE_DESINST}" "DisplayVersion"
  ReadRegDWORD $CodigoAntigo HKCU "${CHAVE_APP}" "Codigo"
  ${If} $VersaoAntiga == ""
    StrCpy $TextoBoasVindas "Este assistente vai instalar o ${APP} ${VERSAO} no seu computador.$\r$\n$\r$\nO jogo ganha atalho no Menu Iniciar e na Área de Trabalho e avisa sozinho quando sair versão nova.$\r$\n$\r$\nClique em Avançar para continuar."
  ${Else}
    StrCpy $TextoBoasVindas "Este assistente vai atualizar o ${APP} da versão $VersaoAntiga para a ${VERSAO}.$\r$\n$\r$\nSeu progresso continua salvo: fases, capítulos, recordes e Almanaque.$\r$\n$\r$\nSe o jogo estiver aberto, ele será fechado. Clique em Avançar para continuar."
    ; não deixa voltar para uma versão mais velha sem querer
    ${If} $CodigoAntigo > ${CODIGO}
      IfSilent 0 +2
        Abort
      MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "Já está instalada uma versão mais nova ($VersaoAntiga).$\r$\nInstalar a ${VERSAO} mesmo assim? O progresso não se perde." IDYES +2
        Abort
    ${EndIf}
  ${EndIf}
FunctionEnd

Section "Jogo"
  SetOutPath "$INSTDIR"
  ; fecha o jogo, se estiver aberto (senão o programa não pode ser trocado)
  nsExec::Exec '"$SYSDIR\taskkill.exe" /F /IM PlantasVsBrasil.exe'
  Pop $0
  Sleep 800
  ; troca o programa inteiro (o progresso não fica aqui, fica em %APPDATA%\PlantasVsBrasil)
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  File /r "${APPDIR}\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  ; atalhos (o da Área de Trabalho só na primeira instalação: se a pessoa apagou, fica apagado)
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\PlantasVsBrasil.exe" "" "$INSTDIR\PlantasVsBrasil.exe" 0
  ${If} $VersaoAntiga == ""
    CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\PlantasVsBrasil.exe" "" "$INSTDIR\PlantasVsBrasil.exe" 0
  ${EndIf}
  ; "Aplicativos instalados" do Windows
  WriteRegStr HKCU "${CHAVE_DESINST}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${CHAVE_DESINST}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${CHAVE_DESINST}" "Publisher" "lukixinin"
  WriteRegStr HKCU "${CHAVE_DESINST}" "DisplayIcon" "$INSTDIR\PlantasVsBrasil.exe"
  WriteRegStr HKCU "${CHAVE_DESINST}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CHAVE_DESINST}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegStr HKCU "${CHAVE_DESINST}" "QuietUninstallString" '"$INSTDIR\Desinstalar.exe" /S'
  WriteRegDWORD HKCU "${CHAVE_DESINST}" "NoModify" 1
  WriteRegDWORD HKCU "${CHAVE_DESINST}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${CHAVE_DESINST}" "EstimatedSize" "$0"
  WriteRegStr HKCU "${CHAVE_APP}" "Pasta" "$INSTDIR"
  WriteRegDWORD HKCU "${CHAVE_APP}" "Codigo" ${CODIGO}
SectionEnd

; atualização automática: instala calado e abre o jogo de novo
Function .onInstSuccess
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/ABRIR" $R1
  ${IfNot} ${Errors}
    Exec '"$INSTDIR\PlantasVsBrasil.exe"'
  ${EndIf}
FunctionEnd

Section "Uninstall"
  nsExec::Exec '"$SYSDIR\taskkill.exe" /F /IM PlantasVsBrasil.exe'
  Pop $0
  Sleep 500
  ; a pasta do programa é só dele (o instalador não deixa escolher outra)
  RMDir /r "$INSTDIR"
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$DESKTOP\${APP}.lnk"
  DeleteRegKey HKCU "${CHAVE_DESINST}"
  DeleteRegKey HKCU "${CHAVE_APP}"
  ; o progresso só sai se a pessoa pedir (o padrão é guardar, para reinstalar depois)
  IfSilent fim
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Apagar também o progresso salvo?$\r$\n$\r$\nSe escolher Não, ele continua guardado e volta se você instalar o jogo de novo." IDNO fim
    RMDir /r "$LOCALAPPDATA\PlantasVsBrasil"
    RMDir /r "$APPDATA\PlantasVsBrasil"
  fim:
SectionEnd
