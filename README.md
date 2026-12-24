# Marcha

Editor de redes, horários e gráficos de marchas de comboios. Três aplicações, o mesmo ficheiro de projeto (`.fpl`).

| Pasta | O que é |
| --- | --- |
| `docs/` | O site: página inicial, documentação e tutoriais. O editor está em `docs/editor/`. |
| `desktop/` | A aplicação de computador (Electron). Mostra o editor de `docs/`, não tem uma cópia. |
| `android/` | A aplicação Android, em Kotlin. Abre esta pasta no Android Studio. |
| `testes/` | Os testes. |

## Comandos

Precisas do Node.js 22.12 ou mais recente.

```
npm run site         site neste computador, no endereço que aparece (não precisa de npm install)
npm install          só na primeira vez, para o desktop
npm start            aplicação de computador
npm run instalador   instalador do teu sistema, na pasta instaladores/
```

## Mudar as regras

As contas (horas, cadências, conflitos, esquema) existem em JavaScript (`docs/editor/projeto.js`, `esquema.js`) e em Kotlin (`Projeto.kt`, `Esquema.kt`). Quem muda uma muda a outra. `testes/passos.json` faz os mesmos passos nas duas e `testes/esperado.txt` diz o que tem de dar: no Android corre-se `MotorTest`, no site `npm test`.

`npm test` precisa ainda do Playwright e do Chrome: `npm i --no-save playwright`.

## Letra

Barlow, licença OFL (`docs/editor/letras/`).
