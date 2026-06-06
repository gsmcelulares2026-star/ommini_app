# OmniVoice Mobile

Cliente Expo/EAS para acessar a Web UI do OmniVoice por HTTPS.

## Como usar em desenvolvimento

1. No PC/servidor do OmniVoice, exponha a Web UI por HTTPS, por exemplo com Tailscale Funnel:

   ```powershell
   tailscale funnel 5173
   ```

2. Copie a URL HTTPS gerada, por exemplo:

   ```text
   https://tempname.tail8ad981.ts.net/
   ```

3. Inicie o app:

   ```powershell
   npm start
   ```

   Se o celular nao enxergar o servidor Expo pela rede local, use:

   ```powershell
   npm run start:tunnel
   ```

4. Abra o app pelo QR Code no Expo Go, ou pressione `a` no terminal para abrir no emulador Android.

   Se o Expo Go mostrar `project is incompatible with this version of Expo Go`, use um build proprio do app:

   ```powershell
   eas build -p android --profile preview
   ```

   Instale o APK gerado no celular e use o app OmniVoice diretamente, sem Expo Go.

   Para development client:

   ```powershell
   eas build -p android --profile development
   npm run start:dev:tunnel
   ```

5. No app, informe a URL do servidor e toque em `Abrir app`.

## Builds EAS

Instale/login no EAS CLI:

```powershell
npm install -g eas-cli
eas login
```

Build interno Android em APK:

```powershell
eas build -p android --profile preview
```

Build de producao Android em AAB:

```powershell
eas build -p android --profile production
```

## Observacoes

- O modelo OmniVoice, OCR, PDF, batch e historicos continuam rodando no backend FastAPI do PC/servidor.
- O app mobile e um cliente; ele nao executa PyTorch/CUDA no celular.
- Para gravacao de microfone no mobile, use HTTPS. HTTP por IP local pode ser bloqueado pelo WebView/Chrome.
- Antes de publicar publicamente, implemente autenticacao real no backend.
