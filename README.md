# NxusLab — site institucional

Site institucional da NxusLab com apresentação da marca, Tech Toolkit v2.5, instruções de instalação e projetos futuros.

## Visualizar

Abra `index.html` diretamente no navegador ou use um servidor local:

```powershell
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Estrutura

- `index.html` — conteúdo e estrutura do site
- `styles.css` — identidade visual, responsividade e animações
- `script.js` — abertura animada, menu, efeitos e botões de copiar
- `assets/favicon.svg` — símbolo da marca
- `NxusLab_Tech_Toolkit_v2_5_release.zip` — download do toolkit

## Aplicativo desktop

O MVP do aplicativo visual está em `NxusLab_Toolkit_App`.

Para abrir, execute:

`NxusLab_Toolkit_App/Iniciar NxusLab Toolkit.vbs`

Ele utiliza os módulos PowerShell do Toolkit v2.5 como motor técnico e adiciona painel visual, diagnóstico em segundo plano, indicadores, alertas, relatórios e confirmações de segurança.

## C# Edition com Assistente Nxus

A versão migrada e compilada está em `NxusLab_Toolkit_CSharp`.

Ela inclui:

- Aplicativo Windows `.exe`
- Interface e controlador em C#
- Diagnóstico e relatórios integrados
- Teste rápido de rede nativo
- Assistente local que funciona offline
- Integração opcional com a OpenAI Responses API
- Sanitização de IP, MAC e identificadores antes do envio
- Nenhuma execução de comandos pela IA

Executável:

`NxusLab_Toolkit_CSharp/dist/NxusLab.Toolkit.exe`

## Toolkit 3.0 — Preview 1

A primeira etapa da versão 3.0 integra toda a central de rede ao aplicativo:

- Adaptadores, IPv4, gateway, DNS, DHCP e MAC
- Testes de internet, latência e resolução DNS
- Diagnóstico rápido com recomendações
- Reparo guiado com confirmação administrativa
- Registro das operações

Roadmap: `NxusLab_Toolkit_CSharp/ROADMAP_3_0.md`

### Preview 1.1

Rede e impressoras agora são completamente nativas:

- Nenhum botão dessas áreas abre PowerShell
- Inventário e diagnóstico de impressoras
- Impressora padrão e página de teste
- Reinício do spooler e limpeza da fila pelo próprio executável
