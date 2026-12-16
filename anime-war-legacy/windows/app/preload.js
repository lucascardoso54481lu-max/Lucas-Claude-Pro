// ponte entre o jogo e o programa (só estas funções; o jogo não tem acesso ao computador)
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('awlDesktop', {
  lerSave: () => ipcRenderer.sendSync('save:ler'),
  gravarSave: (salvoEm, dados) => ipcRenderer.send('save:gravar', { salvoEm: salvoEm, dados: dados }),
  atualizacao: () => ipcRenderer.invoke('atualizacao:estado'),
  atualizar: () => ipcRenderer.invoke('atualizacao:instalar'),
  aoProgresso: (f) => ipcRenderer.on('atualizacao:progresso', (e, p) => f(p))
});
