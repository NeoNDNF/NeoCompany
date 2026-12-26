// Relógio da luta com o jogo em outra aba: o navegador para de desenhar e atrasa os relógios da página, mas não os daqui.
setInterval(() => postMessage(0), 100);
